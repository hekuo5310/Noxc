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

/* Z.151 · 是否正处在「个人资料」页。弹窗按钮就是跳这一页换邮箱，
   若这里仍盖一层不可关闭的遮罩，用户永远点不到「更换邮箱」按钮 ——
   NodeLoc 上反馈的「一直点按钮一直卡这里 无限循环」正是这个。 */
function onProfilePage(): boolean {
  return /^\/profile(?:\.html)?$/.test(location.pathname.replace(/\/+$/, ''));
}

let banner: HTMLElement | null = null;

function removeBanner() {
  if (banner) { banner.remove(); banner = null; }
}

/** 资料页只挂一条不遮挡的顶部横幅，点它直接打开换邮箱弹窗 */
function showBanner(s: any) {
  if (banner) return;
  const list = (s.allowedDomains || []).join(' / ');
  const el = document.createElement('div');
  el.id = 'emailChangeBanner';
  el.innerHTML = `
    <style>
      #emailChangeBanner{position:fixed;left:50%;transform:translateX(-50%);top:12px;z-index:9000;
        max-width:min(680px,calc(100vw - 24px));width:max-content;padding:10px 14px;border-radius:14px;
        background:#1d2740;color:#e8ecf3;border:1px solid rgba(120,160,255,.45);
        box-shadow:0 14px 40px rgba(0,0,0,.4);font-size:13px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
      #emailChangeBanner b{color:#9fc2ff}
      #emailChangeBanner button{border:0;border-radius:10px;padding:8px 14px;background:#3b6cff;color:#fff;
        font-weight:700;cursor:pointer;min-height:44px}
      #emailChangeBanner .ec-close{background:transparent;color:#a9b2c0;font-weight:400}
    </style>
    <span>当前邮箱不在允许范围，请在 <b>${s.daysLeft} 天</b>内更换为：${list}</span>
    <button type="button" id="ecBannerGo">更换邮箱</button>
    <button type="button" class="ec-close" id="ecBannerClose">稍后再说</button>`;
  document.body.appendChild(el);
  banner = el;
  const open = () => {
    const btn = document.getElementById('btnChangeMail') as HTMLButtonElement | null;
    if (btn) btn.click();
    else location.href = '/profile?changeEmail=1';
  };
  (document.getElementById('ecBannerGo') as HTMLButtonElement | null)?.addEventListener('click', open);
  (document.getElementById('ecBannerClose') as HTMLButtonElement | null)?.addEventListener('click', () => {
    snooze(); removeBanner();
  });
  /* 从遮罩按钮跳来时自动把弹窗打开，不用再点第二下 */
  if (new URLSearchParams(location.search).get('changeEmail') === '1') setTimeout(open, 260);
}

