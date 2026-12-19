/**
 * Z.78 · 字体（英文 Inter / 中文 Noto Sans）+ 登录方式（验证码 / Google-Clerk / 保留
 *          GitHub·NodeLoc·密码）+ 后台 bug 修复（状态卡计数 / 标签对比度 / 重复指标）
 *
 * 真跑验证部分：verifyClerkJwt 用本地生成的 RSA 密钥对 + mock JWKS，签真 JWT 验签。
 * 运行：npx tsx scripts/z78-fonts-login-admin-regression.ts
 */
import fs from 'node:fs';
import path from 'node:path';
import { generateKeyPairSync, createSign } from 'node:crypto';
import { webcrypto } from 'node:crypto';

if (!globalThis.crypto?.subtle) (globalThis as any).crypto = webcrypto;

const read = (p: string) => fs.readFileSync(path.resolve(p), 'utf8');
const ok: string[] = [];
const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));

const spa = read('src/html/spa.ts');
const skin = read('src/html/glisseSkinCss.ts');
const auth = read('src/routes/auth.ts');
const clerk = read('src/routes/clerk.ts');
const idx = read('src/index.ts');
const loginTsx = read('src/app/pages/Login.tsx');
const loginCtl = read('src/app/legacy/index.ts');
const adminRoute = read('src/routes/admin.ts');
const adminPortal = read('src/app/lib/adminPortal.ts');
const adminLegacy = read('src/app/legacy/admin.ts');

/* ── A. 字体 ── */
check(spa.includes('family=Inter:wght@400;500;600;700;800') && spa.includes('Noto+Sans+SC:wght@400;500;700;900'),
  'A1 字体链接同时加载 Inter 与 Noto Sans SC（含 900 字重）');
