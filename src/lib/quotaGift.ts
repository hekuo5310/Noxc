/**
 * Z.105 · 一次性配额空投：现有账号每人 +50，之后注册的用户不获得
 *
 * 站长需求原话：「现在给每个人50个配额 即时生效 之后注册的用户不会获得」，
 * 口径确认为「每人 +50 发放」（不是保底补到 50、也不是统一改成 50）。
 *
 * 设计要点：
 *   · **一次性**：settings 表一行 marker 抢锁，全局只发一次。marker 命中后
 *     稳态走 settingsCache（与 /api/config 共用同一份全表读，0 次额外 D1）。
 *   · **即时生效**：挂在 bootstrap 的非静态请求链上（首页首屏的 /api/config
 *     就会触发），发放成功后 clearSessionCache()，登录态 5 分钟缓存里的旧
 *     quota 当场失效，不用等用户重新登录。
 *   · **之后注册的用户不获得**：只 UPDATE 已经存在的 users 行，完全不碰
 *     default_quota 设置与注册路由。marker 保证 UPDATE 不会重跑，后来新建的
 *     账号天然不在这一批里。
 *   · **不破坏不限量**：管理员（role='admin'）与 quota < 0（不限量）跳过；
 *     没有人会因为这次空投从「不限量」变成有限配额。
 *   · **并发安全**：用 `INSERT ... ON CONFLICT DO NOTHING` 当跨 isolate 原子锁，
 *     只有 changes=1 的那个 isolate 执行 UPDATE。UPDATE 失败则删 marker 让
 *     下个请求重试，绝不吞掉发放、也绝不重复发放。
 */
import { readSetting, invalidateSettings } from './settingsCache.js';

export const QUOTA_GIFT_KEY = 'quota_gift_v1_plus50';
export const QUOTA_GIFT_AMOUNT = 50;
export const QUOTA_GIFT_CAP = 10000;   /* 与 util.validQuota 的上限一致 */

export type GiftResult = { granted: boolean; affected: number };

export async function applyQuotaGift(env: any): Promise<GiftResult> {
  /* 稳态：缓存命中即整段跳过，0 次额外 D1 */
  try {
    const hit = await readSetting(env, QUOTA_GIFT_KEY);
    if (String(hit || '').trim() === '1') return { granted: false, affected: 0 };
  } catch { /* 表未建：继续尝试抢锁 */ }

  /* 跨 isolate 原子抢锁：SQLite 的 ON CONFLICT DO NOTHING 由 D1 单库串行保证 */
  let claimed: any;
  try {
    claimed = await env.DB.prepare(
      "INSERT INTO settings(key, value) VALUES (?, '1') ON CONFLICT(key) DO NOTHING"
    ).bind(QUOTA_GIFT_KEY).run();
  } catch { return { granted: false, affected: 0 }; }
  const changes = Number(claimed?.meta?.changes ?? 0);
  if (changes !== 1) {
    /* 别的 isolate 已经领走这次发放：把 marker 带回本 isolate 的配置缓存 */
    invalidateSettings();
    return { granted: false, affected: 0 };
  }

  try {
    const res: any = await env.DB.prepare(
      'UPDATE users SET quota = MIN(quota + ?, ?) WHERE role != ? AND quota >= 0'
    ).bind(QUOTA_GIFT_AMOUNT, QUOTA_GIFT_CAP, 'admin').run();
    const affected = Number(res?.meta?.changes ?? 0);
    /* 审计留痕：无操作者（系统发放），方便后台查「这批到底发给多少人」 */
    try {
      await env.DB.prepare(
        'INSERT INTO audit_log (user_id, action, target, detail, ip, created_at) VALUES (?,?,?,?,?,?)'
      ).bind(null, 'system.quota_gift', 'users',
        `一次性配额空投 +${QUOTA_GIFT_AMOUNT}，affected=${affected}`, '', Date.now()).run();
    } catch { /* 审计失败不影响发放 */ }
    invalidateSettings();
    return { granted: true, affected };
  } catch {
    /* UPDATE 失败：撤掉锁，下个请求重试，绝不把这次发放吞掉 */
    try {
      await env.DB.prepare('DELETE FROM settings WHERE key = ?').bind(QUOTA_GIFT_KEY).run();
    } catch { /* 删不掉时下个 isolate 会看到 claimed 状态，靠人工介入 */ }
    invalidateSettings();
    return { granted: false, affected: 0 };
  }
}
