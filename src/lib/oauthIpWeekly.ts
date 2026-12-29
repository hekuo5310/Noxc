/**
 * Z.147 · 同一 IP 段每周通过 NodeLoc / GitHub 注册的次数
 *
 * IPv4 按 /24、IPv6 按 /64 归段；自然周以周一为起点（站点时区 UTC+8）。
 * 默认每周 1 次，两种第三方登录合计计数；后台「站点策略」可改次数或设 0 关闭。
 */
import { sitePolicy, ipSegment, weekKey } from './sitePolicy.js';

const TABLE = 'oauth_ip_weekly';

async function ensure(db: any) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS ${TABLE} (
    seg TEXT NOT NULL,
    week TEXT NOT NULL,
    user_id INTEGER NOT NULL,
    provider TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    PRIMARY KEY (seg, week)
  )`).run();
}

/** 返回 null 表示放行，否则返回中文拒绝原因 */
export async function oauthIpWeeklyReject(env: any, ip: string): Promise<string | null> {
  const p = await sitePolicy(env);
  if (p.oauthIpWeeklyLimit <= 0) return null;
  const seg = ipSegment(ip);
  if (!seg) return null;
  const week = weekKey();
  await ensure(env.DB);
  const row: any = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${TABLE} WHERE seg = ? AND week = ?`)
    .bind(seg, week).first().catch(() => ({ n: 0 }));
  if (Number(row?.n || 0) >= p.oauthIpWeeklyLimit)
    return `该网络本周已通过第三方登录注册 ${row.n} 个账号（上限 ${p.oauthIpWeeklyLimit} 个），请下周再试`;
  return null;
}

export async function recordOauthIpWeek(env: any, ip: string, userId: number, provider: string) {
  const p = await sitePolicy(env);
  if (p.oauthIpWeeklyLimit <= 0) return;
  const seg = ipSegment(ip);
  if (!seg) return;
  await ensure(env.DB);
  await env.DB.prepare(
    `INSERT OR IGNORE INTO ${TABLE} (seg, week, user_id, provider, created_at) VALUES (?,?,?,?,?)`
  ).bind(seg, weekKey(), userId, provider, Date.now()).run().catch(() => null);
}

/* ── Z.147b · 浏览器指纹维度 ─────────────────────────────────────────
   与 IP 段周限并列：任一维度超限即拒。指纹只存哈希，不存原始设备信息。 */
import { readFingerprint } from './fingerprint.js';

const FP_TABLE = 'oauth_fp_weekly';

async function ensureFp(db: any) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS ${FP_TABLE} (
    fp TEXT NOT NULL,
    week TEXT NOT NULL,
    user_id INTEGER NOT NULL,
    provider TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    PRIMARY KEY (fp, week)
  )`).run();
}

/** 返回 'ip_week_limit:...' / 'fp_week_limit:...' 或 null（放行） */
export async function oauthRegisterLimitReject(env: any, ip: string, c: any): Promise<string | null> {
  const ipRej = await oauthIpWeeklyReject(env, ip);
  if (ipRej) return 'ip_week_limit:' + ipRej;
  const p = await sitePolicy(env);
  if (!p.fingerprintEnabled || p.oauthFpWeeklyLimit <= 0) return null;
  const fp = readFingerprint(c);
  if (!fp) return null;               // 隐私模式 / 禁 Cookie：降级为只用 IP 段
  const week = weekKey();
  await ensureFp(env.DB);
  const row: any = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM ${FP_TABLE} WHERE fp = ? AND week = ?`
  ).bind(fp, week).first().catch(() => ({ n: 0 }));
  if (Number(row?.n || 0) >= p.oauthFpWeeklyLimit)
    return `fp_week_limit:该浏览器本周已通过第三方登录注册 ${row.n} 个账号（上限 ${p.oauthFpWeeklyLimit} 个），请下周再试`;
  return null;
}

/** 一次注册同时记两个维度；指纹缺失时只记 IP 段。 */
export async function recordOauthRegister(env: any, ip: string, c: any, userId: number, provider: string) {
  await recordOauthIpWeek(env, ip, userId, provider);
  const p = await sitePolicy(env);
  if (!p.fingerprintEnabled || p.oauthFpWeeklyLimit <= 0) return;
  const fp = readFingerprint(c);
  if (!fp) return;
  await ensureFp(env.DB);
  await env.DB.prepare(
    `INSERT OR IGNORE INTO ${FP_TABLE} (fp, week, user_id, provider, created_at) VALUES (?,?,?,?,?)`
  ).bind(fp, weekKey(), userId, provider, Date.now()).run().catch(() => null);
}
