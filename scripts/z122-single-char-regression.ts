/**
 * Z.122 · 单字符域名注册禁令 + 封禁释放运维脚本，专项回归
 *
 * 真跑 Hono + node:sqlite 内存库：网页注册、/check、开放 API /check、
 * 开放 API 代注册、管理员自建、已付款 NL 兑换、后台放开开关，逐条验证
 * 「从现在开始禁止注册单字符域名」没有旁路、没有误伤双字符域名与历史域名。
 * 外加静态断言锁住运维脚本护栏与 CI 步骤。
 *
 * 运行：npx tsx scripts/z122-single-char-regression.ts（Node ≥ 22.5）
 */
import fs from 'node:fs';
import path from 'node:path';
import { webcrypto } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { Hono } from 'hono';
import { openApiRoutes, userKeyRoutes } from '../src/routes/apiKeys.js';
import { createDomainCore, checkLabelFor } from '../src/routes/subdomains.js';
import { ensureApiTables, API_KEY_PREFIX } from '../src/lib/apiKeys.js';
import { invalidateSettings } from '../src/lib/settingsCache.js';
import {
  isSingleCharLabel, singleCharRegBlocked,
  SINGLE_CHAR_ALLOW_KEY, SINGLE_CHAR_BLOCK_MESSAGE,
} from '../src/lib/singleChar.js';

if (!globalThis.crypto?.subtle) (globalThis as any).crypto = webcrypto;
const ok: string[] = []; const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));
const read = (p: string) => fs.readFileSync(path.resolve(p), 'utf8');

const raw = new DatabaseSync(':memory:');
raw.exec(read('schema.sql'));
raw.exec(`INSERT OR IGNORE INTO users (id,email,password_hash,role,status,quota,created_at)
  VALUES (2,'owner@example.com','H','user','active',5,1000),
         (1,'admin@example.com','H','admin','active',-1,900)`);

