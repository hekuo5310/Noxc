/**
 * Z.104 · 广告推广位（每月 500 能量 / 到期强制续期弹窗）
 *
 * 站长需求原话：「开放打广告功能 每月500能量 到期会弹出弹窗（一定且无法关闭）
 * 要求续期 如果点不续期就下架广告 需上传logo 文案那些 类似这种」。
 *
 * 数据口径：
 *   · 价格 AD_PRICE_NL = 500 NL / 30 天，走站内 NL 钱包（nl_wallet，与
 *     「余额支付域名」同一份余额 + 同一本 nl_wallet_ledger 流水）。
 *   · 到期由 expires_at 判定：公开展示接口永远带 expires_at > now，即使
 *     cron 没跑也不会出现过期广告；sweepExpiredAds() 负责把状态落库成
 *     expired + decision_pending=1，触发服务端硬闸门。
 *   · 弹窗「一定且无法关闭」不是只靠前端：AD_RENEWAL_CODE 由 index.ts 的
 *     服务端闸门对所有非白名单 API 返回 403，前端 api.req 收到后强制重挂
 *     遮罩。用户只有两条出口：续期（扣 500 NL）/ 不续期（下架）。
 *
 * 建表沿用项目「运行时幂等 DDL + settings marker」惯例，不动 schema.sql
 * （CI 只在 schema.sql 变更时跑迁移），旧库自动补齐。
 */
import { readSetting } from './settingsCache.js';

export const AD_PRICE_NL = 500;
export const AD_PERIOD_MS = 30 * 24 * 60 * 60 * 1000;
export const AD_PERIOD_DAYS = 30;
export const AD_RENEWAL_CODE = 'ADS_RENEWAL_REQUIRED';
export const AD_SETTING_PRICE = 'ads_monthly_nl';
export const AD_SETTING_ENABLED = 'ads_enabled';
const SCHEMA_MARKER = 'ads_schema_v1';
const tableReady = new WeakSet<object>();

/* 素材长度：与站内其它文案口径一致，防超长撑破推广位 */
export const AD_LIMITS = {
  title: 60,
  copy: 160,
  link: 500,
  logo: 500,
} as const;

export type AdRow = {
  id: number;
  user_id: number;
  logo_url: string;
  title: string;
  copy: string;
  link: string;
  status: string;
  decision_pending: number;
  started_at: number;
  expires_at: number;
  renewed_at: number | null;
  created_at: number;
  updated_at: number;
};

/** 幂等建表：marker 命中后每个 isolate 0 次 DDL。 */
export async function ensureAdTables(env: any): Promise<void> {
  const db = env?.DB;
  if (db && typeof db === 'object' && tableReady.has(db as object)) return;
  try {
    const hit = await readSetting(env, SCHEMA_MARKER);
    if (String(hit || '').trim() === '1') {
      if (db && typeof db === 'object') tableReady.add(db as object);
      return;
    }
  } catch { /* settings 未建：继续 DDL 兜底 */ }
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS ads (
       id INTEGER PRIMARY KEY AUTOINCREMENT,
       user_id INTEGER NOT NULL,
       logo_url TEXT NOT NULL DEFAULT '',
       title TEXT NOT NULL,
       copy TEXT NOT NULL DEFAULT '',
       link TEXT NOT NULL DEFAULT '',
       status TEXT NOT NULL DEFAULT 'active',
       decision_pending INTEGER NOT NULL DEFAULT 0,
       started_at INTEGER NOT NULL,
       expires_at INTEGER NOT NULL,
       renewed_at INTEGER,
       created_at INTEGER NOT NULL,
       updated_at INTEGER NOT NULL
     )`
  ).run();
  await env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_ads_status_exp ON ads(status, expires_at)').run();
  await env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_ads_user ON ads(user_id, created_at)').run();
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS ad_renewals (
       id INTEGER PRIMARY KEY AUTOINCREMENT,
       ad_id INTEGER NOT NULL,
       user_id INTEGER NOT NULL,
       kind TEXT NOT NULL,
       amount INTEGER NOT NULL DEFAULT 0,
       order_id TEXT,
       created_at INTEGER NOT NULL
     )`
  ).run();
  await env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_ad_renewals_ad ON ad_renewals(ad_id, created_at)').run();
  await env.DB.prepare(
    "INSERT INTO settings (key, value) VALUES (?, '1') ON CONFLICT(key) DO UPDATE SET value = '1'"
  ).bind(SCHEMA_MARKER).run().catch(() => {});
  if (db && typeof db === 'object') tableReady.add(db as object);
}

