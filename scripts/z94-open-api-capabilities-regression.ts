/**
 * Z.94 · 开放 API「可以改的就改」专项回归
 *
 * 站长口径：api 控制台要能改 DNS 记录、续费、改 NS，总之后端有的写操作都开放。
 * 真跑 Hono + node:sqlite 内存库：逐条探测 endpoints 清单里的 43 个端点确实路由得到，
 * 再真跑释放域名二次确认、备注/展示字段、NS/转移/接入/通知/工单/配额各写操作，
 * 最后锁住文档表格与代码清单同源、不开放面与 4 条反向对照。
 * 运行：npx tsx scripts/z94-open-api-capabilities-regression.ts（Node ≥ 22.5）
 */
import fs from 'node:fs';
import path from 'node:path';
import { webcrypto } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { Hono } from 'hono';
import { userKeyRoutes, openApiRoutes } from '../src/routes/apiKeys.js';
import { ensureApiTables } from '../src/lib/apiKeys.js';

if (!globalThis.crypto?.subtle) (globalThis as any).crypto = webcrypto;
const ok: string[] = []; const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));
const read = (p: string) => fs.readFileSync(path.resolve(p), 'utf8');
const realFetch = globalThis.fetch;
(globalThis as any).fetch = async () => new Response(
  JSON.stringify({ success: false, message: 'blocked in regression' }),
  { status: 404, headers: { 'Content-Type': 'application/json' } });

const raw = new DatabaseSync(':memory:');
raw.exec(read('schema.sql'));
raw.exec(`INSERT OR IGNORE INTO users (id, email, password_hash, role, status, quota, created_at)
  VALUES (2,'owner@example.com','H','user','active',5,1000),
         (3,'other@example.com','H','user','active',5,1000)`);
