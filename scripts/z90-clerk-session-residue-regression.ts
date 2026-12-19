/**
 * Z.90 · 修「退出帐号再次使用 Google 登录 → You're already signed in」
 *
 * 根因：本站登出只清自己的 sh_session Cookie，Clerk Frontend API 的 session
 * 还在；再次点 Google 时 Core 3 的 authenticateWithRedirect 发现实例已登录
 * 就抛 "You're already signed in"。
 *
 * 修法：每次**发起** OAuth 前清残留 Clerk 会话（signOut + redirectUrl），
 * 并给 already-signed-in 做一次「再清再重试」兜底；回跳 /finish 路径绝不
 * 调用 signOut，否则刚拿到的 session 会被自己清掉。绑定链路走同一个共享
 * 函数，自动覆盖。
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
const deploy = read('.github/workflows/deploy.yml');
const readme = read('README.md');

/* A. 共享工具 */
check(client.includes('export function clerkIsAlreadySignedInError(')
  && /already\.\?signed\.\?in\|already\.\?logged\.\?in/i.test(client),
  'A1 识别 Core 3 的 already signed in 错误（message 与 code 两种形态）');
check(client.includes('export function clerkIsSignedIn(')
  && client.includes('C.isSignedIn === true') && client.includes('C.client?.sessions'),
  'A2 会话检测覆盖 isSignedIn / session / client.sessions');
check(client.includes('export async function clerkSignOutIfSignedIn(')
  && client.includes('await C.signOut({ redirectUrl: location.href })')
  && client.includes('else if (typeof C.client?.signOut'),
  'A3 signOut 带 redirectUrl、兼容 client.signOut，且完成后复核');
check(client.includes('return !clerkIsSignedIn(C);'), 'A4 signOut 返回是否真的清干净');

/* B. 共享 OAuth 发起：先清 + 一次重试 */
check(client.includes('await clerkSignOutIfSignedIn(C);'), 'B1 共享发起前先清残留会话');
check(client.includes('if (!clerkIsAlreadySignedInError(e)) throw e;')
  && client.includes('await clerkSignOutIfSignedIn(C);\n    await fn(opts);'),
  'B2 仍报 already signed in 时再清一次并重试一次，其它错误原样抛');
const bClientFn = client.slice(client.indexOf('export async function clerkAuthenticateWithRedirect'));
check(bClientFn.includes('await clerkSignOutIfSignedIn(C);')
  && bClientFn.indexOf('await clerkSignOutIfSignedIn(C);') < bClientFn.indexOf('await fn(opts);'),
  'B3 清理发生在 fn(opts) 之前');

/* C. 登录页（Z.88 内联段）同步覆盖 */
check(login.includes("import { clerkSignOutIfSignedIn, clerkIsAlreadySignedInError } from '../lib/clerkClient';"),
  'C1 登录页引入共享清理工具');
const bStart = login.slice(login.indexOf('async function startClerkGoogle'),
  login.indexOf('async function finishClerkCallback'));
check(bStart.includes('await clerkSignOutIfSignedIn(C);')
  && bStart.indexOf('await clerkSignOutIfSignedIn(C);') < bStart.indexOf('await fn(opts);'),
  'C2 startClerkGoogle 发起前清残留会话');
check(bStart.includes('if (!clerkIsAlreadySignedInError(e)) throw e;'),
  'C3 startClerkGoogle 有一轮 only-already-signed-in 重试');
const bFinish = login.slice(login.indexOf('async function finishClerkCallback'),
  login.indexOf("api.get('/api/auth/clerk/config')"));
check(!bFinish.includes('clerkSignOutIfSignedIn'),
  'C4 回跳 finishClerkCallback 绝不 signOut（否则刚拿到的 session 被自己清掉）');
check(bFinish.includes("api.post('/api/auth/clerk/session', { token })"),
  'C5 回跳仍把 JWT 交服务端验签');

/* D. 中文兜底与绑定链路 */
check(login.includes('Clerk 会话残留') && client.includes('Clerk 会话残留'),
  'D1 两处 clerkErr 都把英文报错转成中文可操作提示');
check(client.includes('clerkIsAlreadySignedInError(e)') && login.includes('clerkIsAlreadySignedInError(e)'),
  'D2 错误识别走同一套判定，不重复堆正则');
check(profile.includes('await clerkAuthenticateWithRedirect(clerkCfg, {'),
  'D3 个人资料绑定 Google 走共享发起函数，自动获得清理与重试');

/* E. 既有契约不破 */
check(login.includes("const CLERK_JS_VER = '6';") && login.includes('clerk.browser.js'),
  'E1 Z.88 Core 3 加载方式未回退');
check(client.includes('routerPush: () => {}, routerReplace: () => {}'),
  'E2 no-op router 保留（signOut 不会卸载当前页）');
check(login.includes("strategy: 'oauth_google'") && login.includes("'/login?clerk=callback'"),
  'E3 登录回调参数不变');
check(client.includes('data-clerk-publishable-key') && client.includes('clerkDomainFromKey(pk)'),
  'E4 pk 派生域名与 script mode key 注入不变');

/* F. CI / README */
check(deploy.includes('z90-clerk-session-residue-regression.ts')
  && deploy.includes('z90-clerk-session-residue-render.py'),
  'F1 静态回归与浏览器实拍都进 CI');
check(readme.includes('Z.90'), 'F2 README 有 Z.90 复盘');

/* G. 反向对照 */
const backClient = client.replace(/await clerkSignOutIfSignedIn\(C\);/g, '');
check(client.includes('await clerkSignOutIfSignedIn(C);') && !backClient.includes('await clerkSignOutIfSignedIn(C);'),
  'G1 撤掉共享清理，B1 会真的失败');
const backLogin = login.replace(/await clerkSignOutIfSignedIn\(C\);/g, '');
check(login.includes('await clerkSignOutIfSignedIn(C);') && !backLogin.includes('await clerkSignOutIfSignedIn(C);'),
  'G2 撤掉登录页清理，C2 会真的失败');
const backErr = client.replace(/clerkIsAlreadySignedInError\(e\)/g, 'false');
check(client.includes('clerkIsAlreadySignedInError(e)') && !backErr.includes('clerkIsAlreadySignedInError(e)'),
  'G3 撤掉错误识别，B2 会真的失败');
const backRetry = client.replace('await clerkSignOutIfSignedIn(C);\n    await fn(opts);', 'throw e;');
check(client.includes('await clerkSignOutIfSignedIn(C);\n    await fn(opts);') && !backRetry.includes('await clerkSignOutIfSignedIn(C);\n    await fn(opts);'),
  'G4 撤掉重试分支，B2 会真的失败');

console.log('Z.90 Clerk 残留会话回归：' + ok.length + ' 项通过，' + bad.length + ' 项失败');
for (const m of bad) console.log('  ✗ ' + m);
if (bad.length) process.exit(1);
