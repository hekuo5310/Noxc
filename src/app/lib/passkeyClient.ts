/**
 * Z.103 · Passkey 前端接线（WebAuthn 真实流程，非展示按钮）
 *
 * registerPasskey(): options → navigator.credentials.create → verify（需登录）
 * loginWithPasskey(): options → navigator.credentials.get → verify（公开）
 *
 * 后端端点由 routes/passkey.ts 提供，响应是站内 {success,message} 格式，
 * 因此复用 api.post；会话 Cookie 由 /login/verify 直接下发。
 */
import { api } from './runtime';

const dec = (s: string): Uint8Array => {
  const t = String(s || '').replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(t + '='.repeat((4 - t.length % 4) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};
const enc = (buf: ArrayBuffer | Uint8Array): string => {
  const b = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = '';
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

export function passkeyAvailable(): boolean {
  try {
    return typeof window !== 'undefined' && window.isSecureContext
      && !!window.PublicKeyCredential && !!navigator.credentials;
  } catch { return false; }
}

/** 绑定到当前已登录账号。成功返回 void；失败抛带中文原因的 Error。 */
export async function registerPasskey(name = 'Passkey'): Promise<void> {
  if (!passkeyAvailable()) throw new Error('当前浏览器或环境不支持 Passkey（需 HTTPS 与 WebAuthn）');
  const o: any = await api.post('/api/auth/passkey/register/options', {});
  const challenge = String(o.challenge || '');
  const cred: any = await navigator.credentials.create({
    publicKey: {
      challenge: dec(challenge),
      rp: o.rp,
      user: { ...o.user, id: dec(o.user.id) },
      pubKeyCredParams: o.pubKeyCredParams,
      authenticatorSelection: o.authenticatorSelection,
      attestation: o.attestation || 'none',
      timeout: o.timeout || 60000,
      excludeCredentials: (o.excludeCredentials || []).map((e: any) => ({ ...e, id: dec(e.id) })),
    },
  });
  if (!cred) throw new Error('已取消或未能创建 Passkey');
  const c: any = cred;
  await api.post('/api/auth/passkey/register/verify', {
    challenge,
    clientDataJSON: enc(c.response.clientDataJSON),
    attestationObject: enc(c.response.attestationObject),
    transports: typeof c.response.getTransports === 'function' ? c.response.getTransports() : [],
    name,
  });
}

/** 用 Passkey 登录。成功后后端已下发会话 Cookie。 */
export async function loginWithPasskey(): Promise<any> {
  if (!passkeyAvailable()) throw new Error('当前浏览器或环境不支持 Passkey（需 HTTPS 与 WebAuthn）');
  const o: any = await api.post('/api/auth/passkey/login/options', {});
  const challenge = String(o.challenge || '');
  const cred: any = await navigator.credentials.get({
    publicKey: {
      challenge: dec(challenge),
      rpId: o.rpId,
      timeout: o.timeout || 60000,
      userVerification: o.userVerification || 'preferred',
      allowCredentials: (o.allowCredentials || []).map((e: any) => ({ ...e, id: dec(e.id) })),
    },
  });
  if (!cred) throw new Error('已取消或未能读取 Passkey');
  const c: any = cred;
  return api.post('/api/auth/passkey/login/verify', {
    challenge,
    credentialId: c.rawId ? enc(c.rawId) : c.id,
    clientDataJSON: enc(c.response.clientDataJSON),
    authenticatorData: enc(c.response.authenticatorData),
    signature: enc(c.response.signature),
  });
}

/**
 * Z.103.4 · 界面回滚后，按钮样式自包含（不再依赖已删除的浅色皮肤层）。
 * 配色按 feok 真源深色界面：透明底 + 细线 + 亮字，:hover 提亮到 accent 蓝。
 * 幂等注入，切页不重复建节点；这段只管 Passkey 入口，不碰任何全局皮肤。
 */
function ensurePasskeyStyle(): void {
  const id = 'noxc-passkey-style';
  if (document.getElementById(id)) return;
  const s = document.createElement('style');
  s.id = id;
  s.textContent = `
#nlPasskeyLogin.nl-passkey-btn{display:flex;align-items:center;justify-content:center;gap:9px;
  width:100%;box-sizing:border-box;margin-top:10px;padding:11px 14px;
  border:1px solid rgba(131,181,255,.28);background:rgba(255,255,255,.04);
  color:#e8eefb;border-radius:9px;font-size:12px;font-weight:700;cursor:pointer;
  font-family:inherit;transition:border-color .18s,color .18s,background-color .18s}
#nlPasskeyLogin.nl-passkey-btn:hover{border-color:#83b5ff;color:#a9cbff;background:rgba(131,181,255,.08)}
#nlPasskeyLogin.nl-passkey-btn:disabled{opacity:.6;cursor:wait}
#nlPasskeyHint.nl-passkey-hint{font-size:10px;color:#a5b2c9;text-align:center;margin-top:7px;min-height:15px;line-height:1.6}
`;
  document.head.appendChild(s);
}

/** 登录页 / 顶栏入口接线：按钮 + 提示条，零框架依赖。 */
export function mountPasskeyLogin(root: HTMLElement | null): () => void {
  if (!root) return () => {};
  const anchor = root.querySelector('.td-oauth-wrap') || root.querySelector('#paneLogin');
  if (!anchor) return () => {};
  try { ensurePasskeyStyle(); } catch { /* 样式注入失败不影响功能 */ }
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'nl-passkey-btn';
  btn.id = 'nlPasskeyLogin';
  btn.innerHTML = '<span aria-hidden="true">🔑</span><span>用 Passkey 登录</span>';
  const hint = document.createElement('div');
  hint.className = 'nl-passkey-hint';
  hint.id = 'nlPasskeyHint';
  if (!passkeyAvailable()) {
    btn.disabled = true;
    hint.textContent = '当前环境不支持 Passkey（需 HTTPS 与 WebAuthn），可改用密码 / 邮箱验证码登录。';
  }
  anchor.insertAdjacentElement('afterend', btn);
  btn.insertAdjacentElement('afterend', hint);
  const fn = async () => {
    btn.disabled = true;
    hint.textContent = '正在等待 Passkey 验证…';
    try {
      const r = await loginWithPasskey();
      hint.textContent = '登录成功，正在跳转…';
      const next = new URLSearchParams(location.search).get('next') || '';
      location.href = /^\/(?!\/)/.test(next) && !next.includes('\\') ? next : '/dashboard';
      void r;
    } catch (e: any) {
      hint.textContent = e?.message || 'Passkey 登录失败';
      btn.disabled = false;
    }
  };
  btn.addEventListener('click', fn);
  /* /login#passkey（首页、顶栏入口）落到登录页后直接把入口滚到视野内 */
  if (location.hash === '#passkey') {
    try { btn.scrollIntoView({ block: 'center' }); btn.focus({ preventScroll: true }); } catch { /* 忽略 */ }
  }
  /* 以前只解绑监听、没移除插入的节点：从 /login 切到任意内页后
     #nlPasskeyLogin 与提示条会残留在 DOM 里，甚至跟着 React 复用节点跨页。 */
  return () => {
    btn.removeEventListener('click', fn);
    btn.remove();
    hint.remove();
  };
}
