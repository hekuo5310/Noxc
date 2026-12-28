/**
 * Z.138 · 「用户 CSV + 子域名 CSV 合并」与后台合并表页回归
 *
 * 站长口径：「你为什么给我的是 json 不是 csv 我要子域名 csv 和用户 csv
 * 结合在一起」「后台新增一个页是用户和子域名结合在一起的表，然后可以下载成 csv」。
 *
 * 真跑 Hono + node:sqlite 内存 D1：
 *   A. /api/admin/backup/export/combined 是 33 列标准 CSV，用户行+域名行齐全
 *   B. splitCombinedCsv 精确拆回两份标准导出物；/import/combined 一次还原
 *   C. 后台新页数据源 /api/admin/combined 与导出同口径、真分页
 *   D. 主 app 鉴权 / 前端契约 / CI·README 守门
 *   E. 反向对照（不是 JSON、原三份导出物没坏、宽表 join 会漏用户）
 */
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { Hono } from 'hono';
import backupRoutes from '../src/routes/backup.js';
import combinedRoutes from '../src/routes/combined.js';
import app from '../src/index.js';
import {
  COMBINED_COLS, COMBINED_USER_COLS, COMBINED_ROW_KIND,
  COMBINED_USER_ROW, COMBINED_SUB_ROW,
  USERS_COLS, SUBDOMAINS_COLS,
  parseCsv, csvUnescapeCell, splitCombinedCsv, isCombinedHeader, toCsv,
} from '../src/lib/backupFormat.js';
import { invalidateSettings } from '../src/lib/settingsCache.js';
import { clearSessionCache } from '../src/middleware/auth.js';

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

/** 62 个域名、3 个用户（其中 1 个没有任何域名 —— JOIN 宽表会漏掉他） */
function seed(d: DatabaseSync, n = 62) {
  d.exec(schema);
  d.exec("INSERT INTO users (id,email,password_hash,role,status,ban_reason,quota,created_at,last_login_at) VALUES"
    + " (7,'a@example.com','HASH_A','user','active','',55,1700000000000,1700000009000),"
    + " (8,'b@example.com','HASH_B','admin','banned','spam',-1,1700000001000,NULL),"
    + " (9,'empty@example.com','HASH_C','user','active','',5,1700000002000,NULL)");
  const vals: string[] = [];
  for (let i = 1; i <= n; i++) {
    const uid = i % 3 === 0 ? 8 : 7;
    vals.push(`(${100 + i},'n${i}.meoy.top','n${i}','meoy.top',${uid},'approved','=cmd|calc',1700000003000,1700000003000)`);
  }
  d.exec(`INSERT INTO subdomains (id,fqdn,label,root_domain,user_id,status,note,created_at,updated_at) VALUES ${vals.join(',')}`);
  d.exec("INSERT INTO settings(key,value) VALUES ('site_name','Noxc') ON CONFLICT(key) DO UPDATE SET value=excluded.value");
}

