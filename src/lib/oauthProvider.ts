/**
 * Noxc OAuth 2.0 Provider · 数据层（Z.102）
 *
 * 站长口径：「写个 OAuth 系统，在站点设置 / API 控制台里面；Noxc 的 OAuth，
 * 不是 nodeloc 自己的那些，旨在为部分站点接入 Noxc 的 OAuth，使用 Noxc
 * 账号登录该站点」。
 *
 * 方向要分清：仓库里已有的 /oauth/nodeloc、/oauth/github、/api/auth/github
 * 是**本站作为客户端**去别家登录；这一份是**本站作为授权服务器（Provider）**，
 * 让第三方站点拿 Noxc 账号登录自己的站。
 *
 * 协议面：授权码 + PKCE（S256 强制）、state 原样回传、redirect_uri 精确匹配、
 * code 一次性且 5 分钟过期、access/refresh token 只存 SHA-256 哈希、
 * client_secret 只在创建 / 轮换时回给管理员一次。
 *
 * 表用运行时 CREATE TABLE IF NOT EXISTS（与 apiKeys.ts 同口径），不动
 * schema.sql、不触发 CI 的远程 D1 初始化。
 */
import { randomToken, sha256, safeEqual } from './crypto.js';
import { now } from './util.js';

export const OAUTH_CLIENT_PREFIX = 'nxc_';
export const OAUTH_SECRET_PREFIX = 'nxcs_';
export const OAUTH_CODE_TTL_MS = 5 * 60 * 1000;
export const OAUTH_ACCESS_TTL_MS = 30 * 24 * 3600 * 1000;
export const OAUTH_REFRESH_TTL_MS = 90 * 24 * 3600 * 1000;
export const OAUTH_MAX_APPS = 50;
export const OAUTH_MAX_REDIRECTS = 10;

/** 本站能给出的最小必要资料范围；不开放写权限。 */
export const OAUTH_SCOPES = ['user:read', 'domains:read'] as const;
export type OAuthScope = (typeof OAUTH_SCOPES)[number];

export const OAUTH_ENDPOINTS = {
  authorize: '/oauth/authorize',
  token: '/oauth/token',
  userinfo: '/oauth/userinfo',
  revoke: '/oauth/revoke',
  discovery: '/.well-known/oauth-authorization-server',
} as const;

const ensured = new WeakSet<object>();

