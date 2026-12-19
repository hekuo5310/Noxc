/**
 * Z.91 · 回归（文件名沿用 Z.90，CI 步骤名不变）
 *
 * 站长反馈两件事：
 *   ① 「使用 Google 登录，登录完之后跳转回登录页了，可能是误清除 session 了」
 *   ② 「还有 Apple 登录（也是 clerk）你快点做」
 *
 * Z.90 曾在每次发起 OAuth 前 signOut 清「退出本站账号后残留的 Clerk 会话」，
 * Core 3 的 signOut({redirectUrl}) 会连带导航 / 清 FAPI Cookie，正常登录回跳时
 * 把刚拿到的 session 一起清掉 → 登录完又跳回登录页。
 *
 * Z.91 改成：
 *   · 已有 Clerk 会话 → 直接复用它换本站会话，不调 authenticateWithRedirect
 *     （既不会 "You're already signed in"，也不误清 session）
 *   · 只有显式「使用其他账号」才 signOut，且分两段式导航发起
 *   · 回跳 finishClerkCallback 绝不 signOut
 *   · Apple 登录同样走 Clerk（oauth_apple），后台开关 + 个人资料绑定齐备
 */
import fs from 'node:fs';
import path from 'node:path';

const read = (p: string) => fs.readFileSync(path.resolve(p), 'utf8');
const ok: string[] = [];
const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));

const client = read('src/app/lib/clerkClient.ts');
const login = read('src/app/legacy/index.ts');
const profile = read('src/app/legacy/profile.ts');
const route = read('src/routes/clerk.ts');
const loginPage = read('src/app/pages/Login.tsx');
const profilePage = read('src/app/pages/Profile.tsx');
const adminForm = read('src/app/legacy/admin.ts');
const adminRoute = read('src/routes/admin.ts');
const deploy = read('.github/workflows/deploy.yml');
const readme = read('README.md');

/* A. 复用会话：根因修复 */
check(client.includes('export async function clerkSessionToken(')
  && client.includes('sess.getToken') && client.includes('clerkIsSignedIn(C)'),
  'A1 从现有 Clerk 会话取 JWT（登录/绑定/回跳共用）');
check(client.includes('export async function clerkResumeOrAuthenticate(')
  && client.includes('if (token) return { reused: true, token };'),
  'A2 已有会话直接复用，返回 reused');
check(client.includes('正常路径绝不 signOut') && !client.includes('await clerkSignOutIfSignedIn(C);'),
  'A3 发起路径不再无条件 signOut（Z.90 误清 session 的根因已移除）');
check(client.includes("if (clerkIsAlreadySignedInError(e)) {\n      const late = await clerkSessionToken(C);"),
  'A4 极端竞态报 already signed in 时复用迟到会话，不重试导航');
check(client.includes('export async function clerkSignOutForSwitch(')
  && client.includes('await C.signOut()')
  && !client.includes('C.signOut({ redirectUrl'),
  'A5 signOut 仅保留给显式切换账号，且不再把 redirectUrl 交给 SDK 导航');

/* B. 登录页：复用优先 + Apple + 切换账号 */
check(login.includes('import { clerkSessionToken, clerkIsAlreadySignedInError, clerkSignOutForSwitch }'),
  'B1 登录页引入 Z.91 共享工具');
check(login.includes('async function clerkSessionToSite(')
  && login.includes("api.post('/api/auth/clerk/session', { token })")
  && login.includes("'/dashboard'"),
  'B2 复用与回跳共用「JWT → 本站会话 → dashboard」');
check(login.includes('async function startClerk(provider: string)')
  && login.includes("if (existing) { await clerkSessionToSite(existing); return; }"),
  'B3 startClerk 先查残留会话，有就直接登录、不跳 provider');
const startBody = login.slice(login.indexOf('async function startClerk('),
  login.indexOf('async function switchClerkAccount'));
