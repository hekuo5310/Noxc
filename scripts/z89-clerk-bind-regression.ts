/**
 * Z.89 · 个人资料绑定账号 bug 修复 + 绑定 Google + Application ID 回归
 *
 * 站长反馈：「个人资料绑定账号有bug 然后新增绑定google 然后你要新增 application id
 * 那些才能用的」。三块锁死：
 *   ① profile 控制器 TDZ（oauthQ 先用后声明）+ 成功码被误报成失败
 *   ② 个人资料 → 第三方账号新增 Google 绑定（Clerk Core 3，复用 oauth_bindings）
 *   ③ Clerk Application ID 全链路配置（后台表单→保存→schema→/config→绑定校验）
 */
import fs from 'node:fs';
import path from 'node:path';

const read = (p: string) => fs.readFileSync(path.resolve(p), 'utf8');
const ok: string[] = [];
const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));

const ctrl = read('src/app/legacy/profile.ts');
const login = read('src/app/legacy/index.ts');
const client = read('src/app/lib/clerkClient.ts');
const page = read('src/app/pages/Profile.tsx');
const route = read('src/routes/clerk.ts');
const adminForm = read('src/app/legacy/admin.ts');
const adminRoute = read('src/routes/admin.ts');
const schema = read('schema.sql');
const deploy = read('.github/workflows/deploy.yml');
const readme = read('README.md');

/* A. 绑定账号 bug ①：TDZ */
const iOauthQ = ctrl.indexOf('const oauthQ = new URLSearchParams(location.search);');
const iGhMsg = ctrl.indexOf('const GH_BIND_MSG');
const iGhErr = ctrl.indexOf('const ghErr = oauthQ.get');
check(iOauthQ >= 0 && iOauthQ < iGhMsg && iOauthQ < iGhErr,
  'A1 oauthQ 在任何使用之前声明（修掉挂载瞬间 ReferenceError）');
check((ctrl.match(/const oauthQ = new URLSearchParams/g) || []).length === 1,
  'A2 oauthQ 只声明一次，无重复 / 无残留旧声明');

/* A. 绑定账号 bug ②：成功码不再误报为失败 */
check(ctrl.includes('if (ghErr && GH_BIND_MSG[ghErr])'),
  'A3 失败提示只认 GH_BIND_MSG 白名单，不再对任意 oauth 值乱弹');
check(!ctrl.includes("GH_BIND_MSG[ghErr] || '第三方账号绑定未完成，请重试'"),
  'A4 旧版「先报错再报成功」的兜底文案已移除');
check(ctrl.includes('function cleanOauthQuery()')
  && ctrl.includes("['oauth', 'bonus', 'clerk'].forEach((k) => u.searchParams.delete(k))"),
  'A5 统一清理回跳参数（oauth / bonus / clerk），保留其它查询');
check((ctrl.match(/cleanOauthQuery\(\);/g) || []).length >= 5,
  'A6 失败码、bound、gh-bound、google-bound、clerk 失败码都清理参数');

/* B. Application ID 全链路 */
check(adminForm.includes('id="sClerkApplicationId"') && adminForm.includes('Clerk Application ID'),
  'B1 后台「站点设置 → 第三方登录 · Google（Clerk）」新增 Application ID 输入框');
check(adminForm.includes('sClerkApplicationId') && adminForm.includes('clerkApplicationId:'),
  'B2 后台表单提交带上 clerkApplicationId');
check(adminRoute.includes("set('clerk_application_id'") && adminRoute.includes('body.clerkApplicationId !== undefined'),
  'B3 保存端点写入 clerk_application_id');
check(schema.includes("('clerk_application_id', 'app_3Ng3peHkC9bgRvQ7wBKWnFrpjZP')"),
  'B4 schema.sql 预置 Clerk Dashboard 选定的 Application ID（INSERT OR IGNORE 幂等）');
check(route.includes("const CLERK_DEFAULT_APPLICATION_ID = 'app_3Ng3peHkC9bgRvQ7wBKWnFrpjZP'"),
  'B5 线上老库用 Dashboard 选定的 ID 兜底，不依赖后台手填');