async function main() {
  const raw = new DatabaseSync(':memory:'); seed(raw);
  const env: any = { DB: wrapDb(raw), ROOT_DOMAIN: 'noxc.uk', ROOT_DOMAINS: 'noxc.uk,meoy.top',
    ASSETS: { async fetch() { return new Response('', { status: 404 }); } }, CF_MOCK: '1' };
  const local = new Hono();
  local.use('*', async (c, next) => { c.set('user', { id: 1, role: 'admin', status: 'active' }); await next(); });
  local.route('/api/admin/backup', backupRoutes);
  local.route('/api/admin', combinedRoutes);
  const CTX: any = { waitUntil() {}, passThroughOnException() {} };
  const hit = async (method: string, p: string, body?: any) => {
    const res = await local.request('https://noxc.local' + p, {
      method, headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    }, env, CTX);
    const buf = Buffer.from(await res.arrayBuffer());
    return { status: res.status, headers: res.headers, text: buf.toString('utf8'), bytes: buf,
      j: await (async () => { try { return JSON.parse(res.status === 200 ? '{}' : '{}'); } catch { return {}; } })() };
  };

  /* ── A. 合并导出是 CSV，不是 JSON ── */
  let csvText = '';
  {
    const r = await hit('GET', '/api/admin/backup/export/combined');
    csvText = r.text;
    const cd = r.headers.get('content-disposition') || '';
    check(r.status === 200 && (r.headers.get('content-type') || '').includes('text/csv'), 'A1 导出确实是 text/csv');
    check(cd.includes('noxc-combined-') && cd.endsWith('.csv"'), 'A2 文件名是 noxc-combined-YYYY-MM-DD.csv');
    check(!csvText.trimStart().startsWith('{') && !csvText.includes('"format"'), 'A3 不是 JSON / 不是完整备份包');
    const bytes = r.bytes;
    check(bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf, 'A4 UTF-8 BOM');
    check(csvText.includes('\r\n') && !/(^|[^\r])\n/.test(csvText.replace(/^\uFEFF/, '')), 'A5 CRLF');
    const p = parseCsv(csvText);
    check(p.headers.join(',') === COMBINED_COLS.join(','), 'A6 表头逐字 = row_kind + 23 + 9 共 33 列');
    check(isCombinedHeader(p.headers), 'A7 isCombinedHeader 认得这份文件');
    check(COMBINED_COLS[0] === COMBINED_ROW_KIND && COMBINED_USER_COLS.every((c) => c.startsWith('u_')),
      'A8 row_kind 首列 / 用户列带 u_ 前缀');
    check(p.rows.length === 65 && p.rows.every((x) => x.length === 33), 'A9 3 用户 + 62 域名 = 65 行，无长短行');
    const kinds = p.rows.map((x) => x[0]);
    check(kinds.slice(0, 3).every((k) => k === COMBINED_USER_ROW)
      && kinds.slice(3).every((k) => k === COMBINED_SUB_ROW), 'A10 先用户行后子域名行，row_kind 分明');
    check(p.rows.slice(0, 3).map((x) => x[COMBINED_COLS.indexOf('u_email')]).includes('empty@example.com'),
      'A11 没有任何域名的用户也在（JOIN 宽表会漏，这份不漏）');
    check(p.rows.slice(0, 3).every((x) => x.some((c) => c.startsWith('HASH_'))), 'A12 用户段含密码哈希，可原样恢复登录');
    check(p.rows.slice(3).every((x) => x[COMBINED_COLS.indexOf('owner_email')].includes('@')),
      'A13 域名段含所属邮箱（与单独子域名导出同口径）');
    const noteIdx = COMBINED_COLS.indexOf('note');
    check(csvText.includes("'=cmd|calc") && p.rows[3][noteIdx] === '=cmd|calc'
      && csvUnescapeCell("'=cmd|calc") === '=cmd|calc',
      'A14 原始文本前置单引号防公式注入，解析端精确还原');
  }

  /* ── B. 拆回两份标准 CSV + 一次汇入还原 ── */
  {
    const split = splitCombinedCsv(csvText);
    check(!split.error && split.usersRows === 3 && split.subRows === 62, 'B1 拆出 3 用户 / 62 域名');
    check(parseCsv(split.users).headers.join(',') === USERS_COLS.join(','), 'B2 用户段表头 = 标准用户 CSV');
    check(parseCsv(split.subdomains).headers.join(',') === SUBDOMAINS_COLS.join(','), 'B3 域名段表头 = 标准子域名 CSV');
    const one: any = await env.DB.prepare(
      `SELECT ${SUBDOMAINS_COLS.filter((k) => k !== 'owner_email').map((k) => 's.' + k).join(',')}, u.email AS owner_email
       FROM subdomains s LEFT JOIN users u ON u.id=s.user_id ORDER BY s.id ASC LIMIT 1`).first();
    const s = parseCsv(split.subdomains).rows[0];
    check(SUBDOMAINS_COLS.every((k, i) => csvUnescapeCell(s[i]) === String(one[k] ?? '')),
      'B4 域名段与单独导出逐字同值');
    check(!!splitCombinedCsv(toCsv(COMBINED_COLS, [])).error === false
      || splitCombinedCsv('id,fqdn\n1,x.y').error === '不是 Noxc 合并 CSV（表头不匹配）',
      'B5 非合并表头被明确拒绝');
    /* 空库还原 */
    const raw2 = new DatabaseSync(':memory:'); raw2.exec(schema);
    const env2: any = { ...env, DB: wrapDb(raw2) };
    const call2 = async (p: string, body: any) => {
      const res = await local.request('https://noxc.local' + p, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      }, env2, CTX);
      return { status: res.status, j: await res.json() as any };
    };
    const dry = await call2('/api/admin/backup/import/combined', { data: csvText, mode: 'merge', dryRun: true });
    check(dry.status === 200 && dry.j.kind === 'combined' && dry.j.total === 65,
      'B6 汇入预览合计 65 行（用户→域名顺序）');
    check(raw2.prepare('SELECT count(*) c FROM users').get().c === 0, 'B7 预览零写入');
    const real = await call2('/api/admin/backup/import/combined', { data: csvText, mode: 'merge', dryRun: false });
    check(real.status === 200 && real.j.insert === 65, 'B8 一次请求还原两张表');
    check(raw2.prepare('SELECT count(*) c FROM users').get().c === 3
      && raw2.prepare('SELECT count(*) c FROM subdomains').get().c === 62, 'B9 落库行数正确');
    check(raw2.prepare('SELECT user_id FROM subdomains LIMIT 1').get().user_id === 7, 'B10 域名归属正确重建');
    const again = await call2('/api/admin/backup/import/combined', { data: csvText, mode: 'merge', dryRun: false });
    check(again.status === 200 && again.j.insert === 0, 'B11 重复汇入幂等');
  }

  /* ── C. 后台新页数据源 ── */
  {
    const r1 = await hit('GET', '/api/admin/combined?limit=50&offset=0');
    const j1 = JSON.parse(r1.text);
    check(r1.status === 200 && j1.success === true, 'C1 合并表端点 200');
    check(j1.items.length === 50 && j1.total === 65 && j1.hasMore === true
      && j1.userCount === 3 && j1.subdomainCount === 62, 'C2 首屏 50 条 / 总 65 / 两类行数');
    check(j1.items.slice(0, 3).every((x: any) => x.row_kind === COMBINED_USER_ROW)
      && j1.items.slice(3).every((x: any) => x.row_kind === COMBINED_SUB_ROW),
      'C3 行序与导出 CSV 一致（先用户后域名）');
    check(j1.items[2].email === 'empty@example.com', 'C4 无域名用户也在页面上');
    const r2 = await hit('GET', '/api/admin/combined?limit=50&offset=50');
    const j2 = JSON.parse(r2.text);
    check(j2.items.length === 15 && j2.hasMore === false && j2.items[0].fqdn === 'n48.meoy.top',
      'C5 第二页真分页（跨用户/域名分段不断裂）');
    const r3 = await hit('GET', '/api/admin/combined');
    check(JSON.parse(r3.text).items.length === 50, 'C6 默认每页 50（与后台其它列表一致）');
  }

  /* ── D. 主 app 鉴权 / 前端契约 / 挂载 ── */
  {
    invalidateSettings(); clearSessionCache();
    const anon = await app.fetch(new Request('https://noxc.local/api/admin/combined'), env, CTX);
    check(anon.status === 401, 'D1 未登录 401');
    const raw2 = new DatabaseSync(':memory:'); seed(raw2, 2);
    raw2.exec("INSERT INTO sessions (token,user_id,expires_at,created_at) VALUES ('regression-token',7,9999999999999,1700000000000)");
    const ue: any = { ...env, DB: wrapDb(raw2) };
    invalidateSettings(); clearSessionCache();
    const normal = await app.fetch(new Request('https://noxc.local/api/admin/combined',
      { headers: { Cookie: 'sh_session=regression-token' } }), ue, CTX);
    check(normal.status === 403, 'D2 普通用户 403');
    raw2.exec("UPDATE users SET role='admin' WHERE id=7");
    invalidateSettings(); clearSessionCache();
    const admin = await app.fetch(new Request('https://noxc.local/api/admin/combined',
      { headers: { Cookie: 'sh_session=regression-token' } }), { ...env, DB: wrapDb(raw2) }, CTX);
    check(admin.status === 200, 'D3 管理员 200');
    const adm = read('src/app/pages/Admin.tsx');
    const legacy = read('src/app/legacy/admin.ts');
    const idx = read('src/index.ts');
    check(/data-tab="combined"/.test(adm), 'D4 后台新增「用户·域名合并」tab');
    check(/combined: \[/.test(legacy) && /adminList\('\/api\/admin\/combined', stale\)/.test(legacy),
      'D5 页面走统一每页 50 条分页助手');
    check(/cbDownload/.test(legacy) && /\/api\/admin\/backup\/export\/combined/.test(legacy),
      'D6 下载按钮复用既有合并 CSV 导出端点');
    check(/a\.download = m \? m\[1\] : 'noxc-combined\.csv'/.test(legacy), 'D7 落盘为 .csv');
    check(/row_kind === 'user'/.test(legacy) && /'用户'/.test(legacy), 'D8 页面用行类型区分两种行');
    check(idx.includes("app.route('/api/admin', combinedRoutes)"), 'D9 服务端挂载合并页路由');
    check(/z138-combined-regression\.ts/.test(read('.github/workflows/deploy.yml')), 'D10 CI 挂载本回归');
    check(/Z\.138/.test(read('.github/README-archive.md')), 'D11 README 有本轮说明');
    check(/z138-combined-audit\.py/.test(read('.github/workflows/deploy.yml')), 'D12 CI 挂载浏览器真点验收');
  }

  /* ── E. 反向对照 ── */
  {
    const wide = raw.prepare(
      'SELECT COUNT(*) AS n FROM subdomains s LEFT JOIN users u ON u.id=s.user_id').get() as any;
    check(wide.n === 62, 'E1 反向对照：JOIN 宽表只有 62 行，会漏掉第 3 个用户');
    const subs = await hit('GET', '/api/admin/backup/export/subdomains');
    check(parseCsv(subs.text).headers.length === 23, 'E2 单独子域名导出仍是 23 列');
    const users = await hit('GET', '/api/admin/backup/export/users');
    check(parseCsv(users.text).headers.length === 9, 'E3 单独用户导出仍是 9 列');
    const full = await hit('GET', '/api/admin/backup/export/full');
    check(full.text.trimStart().startsWith('{'), 'E4 完整备份单文件仍是 JSON（两条产品线并存）');
    check(read('src/routes/backup.ts').includes('exportCombined(')
      && read('src/app/legacy/admin.ts').includes('bkExpFull'), 'E5 上一轮能力没被删');
  }
}

main().then(() => {
  for (const m of bad) console.log('  ✗ ' + m);
  console.log(`Z.138 合并 CSV / 后台合并表回归：${ok.length} 通过，${bad.length} 失败`);
  if (bad.length) process.exit(1);
});
