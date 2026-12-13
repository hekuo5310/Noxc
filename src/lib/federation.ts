/**
 * 合作站接入（Federation）· 数据层（单一真源）
 *
 * 站长口径：「接駁 nic.fj.kg，后台不要在站点设置、要在站点设置的隔壁；
 * zerexa 上架我的部分域名，我上架 zerexa 的部分域名」；
 * 聊天里 user94 提的「各开一个无限额的账户，互相通过 api 请求 /
 * 深度接入，单独开接口」，站长回「這個可行」—— 所以本模块**单独开一组
 * /api/federation/v1 接口**，用专用 token，不复用普通用户 api key。
 *
 * 三个方向：
 *   A. 我方挑「部分后缀」开放给 Zerexa（publishedRoots）——
 *      Zerexa 调 GET /api/federation/v1/roots 只看到这些，POST /domains
 *      以「我方给对方开的无限额账户」在我方代注册；
 *   B. 对方上架到我方的后缀（federation_roots 表，可同步 / 手填）——
 *      本站注册页把这些后缀一起列出，用户选了走 /api/federation/apply：
 *      proxy 模式由本站服务端用「对方给我方开的无限额账户」调对方 API，
 *      link 模式只回对方注册页地址；
 *   C. 后台**独立标签页**（紧挨「站点设置」）管这一切，配置绝不塞进
 *      /api/admin/settings 的站点设置表单。
 *
 * 配置存 settings 表的单个 JSON key；两张运行时表 CREATE TABLE IF NOT
 * EXISTS，不改 schema.sql、不触发 CI 的远程 D1 初始化。
 *
 * 如实说明：对方 /openapi.json 从本运行环境实测 403（policy_default_denied），
 * 文档页自身也提示「API 规范格式无效」，因此**端点路径做成后台可配置**，
 * 默认值只是占位，连通性测试会真发请求并如实回状态码，不假装已验证。
 */
import { randomToken, sha256, safeEqual } from './crypto.js';
import { now } from './util.js';
import { readSetting } from './settingsCache.js';
import { normalizeDomain } from './roots.js';

export const FEDERATION_KEY = 'federation_v1';
export const FED_TOKEN_PREFIX = 'fd_';
export const FED_SERVICE_EMAIL = 'federation@zerexa.partner.invalid';

/** 端点模板默认值：对方规范拿不到，必须允许站长按 /openapi.json 校正。 */
export const FED_DEFAULT_ENDPOINTS = {
  openapi: '/openapi.json',
  roots: '/api/roots',
  check: '/api/check',
  register: '/api/domains',
  registerPage: '/register',
};

export type FedConfig = {
  enabled: boolean;
  partnerName: string;
  baseUrl: string;
  docsUrl: string;
  endpoints: typeof FED_DEFAULT_ENDPOINTS;
  /** 我方挑出来「上架给对方」的部分后缀（必须是本站生效后缀的子集） */
  publishedRoots: string[];
  /** 对方给我方开的无限额账户 Bearer Token（我方调对方 API 用） */
  outboundToken: string;
  /** 对方调我方 /api/federation/v1 的专用 token（可反复复制） */
  inboundToken: string;
  mode: 'proxy' | 'link';
  /** 每用户每天可通过合作通道发起多少次 */
  dailyLimit: number;
};

export function defaultFedConfig(): FedConfig {
  return {
    enabled: false,
    partnerName: 'Zerexa Domains',
    baseUrl: 'https://nic.fj.kg',
    docsUrl: 'https://nic.fj.kg/api',
    endpoints: { ...FED_DEFAULT_ENDPOINTS },
    publishedRoots: [],
    outboundToken: '',
    inboundToken: '',
    mode: 'proxy',
    dailyLimit: 5,
  };
}

const ensured = new WeakSet<object>();

