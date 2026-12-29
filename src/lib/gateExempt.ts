/**
 * Z.147c · 新规则的豁免口径（一处定义，四处共用）
 *
 * 站长口径：「不要误伤合作账号」「之前邮箱申请那些不用换」。
 * 以下三类账号一律不进 Z.147 新增的任何门槛：
 *   1) 合作方 B2B 专用服务账号 partner-*@service.noxc.local（含管理员）
 *   2) 精确白名单 / 已批准的「第三方邮箱注册申请」里的邮箱（email_allowlist）
 *   3) 功能上线前的存量账号（created_at < CUTOVER_MS）
 *
 * 理由：合作服务账号由 /api/partner/v1 用专用 key 调用，属于对方服务器的
 * B2B 通道；历史白名单申请是站长已经人工审过的，新邮箱域名规则不该追溯。
 */
import { explicitlyAllowed } from './emailRule.js';

/** 本轮功能上线时刻（UTC）。此前的账号一律视为存量。 */
export const CUTOVER_MS = Date.parse('2026-12-29T00:00:00Z');

/** 合作方专用服务账号邮箱形态，与 partnerApi.ts 的 PARTNER_ACCOUNT_DEFS 同源 */
export function isPartnerServiceMail(mail: unknown): boolean {
  return /^partner-[a-z0-9-]+@service\.noxc\.local$/i.test(String(mail ?? '').trim().toLowerCase());
}

/** 管理员 / 合作服务账号：走 B2B 通道，不套用户端签到与邮箱门槛 */
export function isPrivilegedAccount(u: any): boolean {
  if (!u) return false;
  if (String(u.role || '') === 'admin') return true;
  if (isPartnerServiceMail(u.email)) return true;
  /* 兼容只传了 id 的调用点：无限配额 + 服务账号形态由调用方补全 email */
  return false;
}

/** 存量账号（邮箱注册 / 旧 OAuth / 旧白名单申请），新规则不追溯 */
export function isExistingAccount(u: any, at: number = Date.now()): boolean {
  const created = Number(u?.created_at ?? 0);
  return created > 0 && created < CUTOVER_MS;
}

/**
 * 该账号是否完全豁免新增门槛。
 * 调用方传完整 user 行最准；只传 {id,email,role,quota,created_at} 也够用。
 */
export async function gatesExempt(env: any, u: any): Promise<boolean> {
  if (isPrivilegedAccount(u) || isExistingAccount(u)) return true;
  const mail = String(u?.email || '').trim().toLowerCase();
  if (!mail) return false;
  try { return await explicitlyAllowed(env, mail); }
  catch { return false; }
}

/** 无需查库的快判定：B2B / 管理员 / 存量。热路径先用它挡掉，再查白名单。 */
export function gatesExemptFast(u: any): boolean {
  return isPrivilegedAccount(u) || isExistingAccount(u);
}
