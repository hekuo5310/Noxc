/**
 * 站点接驳 · 数据层（单一真源）
 *
 * 站长口径（配合聊天截图）：「各开一个无限额的账户，互相通过 api 请求」，
 * 「或者是深度接入，单独开接口」→ 站长回「這個可行」。
 * 本次接驳对象：**nic.fj.kg**。后台入口**不在「站点设置」里**，而是与它
 * 并列、紧挨着的独立标签页「站点接驳」（见 Admin.tsx / legacy/admin.ts）。
 *
 * 三件事：
 *   1) 本站为 nic.fj.kg **单独开一个无限额账户**（role=user 不进后台、
 *      quota=-1、两个积分池都写 -1 哨兵 → 不扣积分也不消耗），
 *      域名归属它，站长在「用户 / 全部子域名」里照样看得到；
 *   2) **单独开接口** `/api/bridge/v1/*`，用专属入站 key，不复用普通用户
 *      的 `/api/open/v1`（那个是「人人自动有 key」用的）；
 *   3) 反向「互相 API 请求」：后台填 nic.fj.kg 给本站的出站 key，
 *      通过 `/api/admin/bridge/*` 代理到对方站点查名 / 注册 / 测连通。
 *
 * 表用运行时 CREATE TABLE IF NOT EXISTS，不改 schema.sql、不触发 CI 的
 * 远程 D1 初始化。明文口径沿用 API key：我们发给对方的入站 key 存明文，
 * 后台随时可复制；对方给我们的出站 key 只回掩码，留空表示不修改。
 */
import { randomToken, sha256 } from './crypto.js';
import { now } from './util.js';

const ensured = new WeakSet<object>();

export const BRIDGE_KEY_PREFIX = 'bk_';
export const BRIDGE_DEFAULT_HOST = 'nic.fj.kg';
export const BRIDGE_DEFAULT_BASE = 'https://nic.fj.kg';
export const BRIDGE_ACCOUNT_EMAIL = 'bridge@nic.fj.kg';
export const BRIDGE_SCOPES = ['bridge:read', 'bridge:create'] as const;