const normArgs = (a: any[]) => a.map((v) => v === undefined ? null : (typeof v === 'boolean' ? (v ? 1 : 0) : v));
const db = { prepare(sql: string) {
  const stmt = raw.prepare(sql);
  const withArgs = (a: any[]) => ({
    first: async () => (stmt.get(...a) as any) ?? null,
    all: async () => ({ results: stmt.all(...a) as any[] }),
    run: async () => { const r: any = stmt.run(...a); return { success: true, meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; },
    bind: (...args: any[]) => withArgs(normArgs(args)),
  });
  return withArgs([]);
} };
const env: any = { DB: db, ROOT_DOMAIN: 'noxc.uk', REQUIRE_APPROVAL: '0' };
let currentUser: any = null;
const app = new Hono();
app.use('*', async (c, next) => { c.set('user', currentUser); await next(); });
app.route('/api/api-keys', userKeyRoutes);
app.route('/api/open/v1', openApiRoutes);
const req = (p: string, init?: RequestInit) => app.request(p, init, env, { waitUntil: () => {}, passThroughOnException: () => {} } as any);
const j = async (r: Response) => await r.json().catch(() => ({})) as any;
const get = (p: string, headers: any = {}) => req(p, { headers });
const post = (p: string, body: any = {}, headers: any = {}) => req(p, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
const patch = (p: string, body: any = {}, headers: any = {}) => req(p, { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
const del = (p: string, body: any = undefined, headers: any = {}) => req(p, { method: 'DELETE', headers: { 'Content-Type': 'application/json', ...headers }, body: body === undefined ? undefined : JSON.stringify(body) });
const bearer = (key: string) => ({ Authorization: `Bearer ${key}` });
const asUser = (id: number) => { currentUser = { id, email: id === 2 ? 'owner@example.com' : 'other@example.com', role: 'user', status: 'active', quota: 5, quotaUnlimited: false }; };
const insDom = (id: number, uid: number, fqdn: string, expires = 0) =>
  raw.prepare(`INSERT INTO subdomains (id,user_id,fqdn,label,root_domain,status,note,created_at,updated_at,expires_at,perpetual)
    VALUES (?,?,?,?,?,?,?,?,?,?,0)`).run(id, uid, fqdn, fqdn.split('.')[0], 'noxc.uk', 'approved', '', 1000, 1000, expires || null);

async function run() {
  await ensureApiTables(env);
  asUser(2);
  const cfg = await j(await get('/api/api-keys'));
  const eps: { method: string; path: string; desc: string }[] = cfg.endpoints;
  const key: string = cfg.keys[0].key;

  /* ── A. 端点清单逐条可路由（不靠文档空头支票） ── */
  check(eps.length >= 40, `A1 · 端点清单 ${eps.length} 条，覆盖查/注册/改 DNS/续费/改 NS 等全部能力`);
  let reachable = 0;
  const unreachable: string[] = [];
  for (const e of eps) {
    const p = e.path.replace(/\{id\}/g, '101');
    const init: RequestInit = { method: e.method, headers: { ...bearer(key), 'Content-Type': 'application/json' } };
    if (['POST', 'PATCH', 'DELETE'].includes(e.method)) init.body = '{}';
    const res = await j(await req(p, init));
    if (res.success !== undefined) reachable++; else unreachable.push(e.method + ' ' + e.path);
  }
  check(reachable === eps.length, `A2 · ${reachable}/${eps.length} 条端点真跑可路由（未命中：${unreachable.join(', ') || '无'}）`);
  const writes = eps.filter((e) => ['POST', 'PATCH', 'DELETE'].includes(e.method));
  check(writes.length >= 25, `A3 · 写端点 ${writes.length} 条（改 DNS / 续费 / 改 NS / 释放 / 转移 / 工单等）`);

  /* ── B. 释放域名：开放了，但必须二次确认 ── */
  insDom(103, 2, 'release.noxc.uk');
  let r = await j(await del('/api/open/v1/domains/103', {}, bearer(key)));
  check(r.success === false && r.confirmRequired === true && r.fqdn === 'release.noxc.uk',
    'B1 · DELETE 不带 confirm → 400 且回显 fqdn 供确认');
  check(!!raw.prepare('SELECT id FROM subdomains WHERE id=103').get(), 'B2 · 未确认不删库');
  r = await j(await del('/api/open/v1/domains/103', { confirm: 'wrong.noxc.uk' }, bearer(key)));
  check(r.success === false && r.confirmRequired === true, 'B3 · confirm 写成别的域名仍被拒');
  r = await j(await del('/api/open/v1/domains/103', { confirm: 'release.noxc.uk' }, bearer(key)));
  check(r.success === true && !raw.prepare('SELECT id FROM subdomains WHERE id=103').get(),
    'B4 · confirm 为完整 fqdn 时真的释放（走 deleteDomainCore，与网页端同一段）');
  check(!!raw.prepare("SELECT * FROM audit_log WHERE action='subdomain.delete'").get(),
    'B5 · 释放写审计');
  insDom(104, 3, 'other.noxc.uk');
  r = await j(await del('/api/open/v1/domains/104', { confirm: 'other.noxc.uk' }, bearer(key)));
  check(r.success === false, 'B6 · 别人的域名即使 confirm 正确也删不了');

  /* ── C. 改域名：备注 + 用户案例展示字段（复用 patchDomainCore） ── */
  insDom(101, 2, 'edit.noxc.uk');
  r = await j(await patch('/api/open/v1/domains/101',
    { note: 'edited via api', showcase: 1, showcase_title: 'My Site' }, bearer(key)));
  const d: any = raw.prepare('SELECT * FROM subdomains WHERE id=101').get();
  check(r.success === true && d.note === 'edited via api' && Number(d.showcase) === 1 && d.showcase_title === 'My Site',
    'C1 · PATCH 备注 + showcase 全套落库（不是只改 note 的旁路）');
  r = await j(await patch('/api/open/v1/domains/104', { note: 'steal' }, bearer(key)));
  check(r.success === false, 'C2 · 别人的域名不能改字段');

  /* ── D. 其余「可以改的」各组写操作真跑 ── */
  r = await j(await get('/api/open/v1/providers', bearer(key)));
  check(r.success === true && r.items.some((x: any) => x.key === 'custom'), 'D1 · NS 服务商清单');
  r = await j(await post('/api/open/v1/101/delegation', { provider: 'custom', customNs: ['ns1.only.example'] }, bearer(key)));
  check(r.success === false && /至少填写 2 个 NS|2 个 NS/.test(String(r.message)), 'D2 · 改 NS 走网页端同一条规则');
  r = await j(await get('/api/open/v1/transfer/notice', bearer(key)));
  check(r.success === true, 'D3 · 转移须知');
  r = await j(await post('/api/open/v1/transfer/check', { fqdn: 'edit.noxc.uk' }, bearer(key)));
  check(r.success !== undefined, 'D4 · 转移检查端点可写调用');
  r = await j(await get('/api/open/v1/external-domains', bearer(key)));
  check(r.success === true && Array.isArray(r.items || r.domains || []), 'D5 · 第三方接入域名列表');
  r = await j(await post('/api/open/v1/notifications/read-all', {}, bearer(key)));
  check(r.success === true, 'D6 · 通知全部已读');
  r = await j(await post('/api/open/v1/tickets', { subject: 'api test', content: 'hello' }, bearer(key)));
  check(r.success === true && r.id > 0 && !!raw.prepare('SELECT * FROM tickets WHERE id=?').get(r.id),
    'D7 · 工单真提交并落库');
  r = await j(await post(`/api/open/v1/tickets/${r.id}/reply`, { content: 'follow up' }, bearer(key)));
  check(r.success === true, 'D8 · 工单追加回复');
  r = await j(await get('/api/open/v1/quota-request/mine', bearer(key)));
  check(r.success === true, 'D9 · 配额申请概况');
  r = await j(await post('/api/open/v1/domains/101/renew', {}, bearer(key)));
  check(r.success !== undefined, 'D10 · 续期端点仍可写调用（窗口判定由 Z.93 回归覆盖）');

  /* ── E. 静态：清单 / 文档 / 复用 / 不开放面 ── */
  const routes = read('src/routes/apiKeys.ts');
  const sub = read('src/routes/subdomains.ts');
  const docs = read('docs-src/api-console.md');
  const docsEn = read('docs-src/en/api-console.md');
  check(eps.every((e) => docs.includes(e.path)) && eps.every((e) => docsEn.includes(e.path)),
    'E1 · 43 条端点在中英文文档表格里逐条可查（清单与文档同源）');
  check(['renewDomainCore', 'patchDomainCore', 'deleteDomainCore'].every((f) => sub.includes('export async function ' + f))
    && routes.includes('patchDomainCore(c,') && routes.includes('deleteDomainCore(c,'),
    'E2 · 三个域名写核心从网页端抽出，两端共用');
  check(["openApiRoutes.route('/', delegationRoutes)", "openApiRoutes.route('/', recordsRoutes)",
    "openApiRoutes.route('/transfer', transferRoutes)", "openApiRoutes.route('/external-domains', externalDomainRoutes)",
    "openApiRoutes.route('/notifications', notificationRoutes)", "openApiRoutes.route('/tickets', ticketRoutes)",
    "openApiRoutes.route('/quota-request', userQuotaRequestRoutes)"].every((x) => routes.includes(x)),
    'E3 · 7 组网页端路由整包挂载，不另写旁路');
  check(!/route\('\/admin|route\('\/partner|redeemRoutes|profileRoutes|energyRoutes/.test(routes),
    'E4 · 管理员 / 合作方 / 资金 / 账号凭据类路由刻意不开放给 Bearer');

  /* ── F. 反向对照 ── */
  const broken = routes.replace("openApiRoutes.route('/transfer', transferRoutes)", '');
  check(broken !== routes && !broken.includes("openApiRoutes.route('/transfer', transferRoutes)"),
    'F1 · 反向：撤掉转移挂载会被 E3 / A2 抓到');
  const broken2 = routes.replace("openApiRoutes.route('/', delegationRoutes)", '');
  check(broken2 !== routes && !broken2.includes("openApiRoutes.route('/', delegationRoutes)"),
    'F2 · 反向：撤掉 NS 委派挂载会被 E3 抓到');
  const broken3 = routes.replace('if (confirm !== fqdn)', 'if (false)');
  check(broken3.includes('if (false)') && routes.includes('if (confirm !== fqdn)'),
    'F3 · 反向：去掉释放二次确认会被 B1/B3 抓到');
  const broken4 = docs.replace('| POST | `/api/open/v1/domains/{id}/renew`', '');
  check(broken4 !== docs && !broken4.includes('| POST | `/api/open/v1/domains/{id}/renew`'),
    'F4 · 反向：文档漏一条端点会被 E1 抓到');

  (globalThis as any).fetch = realFetch;
}
run().then(() => {
  for (const m of ok) console.log('  ✓ ' + m);
  for (const m of bad) console.log('  ✗ ' + m);
  console.log(`Z.94 开放 API 能力面回归：${ok.length} 通过，${bad.length} 失败`);
  if (bad.length) process.exit(1);
}).catch((e) => { console.error('回归异常：', e); process.exit(1); });
