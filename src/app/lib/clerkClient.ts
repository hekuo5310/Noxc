/**
 * Z.89 · Clerk Core 3 浏览器加载器（登录页 / 个人资料页共用口径）
 * Z.91 · 「Google 登录完跳回登录页」修复 + Apple 登录
 *
 * 与 src/app/legacy/index.ts 的 Z.88 段同源：官方 script mode
 *   https://{fapi}/npm/@clerk/clerk-js@6/dist/clerk.browser.js
 * + https://{fapi}/npm/@clerk/ui@1/dist/ui.browser.js
 * SDK 脚本带 data-clerk-publishable-key → bundle 设置 window.Clerk 实例。
 *
 * 为什么个人资料页也要它：Z.89 新增「个人资料 → 绑定 Google」，绑定链路
 * 与登录链路一样要先让 ClerkJS 6 发起 OAuth，拿 session JWT 再交给本站验签。
 * Clerk 对 2026-11-12 之后创建的实例默认开启「Require a minimum ClerkJS
 * version」（最低 6.42.3），Core 2 的 @5 会被拦。
 *
 * no-op router 是必须的：Core 3 的 load() 内 handleRedirectCallback → setActive
 * 会自己导航，回跳页在 session 激活前就被卸载（"Sign-in did not finish"）。
 *
 * Z.90 曾在每次发起 OAuth 前调 signOut 清「退出本站账号后残留的 Clerk 会话」，
 * 但 Core 3 的 signOut({redirectUrl}) 会连带导航 / 清 FAPI Cookie，正常登录
 * 回跳时把刚拿到的 session 一起清掉 → 登录完又跳回登录页（Z.91 修复）。
 * 现在改成：**已有 Clerk 会话就复用它换本站会话**，根本不调
 * authenticateWithRedirect，既不会 "You're already signed in"，也不误清
 * session。只有用户显式点「使用其他账号」才 signOut，且分两段式导航发起。
 */
export const CLERK_JS_VER = '6';
export const CLERK_UI_VER = '1';
export const CLERK_JS_MIN = '6.42.3';

/** pk_test_<base64("xxx.clerk.accounts.dev$")> → xxx.clerk.accounts.dev */
export function clerkDomainFromKey(pk: string): string {
  try {
    const host = atob(String(pk || '').split('_')[2] || '').slice(0, -1).trim();
    return /^[a-z0-9.-]+$/i.test(host) && host.includes('.') ? host : '';
  } catch { return ''; }
}

export function verCmp(a: string, b: string): number {
  const x = String(a).split('.').map((n) => parseInt(n, 10) || 0);
  const y = String(b).split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); }
  return 0;
}

/** Core 3 的错误是 { errors: [{ longMessage, message, code }] }，不能只取 e.message */
export function clerkErr(e: any): string {
  const list = e?.errors || (Array.isArray(e?.clerkError?.errors) ? e.clerkError.errors : null);
  const first = Array.isArray(list) ? list[0] : null;
  const msg = String((first && (first.longMessage || first.message)) || e?.message || '');
  /* 本站自己的中文诊断（版本号具体、指引具体）原样保留，别被通用文案盖掉 */
  if (/版本过旧|版本保护拦截|Application ID|Clerk 会话/.test(msg)) return msg;
  if (clerkIsAlreadySignedInError(e)) {
    return 'Clerk 会话状态未同步：请点「使用其他账号」重新授权，或强清一次浏览器缓存与 Cookie';
  }
  if (/outdated|core.?3|core-3|minimum clerkjs|minimum.*version|deprecated/i.test(msg)) {
    return 'Clerk 版本保护拦截了本次登录：本站已升级 Core 3（ClerkJS 6）。若仍出现，请在 Clerk 控制台 → Protections 把「Require a minimum ClerkJS version」降到站点实际版本或临时关闭，并强清 CDN 缓存';
  }
  return msg || 'Google 登录发起失败';
}

/** Core 3 的 "You're already signed in" 可能藏在不同形态里 */
export function clerkIsAlreadySignedInError(e: any): boolean {
  const list = e?.errors || (Array.isArray(e?.clerkError?.errors) ? e.clerkError.errors : null);
  const first = Array.isArray(list) ? list[0] : null;
  const msg = String((first && (first.longMessage || first.message)) || e?.message || '');
  const code = String((first && first.code) || e?.code || '');
  return /already.?signed.?in|already.?logged.?in|already.?authenticated/i.test(msg)
    || /already_signed_in|already_signed|session_exists/i.test(code);
}

/** 当前 Clerk 实例是否还挂着登录态（本站登出不会清它） */
export function clerkIsSignedIn(C: any): boolean {
  if (!C) return false;
  if (C.isSignedIn === true) return true;
  const sess = C.session || (C.client && C.client.session);
  if (sess) return true;
  return Array.isArray(C.client?.sessions) && C.client.sessions.length > 0;
}

