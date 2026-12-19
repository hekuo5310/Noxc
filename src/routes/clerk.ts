/**
 * Z.78 · Google 登录（由 Clerk 提供）
 *
 * 站长：「在原有的基础上添加 验证码登录 Google登录（由 Clerk 提供） GitHub登录
 * 不用删除 NodeLoc 登录 密码登录」。GitHub / NodeLoc / 密码 / 验证码 已各有入口，
 * 这里补 Clerk 托管的 Google 登录：
 *
 *   浏览器端（Login 页）：
 *     1) GET /api/auth/clerk/config → { enabled, publishableKey, frontendApi }
 *     2) 动态加载 Clerk JS（Z.88 起 Core 3 / ClerkJS 6）：
 *        https://{frontendApi}/npm/@clerk/clerk-js@6/dist/clerk.browser.js
 *        + https://{frontendApi}/npm/@clerk/ui@1/dist/ui.browser.js
 *        window.Clerk.load({ ui, routerPush: noop, routerReplace: noop }) 后
 *        clerk.signIn.authenticateWithRedirect({ strategy: 'oauth_google',
 *          redirectUrl: /login?clerk=callback, redirectUrlComplete: /dashboard })
 *     3) 回跳 /login?clerk=callback 后 clerk.load() 自动完成回调，
 *        clerk.session.getToken() 拿到会话 JWT → POST /api/auth/clerk/session
 *
 *   服务端（本文件）：
 *     · GET  /config  公开配置（不含任何密钥）
 *     · POST /session 验签 Clerk 会话 JWT（RS256，JWKS = https://{frontendApi}/.well-known/jwks.json）
 *                     → 取 sub + email（JWT 里没有 email 且配了 secret key 时调 Clerk Backend API）
 *                     → 找/建本地用户 → 建本站会话 Cookie
 *
 * 配置（settings 表，后台保存或用 minis/后台接口写入）：
 *     clerk_enabled=1
 *     clerk_publishable_key=pk_test_xxx   （Clerk 后台 API Keys）
 *     clerk_frontend_api=xxx.clerk.accounts.dev
 *     clerk_application_id=app_xxx       （Z.89：Clerk Dashboard 选定的应用）
 *     clerk_secret_key=sk_test_xxx        （可选：JWT 未带 email 时查用户；也用于校验）
 *
 * 任何一项没配齐 → /config 返回 enabled:false，登录页不显示 Google 按钮。
 *
 * Z.89 · 个人资料 → 绑定 Google：新增 /status /bind /unbind，身份落到
 * oauth_bindings(provider='google')，与 NodeLoc / GitHub 同一张表，复用
 * UNIQUE(provider, sub) 防止一个 Google 账号绑到两个本地账号。
 * 绑定要求 applicationId 就绪（站长在后台填，或用 Dashboard 选定的默认值）。
 */
import { Hono } from 'hono';
import { ok, fail, now, audit, clientIp, defaultQuotaOf } from '../lib/util.js';
import { createSession, setSessionCookie } from '../middleware/auth.js';
import { randomToken } from '../lib/crypto.js';
import { notifyLoginIp } from '../lib/notify.js';
import { blockedEmailDomain } from '../lib/emailRule.js';
import { ensureOauthTables } from '../lib/oauthStore.js';

/** Clerk Dashboard 已选定的应用（用户指定，不要再 list/新建别的 application）。
 *  线上库 settings 里没写时用它兜底，后台可覆盖；非敏感标识，可公开到 /config。 */
const CLERK_DEFAULT_APPLICATION_ID = 'app_3Ng3peHkC9bgRvQ7wBKWnFrpjZP';
const CLERK_GOOGLE_PROVIDER = 'google';
const CLERK_APPLE_PROVIDER = 'apple';
/** Z.91：绑定端点按 provider 区分 Google / Apple；不传默认 Google，非法值回落 Google，
 *  绝不开放任意 provider 写入 oauth_bindings。 */