export async function ensureBridgeTables(env: any): Promise<void> {
  const db = env?.DB;
  if (!db) return;
  if (db && typeof db === 'object' && ensured.has(db as object)) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS bridge_peers (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    host                TEXT NOT NULL UNIQUE,
    label               TEXT NOT NULL DEFAULT '',
    base_url            TEXT NOT NULL DEFAULT '',
    outbound_key        TEXT NOT NULL DEFAULT '',
    inbound_key_hash    TEXT NOT NULL DEFAULT '',
    inbound_key_plain   TEXT NOT NULL DEFAULT '',
    inbound_key_prefix  TEXT NOT NULL DEFAULT '',
    local_user_id       INTEGER,
    enabled             INTEGER NOT NULL DEFAULT 1,
    note                TEXT NOT NULL DEFAULT '',
    created_at          INTEGER NOT NULL,
    updated_at          INTEGER NOT NULL
  )`).run();
  if (db && typeof db === 'object') ensured.add(db as object);
}

function maskKey(k: unknown): string {
  const s = String(k || '');
  if (!s) return '';
  return s.length <= 10 ? '••••••••' : s.slice(0, 6) + '••••••' + s.slice(-4);
}

/** 后台视图：出站 key 只回掩码；入站 key 回明文（给对方复制用）。 */
export function publicPeer(r: any) {
  return {
    id: Number(r.id),
    host: String(r.host || ''),
    label: String(r.label || ''),
    baseUrl: String(r.base_url || ''),
    outboundKeyMasked: maskKey(r.outbound_key),
    hasOutboundKey: !!String(r.outbound_key || ''),
    inboundKey: String(r.inbound_key_plain || ''),
    inboundKeyPrefix: String(r.inbound_key_prefix || ''),
    hasInboundKey: !!String(r.inbound_key_hash || ''),
    localUserId: r.local_user_id ? Number(r.local_user_id) : null,
    enabled: Number(r.enabled) === 1,
    note: String(r.note || ''),
    createdAt: Number(r.created_at || 0),
    updatedAt: Number(r.updated_at || 0),
  };
}

export async function getPeer(env: any, host = BRIDGE_DEFAULT_HOST) {
  await ensureBridgeTables(env);
  const r: any = await env.DB.prepare('SELECT * FROM bridge_peers WHERE host = ?')
    .bind(host).first().catch(() => null);
  return r || null;
}

/**
 * 一键接驳：幂等。建无限额账户（两池 -1 哨兵）+ 发一把专属入站 key +
 * 写 peer 行。已存在则直接返回现有，不重复建号、不重发 key。
 *
 * 为什么两池写 -1：points.ts 的 addPoints / pointPools.ts 的 addPoolPoints
 * 见 user_points.points === -1 就直接短路「不消耗、不发放」，checkLabelFor
 * 里 points < 0 视为足够。所以不改 createDomainCore 一行，接驳注册天然
 * 免积分、不消耗；账户仍是 role=user，进不了后台。
 */
export async function initBridge(env: any, host = BRIDGE_DEFAULT_HOST, base = BRIDGE_DEFAULT_BASE) {
  await ensureBridgeTables(env);
  const db = env.DB;
  const existing = await getPeer(env, host);
  if (existing) return { peer: publicPeer(existing), created: false };

  /* 账户：邮箱固定，密码哈希随机不可登录；API / 接驳 key 是唯一凭据。 */
  let acc: any = await db.prepare('SELECT id FROM users WHERE email = ?')
    .bind(BRIDGE_ACCOUNT_EMAIL).first().catch(() => null);
  if (!acc) {
    const ins: any = await db.prepare(
      `INSERT INTO users (email, password_hash, role, status, quota, created_at)
       VALUES (?, ?, 'user', 'active', -1, ?)`
    ).bind(BRIDGE_ACCOUNT_EMAIL, '!' + randomToken(24), now()).run();
    acc = { id: Number(ins?.meta?.last_row_id) };
  } else {
    await db.prepare('UPDATE users SET quota = -1, status = ? WHERE id = ?')
      .bind('active', Number(acc.id)).run();
  }
  const uid = Number(acc.id);

  /* 两池 -1 哨兵：normal 池由 points.ts 短路，short 池由 pointPools.ts 短路 */
  await db.prepare(
    `INSERT INTO user_points (user_id, points, updated_at) VALUES (?, -1, ?)
     ON CONFLICT(user_id) DO UPDATE SET points = -1, updated_at = excluded.updated_at`
  ).bind(uid, now()).run();
  await db.prepare(
    `INSERT INTO short_points (user_id, points, updated_at) VALUES (?, -1, ?)
     ON CONFLICT(user_id) DO UPDATE SET points = -1, updated_at = excluded.updated_at`
  ).bind(uid, now()).run().catch(() => { /* 老库没建 short_points 时忽略 */ });

  const plain = BRIDGE_KEY_PREFIX + randomToken(32);
  const hash = await sha256(plain);
  const prefix = plain.slice(0, 12) + '…';
  const ts = now();
  await db.prepare(
    `INSERT INTO bridge_peers
     (host, label, base_url, outbound_key, inbound_key_hash, inbound_key_plain,
      inbound_key_prefix, local_user_id, enabled, note, created_at, updated_at)
     VALUES (?, ?, ?, '', ?, ?, ?, ?, 1, ?, ?, ?)`
  ).bind(host, 'nic.fj.kg 互联', String(base || BRIDGE_DEFAULT_BASE),
    hash, plain, prefix, uid, '各开一个无限额账户，互相通过 API 请求', ts, ts).run();
  const row: any = await db.prepare('SELECT * FROM bridge_peers WHERE host = ?').bind(host).first();
  return { peer: publicPeer(row), created: true, userId: uid };
}

/** 保存配置。出站 key 留空 = 不修改已保存值；enabled / note 照常更新。 */
export async function saveBridgeConfig(env: any, host: string, patch: any) {
  await ensureBridgeTables(env);
  const row: any = await getPeer(env, host);
  if (!row) return null;
  const base = patch.baseUrl === undefined ? row.base_url : String(patch.baseUrl || '').trim().replace(/\/+$/, '');
  const label = patch.label === undefined ? row.label : String(patch.label || '').slice(0, 80);
  const note = patch.note === undefined ? row.note : String(patch.note || '').slice(0, 300);
  const enabled = patch.enabled === undefined ? Number(row.enabled) : (patch.enabled ? 1 : 0);
  const out = String(patch.outboundKey || '').trim();
  if (out) {
    await env.DB.prepare(
      `UPDATE bridge_peers SET base_url = ?, label = ?, note = ?, enabled = ?,
        outbound_key = ?, updated_at = ? WHERE host = ?`
    ).bind(base, label, note, enabled, out, now(), host).run();
  } else {
    await env.DB.prepare(
      `UPDATE bridge_peers SET base_url = ?, label = ?, note = ?, enabled = ?,
        updated_at = ? WHERE host = ?`
    ).bind(base, label, note, enabled, now(), host).run();
  }
  return publicPeer(await getPeer(env, host));
}

/** 重发入站 key：旧 key 立即失效（表只存一把）。 */
export async function rotateBridgeKey(env: any, host: string) {
  await ensureBridgeTables(env);
  const row: any = await getPeer(env, host);
  if (!row) return null;
  const plain = BRIDGE_KEY_PREFIX + randomToken(32);
  const hash = await sha256(plain);
  const prefix = plain.slice(0, 12) + '…';
  await env.DB.prepare(
    `UPDATE bridge_peers SET inbound_key_hash = ?, inbound_key_plain = ?,
      inbound_key_prefix = ?, updated_at = ? WHERE host = ?`
  ).bind(hash, plain, prefix, now(), host).run();
  return publicPeer(await getPeer(env, host));
}

/** 接驳账户概况（后台「无限额账户」一栏）。 */
export async function bridgeAccount(env: any, userId: number | null) {
  if (!userId) return null;
  const u: any = await env.DB.prepare(
    'SELECT id, email, role, status, quota FROM users WHERE id = ?'
  ).bind(userId).first().catch(() => null);
  if (!u) return null;
  const used: any = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM subdomains WHERE user_id = ? AND status <> 'rejected'"
  ).bind(userId).first().catch(() => ({ n: 0 }));
  return {
    id: Number(u.id), email: String(u.email), role: String(u.role),
    status: String(u.status), quota: Number(u.quota),
    unlimited: Number(u.quota) < 0, used: Number(used?.n || 0),
  };
}

/** 校验入站 key。返回构造好的 user + peer，供 /api/bridge/v1 复用 core。 */
export async function verifyBridgeKey(c: any, raw: unknown) {
  const plain = String(raw || '').trim();
  if (!plain.startsWith(BRIDGE_KEY_PREFIX) || plain.length < 40) return null;
  const hash = await sha256(plain);
  await ensureBridgeTables(c.env);
  const row: any = await c.env.DB.prepare(
    'SELECT * FROM bridge_peers WHERE inbound_key_hash = ?'
  ).bind(hash).first().catch(() => null);
  if (!row || Number(row.enabled) !== 1) return null;
  const u: any = await c.env.DB.prepare(
    'SELECT id, email, role, status, quota, ban_reason FROM users WHERE id = ?'
  ).bind(Number(row.local_user_id)).first().catch(() => null);
  if (!u || String(u.status) === 'banned') return null;
  return {
    peer: publicPeer(row),
    user: {
      id: Number(u.id), email: String(u.email), role: String(u.role || 'user'),
      status: String(u.status), quota: Number(u.quota),
      quotaUnlimited: Number(u.quota) < 0 || u.role === 'admin',
      ban_reason: u.ban_reason, token: '', expiresAt: now() + 60_000,
      raw: u,
    },
  };
}

export function extractBridgeKey(c: any): string {
  const auth = String(c.req.header('authorization') || '');
  if (/^Bearer\s+/i.test(auth)) return auth.replace(/^Bearer\s+/i, '').trim();
  return String(c.req.header('x-noxc-bridge-key') || '').trim();
}

/** 对方站点基址归一：只接受 https（或 localhost 便于回归），去掉尾斜杠。 */
export function normalizeBase(raw: unknown): string {
  let s = String(raw || '').trim().replace(/\/+$/, '');
  if (!s) return BRIDGE_DEFAULT_BASE;
  if (!/^https?:\/\//i.test(s)) s = 'https://' + s;
  return s;
}