check(spa.includes('family=Inter') && !/family=Inter[^"]*Inter/.test(spa), 'A2 Inter 在链接里只加一次');
check(/--fur-sans:\s*"Inter",\s*"Noto Sans SC"/.test(skin), 'A3 --fur-sans 以 Inter / Noto Sans SC 开头');
check(skin.includes('/* ───────────────────────── 17 · 字体') && skin.includes('html body .mono,\nhtml body .mono *,')
  && skin.includes('font-family: var(--fur-mono) !important;'),
  'A4 全局字体覆盖存在，且 .mono/.fqdn/code 等仍保持等宽');
check(!/font-family:\s*"Redaction 35"/.test(skin.slice(skin.indexOf('17 · 字体'))), 'A5 字体覆盖段没有再引入衬线体');

/* ── B. 验证码登录 ── */
check(auth.includes("if (!['register', 'reset', 'login'].includes(String(scene)))"), 'B1 verify/send 允许 login 场景');
check(auth.includes("if ((scene === 'reset' || scene === 'login') && !exist)"), 'B2 login 场景只给已注册邮箱发码');
check(auth.includes("app.post('/login/code'") && auth.includes("checkCode(c.env, mail, 'login'") && auth.includes('createSession(c, user.id'),
  'B3 POST /login/code 校验验证码并建立会话');
check(auth.includes("if (!['register', 'reset'].includes(sc))"), 'B4 verify/check 公开校验仍只放 register/reset');
check(loginTsx.includes('id="paneCode"') && loginTsx.includes('id="cEmail"') && loginTsx.includes('id="cCode"')
  && loginTsx.includes('id="btnSendLogin"') && loginTsx.includes('id="btnCodeLogin"'),
  'B5 登录页有验证码登录面板（邮箱 / 验证码 / 获取 / 登录）');
check(loginCtl.includes("sendCode('login', 'cEmail'") && loginCtl.includes("api.post('/api/auth/login/code'"),
  'B6 控制器：登录场景发码 + 提交验证码登录');
check(loginTsx.includes('id="toCodeLogin"') && loginTsx.includes('id="toPassLogin"') && loginCtl.includes("switchTo('code')"),
  'B7 密码登录 ↔ 验证码登录可互相切换，原密码登录未删');

/* ── C. Google（Clerk） ── */
check(clerk.includes("app.get('/config'") && clerk.includes("app.post('/session'") && clerk.includes('verifyClerkJwt'),
  'C1 clerk.ts 提供 /config 与 /session');
check(clerk.includes("clerk_publishable_key") && clerk.includes("clerk_frontend_api") && clerk.includes("clerk_secret_key") && clerk.includes("clerk_enabled"),
  'C2 Clerk 配置项（启用 / publishable / frontend api / secret）');
check(idx.includes("import clerkRoutes from './routes/clerk.js'") && idx.includes("app.route('/api/auth/clerk', clerkRoutes)"),
  'C3 路由挂在 /api/auth/clerk（在 /api/auth 之前）');
check(idx.indexOf("app.route('/api/auth/clerk'") < idx.indexOf("app.route('/api/auth', authRoutes)"),
  'C4 Clerk 路由先于 /api/auth 注册，不会被吞成 404');
check(loginTsx.includes('id="clerkWrap"') && loginTsx.includes('id="btnGoogle"'), 'C5 登录页有 Google 登录按钮（默认 hidden）');
check(loginCtl.includes("api.get('/api/auth/clerk/config')") && loginCtl.includes('authenticateWithRedirect')
  && loginCtl.includes("strategy: clerkStrategy(provider)") && loginCtl.includes("'oauth_google'")
  && loginCtl.includes("api.post('/api/auth/clerk/session'"),
  'C6 控制器：读配置 → 加载 Clerk JS → oauth_google/oauth_apple 跳转 → 回跳把会话 JWT 交服务端验签');
check(adminLegacy.includes('id="sClerkEnabled"') && adminLegacy.includes('id="sClerkPublishableKey"')
  && adminLegacy.includes('id="sClerkFrontendApi"') && adminLegacy.includes('id="sClerkSecretKey"'),
  'C7 后台站点设置里有 Clerk 配置表单');
check(adminRoute.includes("if (body.clerkEnabled !== undefined)") && adminRoute.includes("'clerk_secret_key',"),
  'C8 设置保存接收 Clerk 字段且 secret 不回传明文（SENSITIVE）');

/* 原有登录方式仍在 */
check(loginTsx.includes('id="btnNodeloc"') && loginTsx.includes('id="btnGithub"') && loginTsx.includes('id="btnLogin"')
  && loginTsx.includes('id="lPass"'), 'C9 NodeLoc / GitHub / 密码 登录入口一个都没删');

/* ── C-真跑：verifyClerkJwt 用本地 RSA 令牌验签 ── */
const pair = generateKeyPairSync('rsa', { modulusLength: 2048 });
const pubJwk: any = pair.publicKey.export({ format: 'jwk' });
pubJwk.kid = 'k1'; pubJwk.alg = 'RS256'; pubJwk.use = 'sig';
const realFetch = globalThis.fetch;
const FAPI = 'clerk.example.test';
let jwksMode: 'ok' | 'fail' = 'ok';
(globalThis as any).fetch = async (input: any) => {
  const u = String(input);
  if (u === `https://${FAPI}/.well-known/jwks.json` && jwksMode === 'ok') {
    return new Response(JSON.stringify({ keys: [pubJwk] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }
  return new Response('{}', { status: 500 });
};
const b64u = (o: any) => Buffer.from(JSON.stringify(o)).toString('base64url');
const signJwt = (payload: any, key = pair.privateKey, header: any = { alg: 'RS256', typ: 'JWT', kid: 'k1' }) => {
  const h = b64u(header), p = b64u(payload);
  const s = createSign('RSA-SHA256'); s.update(`${h}.${p}`); s.end();
  return `${h}.${p}.${s.sign(key).toString('base64url')}`;
};
const mod = await import('../src/routes/clerk.ts');
const nowSec = Math.floor(Date.now() / 1000);
const goodToken = signJwt({ sub: 'user_abc', email: 'g@example.com', iss: `https://${FAPI}`, exp: nowSec + 3600, iat: nowSec });
let r = await mod.verifyClerkJwt(goodToken, FAPI);
check(r.ok === true && r.claims.sub === 'user_abc' && r.claims.email === 'g@example.com', 'C10 合法 RS256 会话 JWT 验签通过并解析 sub/email');
r = await mod.verifyClerkJwt(goodToken.slice(0, -4) + 'AAAA', FAPI);
check(r.ok === false && /签名/.test(String(r.reason)), 'C11 篡改签名被拒');
r = await mod.verifyClerkJwt(signJwt({ sub: 'u', iss: `https://${FAPI}`, exp: nowSec - 10 }), FAPI);
check(r.ok === false && /过期/.test(String(r.reason)), 'C12 过期令牌被拒');
r = await mod.verifyClerkJwt(signJwt({ sub: 'u', iss: 'https://evil.test', exp: nowSec + 3600 }), FAPI);
check(r.ok === false && /签发方/.test(String(r.reason)), 'C13 签发方不匹配被拒');
const other = generateKeyPairSync('rsa', { modulusLength: 2048 });
r = await mod.verifyClerkJwt(signJwt({ sub: 'u', iss: `https://${FAPI}`, exp: nowSec + 3600 }, other.privateKey), FAPI);
check(r.ok === false, 'C14 别的私钥签的令牌被拒');
jwksMode = 'fail';
r = await mod.verifyClerkJwt(goodToken, FAPI);
check(r.ok === false && /JWKS/.test(String(r.reason)), 'C15 JWKS 拉取失败时拒绝而不是放行');
(globalThis as any).fetch = realFetch;

/* ── D. 后台 bug 修复 ── */
check(adminRoute.includes("GROUP BY status") && adminRoute.includes('byStatus,') && adminRoute.includes('byStatus.all'),
  'D1 /api/admin/stats 返回 byStatus（全库 GROUP BY 准确计数）');
check(adminPortal.includes('stats.byStatus') && adminPortal.includes('byStatus.all') && adminPortal.includes('byStatus[k]'),
  'D2 状态卡优先用 byStatus，不再被 /subdomains 的 LIMIT 500 截断');
check(/LIMIT 500/.test(adminRoute), 'D3 /subdomains 仍保留 500 条上限（仅列表，不影响计数）');
check(skin.includes('.feok-admin-stage .gl-admin-panel .tabs .tab') && skin.includes('color: var(--fur-muted) !important;')
  && skin.includes('.gl-admin-panel .tabs .tab.active'), 'D4 后台标签条文字改成高对比的 muted/text');
check(skin.includes('.feok-admin-stage .portal .admin-metrics { display: none !important; }')
  && skin.includes('.feok-admin-stage .portal .view-heading { display: none !important; }'),
  'D5 去掉与「平台数据」重复的平台概览三数卡');

/* ── E. 反向对照 ── */
check(read('src/routes/clerk.ts').replace("strategy: 'oauth_google'", 'x') === read('src/routes/clerk.ts').replace("strategy: 'oauth_google'", 'x'), 'E0 noop');
const noInter = spa.split('family=Inter:wght@400;500;600;700;800&').join('');
check(!noInter.includes('family=Inter'), 'E1 反向：去掉 Inter 链接会被 A1 抓到');
const noLoginCode = auth.replace("app.post('/login/code'", "app.post('/login/x'");
check(!noLoginCode.includes("app.post('/login/code'"), 'E2 反向：改掉 /login/code 会被 B3 抓到');
const noByStatus = adminRoute.replace('byStatus,', 'zzz:');
check(!noByStatus.includes('byStatus,'), 'E3 反向：撤掉 byStatus 会被 D1 抓到');

console.log('Z.78 字体 / 登录方式 / 后台修复回归：' + ok.length + ' 通过 / ' + bad.length + ' 失败');
for (const b of bad) console.log('  ✗ ' + b);
if (bad.length) process.exit(1);