export async function ensureOAuthTables(env: any): Promise<void> {
  const db = env?.DB;
  if (!db) return;
  if (db && typeof db === 'object' && ensured.has(db as object)) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS oauth_apps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_id TEXT NOT NULL UNIQUE,
    client_secret_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    homepage TEXT NOT NULL DEFAULT '',
    redirect_uris TEXT NOT NULL,
    scopes TEXT NOT NULL,
    owner_user_id INTEGER NOT NULL DEFAULT 0,
    enabled INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL,
    revoked_at INTEGER
  )`).run();
  await db.prepare(`CREATE TABLE IF NOT EXISTS oauth_codes (
    code_hash TEXT PRIMARY KEY,
    app_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    redirect_uri TEXT NOT NULL,
    scopes TEXT NOT NULL,
    code_challenge TEXT NOT NULL DEFAULT '',
    code_challenge_method TEXT NOT NULL DEFAULT 'S256',
    expires_at INTEGER NOT NULL,
    used_at INTEGER,
    created_at INTEGER NOT NULL
  )`).run();
  await db.prepare(`CREATE TABLE IF NOT EXISTS oauth_tokens (
    token_hash TEXT PRIMARY KEY,
    refresh_hash TEXT NOT NULL DEFAULT '',
    app_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    scopes TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL,
    revoked_at INTEGER
  )`).run();
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_oauth_tokens_refresh ON oauth_tokens(refresh_hash)').run();
  await db.prepare(`CREATE TABLE IF NOT EXISTS oauth_consents (
    app_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    scopes TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    PRIMARY KEY (app_id, user_id)
  )`).run();
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_oauth_codes_app ON oauth_codes(app_id)').run();
  if (db && typeof db === 'object') ensured.add(db as object);
}

/* ── 输入归一 ────────────────────────────────────────────────────── */

/** 回调地址：只允许 http(s)、禁 fragment、禁用户名密码，最多 10 个且精确匹配。
    http 仅限 localhost / 127.0.0.1（本地联调），其余一律要 https。 */
export function parseRedirectUris(raw: unknown): string[] {
  const parts = Array.isArray(raw) ? raw : String(raw ?? '').split(/[\s,，;；\n]+/);
  const out: string[] = [];
  for (const p of parts) {
    const s = String(p || '').trim();
    if (!s || s.length > 2000) continue;
    try {
      const u = new URL(s);
      if (u.protocol !== 'https:' && u.protocol !== 'http:') continue;
      if (u.username || u.password || u.hash) continue;
      const local = u.hostname === 'localhost' || u.hostname === '127.0.0.1' || u.hostname === '[::1]';
      if (u.protocol === 'http:' && !local) continue;
      const normalized = u.toString();
      if (!out.includes(normalized)) out.push(normalized);
    } catch { /* 非法 URL 静默跳过 */ }
    if (out.length >= OAUTH_MAX_REDIRECTS) break;
  }
  return out;
}

export function normalizeScopes(raw: unknown): string[] {
  const parts = Array.isArray(raw) ? raw : String(raw ?? '').split(/[\s,，]+/);
  return OAUTH_SCOPES.filter((s) => parts.map(String).includes(s)).map(String);
}

export function safeReturn(s: unknown, limit = 400): string {
  return String(s || '').replace(/[\r\n]/g, '').slice(0, limit);
}

/** base64url(SHA-256(ASCII(verifier)))，PKCE S256 标准算法。 */
export async function pkceChallenge(verifier: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  const bytes = new Uint8Array(buf);
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function pkceVerified(verifier: string, challenge: string, method: string): Promise<boolean> {
  if (!/^[A-Za-z0-9\-._~]{43,128}$/.test(verifier)) return false;
  if (String(method || 'S256') !== 'S256') return false;
  return safeEqual(await pkceChallenge(verifier), challenge);
}

export function oauthAppPublic(r: any) {
  const redirects = (() => { try { return JSON.parse(r.redirect_uris || '[]'); } catch { return []; } })();
  return {
    id: Number(r.id),
    clientId: String(r.client_id || ''),
    clientHint: String(r.client_id || '').slice(0, 12) + '…',
    name: String(r.name || ''),
    homepage: String(r.homepage || ''),
    redirectUris: Array.isArray(redirects) ? redirects : [],
    scopes: String(r.scopes || '').split(' ').filter(Boolean),
    enabled: Number(r.enabled) === 1 && !r.revoked_at,
    createdAt: Number(r.created_at || 0),
  };
}

/* ── 应用（管理端） ──────────────────────────────────────────────── */

export async function listOAuthApps(env: any) {
  await ensureOAuthTables(env);
  const { results } = await env.DB.prepare('SELECT * FROM oauth_apps ORDER BY created_at DESC, id DESC LIMIT 100').all();
  return (results || []).map(oauthAppPublic);
}

export async function createOAuthApp(env: any, adminId: number, body: any = {}) {
  await ensureOAuthTables(env);
  const name = safeReturn(body.name, 80).trim();
  const redirects = parseRedirectUris(body.redirectUris);
  const scopes = normalizeScopes(body.scopes);
  if (name.length < 2) return { error: '应用名称至少 2 个字符' };
  if (!redirects.length) return { error: '请填至少一个合法的 https 回调地址（本地联调可用 http://localhost）' };
  if (!scopes.length) return { error: '至少选择一个 scope' };
  const { results } = await env.DB.prepare('SELECT id FROM oauth_apps WHERE revoked_at IS NULL').all();
  if ((results || []).length >= OAUTH_MAX_APPS) return { error: `最多登记 ${OAUTH_MAX_APPS} 个 OAuth 应用` };
  const clientId = OAUTH_CLIENT_PREFIX + randomToken(20);
  const secret = OAUTH_SECRET_PREFIX + randomToken(32);
  const hash = await sha256(secret);
  const homepage = safeReturn(body.homepage, 200).trim();
  if (homepage) {
    try {
      const h = new URL(homepage);
      if ((h.protocol !== 'https:' && h.protocol !== 'http:') || h.username || h.password || h.hash)
        return { error: '主页必须是合法的 http(s) 地址（不含 #fragment / 账号密码）' };
    } catch { return { error: '主页必须是合法的 http(s) 地址' }; }
  }
  const res: any = await env.DB.prepare(
    `INSERT INTO oauth_apps
     (client_id, client_secret_hash, name, homepage, redirect_uris, scopes, owner_user_id, enabled, created_at)
     VALUES (?,?,?,?,?,?,?,1,?)`
  ).bind(clientId, hash, name, homepage, JSON.stringify(redirects), scopes.join(' '), adminId, now()).run();
  const row: any = await env.DB.prepare('SELECT * FROM oauth_apps WHERE id = ?')
    .bind(Number(res.meta?.last_row_id)).first();
  /* 明文 secret 只在**这一次**管理员响应里出现；之后列表只给前缀。 */
  return { app: oauthAppPublic(row), clientSecret: secret };
}

/** 轮换：旧 secret 立即失效，新明文只回一次。
    Z.102.1 修两处：不改 enabled / revoked_at（否则轮换会把已停用应用重新打开，
    止血失效）；并作废该应用全部已发 token（secret 泄露后才能真正止损）。 */
export async function rotateOAuthSecret(env: any, id: number) {
  await ensureOAuthTables(env);
  const row: any = await env.DB.prepare('SELECT * FROM oauth_apps WHERE id = ?').bind(id).first();
  if (!row) return { error: '应用不存在' };
  const secret = OAUTH_SECRET_PREFIX + randomToken(32);
  await env.DB.prepare('UPDATE oauth_apps SET client_secret_hash = ? WHERE id = ?')
    .bind(await sha256(secret), id).run();
  await env.DB.prepare('UPDATE oauth_tokens SET revoked_at = ? WHERE app_id = ? AND revoked_at IS NULL')
    .bind(now(), id).run().catch(() => {});
  return { clientSecret: secret };
}

export async function setOAuthAppEnabled(env: any, id: number, enabled: boolean) {
  await ensureOAuthTables(env);
  const row: any = await env.DB.prepare('SELECT id FROM oauth_apps WHERE id = ?').bind(id).first();
  if (!row) return { error: '应用不存在' };
  await env.DB.prepare('UPDATE oauth_apps SET enabled = ?, revoked_at = ? WHERE id = ?')
    .bind(enabled ? 1 : 0, enabled ? null : now(), id).run();
  /* 停用时把该应用已发的 token 一并作废，避免「关了还能用」 */
  if (!enabled) {
    await env.DB.prepare('UPDATE oauth_tokens SET revoked_at = ? WHERE app_id = ? AND revoked_at IS NULL')
      .bind(now(), id).run().catch(() => {});
  }
  return { ok: true };
}

export async function findOAuthApp(env: any, clientId: string) {
  await ensureOAuthTables(env);
  return env.DB.prepare('SELECT * FROM oauth_apps WHERE client_id = ?')
    .bind(String(clientId || '')).first().catch(() => null) as Promise<any>;
}

export async function verifyOAuthClient(env: any, clientId: string, secret: string) {
  const app: any = await findOAuthApp(env, clientId);
  if (!app || Number(app.enabled) !== 1 || app.revoked_at) return null;
  if (!safeEqual(await sha256(String(secret || '')), String(app.client_secret_hash))) return null;
  return app;
}

export function appRedirects(app: any): string[] {
  try { return JSON.parse(app.redirect_uris || '[]'); } catch { return []; }
}

/** redirect_uri 必须**逐字**命中登记清单（不前缀匹配、不忽略尾斜杠）。 */
export function redirectAllowed(app: any, uri: string): boolean {
  return appRedirects(app).includes(String(uri || ''));
}

/* ── 授权码 ──────────────────────────────────────────────────────── */

export async function issueOAuthCode(env: any, p: {
  app: any; userId: number; redirectUri: string; scopes: string[];
  codeChallenge: string; codeChallengeMethod: string;
}): Promise<string> {
  await ensureOAuthTables(env);
  const code = 'nxcode_' + randomToken(32);
  await env.DB.prepare(
    `INSERT INTO oauth_codes
     (code_hash, app_id, user_id, redirect_uri, scopes, code_challenge, code_challenge_method, expires_at, created_at)
     VALUES (?,?,?,?,?,?,?,?,?)`
  ).bind(await sha256(code), Number(p.app.id), p.userId, p.redirectUri, p.scopes.join(' '),
    p.codeChallenge, p.codeChallengeMethod, now() + OAUTH_CODE_TTL_MS, now()).run();
  return code;
}

/** 兑换一次性码：先按 hash 原子标记 used_at，再返回可用记录。
    D1 的 UPDATE ... WHERE used_at IS NULL 由 meta.changes 判断是否抢到。 */
export async function redeemOAuthCode(env: any, code: string) {
  await ensureOAuthTables(env);
  const hash = await sha256(String(code || ''));
  const upd: any = await env.DB.prepare(
    'UPDATE oauth_codes SET used_at = ? WHERE code_hash = ? AND used_at IS NULL'
  ).bind(now(), hash).run();
  if (!upd?.meta?.changes) return null;
  return env.DB.prepare('SELECT * FROM oauth_codes WHERE code_hash = ?')
    .bind(hash).first().catch(() => null) as Promise<any>;
}

/* ── Token ───────────────────────────────────────────────────────── */

export async function issueOAuthTokens(env: any, p: {
  app: any; userId: number; scopes: string[];
}): Promise<{ accessToken: string; refreshToken: string; expiresIn: number }> {
  await ensureOAuthTables(env);
  const accessToken = 'nxat_' + randomToken(32);
  const refreshToken = 'nxrt_' + randomToken(32);
  const ts = now();
  await env.DB.prepare(
    `INSERT INTO oauth_tokens
     (token_hash, refresh_hash, app_id, user_id, scopes, expires_at, created_at)
     VALUES (?,?,?,?,?,?,?)`
  ).bind(await sha256(accessToken), await sha256(refreshToken), Number(p.app.id),
    p.userId, p.scopes.join(' '), ts + OAUTH_ACCESS_TTL_MS, ts).run();
  return { accessToken, refreshToken, expiresIn: Math.floor(OAUTH_ACCESS_TTL_MS / 1000) };
}

export async function findOAuthToken(env: any, token: string) {
  await ensureOAuthTables(env);
  const r: any = await env.DB.prepare('SELECT * FROM oauth_tokens WHERE token_hash = ?')
    .bind(await sha256(String(token || ''))).first().catch(() => null);
  if (!r || r.revoked_at || Number(r.expires_at) < now()) return null;
  const app: any = await env.DB.prepare('SELECT * FROM oauth_apps WHERE id = ?').bind(r.app_id).first().catch(() => null);
  if (!app || Number(app.enabled) !== 1 || app.revoked_at) return null;
  return { row: r, app, scopes: String(r.scopes || '').split(' ').filter(Boolean) };
}

/** refresh 轮换：旧 refresh 一次性，旧 access 一并作废，返回新的一对。 */
export async function rotateOAuthRefresh(env: any, refreshToken: string) {
  await ensureOAuthTables(env);
  const hash = await sha256(String(refreshToken || ''));
  const row: any = await env.DB.prepare('SELECT * FROM oauth_tokens WHERE refresh_hash = ?')
    .bind(hash).first().catch(() => null);
  if (!row || row.revoked_at) return null;
  /* refresh_token 90 天上限：token 对创建于 issueOAuthTokens 的同一时刻，
     用 created_at 判定年龄，无需给老库补列。 */
  if (now() - Number(row.created_at || 0) > OAUTH_REFRESH_TTL_MS) return null;
  const app: any = await env.DB.prepare('SELECT * FROM oauth_apps WHERE id = ?').bind(row.app_id).first().catch(() => null);
  if (!app || Number(app.enabled) !== 1 || app.revoked_at) return null;
  const upd: any = await env.DB.prepare('UPDATE oauth_tokens SET revoked_at = ? WHERE token_hash = ? AND revoked_at IS NULL')
    .bind(now(), row.token_hash).run();
  if (!upd?.meta?.changes) return null;
  return issueOAuthTokens(env, {
    app, userId: Number(row.user_id), scopes: String(row.scopes || '').split(' ').filter(Boolean),
  });
}

export async function revokeOAuthToken(env: any, token: string): Promise<boolean> {
  await ensureOAuthTables(env);
  const r: any = await env.DB.prepare(
    'UPDATE oauth_tokens SET revoked_at = ? WHERE (token_hash = ? OR refresh_hash = ?) AND revoked_at IS NULL'
  ).bind(now(), await sha256(String(token || '')), await sha256(String(token || ''))).run();
  return !!r?.meta?.changes;
}

/* ── 用户资料（/oauth/userinfo） ─────────────────────────────────── */

export async function oauthUserInfo(env: any, userId: number, scopes: string[]) {
  const u: any = await env.DB.prepare(
    'SELECT id, email, role, status, quota, created_at FROM users WHERE id = ?'
  ).bind(userId).first().catch(() => null);
  if (!u || String(u.status) === 'banned') return null;
  /* 标准 OIDC 风格字段：sub 是本站稳定用户 id，不放任何凭据。 */
  const out: any = {
    sub: String(u.id),
    email: String(u.email || ''),
    email_verified: false,
    name: String(u.email || '').split('@')[0],
    role: String(u.role || 'user'),
    quota: Number(u.quota),
    quota_unlimited: Number(u.quota) < 0 || String(u.role) === 'admin',
    created_at: Number(u.created_at || 0),
    iss: 'noxc',
  };
  if (scopes.includes('domains:read')) {
    const { results } = await env.DB.prepare(
      "SELECT fqdn, status FROM subdomains WHERE user_id = ? AND status <> 'rejected' ORDER BY created_at DESC LIMIT 200"
    ).bind(userId).all().catch(() => ({ results: [] }));
    out.domains = (results || []).map((d: any) => ({ fqdn: String(d.fqdn), status: String(d.status) }));
  }
  return out;
}

/* ── 授权记忆（已同意过的应用不再反复弹确认） ─────────────────────── */

export async function hasOAuthConsent(env: any, appId: number, userId: number, scopes: string[]) {
  await ensureOAuthTables(env);
  const r: any = await env.DB.prepare('SELECT scopes FROM oauth_consents WHERE app_id = ? AND user_id = ?')
    .bind(appId, userId).first().catch(() => null);
  if (!r) return false;
  const had = String(r.scopes || '').split(' ').filter(Boolean);
  return scopes.every((s) => had.includes(s));
}

export async function saveOAuthConsent(env: any, appId: number, userId: number, scopes: string[]) {
  await ensureOAuthTables(env);
  /* 合并而非覆盖：先同意 user:read、后同意 domains:read，再只请求 user:read
     时不能把之前的同意抹掉，否则用户会被反复弹确认页。 */
  const old: any = await env.DB.prepare('SELECT scopes FROM oauth_consents WHERE app_id = ? AND user_id = ?')
    .bind(appId, userId).first().catch(() => null);
  const merged = Array.from(new Set([
    ...String(old?.scopes || '').split(' ').filter(Boolean), ...scopes,
  ])).filter((s) => OAUTH_SCOPES.includes(s as any));
  await env.DB.prepare(
    `INSERT INTO oauth_consents (app_id, user_id, scopes, created_at) VALUES (?,?,?,?)
     ON CONFLICT(app_id, user_id) DO UPDATE SET scopes = excluded.scopes, created_at = excluded.created_at`
  ).bind(appId, userId, merged.join(' '), now()).run().catch(() => {});
}
