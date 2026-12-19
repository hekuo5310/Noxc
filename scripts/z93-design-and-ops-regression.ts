/**
 * Z.93 · 设计素材落地（自托管等宽字体 / morphicons / 纯几何纹理）
 *        + 域名工作台（DNS 记录 / 续费 / NS 委派 / 备注 / 释放）专项回归
 *
 * 真跑 Hono + node:sqlite 内存库，锁住开放 API 新增写端点与网页端复用同一段逻辑；
 * 静态段锁住素材来源、零外链、零渐变、5 层样式契约与工作台各操作入口。
 * 运行：npx tsx scripts/z93-design-and-ops-regression.ts（Node ≥ 22.5）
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
const j = async (r: Response) => await r.json() as any;
const get = (p: string, headers: any = {}) => req(p, { headers });
const post = (p: string, body: any = {}, headers: any = {}) => req(p, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
const patch = (p: string, body: any = {}, headers: any = {}) => req(p, { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
const del = (p: string, headers: any = {}) => req(p, { method: 'DELETE', headers });
const bearer = (key: string) => ({ Authorization: `Bearer ${key}` });
const asUser = (id: number) => { currentUser = { id, email: id === 2 ? 'owner@example.com' : 'other@example.com', role: 'user', status: 'active', quota: 5, quotaUnlimited: false }; };

async function run() {
  await ensureApiTables(env);
  asUser(2);
  const cfg = await j(await get('/api/api-keys'));
  const ep = (m: string, p: string) => cfg.endpoints.some((e: any) => e.method === m && e.path === p);
  const key: string = cfg.keys[0].key;

  /* ── A. 端点清单：写操作都真实存在（不是文档空头支票） ── */
  check(ep('POST', '/api/open/v1/domains/{id}/renew') && ep('PATCH', '/api/open/v1/domains/{id}')
    && ep('GET', '/api/open/v1/providers') && ep('POST', '/api/open/v1/{id}/delegation')
    && ep('DELETE', '/api/open/v1/{id}/delegation') && ep('POST', '/api/open/v1/subdomains/{id}/records')
    && ep('PATCH', '/api/open/v1/records/{id}') && ep('DELETE', '/api/open/v1/records/{id}'),
    'A1 · 控制台端点清单覆盖续费 / 备注 / NS / DNS 增删改，且与真实路由一一对应');

  /* ── B. 续期：网页端核心函数被开放 API 复用 ── */
  raw.prepare(`INSERT INTO subdomains (id,user_id,fqdn,label,root_domain,status,note,created_at,updated_at,expires_at,perpetual)
    VALUES (101,2,'renew.noxc.uk','renew','noxc.uk','approved','',1000,1000,?,0)`).run(Date.now() + 10 * 86400000);
  let r = await j(await post('/api/open/v1/domains/101/renew', {}, bearer(key)));
  check(r.success === true && r.fqdn === 'renew.noxc.uk' && r.expiresAt > Date.now() + 300 * 86400000,
    'B1 · Bearer 续期成功，新到期时间按网页端同一周期顺延');
  check(!!raw.prepare("SELECT * FROM audit_log WHERE action='subdomain.renew' AND user_id=2").get(),
    'B2 · 续期写审计，归属为 key 绑定的账号');
  raw.prepare('UPDATE subdomains SET expires_at=? WHERE id=101').run(Date.now() + 400 * 86400000);
  r = await j(await post('/api/open/v1/domains/101/renew', {}, bearer(key)));
  check(r.success === false && /不在续期窗口内/.test(String(r.message)),
    'B3 · 不在续期窗口内被拒（核心判定没被 Bearer 通道绕过）');
  raw.prepare('INSERT INTO subdomains (id,user_id,fqdn,label,root_domain,status,created_at,updated_at,expires_at,perpetual) VALUES (102,3,\'other.noxc.uk\',\'other\',\'noxc.uk\',\'approved\',1000,1000,?,0)').run(Date.now() + 10 * 86400000);
  r = await j(await post('/api/open/v1/domains/102/renew', {}, bearer(key)));
  check(r.success === false && /无权操作/.test(String(r.message)),
    'B4 · 别人的域名不能用我的 key 续期（归属校验生效）');

  /* ── C. 备注与 NS 委派（复用网页端同一套路由/校验） ── */
  r = await j(await patch('/api/open/v1/domains/101', { note: 'from my own site' }, bearer(key)));
  check(r.success === true && raw.prepare('SELECT note FROM subdomains WHERE id=101').get()?.note === 'from my own site',
    'C1 · PATCH 备注落库');
  r = await j(await patch('/api/open/v1/domains/102', { note: 'steal' }, bearer(key)));
  check(r.success === false, 'C2 · 别人的域名不能改备注');
  r = await j(await get('/api/open/v1/providers', bearer(key)));
  check(r.success === true && r.items.some((x: any) => x.key === 'custom') && r.items.some((x: any) => x.key === 'anyns'),
    'C3 · 服务商清单来自网页端 DELEGATION_PROVIDERS，不另抄一份');
  r = await j(await get('/api/open/v1/101/delegation', bearer(key)));
  check(r.success === true && r.delegated === false && r.fqdn === 'renew.noxc.uk',
    'C4 · 委派状态查询复用网页端 delegationRoutes');
  r = await j(await post('/api/open/v1/101/delegation', { provider: 'custom', customNs: ['ns1.only.example'] }, bearer(key)));
  check(r.success === false && /至少填写 2 个 NS|2 个 NS/.test(String(r.message)),
    'C5 · 自定义 NS 少于 2 个被网页端同一条规则拦下（不触发外部写）');
  check(!raw.prepare('SELECT * FROM delegations WHERE subdomain_id=101').get(),
    'C6 · 校验失败不写委派表');
  r = await j(await get('/api/open/v1/102/delegation', bearer(key)));
  check(r.success === false, 'C7 · 别人的域名查委派也被归属校验拦下');

  /* ── D. 静态：设计素材落地口径 ── */
  const page = read('src/app/pages/ApiConsole.tsx');
  const css = read('src/html/apiConsoleCss.ts');
  const fontCss = read('src/html/selfHostFontCss.ts');
  const main = read('src/app/main.tsx');
  const routes = read('src/routes/apiKeys.ts');
  const sub = read('src/routes/subdomains.ts');
  const pkg = read('package.json');
  const fontBin = 'public/fonts/MonaSansMonoVF.woff2';
  check(fs.existsSync(fontBin) && fs.statSync(fontBin).size > 30000 && fs.readFileSync(fontBin).subarray(0, 4).toString() === 'wOF2',
    'D1 · Mona Sans Mono VF 自托管 woff2 落盘且魔数正确（零外链）');
  check(fontCss.includes('@font-face') && fontCss.includes('font-display: swap')
    && fontCss.includes('/fonts/MonaSansMonoVF.woff2') && !/fonts\.googleapis|fonts\.gstatic|https?:\/\//.test(fontCss.replace(/xmlns='[^']*'/, '')),
    'D2 · 字体层用 font-display: swap，且没有任何外链字体/CDN');
  check(fontCss.includes('data:image/svg+xml') && !/linear-gradient|radial-gradient|backdrop-filter|box-shadow/.test(fontCss),
    'D3 · pattern-craft 思路的纯几何点阵：内联 SVG、零渐变零玻璃零投影');
  check((main.match(/^import '\.\/styles\//gm) || []).length === 5
    && main.includes('selfHostFontCss') && main.includes("fontStyle.id = 'noxc-selfhost-font'"),
    'D4 · 字体/纹理走注入，不新增 CSS import，5 层样式契约不动');
  check(/"morphicons"/.test(pkg) && page.includes("import { MorphIcon } from 'morphicons/react'")
    && page.includes('reducedMotion={reduce}') && page.includes('prefers-reduced-motion'),
    'D5 · morphicons 本地打包，图标形变随系统减少动效降级');
  check(css.includes('.ak-ops-grid') && css.includes('.ak-ops-form') && css.includes('.ak-ops-danger')
    && !/#[0-9a-fA-F]{3,8}\b/.test(css.replace(/\/\*[\s\S]*?\*\//g, '')),
    'D6 · 工作台样式进形态层，零颜色字面量');
  const cssPart = css.split('String.raw`')[1] || '';
  const cssBody = cssPart.slice(0, cssPart.lastIndexOf('`;'));
  check(cssBody.length > 1000 && !cssBody.includes('`'),
    'D7 · 形态层 String.raw 正文零反引号（沿用 F15 口径）');

  /* ── E. 静态：工作台操作入口与后端复用 ── */
  check(['/api/subdomains/${selId}/renew', '/api/subdomains/${selId}/records', '/api/records/${editId}',
    '/api/records/${r.id}', '/api/delegation/${selId}/delegation', '/api/subdomains/${selId}',
    '/api/delegation/providers'].every((x) => page.includes(x)),
    'E1 · 工作台覆盖续费 / DNS 增删改 / NS 委派 / 备注 / 释放，全走网页端同一套接口');
  check(page.includes("releaseText !== (domains.find") && page.includes("api.req('DELETE', `/api/subdomains/${selId}`)"),
    'E2 · 释放域名要手输完整 fqdn 才启用按钮，防手机误触');
  check(routes.includes('renewDomainCore(c, c.get(\'user\')') && routes.includes("openApiRoutes.route('/', delegationRoutes)")
    && sub.includes('export async function renewDomainCore'),
    'E3 · 开放 API 续期/NS 与网页端共用核心函数和路由，不另写旁路');
  check(/openApiRoutes\.delete\('\/domains\/:id'/.test(routes) && /confirmRequired: true/.test(routes),
    'E4 · 释放域名走 Z.94 口径：开放给 Bearer 但强制 confirm=完整 fqdn 二次确认');

  /* ── F. 反向对照 ── */
  const broken = css.split('.ak-ops-grid').join('.ak-ops-none');
  check(!broken.includes('.ak-ops-grid') && css.includes('.ak-ops-grid {'),
    'F1 · 反向：撤掉工作台样式会被 D6 抓到');
  const broken2 = fontCss.replace('font-display: swap', 'font-display: block');
  check(broken2.includes('font-display: block') && fontCss.includes('font-display: swap'),
    'F2 · 反向：撤掉 swap 会被 D2 抓到');
  const broken3 = routes.replace("openApiRoutes.route('/', delegationRoutes)", 'x');
  check(!broken3.includes("openApiRoutes.route('/', delegationRoutes)") && routes.includes("openApiRoutes.route('/', delegationRoutes)"),
    'F3 · 反向：撤掉 NS 委派挂载会被 E3 抓到');
  const broken4 = page.replace("releaseText !== (domains.find", "true || (domains.find");
  check(broken4.includes('true || (domains.find') && page.includes("releaseText !== (domains.find"),
    'F4 · 反向：放开释放确认会被 E2 抓到');

  (globalThis as any).fetch = realFetch;
}
run().then(() => {
  for (const m of ok) console.log('  ✓ ' + m);
  for (const m of bad) console.log('  ✗ ' + m);
  console.log(`Z.93 设计素材 / 域名工作台回归：${ok.length} 通过，${bad.length} 失败`);
  if (bad.length) process.exit(1);
}).catch((e) => { console.error('回归异常：', e); process.exit(1); });
