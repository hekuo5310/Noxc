/**
 * Z.147b · 浏览器指纹检测（本地算哈希，只把 16 位 hex 写进 Cookie）
 *
 * 采集：UA / 平台 / 语言 / 屏幕 / 时区 / 并发数 / 触控点 + canvas 渲染 + WebGL。
 * 不上传原始设备信息；服务端只认 [a-f0-9]{16,64} 的哈希（lib/fingerprint.ts）。
 * 指纹缺失时注册限次自动降级为只用 IP 段，不阻断登录。
 */
import { FP_COOKIE, FP_PATTERN } from '../../lib/fingerprint';

function fnv(str: string, seed: number): string {
  let h = seed >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return ('00000000' + h.toString(16)).slice(-8);
}

function canvasHash(): string {
  try {
    const cv = document.createElement('canvas');
    cv.width = 220; cv.height = 40;
    const ctx = cv.getContext('2d');
    if (!ctx) return 'no2d';
    ctx.textBaseline = 'top';
    ctx.font = "14px 'Arial'";
    ctx.fillStyle = '#3b6cff';
    ctx.fillRect(2, 2, 216, 36);
    ctx.fillStyle = '#f6f2e8';
    ctx.fillText('Noxc · 指纹检测 🌐 Cwm fjordbank', 4, 6);
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = '#e05a2b';
    ctx.beginPath(); ctx.arc(60, 22, 12, 0, Math.PI * 2); ctx.fill();
    return fnv(cv.toDataURL(), 0x811c9dc5);
  } catch { return 'no2d'; }
}

function webglHash(): string {
  try {
    const cv = document.createElement('canvas');
    const gl: any = cv.getContext('webgl') || cv.getContext('experimental-webgl');
    if (!gl) return 'nogl';
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const r = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '';
    return fnv(String(r || gl.getParameter(gl.RENDERER) || 'nogl'), 0x9e3779b9);
  } catch { return 'nogl'; }
}

export function browserFingerprint(): string {
  const n: any = navigator || {}, s: any = screen || {};
  let tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch {}
  const parts = [
    n.userAgent, n.platform, n.language, (n.languages || []).join(','),
    s.width + 'x' + s.height, s.colorDepth, String(window.devicePixelRatio || 1),
    tz, String(new Date().getTimezoneOffset()),
    String(n.hardwareConcurrency ?? ''), String(n.maxTouchPoints ?? ''),
    canvasHash(), webglHash(),
  ].map((x) => String(x ?? ''));
  return fnv(parts.join('|'), 0x811c9dc5) + fnv(parts.reverse().join('#'), 0x85ebca6b);
}

function cookieFp(): string | null {
  try {
    const hit = document.cookie.split(';').map((x) => x.trim())
      .find((x) => x.startsWith(FP_COOKIE + '='));
    const v = hit ? decodeURIComponent(hit.slice(FP_COOKIE.length + 1)).toLowerCase() : '';
    return FP_PATTERN.test(v) ? v : null;
  } catch { return null; }
}

/** 页面启动同步执行：OAuth 跳转前 Cookie 一定已经就位 */
export function ensureFingerprint(): string | null {
  const hit = cookieFp();
  if (hit) return hit;
  try {
    const fp = browserFingerprint();
    if (!FP_PATTERN.test(fp)) return null;
    const secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${FP_COOKIE}=${fp}; Path=/; Max-Age=15552000; SameSite=Lax${secure}`;
    return fp;
  } catch { return null; }
}

/** 站长在站点策略里关掉指纹检测时清掉本地哈希 */
export function clearFingerprint(): void {
  try { document.cookie = `${FP_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`; } catch {}
}