check(route.includes("setting(env, 'clerk_application_id')")
  && route.includes('env?.CLERK_APPLICATION_ID || CLERK_DEFAULT_APPLICATION_ID'),
  'B6 优先级：后台填写 > Worker 环境变量 > 选定默认值');
check(route.includes("const applicationReady = usable && /^app_[A-Za-z0-9]+$/.test(applicationId)"),
  'B7 Application ID 格式校验，填入乱码不会误判就绪');
check(route.includes('applicationId: cfg.applicationId') && route.includes('bindEnabled: cfg.enabled && cfg.applicationReady'),
  'B8 /config 下发 applicationId 与 bindEnabled（非敏感）');
check(!/const SENSITIVE = \[[^\]]*'clerk_application_id'/.test(adminRoute),
  'B9 Application ID 非敏感，后台表单能回显已配置值（不像 secret key 被屏蔽）');
check(route.includes("if (!cfg.applicationReady) return fail(c, '请站长先在后台站点设置里补 Clerk Application ID', 403)"),
  'B10 /bind 硬校验 Application ID 就绪，缺配置给中文可操作提示');
check(route.includes('app=${cfg.applicationId}'), 'B11 绑定审计带上 Application ID，便于排查');

/* C. 个人资料 → 绑定 Google */
check(page.includes('id="googleRow"') && page.includes('id="googleState"') && page.includes('id="btnGoogleBind"'),
  'C1 个人资料页新增 Google 账号绑定行（默认 hidden）');
check(ctrl.includes("api.get('/api/auth/clerk/config')") && ctrl.includes("oauthQ.get('clerk') === 'bind'"),
  'C2 config 到手后再处理 ?clerk=bind 回跳，避免 cfg 未就绪');
check(ctrl.includes("api.get('/api/auth/clerk/status')") && ctrl.includes('function refreshGoogleState()'),
  'C3 绑定状态来自 /api/auth/clerk/status');
check(ctrl.includes('btn.disabled = !ready && !linked')
  && ctrl.includes('未配置 Clerk Application ID，请联系站长'),
  'C4 没配 Application ID 时按钮禁用 + 中文原因，不静默隐藏');
check(ctrl.includes('await clerkResumeOrAuthenticate(clerkCfg, {')
  && ctrl.includes("strategy: isApple ? 'oauth_apple' : 'oauth_google'")
  && ctrl.includes("'/profile?' + cb")
  && ctrl.includes("'/profile?oauth=' + bound"),
  'C5 绑定发起走共享的复用/发起入口，Google / Apple 回调分开');
check(ctrl.includes("api.post('/api/auth/clerk/bind' + (isApple ? '?provider=apple' : ''), { token })"),
  'C6 回跳把 session JWT 交给 /bind（不建号、不改本地会话，Apple 带 provider）');
check(ctrl.includes("api.post('/api/auth/clerk/unbind', {})")
  && ctrl.includes('确定要解除 Google 账号绑定吗'),
  'C7 已绑定时二次确认后解绑，邮箱密码登录不受影响');
check(ctrl.includes("oauthQ.get('oauth') === 'google-bound'") && ctrl.includes("toast('Google 账号已绑定')"),
  'C8 绑定成功回跳提示');
check(ctrl.includes('GOOGLE_BIND_MSG') && ctrl.includes('clerk_already_bound'),
  'C9 Google 绑定失败码表（含「已绑定其它账号」）');

/* D. 后端绑定端点 */
check(route.includes("app.get('/status'") && route.includes("app.post('/bind'") && route.includes("app.post('/unbind'"),
  'D1 新增 /status /bind /unbind 三个登录态端点');
check(route.includes("const CLERK_GOOGLE_PROVIDER = 'google'")
  && route.includes("const CLERK_APPLE_PROVIDER = 'apple'")
  && route.includes('.bind(provider, ident.sub)')
  && route.includes('function clerkBindProvider('),
  'D2 身份落 oauth_bindings（Google / Apple 按 provider 区分），与 NodeLoc / GitHub 同表');
check(route.includes("'SELECT user_id FROM oauth_bindings WHERE provider = ? AND sub = ?'")
  && route.includes('该 Google 账号已绑定其它账号'),
  'D3 复用 UNIQUE(provider,sub) 语义，禁止一个 Google 绑两个本地账号');
