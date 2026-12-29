/**
 * Z.147 · NodeLoc / GitHub 账号的邮箱宽限期
 *
 * 第三方登录允许非白名单邮箱先进来，但必须在 N 天内（默认 14）换成允许的邮箱；
 * 前端据 /api/auth/me 的 emailChange 弹不可关闭的遮罩，到期后注册/兑换类写操作被拦。
 * 只记一张独立小表，不改 users 表、不碰 D1 migration。
 */
import { sitePolicy, oauthEmailAllowed, type SitePolicy } from './sitePolicy.js';
import { gatesExempt } from './gateExempt.js';
import { explicitlyAllowed } from './emailRule.js';

const TABLE = 'oauth_email_deadlines';

async function ensure(db: any) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS ${TABLE} (
    user_id INTEGER PRIMARY KEY,
    deadline INTEGER NOT NULL,
    created_at INTEGER NOT NULL
  )`).run();
}

export async function markEmailChangeRequired(
  env: any, userId: number, p?: SitePolicy, user?: any,
) {
  /* 已批准的邮箱申请（精确白名单）与存量账号不打宽限期标记：历史申请不用换 */
  const u: any = user || await env.DB.prepare(
    'SELECT id, email, role, quota, created_at FROM users WHERE id = ?'
  ).bind(userId).first().catch(() => null);
  if (await gatesExempt(env, u)) return;
  const pol = p || await sitePolicy(env);
  const days = pol.oauthEmailChangeDays;
  await ensure(env.DB);
  await env.DB.prepare(
    `INSERT INTO ${TABLE} (user_id, deadline, created_at) VALUES (?,?,?)
     ON CONFLICT(user_id) DO NOTHING`
  ).bind(userId, Date.now() + days * 86400_000, Date.now()).run().catch(() => null);
}

export async function clearEmailChangeRequired(env: any, userId: number) {
  try { await env.DB.prepare(`DELETE FROM ${TABLE} WHERE user_id = ?`).bind(userId).run(); }
  catch { /* 表还没建：无需清理 */ }
}

export async function emailChangeState(
  env: any, userId: number, mail: string, p?: SitePolicy, user?: any,
): Promise<{ required: boolean; expired: boolean; deadline: number; daysLeft: number; allowedDomains: string[] }> {
  const pol = p || await sitePolicy(env);
  /* 合作服务账号 / 管理员 / 存量账号 / 已批准邮箱申请：一律不要求换邮箱 */
  const u = user || await env.DB.prepare(
    'SELECT id, email, role, quota, created_at FROM users WHERE id = ?'
  ).bind(userId).first().catch(() => null);
  if (await gatesExempt(env, u))
    return { required: false, expired: false, deadline: 0, daysLeft: 0,
      allowedDomains: pol.oauthEmailDomains };
  const ok = oauthEmailAllowed(mail, pol.oauthEmailDomains)
    || await explicitlyAllowed(env, mail);
  let row: any = null;
  try { row = await env.DB.prepare(`SELECT deadline FROM ${TABLE} WHERE user_id = ?`).bind(userId).first(); }
  catch { /* 表未建 */ }
  const deadline = Number(row?.deadline || 0);
  const required = !!row && !ok;
  const daysLeft = deadline ? Math.max(0, Math.ceil((deadline - Date.now()) / 86400_000)) : 0;
  return {
    required, expired: required && deadline > 0 && Date.now() > deadline,
    deadline, daysLeft, allowedDomains: pol.oauthEmailDomains,
  };
}

/** 到期未改：拦住注册域名 / NL 兑换这类写操作，登录与查看仍可用。 */
export async function emailChangeBlock(
  env: any, userId: number, mail: string, user?: any,
): Promise<string | null> {
  const s = await emailChangeState(env, userId, mail, undefined, user);
  if (!s.expired) return null;
  return `邮箱更改宽限期已过，请先在「个人资料 → 更换邮箱」换成允许的邮箱（${s.allowedDomains.join(' / ')}）`;
}