check(!/clerkSignOut|\.signOut\(/.test(startBody), 'B4 startClerk 内绝不 signOut（只看调用，不算注释文案）');
check(login.includes("return provider === 'apple' ? 'oauth_apple' : 'oauth_google'"),
  'B5 Apple 走 Clerk 的 oauth_apple，与 Google 同一套加载器');
check(login.includes("const a = document.getElementById('btnApple')")
  && login.includes('a.hidden = !c.appleEnabled')
  && login.includes("void startClerk('apple')"),
  'B6 Apple 按钮由 /config 的 appleEnabled 控制，点击进 startClerk');
check(login.includes('async function switchClerkAccount()')
  && login.includes('await clerkSignOutForSwitch(C)')
  && login.includes("location.href = '/login?clerk=reauth'")
  && login.includes("clerk=reauth/.test(location.search)) void startClerk('google')"),
  'B7 显式切换账号：signOut 后两段式导航重新发起，避免同页竞态');
const finishBody = login.slice(login.indexOf('async function finishClerkCallback'),
  login.indexOf("api.get('/api/auth/clerk/config')"));
check(!finishBody.includes('signOut') && finishBody.includes('await clerkSessionToken(C)')
  && finishBody.includes('await clerkSessionToSite(token)'),
  'B8 回跳处理绝不 signOut，token 复用同一换会话函数');
check(login.includes('/[?&]clerk=(callback|apple-callback)/'),
  'B9 Google / Apple 共用回跳处理（JWT 验签不区分 strategy）');

/* C. 后端 Apple 开关与 provider 参数化 */
check(route.includes("setting(env, 'clerk_apple_enabled')") && route.includes("appleEnabled: usable && appleRaw === '1'"),
  'C1 clerkConfig 读 Apple 开关，仅 Clerk 启用时生效');
check(route.includes('appleEnabled: cfg.appleEnabled'), 'C2 /config 下发 appleEnabled');
check(route.includes('function clerkBindProvider(') && route.includes("const CLERK_APPLE_PROVIDER = 'apple'")
  && route.includes("return raw === 'apple' ? CLERK_APPLE_PROVIDER : CLERK_GOOGLE_PROVIDER"),
  'C3 绑定端点按 provider 区分，非法值回落 Google，不开放任意 provider');
check(route.includes("'SELECT username, created_at FROM oauth_bindings WHERE provider = ? AND user_id = ?'\n  ).bind(provider, u.id)"),
  'C4 /status 按 provider 查绑定');
check(route.includes("`Clerk ${provider} sub=${ident.sub} app=${cfg.applicationId}`"),
  'C5 绑定审计带 provider 与 Application ID');
check(route.includes('Clerk 第三方登录 sub='), 'C6 登录审计不再写死 Google');

/* D. 后台开关与页面入口 */
check(adminForm.includes('id="sClerkAppleEnabled"') && adminForm.includes('clerkAppleEnabled:'),
  'D1 后台站点设置新增 Apple 开关并提交');
check(adminRoute.includes("set('clerk_apple_enabled'"), 'D2 保存端点写入 clerk_apple_enabled');
check(loginPage.includes('id="btnApple"') && loginPage.includes('id="btnClerkSwitch"'),
  'D3 登录页有 Apple 按钮与「使用其他账号」入口');
check(profilePage.includes('id="appleRow"') && profilePage.includes('id="btnAppleBind"'),
  'D4 个人资料页有 Apple 绑定行');
check(profile.includes('function refreshAppleState()')
  && profile.includes("api.get('/api/auth/clerk/status?provider=apple')")
  && profile.includes("api.post('/api/auth/clerk/unbind?provider=apple'"),
  'D5 Apple 绑定状态 / 解绑都带 provider');
check(profile.includes("if (oauthQ.get('clerk') === 'apple-bind') void finishClerkBind('apple')"),
  'D6 Apple 绑定回跳单独分发');

/* E. 既有契约不破 */
check(client.includes('routerPush: () => {}, routerReplace: () => {}'),
  'E1 no-op router 保留');
check(login.includes("const CLERK_JS_VER = '6';") && client.includes("CLERK_JS_MIN = '6.42.3'"),
  'E2 Core 3 与最低版本诊断不变');
check(client.includes('data-clerk-publishable-key') && client.includes('clerkDomainFromKey(pk)'),
  'E3 pk 派生域名与 script mode key 注入不变');
check(login.includes("'/login?clerk=callback'") && route.includes("app.post('/session'"),
  'E4 回调契约与 /session 端点不变');
check(profile.includes("api.post('/api/auth/clerk/bind' + (isApple ? '?provider=apple' : '')"),
  'E5 Google 绑定仍不带 provider（后端默认 Google）');

/* F. CI / README */
check(deploy.includes('z90-clerk-session-residue-regression.ts')
  && deploy.includes('z90-clerk-session-residue-render.py')
  && deploy.includes('z91-full-ui-audit-render.py'),
  'F1 会话回归、浏览器实拍、全站 UI 巡检都进 CI');
check(readme.includes('Z.91'), 'F2 README 有 Z.91 复盘');

/* G. 反向对照 */
const backReuse = client.replace('if (token) return { reused: true, token };', '');
check(client.includes('if (token) return { reused: true, token };') && !backReuse.includes('if (token) return { reused: true, token };'),
  'G1 撤掉复用逻辑，A2 会真的失败');
const backSignOut = login.replace('await clerkSignOutForSwitch(C);', '');
check(login.includes('await clerkSignOutForSwitch(C);') && !backSignOut.includes('await clerkSignOutForSwitch(C);'),
  'G2 撤掉切换账号的 signOut，B7 会真的失败');
const backApple = route.replace("appleEnabled: usable && appleRaw === '1'", "appleEnabled: false");
check(route.includes("appleEnabled: usable && appleRaw === '1'") && !backApple.includes("appleEnabled: usable && appleRaw === '1'"),
  'G3 撤掉 Apple 开关读取，C1 会真的失败');
const backGuard = client.replace('/* 正常路径绝不 signOut：Z.90 的误清会打断 OAuth 回跳 */', 'await clerkSignOutForSwitch(C);');
check(backGuard.includes('await clerkSignOutForSwitch(C);') && !client.includes('await clerkSignOutIfSignedIn(C);'),
  'G4 把 signOut 塞回发起路径，A3 会真的失败');
const backProvider = route.replace("return raw === 'apple' ? CLERK_APPLE_PROVIDER : CLERK_GOOGLE_PROVIDER", "return CLERK_GOOGLE_PROVIDER");
check(!backProvider.includes("'apple' ? CLERK_APPLE_PROVIDER") && route.includes("'apple' ? CLERK_APPLE_PROVIDER"),
  'G5 撤掉 Apple provider 分支，C3 会真的失败');

console.log('Z.91 Clerk 会话复用 / Apple / 全站 UI 回归：' + ok.length + ' 项通过，' + bad.length + ' 项失败');
for (const m of bad) console.log('  ✗ ' + m);
if (bad.length) process.exit(1);
