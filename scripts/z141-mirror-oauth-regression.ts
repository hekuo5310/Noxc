/**
 * Z.141 · 「一边有数据汇入，另一边也要汇入数据」+「新增 supabase 的 oauth」
 *
 * 覆盖：
 *   A 配置：mirrorWrites 缺省开、可关、脱敏下发、OAuth 表清单
 *   B 镜像汇入：一份 CSV 两边都写 / dryRun 零写 / 关开或 mirror:false 只写一边
 *              / 合并宽表不镜像到 D1 / 幂等 / 不跨源删除
 *   C Supabase OAuth 建库 SQL：4 张表逐列对齐、主键、索引、RLS、不建 policy
 *   D OAuth 双向对齐：D1 独有→Supabase、Supabase 独有→D1、dryRun、幂等
 *   E 全量补齐：3 标准表 + 4 OAuth 表双向对差
 *   F 反向对照：既有四张表清单 / 一键复制 / 合并 CSV 契约不变
 *   G 前端 / CI / README 守门
 */
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { Hono } from 'hono';
import dataStoreRoutes from '../src/routes/dataStore.js';
import {
  DS_TABLES, DEFAULT_CONFIG, maskedConfig, loadStoreConfig, saveStoreConfig,
  CSV_CONTRACT, buildSchemaSql,
} from '../src/lib/dataStore.js';
import {
  OAUTH_TABLES, OAUTH_TABLE_DEF, buildOAuthSchemaSql, mirrorRows, rowKey,
  reconcileSimple, OAUTH_CSV_NOTE, otherBackend,
} from '../src/lib/supabaseOAuth.js';
import { invalidateSettings } from '../src/lib/settingsCache.js';
import {
  USERS_COLS, SUBDOMAINS_COLS, COMBINED_COLS, toCsv,
} from '../src/lib/backupFormat.js';

const okList: string[] = []; const bad: string[] = [];
const check = (v: any, m: string) => (v ? okList.push(m) : bad.push(m));
const read = (p: string) => fs.readFileSync(p, 'utf8');
const schema = read('schema.sql');
const ident = (s: string) => `"${s}"`;

function wrapDb(raw: DatabaseSync) {
  return { prepare(sql: string) {
    const stmt = raw.prepare(sql);
    const w = (a: any[]) => ({
      first: async () => (stmt.get(...a) as any) ?? null,
      all: async () => ({ results: stmt.all(...a) as any[] }),
      run: async () => ({ success: true, meta: { changes: Number((stmt.run(...a) as any).changes) } }),
      bind: (...x: any[]) => w(x.map((v) => v === undefined ? null : (typeof v === 'boolean' ? (v ? 1 : 0) : v))),
    });
    return w([]);
  } };
}

/** 用 OAUTH_TABLE_DEF 在夹具里建同名 SQLite 表（列逐字一致） */
function makeOAuthTables(d: DatabaseSync, prefix = '') {
  for (const t of OAUTH_TABLES) {
    const def = OAUTH_TABLE_DEF[t];
    const cols = def.cols.map((x) => `${ident(x.name)} ${x.type === 'bigint' ? 'INTEGER' : 'TEXT'}`);
    cols.push(`PRIMARY KEY (${def.pk.map(ident).join(',')})`);
    d.exec(`CREATE TABLE IF NOT EXISTS ${prefix}${ident(t)} (${cols.join(',')})`);
  }
}

function seed(d: DatabaseSync) {
  d.exec(schema);
  d.exec("INSERT INTO users (id,email,password_hash,role,status,quota,created_at) VALUES"
    + " (7,'a@example.com','HASH_A','user','active',55,1700000000000),"
    + " (8,'b@example.com','HASH_B','user','active',5,1700000001000)");
  d.exec("INSERT INTO subdomains (id,fqdn,label,root_domain,user_id,status,created_at,updated_at) VALUES"
    + " (101,'n1.meoy.top','n1','meoy.top',7,'approved',1700000003000,1700000003000)");
  d.exec("INSERT INTO settings(key,value) VALUES ('site_name','Noxc') ON CONFLICT(key) DO UPDATE SET value=excluded.value");
  makeOAuthTables(d);
}