/** 本次会话内「稍后再说」；到期后不再提供，避免把宽限期绕成永久 */
const SNOOZE_KEY = 'noxc_email_change_snooze';
function snoozed(): boolean {
  try { return sessionStorage.getItem(SNOOZE_KEY) === '1'; } catch { return false; }
}
function snooze() {
  try { sessionStorage.setItem(SNOOZE_KEY, '1'); } catch { /* 隐私模式：只本次页面有效 */ }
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
      #emailChangeOverlay a, #emailChangeOverlay button{display:block;width:100%;text-align:center;text-decoration:none;
        padding:12px;border-radius:12px;background:#3b6cff;color:#fff;font-weight:700;border:0;cursor:pointer;
        min-height:44px;font-size:14px}
      #emailChangeOverlay .ec-later{margin-top:10px;background:transparent;color:var(--text-2,#a9b2c0);font-weight:400}
      #emailChangeOverlay .ec-warn{color:#ffc978;font-size:12.5px;line-height:1.7;margin:10px 0 0}
    </style>
    <div class="ec-card">
      <h2>${expired ? '邮箱更改宽限期已过' : '请更换账号邮箱'}</h2>
      <p>${expired
        ? '当前邮箱不在允许的范围内，且 14 天宽限期已过。更换后即可继续使用注册、兑换等功能。'
        : `你使用第三方登录的邮箱不在允许范围内，请在 ${s.daysLeft} 天内更换为允许的邮箱，之后可继续使用全部功能。`}</p>
      <div class="ec-list">允许的邮箱：${list}</div>
      <a href="/profile?changeEmail=1">前往个人资料更换邮箱 →</a>
      ${expired ? '' : '<button type="button" class="ec-later" id="ecLater">稍后再说</button>'}
      ${s.mailNotConfigured ? '<p class="ec-warn">站点尚未配置邮件服务，暂无法发送验证码。请联系站长在「站点设置 → 邮件与验证码」配置后更换。</p>' : ''}
    </div>`;
  document.body.appendChild(el);
  overlay = el;
  (document.getElementById('ecLater') as HTMLButtonElement | null)?.addEventListener('click', () => {
    snooze(); removeOverlay();
  });
}

export async function enforceEmailChange(): Promise<void> {
  if (checking || overlay || banner) return;
  checking = true;
  try {
    const r = await fetch('/api/auth/me', { credentials: 'same-origin' });
    const d: any = await r.json().catch(() => ({}));
    const need = d?.success && d?.emailChange?.required;
    if (!need) { removeOverlay(); removeBanner(); return; }
    const s = { ...d.emailChange };
    /* 邮件服务没配好时别让人对着一个发不出验证码的按钮反复点 */
    if (onProfilePage()) {
      removeOverlay();
      showBanner(s);
    } else if (!s.expired && snoozed()) {
      removeOverlay(); removeBanner();
    } else {
      removeBanner();
      try { s.mailNotConfigured = (await loadBranding() as any)?.mailOk === false; } catch {}
      showOverlay(s);
    }
  } catch { /* 网络抖动：不弹窗，下个页面再试 */ }
  finally { checking = false; }
}

/* Z.149 · 邮箱注册关闭要「在网站上看见」，不只是后端 403。
   策略 false 时：注册 tab / 注册表单 / 导航「注册账号」/ 邮箱申请入口全部隐藏，
   登录卡上留一条可见说明；邮箱登录、验证码登录、找回密码一概不动。
   站长在后台把 emailSignupEnabled 改回 true，下一页自动恢复（CSS 会被移除）。 */
let signupStyle: HTMLStyleElement | null = null;
let signupNote: HTMLElement | null = null;

export async function enforceSignupPolicy(): Promise<void> {
  try {
    const b: any = await loadBranding();
    const closed = b?.sitePolicy?.emailSignupEnabled === false;
    if (signupStyle) { signupStyle.remove(); signupStyle = null; }
    if (signupNote) { signupNote.remove(); signupNote = null; }
    // 公开顶栏「登录 / 注册」在关闭注册时不该再写「注册」
    document.querySelectorAll('.links a[href="/login"], .site-links a[href="/login"]').forEach((a) => {
      if (closed && /注册/.test(a.textContent || '')) a.textContent = '登录';
    });
    if (!closed) return;
    // 顶栏是异步挂载的，补一次文字处理，避免「登录 / 注册」比配置晚渲染
    setTimeout(() => {
      document.querySelectorAll('.links a[href="/login"]').forEach((a) => {
        if (/注册/.test(a.textContent || '')) a.textContent = '登录';
      });
    }, 400);
    signupStyle = document.createElement('style');
    signupStyle.id = 'signupClosedStyle';
    signupStyle.textContent = `
      #tabReg, #paneReg, #navReg, #toRegLink, #emailReqLink, .yn-auth-reg, #ipRule { display: none !important; }
      .tabs#tabReg { display: none !important; }
    `;
    document.head.appendChild(signupStyle);
    const tabs = document.querySelector('.auth-card .tabs');
    if (tabs && !document.getElementById('signupClosedNote')) {
      signupNote = document.createElement('div');
      signupNote.id = 'signupClosedNote';
      signupNote.setAttribute('data-en', 'Email sign-up is closed. Please sign in with NodeLoc or GitHub.');
      signupNote.style.cssText = 'margin:14px 0 0;padding:11px 14px;border-radius:12px;font-size:13px;line-height:1.7;'
        + 'background:rgba(59,108,255,.10);border:1px solid rgba(59,108,255,.28)';
      signupNote.textContent = '邮箱注册已关闭 · 请使用 NodeLoc 或 GitHub 登录';
      tabs.parentElement?.insertBefore(signupNote, tabs.nextSibling);
    }
  } catch { /* 配置取不到时不动界面 */ }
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