function clerkBindProvider(c: any, body?: any): string {
  const raw = String(c.req.query('provider') || body?.provider || '').trim().toLowerCase();
  return raw === 'apple' ? CLERK_APPLE_PROVIDER : CLERK_GOOGLE_PROVIDER;
}

const app = new Hono();

async function setting(env: any, key: string): Promise<string> {
  try {
    const row: any = await env.DB.prepare('SELECT value FROM settings WHERE key = ?').bind(key).first();
    return String(row?.value ?? '').trim();
  } catch { return ''; }
}

/* pk_test_<base64("xxx.clerk.accounts.dev$")> → xxx.clerk.accounts.dev
   官方 script mode 的口径：host 由 Publishable Key 派生，后台填的只作兜底。
   这样即使后台把 Frontend API 填错（最常见是复制了 https:// 前缀或漏了 .dev），
   登录按钮也不会加载到错误的域名下。 */
export function frontendApiFromKey(pk: string): string {
  try {
    const host = atob(String(pk || '').split('_')[2] || '').slice(0, -1).trim();
    return /^[a-z0-9.-]+$/i.test(host) && host.includes('.') ? host : '';
  } catch { return ''; }
}

export async function clerkConfig(env: any) {
  const [enabledRaw, pk, apiRaw, sk, appRaw, appleRaw] = await Promise.all([
    setting(env, 'clerk_enabled'),
    setting(env, 'clerk_publishable_key'),
    setting(env, 'clerk_frontend_api'),
    setting(env, 'clerk_secret_key'),
    setting(env, 'clerk_application_id'),
    setting(env, 'clerk_apple_enabled'),
  ]);
  const fromKey = frontendApiFromKey(pk);
  const frontendApi = apiRaw.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  const usable = enabledRaw === '1' && !!pk && !!(fromKey || frontendApi);
  /* Z.89 · Application ID：后台填写 > Worker 环境变量 > Dashboard 选定默认值。
     站点已用 Clerk 时不能跑 init / link 换应用，这里只把用户选定的 ID 纳管。 */
  const applicationId = String(appRaw || env?.CLERK_APPLICATION_ID || CLERK_DEFAULT_APPLICATION_ID || '').trim().slice(0, 200);
  const applicationReady = usable && /^app_[A-Za-z0-9]+$/.test(applicationId);
  return {
    enabled: usable,
    publishableKey: usable ? pk : '',
    frontendApi: usable ? (frontendApi || fromKey) : '',
    frontendApiFromKey: usable ? fromKey : '',
    applicationId: applicationReady ? applicationId : '',
    applicationReady,
    /* Z.91 · Apple 登录（同样由 Clerk 承载）：Clerk 控制台开启 oauth_apple 后，
       后台「站点设置」勾选才显示登录按钮；凭据在 Clerk 侧，本站只存开关。 */
    appleEnabled: usable && appleRaw === '1',
    secretKey: sk,
    secretReady: !!sk,
  };
}

/* ---------------- 最小 JWT(RS256) 验签（WebCrypto，无第三方依赖） ---------------- */