const baseCfg = () => ({ active: 'd1' as const, fallback: 'supabase' as const, autoFailover: false,
  supabaseUrl: 'https://demo.supabase.co', serviceKey: 'K', accessToken: 'A',
  projectRef: 'abcdefghijklmnopqrst', sqlDatabase: 'postgres', sqlSchema: 'public',
  tablePrefix: '', tableNames: {} as any, migratedTables: [] as any[], mirrorWrites: true,
  failoverAt: 0, failoverReason: '' });

const userCsv = () => toCsv(USERS_COLS, [
  { id: 21, email: 'new@example.com', password_hash: 'HASH_NEW', role: 'user', status: 'active',
    quota: 5, created_at: 1700000100000 },
]);
const subCsv = () => toCsv(SUBDOMAINS_COLS, [
  { id: 301, fqdn: 'fresh.meoy.top', label: 'fresh', root_domain: 'meoy.top',
    user_id: 21, status: 'approved', owner_email: 'new@example.com',
    created_at: 1700000100000, updated_at: 1700000100000 },
]);

async function main() {
  const d1 = new DatabaseSync(':memory:'); seed(d1);
  const sb = new DatabaseSync(':memory:'); sb.exec("ATTACH DATABASE ':memory:' AS public");
  sb.exec(`CREATE TABLE public.users ("${USERS_COLS.join('" , "')}")`);
  sb.exec(`CREATE TABLE public.subdomains ("${SUBDOMAINS_COLS.filter((c) => c !== 'owner_email').join('" , "')}")`);
  sb.exec('CREATE TABLE public.settings ("key" text, "value" text)');
  sb.exec(`CREATE TABLE public.combined ("${COMBINED_COLS.join('" , "')}")`);
  makeOAuthTables(sb, 'public.');

  let sqlLog: string[] = [];
  const realFetch = globalThis.fetch;
  (globalThis as any).fetch = async (url: any, init: any) => {
    const u = String(url);
    if (u === 'https://demo.supabase.co/rest/v1/')
      return { ok: true, status: 200, text: async () => '{}' } as any;
    if (u.includes('/database/query')) {
      const q = JSON.parse(init.body || '{}').query || '';
      sqlLog.push(q);
      try {
        const s = sb.prepare(q);
        const rows = /^\s*SELECT/i.test(q) ? s.all() : [];
        if (!/^\s*SELECT/i.test(q)) s.run();
        return { ok: true, status: 200, text: async () => JSON.stringify(rows) } as any;
      } catch (e: any) { return { ok: false, status: 400, text: async () => JSON.stringify({ message: e.message }) } as any; }
    }
    return { ok: false, status: 404, text: async () => '{}' } as any;
  };

  const app = new Hono();
  app.use('*', async (c, next) => { c.set('user', { id: 1, role: 'admin', status: 'active' }); await next(); });
  app.route('/api/admin/datastore', dataStoreRoutes);
  const env: any = { DB: wrapDb(d1), ROOT_DOMAIN: 'noxc.uk', CF_MOCK: '1' };
  const setSetting = async (k: string, v: string) => {
    await env.DB.prepare('INSERT INTO settings(key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(k, v).run();
    invalidateSettings();
  };
  for (const [k, v] of Object.entries({
    ds_active: 'd1', ds_supabase_url: 'https://demo.supabase.co', ds_supabase_service_key: 'K',
    ds_supabase_access_token: 'A', ds_supabase_project_ref: 'abcdefghijklmnopqrst',
    ds_sql_database: 'postgres', ds_sql_schema: 'public', ds_table_names: '{}',
    ds_migrated_tables: '[]',
  })) await setSetting(k, v);
  const CTX: any = { waitUntil() {}, passThroughOnException() {} };
  const call = async (method: string, path: string, body?: any) => {
    const res = await app.request('https://noxc.local' + path, {
      method, headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    }, env, CTX);
    const text = await res.text();
    let j: any = {}; try { j = JSON.parse(text); } catch { /* 非 JSON 下载 */ }
    return { status: res.status, text, j };
  };

  /* ── A 配置口径 ── */
  {
    const c0 = await loadStoreConfig(env, true);
    check(c0.mirrorWrites === true, 'A1 缺省开镜像写入（保险口径）');
    check((maskedConfig(c0) as any).mirrorWrites === true
      && !('serviceKey' in maskedConfig(c0)) && !('accessToken' in maskedConfig(c0)),
      'A2 脱敏配置带开关、永不回传密钥');
    check(DEFAULT_CONFIG.mirrorWrites === true, 'A3 默认配置也是开');
    const root = await call('GET', '/api/admin/datastore');
    check(root.j.config?.mirrorWrites === true && root.j.oauthTables?.join(',') === OAUTH_TABLES.join(','),
      'A4 GET 下发开关与 OAuth 表清单');
    check(root.j.tables?.length === 4 && /不进 CSV/.test(root.j.oauthCsvNote || ''),
      'A5 原四张表清单不动，OAuth 不进 CSV');
    const off = await saveStoreConfig(env, { mirrorWrites: false }, await loadStoreConfig(env, true));
    check(off.cfg.mirrorWrites === false, 'A6 后台可显式关闭');
    const on = await saveStoreConfig(env, { mirrorWrites: true }, await loadStoreConfig(env, true));
    check(on.cfg.mirrorWrites === true && otherBackend('d1') === 'supabase'
      && otherBackend('supabase') === 'd1', 'A7 可开回、另一源取反正确');
    check(/OAuth|哈希/.test(OAUTH_CSV_NOTE), 'A8 OAuth 不进 CSV 的说明随配置下发');
  }

  /* ── B 镜像汇入 ── */
  {
    const dry = await call('POST', '/api/admin/datastore/import',
      { kind: 'users', target: 'supabase', mode: 'merge', dryRun: true, data: userCsv() });
    check(dry.status === 200 && dry.j.mirror?.target === 'd1'
      && dry.j.insert === 1 && dry.j.mirror.insert === 1, 'B1 预览两边都算数字');
    check(d1.prepare('SELECT count(*) c FROM users WHERE id=21').get().c === 0
      && sb.prepare('SELECT count(*) c FROM public.users WHERE id=21').get().c === 0,
      'B2 预览两边零写入');
    const real = await call('POST', '/api/admin/datastore/import',
      { kind: 'users', target: 'supabase', mode: 'merge', dryRun: false, data: userCsv() });
    check(real.status === 200 && real.j.mirror?.target === 'd1' && !real.j.mirror.error,
      'B3 汇入 Supabase 的同时镜像到 D1');
    check(d1.prepare('SELECT count(*) c FROM users WHERE id=21').get().c === 1
      && sb.prepare('SELECT count(*) c FROM public.users WHERE id=21').get().c === 1,
      'B4 两边真的各多一行（不是只回显）');
    const again = await call('POST', '/api/admin/datastore/import',
      { kind: 'users', target: 'supabase', mode: 'merge', dryRun: false, data: userCsv() });
    check(again.j.insert === 0 && again.j.mirror.insert === 0, 'B5 重复汇入两边都幂等');
    const subs = await call('POST', '/api/admin/datastore/import',
      { kind: 'subdomains', target: 'd1', mode: 'merge', dryRun: false, data: subCsv() });
    check(subs.status === 200 && subs.j.mirror?.target === 'supabase',
      'B6 反向：汇入 D1 也镜像到 Supabase');
    check(d1.prepare('SELECT count(*) c FROM subdomains WHERE id=301').get().c === 1
      && sb.prepare('SELECT count(*) c FROM public.subdomains WHERE id=301').get().c === 1,
      'B7 owner_email 跨库反查归属，两边都落行');
    check(d1.prepare('SELECT count(*) c FROM users').get().c === 3
      && d1.prepare('SELECT count(*) c FROM subdomains').get().c === 2,
      'B8 不跨源删除任何已有行');

    await setSetting('ds_mirror_writes', '0');
    const csv2 = toCsv(USERS_COLS, [{ id: 22, email: 'off@example.com', password_hash: 'H',
      role: 'user', status: 'active', quota: 5, created_at: 1 }]);
    const off = await call('POST', '/api/admin/datastore/import',
      { kind: 'users', target: 'supabase', mode: 'merge', dryRun: false, data: csv2 });
    check(off.j.mirror === null && sb.prepare('SELECT count(*) c FROM public.users WHERE id=22').get().c === 1
      && d1.prepare('SELECT count(*) c FROM users WHERE id=22').get().c === 0,
      'B9 关掉开关后只写目标源（可显式关）');
    await setSetting('ds_mirror_writes', '1');
    const one = await call('POST', '/api/admin/datastore/import',
      { kind: 'users', target: 'd1', mode: 'merge', dryRun: false, mirror: false, data: csv2 });
    check(one.j.mirror === null && d1.prepare('SELECT count(*) c FROM users WHERE id=22').get().c === 1,
      'B10 单笔 mirror:false 只写一边');
    const comb = await call('POST', '/api/admin/datastore/import',
      { kind: 'combined', target: 'supabase', mode: 'merge', dryRun: true, data: toCsv(COMBINED_COLS, []) });
    check(comb.j.mirror === null && /合并宽表只存在于 Supabase/.test(comb.j.mirrorSkippedReason || ''),
      'B11 合并宽表不镜像到 D1，并给出还原入口');
  }

  /* ── C OAuth 建库 SQL ── */
  {
    const cfg: any = baseCfg();
    const ddl = buildOAuthSchemaSql(cfg);
    check(OAUTH_TABLES.length === 4
      && OAUTH_TABLES.join(',') === 'oauth_apps,oauth_codes,oauth_tokens,oauth_consents',
      'C1 四张 OAuth 表独立成通道');
    for (const t of OAUTH_TABLES) {
      check(new RegExp(`CREATE TABLE IF NOT EXISTS "public"\\."${t}"`).test(ddl), `C2 ${t} 有建表语句`);
      for (const col of OAUTH_TABLE_DEF[t].cols)
        check(ddl.includes(`"${col.name}" ${col.type}`), `C3 ${t}.${col.name} 类型 ${col.type}`);
      check(ddl.includes(`PRIMARY KEY (${OAUTH_TABLE_DEF[t].pk.map(ident).join(', ')})`),
        `C4 ${t} 主键对齐 D1`);
    }
    check((ddl.match(/ENABLE ROW LEVEL SECURITY/g) || []).length === 4, 'C5 四张表都开 RLS');
    check(/oauth_apps_client_id_uq/.test(ddl) && /oauth_tokens_refresh_hash_idx/.test(ddl)
      && /oauth_consents_user_id_idx/.test(ddl), 'C6 唯一与查询索引齐全');
    check(!/CREATE POLICY|TO anon|DROP TABLE|DELETE FROM|TRUNCATE/.test(ddl),
      'C7 不建 anon policy、不删表不动数据');
    check((ddl.match(/CREATE TABLE IF NOT EXISTS/g) || []).length === 4
      && (ddl.match(/IF NOT EXISTS/g) || []).length >= 8, 'C8 可重复执行');
    const res = await call('GET', '/api/admin/datastore/oauth-sql');
    check(res.status === 200 && res.text === ddl, 'C9 端点返回同一份脚本');
    check(!/Authorization|Bearer |sbp_[A-Za-z0-9]/.test(ddl), 'C10 脚本不含任何凭据');
    const provider = read('src/lib/oauthProvider.ts');
    for (const t of OAUTH_TABLES) check(provider.includes(`CREATE TABLE IF NOT EXISTS ${t}`), `C11 ${t} 与 D1 真源同名`);
  }

  /* ── D OAuth 双向对齐 ── */
  {
    const cfg: any = baseCfg();
    d1.exec("INSERT INTO oauth_apps (id,client_id,client_secret_hash,name,created_at) VALUES (1,'nxc_A','HASH','A',1)");
    d1.exec("INSERT INTO oauth_apps (id,client_id,client_secret_hash,name,created_at) VALUES (2,'nxc_B','HASH_B','B',2)");
    sb.exec("INSERT INTO public.oauth_apps (id,client_id,client_secret_hash,name,created_at) VALUES (2,'nxc_B','HASH_B','B',2)");
    sb.exec("INSERT INTO public.oauth_tokens (token_hash,app_id,user_id,scopes,expires_at,created_at) VALUES ('TH_SB',2,7,'user:read',9,8)");
    sb.exec("INSERT INTO public.oauth_consents (app_id,user_id,scopes,created_at) VALUES (2,7,'user:read',8)");

    const one = await mirrorRows(env, cfg, 'oauth_apps', true);
    check(one.toSupabase === 1 && one.toD1 === 0
      && sb.prepare('SELECT count(*) c FROM public.oauth_apps').get().c === 1,
      'D1 dryRun 算出差集且零写入');
    const dry = await call('POST', '/api/admin/datastore/oauth-mirror', { dryRun: true });
    check(dry.status === 200 && dry.j.tables?.length === 4
      && dry.j.toSupabase >= 1 && dry.j.toD1 >= 1, 'D2 预览四张表双向差集');
    check(d1.prepare('SELECT count(*) c FROM oauth_tokens').get().c === 0,
      'D3 预览零写入 D1');
    const go = await call('POST', '/api/admin/datastore/oauth-mirror', { dryRun: false });
    check(go.status === 200 && go.j.oauthTables?.length === 4, 'D4 真跑 OAuth 对齐');
    check(sb.prepare('SELECT count(*) c FROM public.oauth_apps').get().c === 2
      && d1.prepare('SELECT count(*) c FROM oauth_tokens').get().c === 1
      && d1.prepare('SELECT count(*) c FROM oauth_consents').get().c === 1,
      'D5 D1 独有 app 补到 Supabase、Supabase 独有 token/consent 补回 D1');
    check(sb.prepare('SELECT name n FROM public.oauth_apps WHERE id=2').get().n === 'B',
      'D6 只补缺失，不覆盖已有行');
    const twice = await call('POST', '/api/admin/datastore/oauth-mirror', { dryRun: false });
    check(twice.j.toSupabase === 0 && twice.j.toD1 === 0, 'D7 重复对齐幂等');
    check(rowKey({ app_id: 2, user_id: 7 }, ['app_id', 'user_id']) === '2\u00017',
      'D8 复合主键按列顺序拼键');
    check(!/CREATE POLICY|DROP TABLE/.test(go.text), 'D9 对齐响应不含危险 DDL');
  }

  /* ── E 全量补齐 ── */
  {
    /* 制造 Supabase 独有的用户/设置、D1 独有的域名 */
    sb.exec("INSERT INTO public.users (id,email,password_hash,role,status,quota,created_at) VALUES (41,'sb@example.com','H','user','active',5,1)");
    sb.exec("INSERT INTO public.settings (key,value) VALUES ('sb_only','1')");
    d1.exec("INSERT INTO subdomains (id,fqdn,label,root_domain,user_id,status,created_at,updated_at) VALUES (401,'d1only.meoy.top','d1only','meoy.top',7,'approved',1,1)");
    const cfg: any = baseCfg();
    const simple = await reconcileSimple(env, cfg,
      { table: 'users', sbTable: '"public"."users"', cols: USERS_COLS.filter((x) => x !== 'owner_email'), pk: ['id'] }, true);
    check(simple.toD1 === 1 && simple.toSupabase >= 1, 'E1 标准表双向差集计算');
    check(d1.prepare('SELECT count(*) c FROM users WHERE id=41').get().c === 0, 'E2 dryRun 零写入');
    const go = await call('POST', '/api/admin/datastore/reconcile', { dryRun: false });
    check(go.status === 200 && go.j.tables?.length === 7, 'E3 3 标准 + 4 OAuth 共 7 张表');
    check(d1.prepare('SELECT count(*) c FROM users WHERE id=41').get().c === 1
      && d1.prepare('SELECT count(*) c FROM settings WHERE key=\'sb_only\'').get().c === 1
      && sb.prepare('SELECT count(*) c FROM public.subdomains WHERE id=401').get().c === 1,
      'E4 两边独有行都补齐');
    const again = await call('POST', '/api/admin/datastore/reconcile', { dryRun: false });
    check(again.j.toSupabase === 0 && again.j.toD1 === 0, 'E5 再跑幂等');
    check(go.j.hint.includes('合并宽表不参与'), 'E6 明确合并宽表不参与');
  }

  /* ── F 反向对照：既有契约不动 ── */
  {
    check(DS_TABLES.join(',') === 'users,subdomains,settings,combined', 'F1 四张表清单不变');
    const ddl = buildSchemaSql(baseCfg() as any);
    check((ddl.match(/ENABLE ROW LEVEL SECURITY/g) || []).length === 4
      && !/oauth_apps/.test(ddl), 'F2 原建库 SQL 不含 OAuth 表');
    check(CSV_CONTRACT.columns.combined.join(',') === COMBINED_COLS.join(','), 'F3 合并 CSV 契约不变');
    const sync = await call('POST', '/api/admin/datastore/sync', { dryRun: true });
    check(sync.status === 200 && sync.j.tables?.length === 4
      && sync.j.active === 'd1' && sync.j.migratedTables?.length === 0,
      'F4 一键复制仍是四张表、不切主源不勾迁移');
  }

  /* ── G 前端 / CI / README ── */
  {
    const legacy = read('src/app/legacy/admin.ts');
    const ds = read('src/routes/dataStore.ts');
    check(/id="dsMirror"/.test(legacy) && /mirrorWrites: \$\('dsMirror'\)\.checked/.test(legacy),
      'G1 后台有镜像开关且会保存');
    check(/id="dsOauthSql"/.test(legacy) && /id="dsReconcileGo"/.test(legacy), 'G2 OAuth 卡片与补齐按钮');
    check(/\/api\/admin\/datastore\/oauth-mirror/.test(legacy)
      && /\/api\/admin\/datastore\/reconcile/.test(legacy), 'G3 前端真调新端点');
    check(/一份 CSV 会同时汇入两个源/.test(legacy), 'G4 页面写明两边都写');
    check(/含密钥 \/ 令牌哈希，不提供 CSV 下载/.test(legacy), 'G5 页面写明不进 CSV');
    check(/cfg\.mirrorWrites/.test(ds) && /mirrorTarget/.test(ds), 'G6 服务端真做镜像');
    check(/app\.get\('\/oauth-sql'/.test(ds) && /app\.post\('\/oauth-mirror'/.test(ds)
      && /app\.post\('\/reconcile'/.test(ds), 'G7 三个新端点都挂上');
    check(/z141-mirror-oauth-regression\.ts/.test(read('.github/workflows/deploy.yml')), 'G8 CI 挂本回归');
    check(/Z\.141/.test(read('.github/README-archive.md')), 'G9 README 有本轮说明');
  }

  (globalThis as any).fetch = realFetch;
  console.log(`Z.141 回归：${okList.length} 通过 / ${bad.length} 失败`);
  if (bad.length) { bad.forEach((x) => console.error('  ✗ ' + x)); process.exit(1); }
}
main().catch((e) => { console.error(e); process.exit(1); });
