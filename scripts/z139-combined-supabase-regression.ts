/**
 * Z.139 · 「做完这个」：把站长上传到 Supabase 的 33 列合并宽表接入后台全链路
 *
 * 截图 98：Table Editor 提示 1,882 行 / 33 列 / No primary keys selected。
 * 关键判断：合并 CSV 的 id 在用户行与子域名行必然重复，**不能勾 id 当主键**；
 * 且用户行的前半段 id 为空、只有 u_id 有值，判重必须按 row_kind 取对应列。
 *
 * 覆盖：
 *   A 对齐 SQL：identity 代理主键 row_key + 类型转换，不删表不动数据
 *   B 表名覆盖 / 建库 DDL / 结构自检接通第 4 张表
 *   C 一键复制 / 合并 CSV 汇出 / 合并 CSV 汇入（含预览、幂等、replace）
 *   D 前端契约与 CI·README 守门
 *   E 反向对照：原三张表与两张原 CSV 契约不变
 */
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { Hono } from 'hono';
import dataStoreRoutes from '../src/routes/dataStore.js';
import {
  DS_TABLES, EXPECTED_TABLE_COLS, TABLE_KEYS, CSV_CONTRACT,
  buildSchemaSql, physicalTable, isNumericBackupCol,
} from '../src/lib/dataStore.js';
import { analyzeSchema } from '../src/lib/datastoreInspect.js';
import {
  COMBINED_COLS, COMBINED_USER_COLS, COMBINED_USER_ROW, COMBINED_SUB_ROW,
  USERS_COLS, SUBDOMAINS_COLS, toCsv, parseCsv, csvUnescapeCell,
} from '../src/lib/backupFormat.js';
import { invalidateSettings } from '../src/lib/settingsCache.js';

const ok: string[] = []; const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));
const read = (p: string) => fs.readFileSync(p, 'utf8');
const schema = read('schema.sql');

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

function seed(d: DatabaseSync, n = 12) {
  d.exec(schema);
  d.exec("INSERT INTO users (id,email,password_hash,role,status,quota,created_at) VALUES"
    + " (7,'a@example.com','HASH_A','user','active',55,1700000000000),"
    + " (8,'b@example.com','HASH_B','user','active',5,1700000001000),"
    + " (9,'empty@example.com','HASH_C','user','active',5,1700000002000)");
  const vals: string[] = [];
  for (let i = 1; i <= n; i++) vals.push(`(${100 + i},'n${i}.meoy.top','n${i}','meoy.top',7,'approved','=cmd|calc',1700000003000,1700000003000)`);
  d.exec(`INSERT INTO subdomains (id,fqdn,label,root_domain,user_id,status,note,created_at,updated_at) VALUES ${vals.join(',')}`);
  d.exec("INSERT INTO settings(key,value) VALUES ('site_name','Noxc') ON CONFLICT(key) DO UPDATE SET value=excluded.value");
}

const baseCfg = () => ({ active: 'd1' as const, fallback: 'supabase' as const, autoFailover: false,
  supabaseUrl: 'https://demo.supabase.co', serviceKey: 'K', accessToken: 'A',
  projectRef: 'abcdefghijklmnopqrst', sqlDatabase: 'postgres', sqlSchema: 'public',
  tablePrefix: '', tableNames: {} as any, migratedTables: [] as any[], failoverAt: 0, failoverReason: '' });

/* 合并 CSV（与 /api/admin/backup/export/combined 同形），3 用户 + 12 域名 */
function buildCombinedCsv(): string {
  const rows: Record<string, unknown>[] = [];
  for (const [id, email] of [[7, 'a@example.com'], [8, 'b@example.com'], [9, 'empty@example.com']]) {
    const o: Record<string, unknown> = { row_kind: COMBINED_USER_ROW };
    COMBINED_USER_COLS.forEach((c, i) => { o[c] = ([id, email, 'HASH', 'user', 'active', '', 5, 1700000000000, ''] as any[])[i] ?? ''; });
    rows.push(o);
  }
  for (let i = 1; i <= 12; i++) {
    const o: Record<string, unknown> = { row_kind: COMBINED_SUB_ROW };
    for (const c of SUBDOMAINS_COLS) o[c] = '';
    Object.assign(o, { id: 100 + i, fqdn: `n${i}.meoy.top`, label: `n${i}`,
      root_domain: 'meoy.top', user_id: 7, owner_email: 'a@example.com',
      status: 'approved', note: '=cmd|calc', created_at: 1700000003000, updated_at: 1700000003000 });
    rows.push(o);
  }
  return toCsv(COMBINED_COLS, rows);
}

