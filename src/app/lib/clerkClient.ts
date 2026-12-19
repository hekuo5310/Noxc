/**
 * Z.89 · Clerk Core 3 浏览器加载器（登录页 / 个人资料页共用口径）
 *
 * 与 src/app/legacy/index.ts 的 Z.88 段同源：官方 script mode
 *   https://{fapi}/npm/@clerk/clerk-js@6/dist/clerk.browser.js
 * + https://{fapi}/npm/@clerk/ui@1/dist/ui.browser.js
 * SDK 脚本带 data-clerk-publishable-key → bundle 设置 window.Clerk 实例。
 *
 * 为什么个人资料页也要它：Z.89 新增「个人资料 → 绑定 Google」，绑定链路
 * 与登录链路一样要先让 ClerkJS 6 发起 oauth_google，拿 session JWT 再交给
 * 本站服务端验签。Clerk 对 2026-11-12 之后创建的实例默认开启
 * 「Require a minimum ClerkJS version」（最低 6.42.3），Core 2 的 @5 会被拦。
 *
 * no-op router 是必须的：Core 3 的 load() 内 handleRedirectCallback → setActive
 * 会自己导航，回跳页在 session 激活前就被卸载（"Sign-in did not finish"）。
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
  if (/版本过旧|版本保护拦截|Application ID/.test(msg)) return msg;
  if (/outdated|core.?3|core-3|minimum clerkjs|minimum.*version|deprecated/i.test(msg)) {
    return 'Clerk 版本保护拦截了本次登录：本站已升级 Core 3（ClerkJS 6）。若仍出现，请在 Clerk 控制台 → Protections 把「Require a minimum ClerkJS version」降到站点实际版本或临时关闭，并强清 CDN 缓存';
  }
  return msg || 'Google 登录发起失败';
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

/** Core 3 的 OAuth 入口：clerk.signIn.authenticateWithRedirect（兼容两级旧入口） */
export async function clerkAuthenticateWithRedirect(cfg: any, opts: any): Promise<void> {
  const C = await ensureClerk(cfg);
  const signIn = C.signIn || (C.client && C.client.signIn);
  const fn = (signIn && typeof signIn.authenticateWithRedirect === 'function' && signIn.authenticateWithRedirect.bind(signIn))
    || (typeof C.authenticateWithRedirect === 'function' && C.authenticateWithRedirect.bind(C));
  if (!fn) throw new Error('当前 Clerk SDK 不提供 OAuth 跳转，请确认 Clerk 控制台已开启 Google 登录');
  await fn(opts);
}