/** 站长可在后台改价；脏值一律回落 500，绝不出现 0 元或天价。 */
export async function adPrice(env: any): Promise<number> {
  const raw = await readSetting(env, AD_SETTING_PRICE);
  const n = Number(raw);
  return Number.isFinite(n) && n >= 1 && n <= 100000 ? Math.floor(n) : AD_PRICE_NL;
}

export async function adsEnabled(env: any): Promise<boolean> {
  const v = await readSetting(env, AD_SETTING_ENABLED);
  return String(v ?? '1').trim() !== '0';
}

/** 把到期的 active 广告落库成 expired，并立起「待决策」标记。 */
export async function sweepExpiredAds(env: any, at = Date.now()): Promise<number> {
  await ensureAdTables(env);
  const r: any = await env.DB.prepare(
    `UPDATE ads SET status = 'expired', decision_pending = 1, updated_at = ?
     WHERE status = 'active' AND expires_at <= ?`
  ).bind(at, at).run().catch(() => ({ meta: { changes: 0 } }));
  return Number(r?.meta?.changes || 0);
}

/** 服务端闸门判定：名下有到期且未决策的广告 → 必须弹窗。 */
export async function pendingRenewals(env: any, userId: number): Promise<AdRow[]> {
  await ensureAdTables(env);
  await sweepExpiredAds(env);
  const { results } = await env.DB.prepare(
    `SELECT * FROM ads WHERE user_id = ? AND status = 'expired' AND decision_pending = 1
     ORDER BY expires_at ASC LIMIT 50`
  ).bind(userId).all();
  return (results || []) as AdRow[];
}

/** 公开视图：不返回 user_id / 邮箱 / 决策标记，只给推广位渲染需要的字段。 */
export function publicAd(r: AdRow): Record<string, unknown> {
  return {
    id: r.id,
    logoUrl: r.logo_url,
    title: r.title,
    copy: r.copy,
    link: r.link,
    expiresAt: Number(r.expires_at),
  };
}

/** 自己的视图：带状态与到期，供 /ads 页与弹窗使用。 */
export function myAd(r: AdRow): Record<string, unknown> {
  return {
    ...publicAd(r),
    status: r.status,
    decisionPending: Number(r.decision_pending) === 1,
    startedAt: Number(r.started_at),
    renewedAt: r.renewed_at ? Number(r.renewed_at) : null,
    createdAt: Number(r.created_at),
  };
}

