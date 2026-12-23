/**
 * Z.106 · 本站自有域名免费注册 + 自动审核（即时开通）
 *
 * 站长口径（2026-12-23）：「现在不需要10NL注册noxc域名 免费 自动审核」。
 *
 * 开关：后台「站点设置 → 本站域名免费注册」存 settings.free_register_enabled；
 * 缺省回落到部署变量 FREE_REGISTER（wrangler.toml 默认 "1" = 立即生效）。
 * 站长取消勾选即恢复原来的 10 NL 收银台与人工/AI 审核，可一键回滚。
 *
 * 范围：只对**本站自有后缀**生效，合作方后缀（partner_api_config.roots，
 * 如 fj.kg / awa.bz / 3fmc）仍按合作方限时价走 NL 收银台，一字不动。
 * 组合判定放在 reservedNl.ts 的 freeLocalRoot()，那里已有合作后缀白名单。
 */
import { readSetting } from './settingsCache.js';

export const FREE_REGISTER_KEY = 'free_register_enabled';

/** 免费注册是否开启：后台设置优先，缺省看部署变量；都无则关闭（回归环境保持旧口径）。 */
export async function freeRegisterEnabled(env: any): Promise<boolean> {
  let v: string | undefined;
  try { v = await readSetting(env, FREE_REGISTER_KEY); }
  catch { /* 表未建：回落部署变量 */ }
  if (v !== undefined && String(v).trim() !== '') return String(v).trim() !== '0';
  return String(env?.FREE_REGISTER ?? '').trim() === '1';
}