export async function ensureFederationTables(env: any): Promise<void> {
  const db = env?.DB;
  if (!db) return;
  if (db && typeof db === 'object' && ensured.has(db as object)) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS federation_roots (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    domain     TEXT NOT NULL,
    partner    TEXT NOT NULL DEFAULT '',
    enabled    INTEGER NOT NULL DEFAULT 1,
    note       TEXT NOT NULL DEFAULT '',
    source     TEXT NOT NULL DEFAULT 'manual',   -- sync | manual
    created_at INTEGER NOT NULL,
    UNIQUE(domain, partner)
  )`).run();
  await db.prepare(`CREATE TABLE IF NOT EXISTS federation_orders (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    direction  TEXT NOT NULL,                    -- inbound | outbound
    fqdn       TEXT NOT NULL,
    label      TEXT NOT NULL DEFAULT '',
    root       TEXT NOT NULL DEFAULT '',
    user_id    INTEGER,
    status     TEXT NOT NULL DEFAULT 'ok',       -- ok | failed | redirect
    remote_ref TEXT NOT NULL DEFAULT '',
    message    TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL
  )`).run();
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_fed_orders_user ON federation_orders(user_id, created_at)').run();
  if (db && typeof db === 'object') ensured.add(db as object);
}

export async function fedConfig(env: any): Promise<FedConfig> {
  let parsed: any = null;
  try { parsed = JSON.parse(String(await readSetting(env, FEDERATION_KEY) || '')); } catch { /* 空或旧值 */ }
  const d = defaultFedConfig();
  if (!parsed || typeof parsed !== 'object') return d;
  const ep = { ...d.endpoints };
  for (const k of Object.keys(ep) as (keyof typeof ep)[]) {
    const v = String(parsed?.endpoints?.[k] || '').trim();
    if (v && /^\/[A-Za-z0-9_\-/.{}=?&]*$/.test(v)) ep[k] = v.slice(0, 120);
  }
  return {
    enabled: !!parsed.enabled,
    partnerName: String(parsed.partnerName || d.partnerName).trim().slice(0, 60) || d.partnerName,
    baseUrl: normBase(parsed.baseUrl) || d.baseUrl,
    docsUrl: normBase(parsed.docsUrl) || d.docsUrl,
    endpoints: ep,
    publishedRoots: normRoots(parsed.publishedRoots),
    outboundToken: String(parsed.outboundToken || '').trim().slice(0, 500),
    inboundToken: String(parsed.inboundToken || '').trim().slice(0, 500),
    mode: parsed.mode === 'link' ? 'link' : 'proxy',
    dailyLimit: Math.min(100, Math.max(1, Number(parsed.dailyLimit) || 5)),
  };
}

export function normBase(v: unknown): string {
  let s = String(v || '').trim().replace(/\/+$/, '');
  if (!s) return '';
  if (!/^https:\/\//i.test(s)) return '';       // 只收 HTTPS，拒绝 http / javascript:
  try { const u = new URL(s); return `${u.origin}${u.pathname.replace(/\/+$/, '')}`; }
  catch { return ''; }
}

export function normRoots(raw: unknown): string[] {
  const out: string[] = [];
  const list = Array.isArray(raw) ? raw : String(raw || '').split(/[\s,，;；]+/);
  for (const x of list) {
    const d = normalizeDomain(x);
    if (d && /^[a-z0-9\-]+(\.[a-z0-9\-]+)+$/.test(d) && !out.includes(d)) out.push(d);
  }
  return out.slice(0, 100);
}

export async function saveFedConfig(env: any, cfg: FedConfig): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO settings(key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`
  ).bind(FEDERATION_KEY, JSON.stringify(cfg)).run();
}

/** 后台视图：outbound 只回掩码，inbound 明文回给管理员以便随时复制给对方站长。 */
export function maskToken(t: string): string {
  const s = String(t || '');
  if (!s) return '';
  return s.length <= 12 ? `${s.slice(0, 3)}••••` : `${s.slice(0, 8)}••••${s.slice(-4)}`;
}

export function publicFedConfig(cfg: FedConfig) {
  return {
    enabled: cfg.enabled,
    partnerName: cfg.partnerName,
    baseUrl: cfg.baseUrl,
    docsUrl: cfg.docsUrl,
    endpoints: cfg.endpoints,
    publishedRoots: cfg.publishedRoots,
    mode: cfg.mode,
    dailyLimit: cfg.dailyLimit,
    /** 只回掩码：对方给我方的凭据绝不回明文 */
    outboundToken: maskToken(cfg.outboundToken),
    outboundConfigured: !!cfg.outboundToken,
    /** 我方给对方的专用接口 token：站长要复制给对方，可反复取回 */
    inboundToken: cfg.inboundToken,
    inboundConfigured: !!cfg.inboundToken,
  };
}

