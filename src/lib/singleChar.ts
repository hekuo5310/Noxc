/**
 * Z.122 · 单字符域名注册禁令（2026-12-25）
 *
 * 站长口径：「从现在开始 禁止注册单字符域名」。
 *
 * 范围：只管「新建 / 注册」这一个动作。已存在的单字符域名，其 DNS 记录、
 * 续期、展示、转移、释放、WHOIS 查询一律不动，不追溯、不清理历史。
 * 管理员自建（后台补发）与已付款的 NL 兑换单豁免：前者是「开通」不是申请，
 * 后者钱已收，拦下只会制造退款工单。
 *
 * 默认全站禁止；如以后要放开，后台 settings.single_char_reg_allowed = '1'
 * 或部署变量 ALLOW_SINGLE_CHAR=1 即可回滚，不需要改代码重新发版。
 */
import { readSetting } from './settingsCache.js';

export const SINGLE_CHAR_ALLOW_KEY = 'single_char_reg_allowed';
export const SINGLE_CHAR_BLOCK_MESSAGE =
  '单字符域名已停止注册，请使用 2 个字符以上的前缀';

/** 归一化后长度为 1 才算单字符；不校验字符集（那是 validateLabel 的职责）。 */
export function isSingleCharLabel(label: unknown): boolean {
  return String(label ?? '').trim().toLowerCase().length === 1;
}

/** 本次申请是否被单字符禁令拦下。 */
export async function singleCharRegBlocked(env: any, label: unknown): Promise<boolean> {
  if (!isSingleCharLabel(label)) return false;
  let v: string | undefined;
  try { v = await readSetting(env, SINGLE_CHAR_ALLOW_KEY); }
  catch { /* settings 表未建：回落部署变量 */ }
  if (v !== undefined && String(v).trim() !== '') return String(v).trim() !== '1';
  return String(env?.ALLOW_SINGLE_CHAR ?? '').trim() !== '1';
}