async function main() {
  const d1 = new DatabaseSync(':memory:'); seed(d1);
  const sb = new DatabaseSync(':memory:'); sb.exec("ATTACH DATABASE ':memory:' AS public");
  /* 模拟 Table Editor 上传 CSV 自动建的表：33 列全 text、无主键、RLS 已开 */
  sb.exec(`CREATE TABLE public.noxc_combined ("${COMBINED_COLS.join('" text, "')}" text)`);
  sb.exec(`CREATE TABLE public.users ("${USERS_COLS.join('" , "')}")`);
  sb.exec(`CREATE TABLE public.subdomains ("${SUBDOMAINS_COLS.filter((c) => c !== 'owner_email').join('" , "')}")`);
  sb.exec('CREATE TABLE public.settings ("key" text, "value" text)');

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
  const cfg = { ...baseCfg(), tableNames: { combined: 'noxc_combined' } };
  const env: any = { DB: wrapDb(d1), ROOT_DOMAIN: 'noxc.uk', CF_MOCK: '1' };
  /* 后台配置写进 D1 settings，loadStoreConfig 只读 settings */
  for (const [k, v] of Object.entries({
    ds_active: 'd1', ds_supabase_url: cfg.supabaseUrl, ds_supabase_service_key: cfg.serviceKey,
    ds_supabase_access_token: cfg.accessToken, ds_supabase_project_ref: cfg.projectRef,
    ds_sql_database: 'postgres', ds_sql_schema: 'public',
    ds_table_names: JSON.stringify(cfg.tableNames), ds_migrated_tables: '[]',
  })) env.DB.prepare('INSERT INTO settings(key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(k, v).run();
  invalidateSettings();
  const CTX: any = { waitUntil() {}, passThroughOnException() {} };
  const call = async (method: string, path: string, body?: any) => {
    const res = await app.request('https://noxc.local' + path, {
      method, headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    }, env, CTX);
    return { status: res.status, headers: res.headers, text: await res.text(),
      j: await (async () => { try { return JSON.parse(res.status === 200 ? '{}' : '{}'); } catch { return {}; } })() };
  };

  /* ── A 对齐 SQL：identity 主键，而不是勾 id ── */
  {
    const snap = {
      columns: COMBINED_COLS.map((c) => ({ table_name: 'noxc_combined', column_name: c,
        data_type: 'text' })),
      indexes: [] as any[], rls: [{ relname: 'noxc_combined', relrowsecurity: true }],
    };
    const rep = analyzeSchema(cfg as any, snap as any);
    const combined = rep.tables.find((t) => t.table === 'combined')!;
    check(!!combined && combined.physical === 'noxc_combined' && combined.columnCount === 33,
      'A1 自检认得上传建出来的 33 列表（按覆盖名 noxc_combined）');
    check(combined.issues.some((i) => /缺主键 row_key/.test(i.text)), 'A2 报缺主键 row_key（不是 id）');
    check(/ADD COLUMN IF NOT EXISTS "row_key" bigint GENERATED BY DEFAULT AS IDENTITY/.test(rep.fixSql),
      'A3 对齐 SQL 补自增代理主键，Postgres 自动给已有 1882 行填唯一值');
    check(/ADD PRIMARY KEY \("row_key"\)/.test(rep.fixSql), 'A4 对齐 SQL 把 row_key 设为主键');
    check(!/ADD PRIMARY KEY \("id"\)/.test(rep.fixSql), 'A5 绝不把 id 当主键（用户行/域名行 id 必重复）');
    check(/ALTER COLUMN "u_quota" TYPE bigint USING NULLIF/.test(rep.fixSql)
      || /ALTER COLUMN "created_at" TYPE bigint USING NULLIF/.test(rep.fixSql),
      'A6 text 数值列用安全 USING 转 bigint');
    check(/"public"\."noxc_combined"/.test(rep.fixSql), 'A7 对齐 SQL 用覆盖后的真实表名');
    check(!/DROP TABLE|DELETE FROM|TRUNCATE|CREATE POLICY|TO anon/.test(rep.fixSql),
      'A8 不删表、不动数据行、不加 anon policy');
    check(/_kind_id_idx/.test(rep.fixSql), 'A9 补 (row_kind, id) 索引');
    check(isNumericBackupCol('u_quota') && isNumericBackupCol('created_at')
      && !isNumericBackupCol('u_password_hash') && !isNumericBackupCol('note'),
      'A10 u_ 前缀数值列按去掉前缀后的原列名判定');
  }

  /* ── B 四张表清单 / DDL / 表名覆盖 ── */
  {
    check(DS_TABLES.join(',') === 'users,subdomains,settings,combined', 'B1 迁移清单扩到四张');
    check(EXPECTED_TABLE_COLS.combined.length === 34
      && TABLE_KEYS.combined.pk === 'row_key', 'B2 期望列 = row_key + 33，主键是 row_key');
    check(CSV_CONTRACT.columns.combined.join(',') === COMBINED_COLS.join(','), 'B3 CSV 契约收进 33 列清单一真源');
    const ddl = buildSchemaSql(cfg as any);
    check(/CREATE TABLE IF NOT EXISTS "public"\."noxc_combined"/.test(ddl)
      && /"row_key" bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY/.test(ddl),
      'B4 建库 SQL 生成合并表且用 identity 主键');
    check((ddl.match(/ENABLE ROW LEVEL SECURITY/g) || []).length === 4, 'B5 四张表都开 RLS');
    check(physicalTable(cfg as any, 'combined') === 'noxc_combined', 'B6 覆盖优先于表前缀');
    const root = await call('GET', '/api/admin/datastore');
    check(JSON.parse(root.text).tables?.length === 4, 'B7 GET 配置下发四张表');
  }

  /* ── C 一键复制 / 汇出 / 汇入 ── */
  {
    /* 先按对齐 SQL 语义给夹具补 row_key（SQLite 等价写法） */
    sb.exec('ALTER TABLE public.noxc_combined ADD COLUMN row_key INTEGER');
    sb.exec('UPDATE public.noxc_combined SET row_key = rowid');  /* 等价 Postgres identity 回填 */
    sqlLog = [];
    const sync = await call('POST', '/api/admin/datastore/sync', { dryRun: false });
    const sj = JSON.parse(sync.text);
    check(sync.status === 200 && sj.tables?.length === 4, 'C1 一键复制含第 4 张合并表');
    const ct = sj.tables.find((t: any) => t.table === 'combined');
    check(ct && ct.physical === 'noxc_combined' && ct.total === 15 && ct.insert === 15,
      'C2 复制 3 用户 + 12 域名 = 15 行到上传的表');
    check(sb.prepare('SELECT count(*) c FROM public.noxc_combined').get().c === 15, 'C3 落库 15 行');
    check(sb.prepare('SELECT count(*) c FROM public.noxc_combined WHERE row_kind = ?').get('user').c === 3,
      'C4 用户行没被 (row_kind,id) 塌键吞掉');
    const sync2 = await call('POST', '/api/admin/datastore/sync', { dryRun: false });
    check(JSON.parse(sync2.text).tables.find((t: any) => t.table === 'combined')?.insert === 0,
      'C5 重复复制幂等');
    check(d1.prepare('SELECT count(*) c FROM subdomains').get().c === 12, 'C6 D1 一行没删');

    const ex = await call('GET', '/api/admin/datastore/export?kind=combined&source=supabase');
    const p = parseCsv(ex.text);
    check(ex.status === 200 && p.headers.join(',') === COMBINED_COLS.join(','),
      'C7 汇出合并 CSV 是 33 列标准文本（不是 JSON）');
    check(p.rows.length === 15 && p.rows.every((r) => r.length === 33), 'C8 汇出 15 行无长短行');
    check(!ex.text.trimStart().startsWith('{'), 'C9 不是 JSON');

    /* 汇入合并 CSV：dryRun 零写入 → 真写 → 幂等 → replace */
    sb.exec('DELETE FROM public.noxc_combined');
    const csv = buildCombinedCsv();
    const dry = await call('POST', '/api/admin/datastore/import',
      { kind: 'combined', target: 'supabase', mode: 'merge', dryRun: true, data: csv });
    check(dry.status === 200 && JSON.parse(dry.text).insert === 15, 'C10 汇入预览 15 行');
    check(sb.prepare('SELECT count(*) c FROM public.noxc_combined').get().c === 0, 'C11 预览零写入');
    const real = await call('POST', '/api/admin/datastore/import',
      { kind: 'combined', target: 'supabase', mode: 'merge', dryRun: false, data: csv });
    check(real.status === 200 && JSON.parse(real.text).insert === 15
      && sb.prepare('SELECT count(*) c FROM public.noxc_combined').get().c === 15, 'C12 真汇入 15 行');
    const again = await call('POST', '/api/admin/datastore/import',
      { kind: 'combined', target: 'supabase', mode: 'merge', dryRun: false, data: csv });
    check(JSON.parse(again.text).insert === 0 && JSON.parse(again.text).skip === 15, 'C13 merge 幂等');
    const rep = await call('POST', '/api/admin/datastore/import',
      { kind: 'combined', target: 'supabase', mode: 'replace', dryRun: false, data: csv });
    check(rep.status === 200 && JSON.parse(rep.text).update === 15, 'C14 replace 按行类型+对应 id 覆盖');
    const d1imp = await call('POST', '/api/admin/datastore/import',
      { kind: 'combined', target: 'd1', mode: 'merge', dryRun: false, data: csv });
    check(d1imp.status === 400 && /合并宽表只存在于 Supabase/.test(JSON.parse(d1imp.text).message || ''),
      'C15 汇到 D1 明确拒绝并指向「数据备份 → 重新汇入」');
  }

  /* ── D 前端契约 / 挂载 ── */
  {
    const legacy = read('src/app/legacy/admin.ts');
    const ds = read('src/routes/dataStore.ts');
    check(/id="dsTblCombined"/.test(legacy) && /tableNames: \{[^\}]*combined: \$\('dsTblCombined'\)/.test(legacy),
      'D1 后台新增「合并表实际名」并能保存覆盖');
    check(/\$\('dsTblCombined'\)\.value = cfg\.tableNames\?\.combined/.test(legacy), 'D2 配置回填覆盖名');
    check(/value="combined">用户·域名合并 CSV/.test(legacy), 'D3 CSV 数据表下拉新增合并项');
    check(/class="dsMig" value="combined"/.test(legacy), 'D4 渐进迁移勾选新增合并表');
    check(/不要去勾 id 当主键/.test(legacy), 'D5 页面写明不能勾 id 当主键');
    check(/combinedRowsFromD1/.test(ds) && /importCombinedCsv/.test(ds), 'D6 服务端真有组装与汇入实现');
    check(/z139-combined-supabase-regression\.ts/.test(read('.github/workflows/deploy.yml')), 'D7 CI 挂本回归');
    check(/Z\.139/.test(read('.github/README-archive.md')), 'D8 README 有本轮说明');
  }

  /* ── E 反向对照 ── */
  {
    const exU = await call('GET', '/api/admin/datastore/export?kind=users&source=d1');
    check(parseCsv(exU.text).headers.length === 9, 'E1 用户 CSV 仍 9 列');
    const exS = await call('GET', '/api/admin/datastore/export?kind=subdomains&source=d1');
    check(parseCsv(exS.text).headers.length === 23, 'E2 子域名 CSV 仍 23 列');
    const badKind = await call('GET', '/api/admin/datastore/export?kind=nope&source=d1');
    check(badKind.status === 400, 'E3 未知类型仍 400');
    check(COMBINED_COLS.length === 33 && USERS_COLS.length === 9 && SUBDOMAINS_COLS.length === 23,
      'E4 三份列清单各自独立');
    check(!sqlLog.some((q) => /DROP TABLE|DELETE FROM/.test(q)), 'E5 全程没有破坏性 SQL');
    void csvUnescapeCell;
  }
  (globalThis as any).fetch = realFetch;
}

main().then(() => {
  for (const m of bad) console.log('  ✗ ' + m);
  console.log(`Z.139 合并宽表接入 Supabase 全链路回归：${ok.length} 通过，${bad.length} 失败`);
  if (bad.length) process.exit(1);
});