export function newFedToken(): string {
  return FED_TOKEN_PREFIX + randomToken(24);   // fd_ + 48 hex
}

/** 校验合作站专用 token（恒定时间比较）。 */
export async function verifyFedToken(env: any, raw: unknown): Promise<boolean> {
  const plain = String(raw || '').trim();
  const cfg = await fedConfig(env);
  if (!cfg.enabled || !cfg.inboundToken || !plain.startsWith(FED_TOKEN_PREFIX)) return false;
  const [a, b] = await Promise.all([sha256(plain), sha256(cfg.inboundToken)]);
  return safeEqual(a, b);
}

/** 我方给对方开的「无限额账户」：role=admin 使 createDomainCore 免积分 /
 *  免审核 / 免配额 / 免滑块；quota=-1 明确不限量。该账户没有可登录口令，
 *  专用 token 只用于 /api/federation/v1，不产生 session、进不了后台。 */
export async function ensureFederationAccount(env: any): Promise<any> {
  const row: any = await env.DB.prepare('SELECT * FROM users WHERE email = ?')
    .bind(FED_SERVICE_EMAIL).first().catch(() => null);
  if (row) return row;
  const hash = await sha256(randomToken(32));
  await env.DB.prepare(
    `INSERT OR IGNORE INTO users (email, password_hash, role, status, quota, created_at)
     VALUES (?, ?, 'admin', 'active', -1, ?)`
  ).bind(FED_SERVICE_EMAIL, hash, now()).run();
  const made: any = await env.DB.prepare('SELECT * FROM users WHERE email = ?')
    .bind(FED_SERVICE_EMAIL).first();
  return made;
}

export async function federationUser(env: any) {
  const u = await ensureFederationAccount(env);
  return {
    id: Number(u.id), email: u.email, role: 'admin', status: 'active',
    quota: -1, quotaUnlimited: true, ban_reason: null, token: '',
    expiresAt: now() + 60_000,
    raw: { id: Number(u.id), email: u.email, role: u.role, status: u.status, quota: -1 },
  };
}

/* ── 对方上架到我方的后缀 ─────────────────────────────────────────── */

export async function listFedRoots(env: any, onlyEnabled = false) {
  await ensureFederationTables(env);
  const { results } = await env.DB.prepare(
    `SELECT * FROM federation_roots ${onlyEnabled ? 'WHERE enabled = 1' : ''}
     ORDER BY enabled DESC, domain ASC LIMIT 200`
  ).all();
  return (results || []).map((r: any) => ({
    id: Number(r.id), domain: String(r.domain), partner: String(r.partner || ''),
    enabled: Number(r.enabled) === 1, note: String(r.note || ''),
    source: String(r.source || 'manual'), createdAt: Number(r.created_at || 0),
  }));
}

export async function addFedRoots(env: any, domains: string[], partner: string, source = 'manual') {
  await ensureFederationTables(env);
  const clean = normRoots(domains);
  let added = 0;
  for (const d of clean) {
    const r: any = await env.DB.prepare(
      `INSERT OR IGNORE INTO federation_roots (domain, partner, enabled, note, source, created_at)
       VALUES (?, ?, 1, '', ?, ?)`
    ).bind(d, partner, source, now()).run();
    added += Number(r?.meta?.changes ?? 0);
  }
  return { added, total: clean.length };
}

export async function setFedRootEnabled(env: any, domain: string, enabled: boolean) {
  await ensureFederationTables(env);
  const r: any = await env.DB.prepare('UPDATE federation_roots SET enabled = ? WHERE domain = ?')
    .bind(enabled ? 1 : 0, normalizeDomain(domain)).run();
  return Number(r?.meta?.changes ?? 0) > 0;
}

export async function removeFedRoot(env: any, domain: string) {
  await ensureFederationTables(env);
  const r: any = await env.DB.prepare('DELETE FROM federation_roots WHERE domain = ?')
    .bind(normalizeDomain(domain)).run();
  return Number(r?.meta?.changes ?? 0) > 0;
}

/* ── 跨站订单 ────────────────────────────────────────────────────── */

