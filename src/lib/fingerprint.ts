/**
 * Z.147b · 浏览器指纹（只收哈希，不收原始 UA）
 *
 * 前端 fingerprintClient.ts 用 canvas / 屏幕 / 时区 / 语言等算一个稳定 hash，
 * 写进 noxc_fp Cookie；OAuth 回调是浏览器跳转，Cookie 会原样带回来。
 * 服务端只认 /^[a-f0-9]{16,64}$/ 的哈希，绝不记录或回传原始设备信息。
 *
 * 用途：与 IP 段周限并列，防止同一设备换 IP 反复通过 NodeLoc / GitHub 建号。
 * 指纹缺失（隐私模式 / 禁 Cookie）时降级为只用 IP 段维度，不把人锁死。
 */
export const FP_COOKIE = 'noxc_fp';
export const FP_PATTERN = /^[a-f0-9]{16,64}$/;

/** 从请求 Cookie 读取指纹；缺失 / 非法一律返回 null */
export function readFingerprint(c: any): string | null {
  try {
    const raw = String(c?.req?.header?.('cookie') || '');
    const hit = raw.split(';').map((x) => x.trim())
      .find((x) => x.startsWith(FP_COOKIE + '='));
    if (!hit) return null;
    const v = decodeURIComponent(hit.slice(FP_COOKIE.length + 1)).toLowerCase();
    return FP_PATTERN.test(v) ? v : null;
  } catch { return null; }
}

/** 纯函数：给前端 hash 算法同款的校验（回归与服务端共用口径） */
export function validFingerprint(v: unknown): boolean {
  return FP_PATTERN.test(String(v ?? '').toLowerCase());
}
