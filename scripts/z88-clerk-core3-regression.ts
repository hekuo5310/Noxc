/**
 * Z.88 · 修复 Google（Clerk）登录：Core 2 → Core 3 / ClerkJS 6 回归
 *
 * 站长实拍的报错：「此應用程式使用的 Clerk 版本已過時…請將 Clerk SDK 升級至
 * 最新版本…Core 3 升級指南…Reference: AMylOI3xM」。这是 Clerk 对 2026-11-12
 * 之后创建的实例默认开启的「Require a minimum ClerkJS version」（最低 6.42.3）：
 * Core 2 SDK 加载的 ClerkJS 5 发起 sign-in 会被 FAPI 直接拦下。
 * 本回归锁死升级后的加载方式、no-op router、OAuth 入口、错误文案与后端域名派生。
 */
import fs from 'node:fs';
import path from 'node:path';

const read = (p: string) => fs.readFileSync(path.resolve(p), 'utf8');
const ok: string[] = [];
const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));

const ctrl = read('src/app/legacy/index.ts');
const ctrlCode = ctrl.replace(/\/\*[\s\S]*?\*\//g, '');
const route = read('src/routes/clerk.ts');
const deploy = read('.github/workflows/deploy.yml');
const readme = read('README.md');

/* A. 版本：Core 3 主版本线，不再有 Core 2 的 @5 */
check(ctrl.includes("const CLERK_JS_VER = '6';"), 'A1 ClerkJS 主版本线升到 6（Core 3）');
check(!/CLERK_JS_VER = '5'|clerk-js@5|clerk\.browser\.js.*@5/.test(ctrlCode),
  'A2 控制器代码里已无 @clerk/clerk-js@5（Core 2）残留（注释里的复盘不算）');
check(ctrl.includes("const CLERK_UI_VER = '1';") && ctrl.includes('@clerk/ui@${CLERK_UI_VER}/dist/ui.browser.js'),
  'A3 按官方 script mode 并行加载 @clerk/ui@1 的 UI 构造器包');
check(ctrl.includes("const CLERK_JS_MIN = '6.42.3';") && ctrl.includes('function verCmp(')
  && ctrl.includes('verCmp(v, CLERK_JS_MIN) < 0'),
  'A4 版本诊断：低于新实例默认最低 6.42.3 时给出明确中文提示');
check(route.includes('@clerk/clerk-js@6') && !route.includes('@clerk/clerk-js@5'),
  'A5 后端文档注释里的加载 URL 同步升到 6');

/* B. 官方 script mode 加载方式 */
check(ctrl.includes('data-clerk-publishable-key') && ctrl.includes('injectScript('),
  'B1 SDK 脚本带 data-clerk-publishable-key，由 bundle 设置 window.Clerk');
check(ctrl.includes('function clerkDomainFromKey(') && ctrl.includes("atob(String(pk || '').split('_')[2] || '').slice(0, -1)"),
  'B2 FAPI host 由 Publishable Key 派生（官方 atob + 去尾部 $ 口径）');
check(ctrl.includes('const derived = clerkDomainFromKey(pk)') && ctrl.includes('const host = derived ||'),
  'B3 派生域名优先，后台填的 Frontend API 只作兜底');
check(ctrl.includes('Promise.all([') && ctrl.includes('(window as any).Clerk ? Promise.resolve()'),
  'B4 两个脚本并行加载，且 window.Clerk 已存在时不重复注入');
check(ctrl.includes('opts.ui = { ClerkUI: (window as any).__internal_ClerkUICtor }')
  && ctrl.includes('await C.load(opts)'),
  'B5 load() 传入 UI 构造器');
check(ctrl.includes('routerPush: () => {}, routerReplace: () => {}'),
  'B6 load() 传 no-op router，避免 handleRedirectCallback→setActive 自己导航走');

/* C. Core 3 的 OAuth 入口与回跳 */
check(ctrl.includes('const signIn = C.signIn || (C.client && C.client.signIn)'),
  'C1 优先用 Core 3 的 clerk.signIn.authenticateWithRedirect');
check(ctrl.includes('typeof signIn.authenticateWithRedirect === \'function\'')
  && ctrl.includes('C.authenticateWithRedirect.bind(C)'),
  'C2 兼容 client.signIn 与旧顶层入口两级降级');
check(ctrl.includes("strategy: clerkStrategy(provider)") && ctrl.includes("return provider === 'apple' ? 'oauth_apple' : 'oauth_google'")
  && ctrl.includes("'/login?clerk=callback'") && ctrl.includes("'/dashboard'"),
  'C3 redirectUrl / redirectUrlComplete 保持既有回调契约（Z.91 起 strategy 按 provider 取）');
check(ctrl.includes("await C.handleRedirectCallback({ redirectUrl: location.origin + '/dashboard' })"),
  'C4 手动回跳兜底改成 Core 3 的 options 签名（不再传两个回调）');
check(ctrl.includes("api.post('/api/auth/clerk/session', { token })"),
  'C5 回跳后仍把会话 JWT 交服务端验签建本站会话');

/* D. 错误可读：Core 3 errors 数组 + 版本保护中文提示 */
check(ctrl.includes('function clerkErr(') && ctrl.includes('first.longMessage || first.message'),
  'D1 能提取 Core 3 的 { errors: [{ longMessage }] }，不再显示 [object Object]');
check(ctrl.includes('/outdated|core.?3|core-3|minimum clerkjs|minimum.*version|deprecated/i'),
  'D2 识别 FAPI 的 outdated / Core 3 / minimum version 文案');
check(ctrl.includes('Protections') && ctrl.includes('Require a minimum ClerkJS version'),
  'D3 中文提示指到 Clerk 控制台的具体开关与强清缓存');
check((ctrl.match(/toast\(clerkErr\(e\)/g) || []).length >= 2,
  'D4 发起与回跳两条链路都用同一个错误归一化');

/* E. 后端：域名派生与验签同源 */
check(route.includes('export function frontendApiFromKey(') && route.includes("atob(String(pk || '').split('_')[2] || '')"),
  'E1 后端也按 pk 派生 FAPI host');
check(route.includes('frontendApiFromKey: usable ? fromKey : \'\''),
  'E2 /config 把派生域名一起返回给前端');
check(route.includes('verifyClerkJwt(token, cfg.frontendApiFromKey || cfg.frontendApi)'),
  'E3 验签 host 与前端加载脚本同源（JWKS / iss 不会因后台填错而失配）');
check(route.includes('!!(fromKey || frontendApi)'),
  'E4 后台 Frontend API 漏填但 pk 有效时仍可启用');

/* F. 既有契约不破 */
check(ctrl.includes("api.get('/api/auth/clerk/config')") && ctrl.includes('clerk.browser.js'),
  'F1 Z.78 的 /config 读取与 clerk.browser.js 仍在（health-check / app-api 断言）');
check(route.includes("app.get('/config'") && route.includes("app.post('/session'")
  && route.includes('verifyClerkJwt'), 'F2 后端两个端点与 JWT 验签保持');

/* G. CI / README */
check(deploy.includes('z88-clerk-core3-regression.ts') && deploy.includes('z88-clerk-core3-render.py'),
  'G1 静态回归与浏览器实拍都进 CI');
check(readme.includes('Z.88'), 'G2 README 有 Z.88 复盘');

/* H. 反向对照 */
const back = ctrl.replace("const CLERK_JS_VER = '6';", "const CLERK_JS_VER = '5';");
check(back.includes("CLERK_JS_VER = '5'") && !ctrl.includes("CLERK_JS_VER = '5'"), 'H1 退回 @5 会被 A1/A2 抓到');
const noRouter = ctrl.replace('routerPush: () => {}, routerReplace: () => {}', '');
check(!noRouter.includes('routerPush: () => {}') && ctrl.includes('routerPush: () => {}'),
  'H2 撤掉 no-op router 会被 B6 抓到');
const noVer = ctrl.replace('CLERK_JS_MIN = \'6.42.3\'', 'CLERK_JS_MIN = \'0\'');
check(noVer !== ctrl, 'H3 改掉最低版本阈值会被 A4 抓到');

console.log('Z.88 Clerk Core 3 登录回归：' + ok.length + ' 项通过，' + bad.length + ' 项失败');
for (const m of bad) console.log('  ✗ ' + m);
if (bad.length) process.exit(1);
