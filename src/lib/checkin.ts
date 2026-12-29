/**
 * Z.147 · 签到（无积分版）
 *
 * 复用既有 checkins 表（user_id / day / points / created_at），新签到 points 记 0，
 * 与已取消的积分制度彻底分开。门槛只数「累计签到次数」与「当月签到天数」：
 *   · 本站域名：无门槛
 *   · 合作方域名（除 fj.kg）：累计 N 次（默认 10）
 *   · fj.kg：当月签到满 N 天（默认 30，即 1–30 号全勤；31 号不可签到）
 */
import { sitePolicy, siteDay, checkinDayAllowed, checkinGateFor, type SitePolicy } from './sitePolicy.js';
import { now } from './util.js';
import { gatesExempt } from './gateExempt.js';

export type CheckinStatus = {
  today: string;
  checkedIn: boolean;
  canCheckIn: boolean;
  total: number;
  monthCount: number;
  month: string;
  dayAllowed: boolean;
  gates: { local: boolean; partner: boolean; fjkg: boolean; partnerNeed: number; fjkgNeed: number };
  /** Z.150 · 管理员无需签到、不受任何签到门槛限制 */
  isAdmin: boolean;
  exempt: boolean;
};

async function ensure(db: any) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS checkins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    day TEXT NOT NULL,
    points INTEGER NOT NULL,
    created_at INTEGER NOT NULL
  )`).run();
  await db.prepare('CREATE UNIQUE INDEX IF NOT EXISTS idx_checkins_user_day ON checkins(user_id, day)').run().catch(() => null);
}

export async function checkinStatus(
  env: any, userId: number, partnerRoots: string[], p?: SitePolicy, isAdmin = false,
): Promise<CheckinStatus> {
  const pol = p || await sitePolicy(env);
  const db = env.DB;
  const day = siteDay();
  const month = day.slice(0, 7);
  await ensure(db);
  const todayRow: any = await db.prepare('SELECT 1 AS ok FROM checkins WHERE user_id = ? AND day = ?')
    .bind(userId, day).first().catch(() => null);
  const totalRow: any = await db.prepare('SELECT COUNT(*) AS n FROM checkins WHERE user_id = ?')
    .bind(userId).first().catch(() => ({ n: 0 }));
  const monthRow: any = await db.prepare(
    "SELECT COUNT(*) AS n FROM checkins WHERE user_id = ? AND day LIKE ?"
  ).bind(userId, month + '-%').first().catch(() => ({ n: 0 }));
  const total = Number(totalRow?.n || 0), monthCount = Number(monthRow?.n || 0);
  const partner = checkinGateFor('awa.bz', partnerRoots, pol);
  const fjkg = checkinGateFor('fj.kg', partnerRoots, pol);
  return {
    today: day, checkedIn: !!todayRow,
    total, monthCount, month, dayAllowed: checkinDayAllowed(day, pol),
    isAdmin, exempt: isAdmin,
    /* 管理员：直接全开，按钮在前端禁用，服务端也不写签到记录 */
    canCheckIn: !isAdmin && !todayRow && checkinDayAllowed(day, pol),
    gates: {
      local: true,
      partner: isAdmin || total >= partner.total,
      fjkg: isAdmin || (monthCount >= fjkg.month && fjkg.month > 0),
      partnerNeed: partner.total, fjkgNeed: fjkg.month,
    },
  };
}

/** 签到；返回 null 表示今天已经签过或该日不可签到 */
export async function doCheckin(env: any, userId: number): Promise<{ ok: boolean; reason?: string; status: CheckinStatus }> {
  const p = await sitePolicy(env);
  const day = siteDay();
  const roots = await partnerRootsOf(env);
  if (!checkinDayAllowed(day, p))
    return { ok: false, reason: '每月 31 号不开放签到', status: await checkinStatus(env, userId, roots, p) };
  await ensure(env.DB);
  const res: any = await env.DB.prepare(
    'INSERT OR IGNORE INTO checkins (user_id, day, points, created_at) VALUES (?,?,0,?)'
  ).bind(userId, day, now()).run().catch(() => null);
  const changed = Number(res?.meta?.changes ?? 0) > 0;
  return { ok: changed, reason: changed ? undefined : '今天已经签到过了', status: await checkinStatus(env, userId, roots, p) };
}

/** 合作后缀白名单与 nlOfferOf 同源（settingsCache 里的 partner_api_config 解析结果）。 */
export async function partnerRootsOf(env: any): Promise<string[]> {
  try {
    const { reservedNlConfig } = await import('./reservedNl.js');
    const cfg: any = await reservedNlConfig(env);
    return Array.isArray(cfg?.partnerRoots) ? cfg.partnerRoots.map((x: any) => String(x)) : [];
  } catch { return []; }
}

/** 注册/下单前的签到门槛判定：管理员豁免；返回中文拒绝原因或 null */
export async function checkinGateReject(
  env: any, userId: number, root: string, isAdmin = false, rootsOverride?: string[],
  user?: any,
): Promise<string | null> {
  if (isAdmin) return null;
  /* Z.147c：合作服务账号 / 存量账号 / 已批准邮箱申请不套签到门槛 */
  if (await gatesExempt(env, user)) return null;
  const p = await sitePolicy(env);
  /* 调用方已拿到合作后缀白名单时直接复用，避免重复解析 settings。 */
  const roots = rootsOverride ?? await partnerRootsOf(env);
  const gate = checkinGateFor(root, roots, p);
  if (gate.kind === 'local') return null;
  const st = await checkinStatus(env, userId, roots, p);
  if (gate.kind === 'partner' && st.total < gate.total)
    return `合作方域名需累计签到 ${gate.total} 次，你已签到 ${st.total} 次，请先到签到页签到`;
  if (gate.kind === 'fjkg' && st.monthCount < gate.month)
    return `fj.kg 需当月签到满 ${gate.month} 天（1–30 号），你本月已签到 ${st.monthCount} 天`;
  return null;
}