function b64uToBytes(s: string): Uint8Array {
  const pad = s.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(pad + '='.repeat((4 - (pad.length % 4)) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function b64uJson(s: string): any {
  try { return JSON.parse(new TextDecoder().decode(b64uToBytes(s))); } catch { return null; }
}

export async function verifyClerkJwt(token: string, frontendApi: string):
  Promise<{ ok: boolean; claims?: any; reason?: string }> {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return { ok: false, reason: '令牌格式不正确' };
  const [h, p, sig] = parts;
  const header = b64uJson(h);
  const claims = b64uJson(p);
  if (!header || !claims) return { ok: false, reason: '令牌无法解析' };
  if (header.alg !== 'RS256') return { ok: false, reason: '不支持的签名算法' };

  /* 取 Clerk 的 JWKS（Cloudflare Worker 有 fetch + WebCrypto） */
  let jwk: any = null;
  try {
    const res = await fetch(`https://${frontendApi}/.well-known/jwks.json`, { headers: { Accept: 'application/json' } });
    if (!res.ok) return { ok: false, reason: `JWKS 获取失败（HTTP ${res.status}）` };
    const data: any = await res.json();
    const keys: any[] = Array.isArray(data?.keys) ? data.keys : [];
    jwk = keys.find((k: any) => !header.kid || k.kid === header.kid) || keys[0] || null;
  } catch (e: any) {
    return { ok: false, reason: `JWKS 请求失败：${String(e?.message || e).slice(0, 80)}` };
  }
  if (!jwk) return { ok: false, reason: 'JWKS 里没有可用公钥' };

  try {
    const key = await crypto.subtle.importKey(
      'jwk',
      { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true },
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify'],
    );
    const valid = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5', key, b64uToBytes(sig), new TextEncoder().encode(`${h}.${p}`),
    );
    if (!valid) return { ok: false, reason: '令牌签名校验失败' };
  } catch (e: any) {
    return { ok: false, reason: `令牌验签异常：${String(e?.message || e).slice(0, 80)}` };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (claims.exp && Number(claims.exp) < nowSec) return { ok: false, reason: '登录令牌已过期' };
  if (claims.nbf && Number(claims.nbf) > nowSec + 60) return { ok: false, reason: '登录令牌尚未生效' };
  const iss = String(claims.iss || '').replace(/\/+$/, '');
  if (iss && iss !== `https://${frontendApi}`) return { ok: false, reason: '令牌签发方不匹配' };
  if (!claims.sub) return { ok: false, reason: '令牌缺少用户标识' };
  return { ok: true, claims };
}

/* ---------------- Clerk 身份：sub + email ---------------- */

/** 登录与绑定共用：优先 JWT 的 email 声明；没有就用 Backend API 按 sub 查 */
async function clerkIdentity(cfg: any, claims: any): Promise<{ sub: string; email: string; name: string } | null> {
  const sub = String(claims?.sub || '').trim();
  if (!sub) return null;
  let email = String(claims?.email || claims?.primary_email || '').trim().toLowerCase();
  let name = String(claims?.name || claims?.username || '').trim();
  if (!email && cfg.secretReady) {
    try {
      const r = await fetch(`https://api.clerk.com/v1/users/${encodeURIComponent(sub)}`, {
        headers: { Authorization: `Bearer ${cfg.secretKey}`, Accept: 'application/json' },
      });
      if (r.ok) {
        const u: any = await r.json();
        const mails: any[] = Array.isArray(u?.email_addresses) ? u.email_addresses : [];
        const primary = mails.find((m) => String(m?.id) === String(u?.primary_email_address_id)) || mails[0];
        email = String(primary?.email_address || '').toLowerCase();
        if (!name) name = [u?.first_name, u?.last_name].filter(Boolean).join(' ').trim() || String(u?.username || '');
      }
    } catch { /* 留空走下面报错 */ }
  }
  return email ? { sub, email, name } : null;
}

/* ---------------- 路由 ---------------- */

app.get('/config', async (c) => {
  const cfg = await clerkConfig(c.env);
  return ok(c, {
    enabled: cfg.enabled,
    publishableKey: cfg.publishableKey,
    frontendApi: cfg.frontendApi,
    frontendApiFromKey: cfg.frontendApiFromKey,
    /* Z.89：非敏感，个人资料页据此显示 / 禁用「绑定 Google」 */
    applicationId: cfg.applicationId,
    bindEnabled: cfg.enabled && cfg.applicationReady,
    appleEnabled: cfg.appleEnabled,
  });
});

app.post('/session', async (c) => {
  const cfg = await clerkConfig(c.env);
  if (!cfg.enabled) return fail(c, '站点尚未启用 Google 登录（Clerk）', 403);
  const body: any = await c.req.json().catch(() => ({}));
  const token = String(body?.token || '').trim();
  if (!token) return fail(c, '缺少登录令牌');

  /* 与前端加载脚本、JWKS 取公钥、iss 校验统一到同一个 host（pk 派生优先） */
  const v = await verifyClerkJwt(token, cfg.frontendApiFromKey || cfg.frontendApi);
  if (!v.ok || !v.claims) return fail(c, v.reason || 'Google 登录校验失败', 401);
  const ident = await clerkIdentity(cfg, v.claims);
  if (!ident) {
    return fail(c, '未能从 Google 账号获取邮箱：请在 Clerk 会话令牌里启用 email 声明，或配置 clerk_secret_key', 400);
  }
  const { sub, email, name } = ident;

  const env = c.env;
  const db = env.DB;
  const ip = clientIp(c);
  if (ip) {
    const banned: any = await db.prepare('SELECT reason FROM ip_bans WHERE ip = ?').bind(ip).first().catch(() => null);
    if (banned) return fail(c, `该网络环境已被封禁：${banned.reason || '违规注册'}`, 403);
  }

  let user: any = await db.prepare('SELECT * FROM users WHERE email = ?').bind(email).first().catch(() => null);
  if (!user) {
    if (blockedEmailDomain(email)) return fail(c, '该邮箱域名不支持注册（一次性 / 非公开邮箱）', 403);
    const quota = await defaultQuotaOf(env);
    try {
      const res: any = await db.prepare(
        'INSERT INTO users (email, password_hash, role, status, quota, created_at) VALUES (?,?,?,?,?,?)'
      ).bind(email, `oauth:disabled:${randomToken(16)}`, 'user', 'active', quota, now()).run();
      const uid0 = Number(res?.meta?.last_row_id);
      await db.prepare(
        'INSERT INTO registrations (user_id, ip, ua, agreed_terms, created_at) VALUES (?,?,?,?,?)'
      ).bind(uid0, ip, (c.req.header('user-agent') || '').slice(0, 300), 1, now()).run().catch(() => {});
      await audit(c, uid0, 'user.clerk_register', email, `Clerk sub=${sub} quota=${quota}`);
      user = await db.prepare('SELECT * FROM users WHERE id = ?').bind(uid0).first();
    } catch {
      return fail(c, '创建账号失败，请稍后再试或使用邮箱注册', 500);
    }
  }
  if (!user) return fail(c, '账号不存在');
  if (user.status === 'banned') return fail(c, `账号已被封禁：${user.ban_reason || '违规使用'}`, 403);

  await db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').bind(now(), user.id).run().catch(() => {});
  const { token: sess, maxAge } = await createSession(c, user.id, true);
  setSessionCookie(c, sess, maxAge);
  await audit(c, user.id, 'user.clerk_login', email, `Clerk 第三方登录 sub=${sub}${name ? ` name=${name.slice(0, 40)}` : ''}`);
  if (ip) {
    try { c.executionCtx?.waitUntil?.(notifyLoginIp(env, user.id, email, ip)); } catch { /* 忽略 */ }
  }
  return ok(c, {
    user: { id: user.id, email: user.email, role: user.role, status: user.status, quota: user.quota, created_at: user.created_at },
  });
});

/* ---------------- Z.89 · 个人资料 → 绑定 Google ---------------- */

/** 登录态：个人资料页用的 Google 绑定状态（绝不下发任何令牌 / 密钥） */
app.get('/status', async (c) => {
  const u = c.get('user');
  if (!u) return fail(c, '请先登录', 401, { needLogin: true });
  const cfg = await clerkConfig(c.env);
  await ensureOauthTables(c.env);
  const provider = clerkBindProvider(c);
  const row: any = await c.env.DB.prepare(
    'SELECT username, created_at FROM oauth_bindings WHERE provider = ? AND user_id = ?'
  ).bind(provider, u.id).first().catch(() => null);
  return ok(c, {
    provider,
    enabled: cfg.enabled,
    applicationReady: cfg.applicationReady,
    applicationId: cfg.applicationId,
    linked: !!row,
    email: String(row?.username || ''),
    linkedAt: Number(row?.created_at || 0),
  });
});

/** 登录态：把 Clerk/Google 会话身份绑到当前本地账号。
 *  /session 是「登录或注册」；这里是「已登录 + 只写绑定」，绝不建号、不改会话。 */
app.post('/bind', async (c) => {
  const u = c.get('user');
  if (!u) return fail(c, '请先登录', 401, { needLogin: true });
  const cfg = await clerkConfig(c.env);
  if (!cfg.enabled) return fail(c, '站点尚未启用 Google 登录（Clerk）', 403);
  /* Z.89：Application ID 是用户明确要求新增的配置，绑定功能要求它就绪 */
  if (!cfg.applicationReady) return fail(c, '请站长先在后台站点设置里补 Clerk Application ID', 403);
  const body: any = await c.req.json().catch(() => ({}));
  const token = String(body?.token || '').trim();
  if (!token) return fail(c, '缺少登录令牌');
  const provider = clerkBindProvider(c, body);

  /* 与 /session、与前端加载脚本统一到同一个 host（pk 派生优先） */
  const v = await verifyClerkJwt(token, cfg.frontendApiFromKey || cfg.frontendApi);
  if (!v.ok || !v.claims) return fail(c, v.reason || 'Google 登录令牌校验失败', 401);
  const ident = await clerkIdentity(cfg, v.claims);
  if (!ident) {
    return fail(c, '未能从 Google 账号获取邮箱：请在 Clerk 会话令牌里启用 email 声明，或配置 clerk_secret_key', 400);
  }

  await ensureOauthTables(c.env);
  const db = c.env.DB;
  const existing: any = await db.prepare(
    'SELECT user_id FROM oauth_bindings WHERE provider = ? AND sub = ?'
  ).bind(provider, ident.sub).first().catch(() => null);
  if (existing && Number(existing.user_id) !== Number(u.id)) {
    return fail(c, '该 Google 账号已绑定其它账号', 409);
  }
  const mine: any = await db.prepare(
    'SELECT sub FROM oauth_bindings WHERE provider = ? AND user_id = ?'
  ).bind(provider, u.id).first().catch(() => null);
  if (mine && String(mine.sub) !== ident.sub) {
    return fail(c, '当前账号已绑定其它 Google 账号，请先解除绑定', 409);
  }
  if (!existing) {
    try {
      await db.prepare(
        'INSERT INTO oauth_bindings (provider, sub, user_id, username, created_at) VALUES (?,?,?,?,?)'
      ).bind(provider, ident.sub, u.id, ident.email, now()).run();
      await audit(c, u.id, 'user.clerk_bind', ident.email,
        `Clerk ${provider} sub=${ident.sub} app=${cfg.applicationId}`);
    } catch (e: any) {
      const conflict = /UNIQUE|constraint/i.test(String(e?.message || ''));
      return fail(c, conflict ? '该 Google 账号已绑定其它账号' : 'Google 绑定信息写入失败，请稍后重试', conflict ? 409 : 500);
    }
  }
  return ok(c, { linked: true, email: ident.email });
});

/** 登录态：解除 Google 绑定（不影响邮箱密码登录、不改本地会话） */
app.post('/unbind', async (c) => {
  const u = c.get('user');
  if (!u) return fail(c, '请先登录', 401, { needLogin: true });
  const provider = clerkBindProvider(c);
  await c.env.DB.prepare('DELETE FROM oauth_bindings WHERE provider = ? AND user_id = ?')
    .bind(provider, u.id).run();
  await audit(c, u.id, 'user.clerk_unbind', '', `Clerk ${provider}`);
  return ok(c, {});
});

export default app;