/** 取现有 Clerk 会话的 JWT；没有会话返回空串。回跳 / 复用两条路径共用 */
export async function clerkSessionToken(C: any): Promise<string> {
  if (!clerkIsSignedIn(C)) return '';
  const sess = C.session || (C.client && C.client.session)
    || (Array.isArray(C.client?.sessions) ? C.client.sessions[0] : null);
  if (!sess || typeof sess.getToken !== 'function') return '';
  try { return String(await sess.getToken() || ''); } catch { return ''; }
}

/** 仅供「使用其他账号」显式调用：清残留 Clerk 会话。
 *  Z.91：不再传 redirectUrl 让 SDK 自己导航，由调用方在 await 之后自行
 *  location.assign 到 /login?clerk=reauth（两段式，避免同页竞态）。 */
export async function clerkSignOutForSwitch(C: any): Promise<boolean> {
  if (!clerkIsSignedIn(C)) return false;
  try {
    if (typeof C.signOut === 'function') await C.signOut();
    else if (typeof C.client?.signOut === 'function') await C.client.signOut();
  } catch { /* 某些版本 signOut 以导航中断收尾，忽略后由调用方复核 */ }
  return !clerkIsSignedIn(C);
}

function injectScript(src: string, pk?: string): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const sc = document.createElement('script');
    sc.async = true;
    sc.crossOrigin = 'anonymous';
    if (pk) sc.setAttribute('data-clerk-publishable-key', pk);
    sc.src = src;
    sc.onload = () => resolve();
    sc.onerror = () => reject(new Error('Clerk 脚本加载失败，请检查 Frontend API 是否填对'));
    document.head.appendChild(sc);
  });
}

let clerkLoad: Promise<any> | null = null;

/** 按 /api/auth/clerk/config 的公开配置加载并初始化 window.Clerk */
export async function ensureClerk(cfg: any): Promise<any> {
  if (!cfg || !cfg.enabled) throw new Error('站点尚未启用 Google 登录（Clerk）');
  if (clerkLoad) return clerkLoad;
  clerkLoad = (async () => {
    const pk: string = cfg.publishableKey;
    const derived = clerkDomainFromKey(pk);
    const host = derived || cfg.frontendApiFromKey || cfg.frontendApi;
    if (derived && cfg.frontendApi && derived !== cfg.frontendApi) {
      console.warn('[Clerk] 后台 Frontend API 与 Publishable Key 派生域名不一致，按 Publishable Key 使用：' + derived);
    }
    const base = `https://${host}/npm/`;
    await Promise.all([
      (window as any).Clerk ? Promise.resolve()
        : injectScript(`${base}@clerk/clerk-js@${CLERK_JS_VER}/dist/clerk.browser.js`, pk),
      (window as any).__internal_ClerkUICtor ? Promise.resolve()
        : injectScript(`${base}@clerk/ui@${CLERK_UI_VER}/dist/ui.browser.js`),
    ]);
    const C: any = (window as any).Clerk;
    if (!C) throw new Error('Clerk 脚本未就绪（被拦截或版本不对）');
    const opts: any = { routerPush: () => {}, routerReplace: () => {} };
    if ((window as any).__internal_ClerkUICtor) opts.ui = { ClerkUI: (window as any).__internal_ClerkUICtor };
    if (typeof C.load === 'function') await C.load(opts);
    const v = String(C.version || '');
    if (v && verCmp(v, CLERK_JS_MIN) < 0) {
      throw new Error(`Clerk SDK 版本过旧（${v} < ${CLERK_JS_MIN}）：请强清 CDN 缓存，或在 Clerk 控制台 → Protections 降低「Require a minimum ClerkJS version」`);
    }
    return C;
  })().catch((e) => { clerkLoad = null; throw e; });
  return clerkLoad;
}

/** Z.91 · 登录 / 绑定统一入口：已有 Clerk 会话就复用，否则才发起 OAuth。
 *  返回 {reused, token}；reused=true 时调用方直接把 token 交本站接口，
 *  不再跳 provider，也就不会 "You're already signed in" 或误清 session。 */
export async function clerkResumeOrAuthenticate(cfg: any, opts: any): Promise<{ reused: boolean; token: string }> {
  const C = await ensureClerk(cfg);
  const token = await clerkSessionToken(C);
  if (token) return { reused: true, token };
  const signIn = C.signIn || (C.client && C.client.signIn);
  const fn = (signIn && typeof signIn.authenticateWithRedirect === 'function' && signIn.authenticateWithRedirect.bind(signIn))
    || (typeof C.authenticateWithRedirect === 'function' && C.authenticateWithRedirect.bind(C));
  if (!fn) throw new Error('当前 Clerk SDK 不提供 OAuth 跳转，请确认 Clerk 控制台已开启对应社交登录');
  /* 正常路径绝不 signOut：Z.90 的误清会打断 OAuth 回跳 */
  try {
    await fn(opts);
  } catch (e) {
    /* 极端竞态：load 之后会话才落地。此时复用它，不再重试导航 */
    if (clerkIsAlreadySignedInError(e)) {
      const late = await clerkSessionToken(C);
      if (late) return { reused: true, token: late };
    }
    throw e;
  }
  return { reused: false, token: '' };
}