export async function addFedOrder(env: any, o: {
  direction: 'inbound' | 'outbound'; fqdn: string; label?: string; root?: string;
  userId?: number | null; status?: string; remoteRef?: string; message?: string;
}) {
  await ensureFederationTables(env);
  await env.DB.prepare(
    `INSERT INTO federation_orders (direction, fqdn, label, root, user_id, status, remote_ref, message, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(o.direction, o.fqdn, o.label || '', o.root || '', o.userId ?? null,
    o.status || 'ok', String(o.remoteRef || '').slice(0, 200),
    String(o.message || '').slice(0, 500), now()).run();
}

export async function listFedOrders(env: any, limit = 100) {
  await ensureFederationTables(env);
  const { results } = await env.DB.prepare('SELECT * FROM federation_orders ORDER BY id DESC LIMIT ?')
    .bind(limit).all();
  return (results || []).map((r: any) => ({
    id: Number(r.id), direction: String(r.direction), fqdn: String(r.fqdn),
    label: String(r.label || ''), root: String(r.root || ''),
    userId: r.user_id ? Number(r.user_id) : null, status: String(r.status),
    remoteRef: String(r.remote_ref || ''), message: String(r.message || ''),
    createdAt: Number(r.created_at || 0),
  }));
}

export async function fedDailyCount(env: any, userId: number): Promise<number> {
  await ensureFederationTables(env);
  const since = now() - 86_400_000;
  const r: any = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM federation_orders
     WHERE user_id = ? AND direction = 'outbound' AND status <> 'failed' AND created_at >= ?`
  ).bind(userId, since).first().catch(() => ({ n: 0 }));
  return Number(r?.n || 0);
}

/* ── 对端调用（真 fetch，失败如实回状态，绝不包装成成功） ──────────── */

export function partnerUrl(cfg: FedConfig, pathKey: keyof typeof FED_DEFAULT_ENDPOINTS, q: Record<string, string> = {}) {
  const tpl = cfg.endpoints[pathKey] || FED_DEFAULT_ENDPOINTS[pathKey];
  let path = tpl;
  for (const [k, v] of Object.entries(q)) path = path.replace(`{${k}}`, encodeURIComponent(v));
  const u = new URL(path.replace(/^\//, ''), cfg.baseUrl.replace(/\/+$/, '') + '/');
  return u.toString();
}

export async function partnerFetch(cfg: FedConfig, pathKey: keyof typeof FED_DEFAULT_ENDPOINTS, init: RequestInit = {}, q: Record<string, string> = {}) {
  const url = partnerUrl(cfg, pathKey, q);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const headers: Record<string, string> = { Accept: 'application/json', ...(init.headers as any || {}) };
    if (cfg.outboundToken) headers.Authorization = `Bearer ${cfg.outboundToken}`;
    if (init.body) headers['Content-Type'] = 'application/json';
    const res = await fetch(url, { ...init, headers, signal: ctrl.signal });
    const text = await res.text();
    let json: any = null;
    try { json = JSON.parse(text); } catch { /* 非 JSON：如实回文本片段 */ }
    return {
      ok: res.ok, httpStatus: res.status, url, json,
      /* 对方文档明写「不要只看 HTTP 200，还应检查 success、code 和业务状态」 */
      bizOk: res.ok && (!json || json.success !== false) && (!json || !json.code || json.code === 0 || json.code === '0'),
      text: text.slice(0, 500),
    };
  } catch (e: any) {
    return { ok: false, httpStatus: 0, url, json: null, bizOk: false,
      text: '', error: String(e?.message || e).slice(0, 200) };
  } finally { clearTimeout(timer); }
}

/** 从对方响应里尽力解析后缀列表；兼容多种形状，解析不到就明确返回空。 */
export function parsePartnerRoots(json: any): string[] {
  if (!json || typeof json !== 'object') return [];
  const candidates = [json.roots, json.rootDomains, json.domains, json.data?.roots,
    json.data?.rootDomains, json.data?.items, json.items, json.data];
  for (const c of candidates) {
    if (!Array.isArray(c)) continue;
    const out = normRoots(c.map((x: any) => typeof x === 'string' ? x : (x?.domain || x?.root || x?.name || '')));
    if (out.length) return out;
  }
  return [];
}