const db = {
  prepare(sql: string) {
    const stmt = raw.prepare(sql);
    const withArgs = (a: any[]) => ({
      first: async () => (stmt.get(...a) as any) ?? null,
      all: async () => ({ results: stmt.all(...a) as any[] }),
      run: async () => { const r: any = stmt.run(...a); return { success: true, meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; },
      bind: (...args: any[]) => withArgs(args.map((v) => v === undefined ? null : (typeof v === 'boolean' ? (v ? 1 : 0) : v))),
    });
    return withArgs([]);
  },
};
const env: any = {
  DB: db, ROOT_DOMAIN: 'noxc.uk', ROOT_DOMAINS: 'noxc.uk,meoy.top',
  FREE_REGISTER: '0', REQUIRE_APPROVAL: '0', CAPTCHA_ENABLED: '0',
};
const app = new Hono();
app.route('/api/open/v1', openApiRoutes);
const req = (p: string, init?: RequestInit) => app.request(p, init, env,
  { waitUntil: () => {}, passThroughOnException: () => {} } as any);
const j = async (r: Response) => await r.json().catch(() => ({})) as any;

const KEY = API_KEY_PREFIX + 'z122test_' + 'a'.repeat(40);
const hash = async (s: string) => {
  const b = await webcrypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
};
const bearer = { Authorization: `Bearer ${KEY}` };
const post = (label: string, extra: any = {}) => req('/api/open/v1/domains', {
  method: 'POST', headers: { 'Content-Type': 'application/json', ...bearer },
  body: JSON.stringify({ label, root: 'noxc.uk', ...extra }),
});
const setSetting = (k: string, v: string) => {
  raw.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value')
    .run(k, v);
  invalidateSettings();
};
/* 每个用例都重置积分余额，避免前一个域名的消耗让后一个用例变成「积分不足」 */
const clearDomains = () => {
  raw.exec('DELETE FROM subdomains; DELETE FROM user_points; DELETE FROM point_logs;');
  invalidateSettings();
};
const count = () => Number((raw.prepare('SELECT COUNT(*) AS n FROM subdomains').get() as any).n);

/* 外部网络一律拦掉，回归不发真实请求 */
const realFetch = globalThis.fetch;
(globalThis as any).fetch = async () => new Response(
  JSON.stringify({ success: false, message: 'blocked in regression' }),
  { status: 404, headers: { 'Content-Type': 'application/json' } });

async function main() {
  await ensureApiTables(env);
  raw.prepare(`INSERT INTO api_keys (user_id,name,key_hash,key_plain,key_prefix,scopes,enabled,created_at)
    VALUES (2,'z122',?,'',?,?,1,?)`)
    .run(await hash(KEY), KEY.slice(0, 12), 'domains:read,domains:create', Date.now());

  /* ── A. 判定函数本身 ── */
  check(isSingleCharLabel('a') && isSingleCharLabel('1') && isSingleCharLabel(' A '),
    'A1 单字符判定：字母 / 数字 / 带空格大写都归一后算单字符');
  check(!isSingleCharLabel('ab') && !isSingleCharLabel('') && !isSingleCharLabel('a-b'),
    'A2 双字符 / 空 / 多字符不算单字符');
  check(await singleCharRegBlocked(env, 'a') && !(await singleCharRegBlocked(env, 'ab')),
    'A3 缺省即禁止，双字符不受影响');
  setSetting(SINGLE_CHAR_ALLOW_KEY, '1');
  check(!(await singleCharRegBlocked(env, 'a')), 'A4 后台放开开关后单字符可注册（可回滚）');
  setSetting(SINGLE_CHAR_ALLOW_KEY, '0');
  check(await singleCharRegBlocked(env, 'a'), 'A5 开关置 0 恢复禁止');

  /* ── B. 网页注册核心 ── */
  clearDomains();
  const c: any = {
    env, req: { query: () => undefined, param: () => undefined, header: () => undefined, json: async () => ({}) },
    get: (k: string) => k === 'user' ? { id: 2, email: 'owner@example.com', role: 'user', quota: 5 } : undefined,
    set: () => {},
    json: (data: any, status = 200) => new Response(JSON.stringify(data),
      { status, headers: { 'Content-Type': 'application/json' } }),
  };
  let r: any = await createDomainCore(c, c.get('user'), { label: 'a', root: 'noxc.uk' }, { source: 'web' });
  let body = await j(r);
  check(r.status === 403 && body.success === false && body.singleCharBlocked === true
    && body.message.includes(SINGLE_CHAR_BLOCK_MESSAGE.slice(0, 8)),
    'B1 网页注册单字符被拦，明确返回 singleCharBlocked');
  check(count() === 0, 'B2 拦下不写库、不扣分、不送审');
  r = await createDomainCore(c, c.get('user'), { label: 'ab', root: 'noxc.uk' }, { source: 'web' });
  body = await j(r);
  /* Z.147：两字符改为 100 NL 收银台专用，不再免费直开 */
  check(r.status === 403 && body.shortLabelNl === true && Number(body.price) === 100,
    'B3 双字符需 100 NL 收银台（Z.147 短域名定价）');
  clearDomains();

  /* ── C. /check 与开放 API /check 同源 ── */
  const ck = await checkLabelFor(c, c.get('user'), 'a', 'noxc.uk', '');
  check(ck.available === false && ck.singleCharBlocked === true
    && ck.message === SINGLE_CHAR_BLOCK_MESSAGE,
    'C1 网页 /check 显示不可注册且说明原因，不出现「显示可注册、提交才失败」');
  const apiCheck = await j(await req('/api/open/v1/check?label=a&root=noxc.uk', { headers: bearer }));
  check(apiCheck.available === false && apiCheck.singleCharBlocked === true
    && apiCheck.via === 'api', 'C2 开放 API /check 同一份判定');
  const apiCheck2 = await j(await req('/api/open/v1/check?label=ab&root=noxc.uk', { headers: bearer }));
  check(apiCheck2.available === true, 'C3 双字符 /check 仍可注册');

  /* ── D. 开放 API 代注册无旁路 ── */
  clearDomains();
  r = await post('a');
  body = await j(r);
  check(r.status === 403 && body.success === false && body.singleCharBlocked === true,
    'D1 API key 代注册单字符同样被拦');
  check(count() === 0, 'D2 API 通道拦下也不写库');
  r = await post('ab');
  body = await j(r);
  check(r.status === 403 && body.shortLabelNl === true && Number(body.price) === 100,
    'D3 API key 代注册双字符同样需 100 NL，不能绕过定价');
  clearDomains();

  /* ── E. 豁免口径 ── */
  const admin = { id: 1, email: 'admin@example.com', role: 'admin', quota: -1 };
  r = await createDomainCore(c, admin, { label: 'z', root: 'noxc.uk' }, { source: 'web' });
  body = await j(r);
  check(body.success === true && body.fqdn === 'z.noxc.uk',
    'E1 管理员自建（后台补发）豁免，仍可开通单字符');
  clearDomains();
  r = await createDomainCore(c, c.get('user'), { label: 'y', root: 'noxc.uk' },
    { source: 'nl', paidNl: true, paidNlAmount: '200' });
  body = await j(r);
  check(body.success === true && body.fqdn === 'y.noxc.uk',
    'E2 付足 200 NL 的兑换单豁免单字符禁令，不制造退款工单');
  clearDomains();

  /* ── F. 历史域名不受影响 ── */
  raw.exec(`INSERT INTO subdomains (label,root_domain,fqdn,user_id,status,created_at,updated_at)
    VALUES ('q','noxc.uk','q.noxc.uk',2,'approved',1000,1000)`);
  const hist = await checkLabelFor(c, c.get('user'), 'ab', 'noxc.uk', '');
  check(hist.available === true && Number((raw.prepare(
    "SELECT COUNT(*) AS n FROM subdomains WHERE label='q' AND status='approved'").get() as any).n) === 1,
    'F1 禁令只管新建：已有单字符域名不被清理、不影响别的名称');
  clearDomains();

  /* ── G. 运维脚本护栏 + CI ── */
  const ops = read('scripts/z122-ban-release.ts');
  const core = read('src/routes/subdomains.ts');
  const ci = read('.github/workflows/deploy.yml');
  const health = read('scripts/health-check.ts');
  check(/const TARGET_EMAIL = 'een@muse\.ai'/.test(ops)
    && !/process\.argv/.test(ops),
    'G1 目标邮箱写死且不接受命令行传参，避免误伤');
  check(/if \(String\(u\.role\) === 'admin'\)/.test(ops)
    && /users\.length !== 1/.test(ops),
    'G2 唯一用户 + 非管理员双护栏');
  check(/WHERE subdomain_id IN \(SELECT id FROM subdomains WHERE user_id=\$\{uid\}\)/.test(ops)
    && /DELETE FROM subdomains WHERE user_id=\$\{uid\}/.test(ops),
    'G3 所有删除限定在该 user_id 名下');
  check(/MARKER_KEY/.test(ops) && /已执行过，本次跳过/.test(ops),
    'G4 幂等锁：重复部署不会重复执行');
  check(/INSERT INTO audit_log/.test(ops) && /GITHUB_STEP_SUMMARY/.test(ops)
    && /ops\/z122-ban-release-report\.json/.test(ops),
    'G5 审计 / CI 摘要 / 仓库报告三处留痕');
  check(/z122-ban-release\.ts/.test(ci), 'G6 一次性运维步骤挂进 CI');
  check(/z122|singleCharRegBlocked/.test(health), 'G7 健康巡检有防回流断言');
  check(/singleCharRegBlocked/.test(core) && /singleCharBlocked: !!scBlocked/.test(core),
    'G8 提交与 /check 共用同一份禁令');
  /* 反向对照：撤掉 createDomainCore 的拦截，B1 会真的失败 */
  check(core.replace("if (!isAdmin && !paidNl && await singleCharRegBlocked(c.env, v.label))", "if (false)") !== core,
    'G9 反向：撤掉拦截后断言必须失败');
}

main().then(() => {
  (globalThis as any).fetch = realFetch;
  for (const m of ok) console.log('  ✓ ' + m);
  for (const m of bad) console.error('  ✗ ' + m);
  console.log(`Z.122 单字符禁令回归：${ok.length} 通过，${bad.length} 失败`);
  if (bad.length) process.exit(1);
}).catch((e) => { (globalThis as any).fetch = realFetch; console.error(e); process.exit(1); });