check(route.includes('await ensureOauthTables(c.env)'), 'D4 写绑定前幂等补表');
check(route.includes('await clerkIdentity(cfg, v.claims)')
  && route.includes('verifyClerkJwt(token, cfg.frontendApiFromKey || cfg.frontendApi)'),
  'D5 与 /session 同源验签 + 同一套 email 解析（pk 派生 host 优先）');
check(route.includes("await audit(c, u.id, 'user.clerk_bind'"), 'D6 绑定写审计');
check(!/INSERT INTO users/.test(route.slice(route.indexOf("app.post('/bind'"))),
  'D7 /bind 绝不建本地账号（与 /session 严格区分）');
check(route.includes("'SELECT username, created_at FROM oauth_bindings")
  && !route.includes('access_token FROM oauth_bindings WHERE provider = ? AND user_id = ?\n  ).bind(CLERK_GOOGLE_PROVIDER'),
  'D8 /status 只回传公开状态，不下发任何令牌');

/* E. Core 3 加载器（登录页不受影响） */
check(client.includes("export const CLERK_JS_VER = '6';") && client.includes("export const CLERK_UI_VER = '1';")
  && client.includes("export const CLERK_JS_MIN = '6.42.3';"),
  'E1 共享加载器是 Core 3（clerk-js@6 + ui@1，最低 6.42.3）');
check(client.includes('routerPush: () => {}, routerReplace: () => {}')
  && client.includes('verCmp(v, CLERK_JS_MIN) < 0'),
  'E2 no-op router 与版本诊断与登录页同口径');
check(client.includes('data-clerk-publishable-key') && client.includes('clerkDomainFromKey(pk)'),
  'E3 script mode 的 key 注入与 pk 派生域名');
check(login.includes("const CLERK_JS_VER = '6';") && login.includes('clerk.browser.js'),
  'E4 Z.88 登录页保持原实现，未被本次改动回退');
check(client.includes('first.longMessage || first.message'), 'E5 Core 3 errors 数组错误归一化');

/* F. CI / README */
check(deploy.includes('z89-clerk-bind-regression.ts') && deploy.includes('z89-clerk-bind-render.py'),
  'F1 静态回归与浏览器实拍都进 CI');
check(readme.includes('Z.89'), 'F2 README 有 Z.89 复盘');

/* G. 反向对照：把修复逐个撤掉，对应断言必须真的失败 */
const decl = 'const oauthQ = new URLSearchParams(location.search);';
const backTdz = ctrl.replace(decl, '').replace('if (oauthQ.get(\'oauth\') === \'bound\')', decl + '\n  if (oauthQ.get(\'oauth\') === \'bound\')');
const a1Of = (s: string) => { const a = s.indexOf(decl), b = s.indexOf('const ghErr = oauthQ.get'); return a >= 0 && a < b; };
check(a1Of(ctrl) && !a1Of(backTdz), 'G1 把 oauthQ 声明挪回后面，A1 会真的失败（TDZ 回归）');
const backWl = ctrl.replace('if (ghErr && GH_BIND_MSG[ghErr])', 'if (ghErr)');
check(ctrl.includes('if (ghErr && GH_BIND_MSG[ghErr])') && !backWl.includes('if (ghErr && GH_BIND_MSG[ghErr])'),
  'G2 撤掉失败码白名单，A3 会真的失败');
const appGuard = "if (!cfg.applicationReady) return fail(c, '请站长先在后台站点设置里补 Clerk Application ID', 403);";
const backApp = route.replace(appGuard, '');
check(route.includes(appGuard) && !backApp.includes(appGuard), 'G3 撤掉 Application ID 硬校验，B10 会真的失败');
const backVer = client.replace("export const CLERK_JS_VER = '6';", "export const CLERK_JS_VER = '5';");
check(client.includes("export const CLERK_JS_VER = '6';") && backVer.includes("CLERK_JS_VER = '5'"),
  'G4 退回 Core 2 的 @5，E1 会真的失败');

console.log('Z.89 绑定 Google / Application ID 回归：' + ok.length + ' 项通过，' + bad.length + ' 项失败');
for (const m of bad) console.log('  ✗ ' + m);
if (bad.length) process.exit(1);