const SAFE_URL = /^https?:\/\/[^\s"'<>]+$/i;
/** 只放行 http(s) 绝对地址与站内相对路径，挡掉 javascript: / data: 注入。 */
export function safeLink(v: unknown): string {
  const s = String(v ?? '').trim().slice(0, AD_LIMITS.link);
  if (!s) return '';
  if (/^\/(?!\/)[^\s"'<>]*$/.test(s)) return s;
  return SAFE_URL.test(s) ? s : '';
}

/** logo 只接受站内上传路径或 http(s) 图片 URL，SVG 一律拒绝（与头像同口径）。 */
export function safeLogo(v: unknown): string {
  const s = String(v ?? '').trim().slice(0, AD_LIMITS.logo);
  if (!s) return '';
  if (/^\/(?!\/)[^\s"'<>]*$/.test(s)) return s;
  if (!SAFE_URL.test(s)) return '';
  return /\.svg(\?|#|$)/i.test(s) ? '' : s;
}

export type AdDraft = { logoUrl: string; title: string; copy: string; link: string };
export function parseDraft(body: any): { ok: true; draft: AdDraft } | { ok: false; message: string } {
  const logoUrl = safeLogo(body?.logoUrl);
  const title = String(body?.title ?? '').trim().slice(0, AD_LIMITS.title);
  const copy = String(body?.copy ?? '').trim().slice(0, AD_LIMITS.copy);
  const link = safeLink(body?.link);
  if (!logoUrl) return { ok: false, message: '请上传 Logo（或填写有效的图片地址）' };
  if (!title) return { ok: false, message: '请填写广告标题' };
  if (!copy) return { ok: false, message: '请填写广告文案' };
  if (body?.link !== undefined && String(body?.link ?? '').trim() && !link) {
    return { ok: false, message: '跳转链接不合法，只支持 http(s) 或站内路径' };
  }
  return { ok: true, draft: { logoUrl, title, copy, link } };
}

/* ── NL 钱包：与 routes/energy.ts 的 walletBalance / walletAdd 完全同口径 ── */
export async function walletBalanceOf(env: any, uid: number): Promise<number> {
  const r: any = await env.DB.prepare('SELECT balance FROM nl_wallet WHERE user_id = ?')
    .bind(uid).first().catch(() => null);
  return Number(r?.balance || 0);
}

/** 原子扣款（balance + delta >= 0），每笔写流水；失败不扣钱。 */
export async function walletCharge(env: any, uid: number, delta: number, reason: string, orderId = ''):
  Promise<{ ok: boolean; balance: number }> {
  const ts = Date.now();
  /* 扣钱只用条件 UPDATE（balance + delta >= 0），与 energy.walletAdd 的
     负数分支逐字同口径；绝不先 upsert 再 UPDATE，否则会扣两次。 */
  const r: any = await env.DB.prepare(
    'UPDATE nl_wallet SET balance = balance + ?, updated_at = ? WHERE user_id = ? AND balance + ? >= 0'
  ).bind(delta, ts, uid, delta).run();
  if (!Number(r?.meta?.changes)) return { ok: false, balance: await walletBalanceOf(env, uid) };
  const balance = await walletBalanceOf(env, uid);
  await env.DB.prepare(
    'INSERT INTO nl_wallet_ledger (user_id, delta, balance_after, reason, order_id, created_at) VALUES (?,?,?,?,?,?)'
  ).bind(uid, delta, balance, String(reason || '').slice(0, 200), orderId, ts).run().catch(() => {});
  return { ok: true, balance };
}

/** 记一笔广告账（创建 / 续期 / 不续期），失败不影响主流程。 */
export async function logRenewal(env: any, adId: number, uid: number, kind: string, amount: number, orderId = ''): Promise<void> {
  await env.DB.prepare(
    'INSERT INTO ad_renewals (ad_id, user_id, kind, amount, order_id, created_at) VALUES (?,?,?,?,?,?)'
  ).bind(adId, uid, kind, amount, orderId, Date.now()).run().catch(() => {});
}

/* ── 服务端硬闸门（缓存版） ─────────────────────────────────────────────
   弹窗「一定」由服务端保证：绕过前端直接打功能 API 也会收到 403 +
   ADS_RENEWAL_REQUIRED，前端 api.req 见到就强制重挂不可关闭遮罩。
   按 (D1 binding, user_id) 缓存 30 秒，绝大多数用户 0 次 per-request 查询；
   续期 / 下架决策后主动失效。 */
const GATE_TTL = 30_000;
type GateMap = Map<number, { at: number; blocked: boolean }>;
let gateCaches = new WeakMap<object, GateMap>();
/** WeakMap 不可遍历，留一份引用表供状态变更后精确失效（不泄漏 DB 对象）。 */
let gateMaps = new Set<GateMap>();
const fallbackGate: GateMap = new Map();

function gateMap(env: any): GateMap {
  const db = env?.DB;
  if (!db || typeof db !== 'object') return fallbackGate;
  let m = gateCaches.get(db as object);
  if (!m) {
    m = new Map();
    gateCaches.set(db as object, m);
    gateMaps.add(m);
    if (gateMaps.size > 64) gateMaps = new Set([...gateMaps].slice(-32));
  }
  return m;
}

export function clearAdRenewalCache(userId?: number): void {
  if (userId === undefined) {
    gateCaches = new WeakMap();
    gateMaps = new Set();
    fallbackGate.clear();
    return;
  }
  fallbackGate.delete(userId);
  for (const m of gateMaps) m.delete(userId);
}

/** 给指定 env 的缓存打上「不阻断」或「阻断」，避免刚决策完还被旧值挡住。 */
export function setAdRenewalGate(env: any, userId: number, blocked: boolean): void {
  gateMap(env).set(userId, { at: Date.now(), blocked });
}

export async function hasPendingRenewal(env: any, userId: number): Promise<boolean> {
  const m = gateMap(env);
  const hit = m.get(userId);
  if (hit && Date.now() - hit.at < GATE_TTL) return hit.blocked;
  const rows = await pendingRenewals(env, userId);
  const blocked = rows.length > 0;
  m.set(userId, { at: Date.now(), blocked });
  return blocked;
}
