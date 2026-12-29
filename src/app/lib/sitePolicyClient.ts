/**
 * Z.147 · 站点策略前端接线
 *   · 邮箱宽限期：/api/auth/me 说需要改就弹不可关闭的遮罩（每页复查一次）
 *   · 圆角：/api/config 的 sitePolicy.roundCorners 决定 html[data-round]
 */
import { loadBranding } from './runtime.js';
import { clearFingerprint, ensureFingerprint } from './fingerprintClient.js';

let overlay: HTMLElement | null = null;
let checking = false;

function removeOverlay() {
  if (overlay) { overlay.remove(); overlay = null; }
}

function showOverlay(s: any) {
  if (overlay) return;
  const list = (s.allowedDomains || []).join(' / ');
  const expired = !!s.expired;
  const el = document.createElement('div');
  el.id = 'emailChangeOverlay';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.innerHTML = `
    <style>
      #emailChangeOverlay{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;
        background:rgba(6,8,12,.86);backdrop-filter:blur(10px);padding:20px}
      #emailChangeOverlay .ec-card{max-width:440px;width:100%;background:var(--card,#161b22);color:var(--text,#e8ecf3);
        border:1px solid var(--hair,rgba(255,255,255,.12));border-radius:var(--noxc-radius,18px);padding:26px;
        box-shadow:0 24px 70px rgba(0,0,0,.5)}
      #emailChangeOverlay h2{margin:0 0 10px;font-size:19px}
      #emailChangeOverlay p{margin:0 0 10px;font-size:13.5px;line-height:1.8;color:var(--text-2,#a9b2c0)}
      #emailChangeOverlay .ec-list{font-size:12.5px;word-break:break-all;opacity:.85;margin-bottom:16px}
      #emailChangeOverlay a{display:block;text-align:center;text-decoration:none;padding:12px;border-radius:12px;
        background:#3b6cff;color:#fff;font-weight:700}
    </style>
    <div class="ec-card">
      <h2>${expired ? '邮箱更改宽限期已过' : '请更换账号邮箱'}</h2>
      <p>${expired
        ? '当前邮箱不在允许的范围内，且 14 天宽限期已过。更换后即可继续使用注册、兑换等功能。'
        : `你使用第三方登录的邮箱不在允许范围内，请在 ${s.daysLeft} 天内更换为允许的邮箱，之后可继续使用全部功能。`}</p>
      <div class="ec-list">允许的邮箱：${list}</div>
      <a href="/profile">前往个人资料更换邮箱 →</a>
    </div>`;
  document.body.appendChild(el);
  overlay = el;
}

export async function enforceEmailChange(): Promise<void> {
  if (checking || overlay) return;
  checking = true;
  try {
    const r = await fetch('/api/auth/me', { credentials: 'same-origin' });
    const d: any = await r.json().catch(() => ({}));
    if (d?.success && d?.emailChange?.required) showOverlay(d.emailChange);
    else removeOverlay();
  } catch { /* 网络抖动：不弹窗，下个页面再试 */ }
  finally { checking = false; }
}

/** 圆角统一由站点策略开关控制；配置未取到时保持默认圆角（不闪一下方角）。 */
export async function applyRoundCorners(): Promise<void> {
  try {
    const b: any = await loadBranding();
    const on = b?.sitePolicy?.roundCorners !== false;
    document.documentElement.setAttribute('data-round', on ? '1' : '0');
    if (b?.sitePolicy?.fingerprintEnabled === false) clearFingerprint();
    else ensureFingerprint();
  } catch { /* 保持默认 */ }
}
