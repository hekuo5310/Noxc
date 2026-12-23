/**
 * Z.103 · 全站统一浅色工作台导航（左侧固定栏 + 顶栏）
 *
 * 结构取自站长提供的 noxc-subdomain-platform-demo.html，但每个入口都映射到
 * 站内**真实存在**的路由，不造死链；并补上 Dotlo 那套公开统计 / 域名目录 /
 * Passkey 登录 / 协议页脚入口。
 *
 * 与旧 feok 导航（buildFeokNav / mountFeokNav）并存：旧层 DOM 与健康巡检
 * 契约完全不动，仅由 noxcLightCss 视觉隐藏；本层由 App.tsx 的 FeokShell 追加挂载。
 */
import { setLang as setI18nLang, currentLang } from '../app/lib/i18n';

export type NavItem = { id: string; icon: string; label: string; href: string; admin?: boolean };

/** 唯一导航真源：静态回归会逐条核对 href 都在 App.tsx 的 ROUTES / 锚点里。 */
export const NOXC_LIGHT_NAV: { group: string; items: NavItem[] }[] = [
  { group: 'WORKSPACE', items: [
    { id: 'overview', icon: '▦', label: '總覽 Overview', href: '/dashboard' },
    { id: 'domains', icon: '◈', label: '我的子域名', href: '/dashboard#listAnchor' },
    { id: 'register', icon: '＋', label: '申請子域名', href: '/register' },
    { id: 'dns', icon: '⌘', label: 'DNS 管理', href: '/domain' },
    { id: 'zones', icon: '◎', label: '域名後綴', href: '/#suffixes' },
    { id: 'directory', icon: '⌁', label: '域名目錄', href: '/#directory' },
  ] },
  { group: 'ACCOUNT', items: [
    { id: 'api', icon: '⌬', label: 'API 與整合', href: '/api-console' },
    { id: 'activity', icon: '◷', label: '操作紀錄', href: '/profile' },
    { id: 'settings', icon: '⚙', label: '帳戶設定', href: '/profile' },
    { id: 'admin', icon: '⛨', label: '管理後台', href: '/admin', admin: true },
  ] },
  { group: 'NOXC', items: [
    { id: 'stats', icon: '▤', label: '公開統計', href: '/#stats' },
    { id: 'whois', icon: '⌕', label: 'WHOIS 查詢', href: '/whois' },
    { id: 'tickets', icon: '✉', label: '工單支援', href: '/tickets' },
    { id: 'announcements', icon: '◷', label: '全站公告', href: '/announcements' },
    { id: 'terms', icon: '§', label: '服務條款', href: '/terms' },
    { id: 'abuse', icon: '⚑', label: '舉報濫用', href: '/report' },
  ] },
];

/** Dotlo 同款页脚协议链接，全部指向站内真实页面 / 公开仓库。 */
export const NOXC_LIGHT_FOOTER: { label: string; href: string }[] = [
  { label: '關於', href: '/docs' },
  { label: '下載源碼', href: 'https://github.com/wcvjk8tnz8-create/Noxc' },
  { label: '用戶協議', href: '/terms' },
  { label: '服務條款', href: '/terms' },
  { label: '舉報濫用', href: '/report' },
];

const esc = (s: unknown) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export function buildNoxcLightNav(): string {
  const nav = NOXC_LIGHT_NAV.map((g) => `<div class="nl-group">${esc(g.group)}</div><nav class="nl-nav">`
    + g.items.map((it) => `<a data-nl-nav="${esc(it.id)}" href="${esc(it.href)}"`
      + (it.admin ? ' data-nl-admin hidden' : '')
      + `><i class="nl-ic" aria-hidden="true">${esc(it.icon)}</i><i class="txt">${esc(it.label)}</i></a>`).join('')
    + '</nav>').join('');
  const foot = NOXC_LIGHT_FOOTER.map((f) => `<a href="${esc(f.href)}"`
    + (f.href.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : '')
    + `>${esc(f.label)}</a>`).join(' · ');
  return `<aside class="nl-side" id="nlSide" aria-label="主导航">
  <div class="nl-brand"><div class="nl-logo">N</div><div><b>noxc</b><small>SUBDOMAIN PLATFORM</small></div></div>
  ${nav}
  <div class="nl-foot">
    <div class="nl-plan"><b id="nlPlanTitle">Free Plan</b><p id="nlPlanText">讀取配額中…</p>
      <div class="nl-bar"><i id="nlPlanBar" style="width:0"></i></div></div>
    <div class="nl-profile"><span class="nl-avatar" id="nlAvatar">N</span><span id="nlUser">訪客</span></div>
    <div class="nl-foot-links" style="font-size:9px;color:var(--nl-muted);padding:12px 4px 0;line-height:1.8">${foot}</div>
  </div>
</aside>
<div class="nl-top" id="nlTop">
  <div>Noxc Console　/　<b id="nlCrumb">總覽</b></div>
  <div class="nl-top-r">
    <a href="/#stats" data-en="STATS">公開統計</a>
    <a href="/docs" data-en="DOCS">文檔</a>
    <a href="#" id="nlLang" data-en="EN">EN</a>
    <span class="nl-avatar" id="nlTopAvatar">N</span>
    <span id="nlTopUser">訪客</span>
    <a href="/login?next=/dashboard" id="nlLogin" data-en="Sign in">登錄</a>
    <a href="/login#passkey" id="nlPasskey" data-en="Passkey">Passkey 登錄</a>
    <a href="#" id="nlLogout" hidden data-en="Sign out">登出</a>
  </div>
</div>`;
}

/** 当前路径 → 导航项 id（供高亮与面包屑）
 *  Z.103.2：带 hash 的首页锚点入口（/#suffixes、/#directory、/#stats）要按锚点
 *  反查具体导航项，否则点「域名後綴」后面包屑仍停在上一页（实机截图串页根因）。 */
export function navKeyOf(pathname: string, hash = ''): string {
  const p = pathname.replace(/\.html$/, '').replace(/\/+$/, '') || '/';
  const h = String(hash || '').replace(/^#/, '');
  if (p === '/' && h) {
    const byHash = NOXC_LIGHT_NAV.flatMap((g) => g.items)
      .find((it) => it.href.startsWith('/#') && it.href.slice(2) === h);
    if (byHash) return byHash.id;
  }
  const hit = NOXC_LIGHT_NAV.flatMap((g) => g.items)
    .find((it) => it.href.split('#')[0] === p && !it.href.includes('#'));
  return hit?.id || (p === '/' ? 'stats' : 'overview');
}

/** 面包屑 / 高亮的唯一真源：任何切页方式都调它，杜绝「浅色框 + 上一页状态」。 */
function syncNavState(root: HTMLElement) {
  const key = navKeyOf(location.pathname, location.hash);
  root.querySelectorAll<HTMLElement>('[data-nl-nav]').forEach((el) => {
    el.classList.toggle('active', el.getAttribute('data-nl-nav') === key);
  });
  const crumb = NOXC_LIGHT_NAV.flatMap((g) => g.items).find((it) => it.id === key)?.label || '總覽';
  const el = document.getElementById('nlCrumb');
  if (el) el.textContent = crumb;
  /* SPA pushState 不会触发浏览器自带的 hash 滚动，补一次；目标节点可能要等 React 这一帧渲染 */
  const h = location.hash.replace(/^#/, '');
  if (h) {
    window.setTimeout(() => {
      if (location.hash.replace(/^#/, '') !== h) return;
      const target = document.getElementById(h);
      if (target && typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({ block: 'start', behavior: 'smooth' });
      }
    }, 60);
  }
}

/**
 * 接线：登录态、真实配额、语言、登出、高亮。
 * 配额来自 /api/config 的 defaultQuota + /api/auth/me 的 quota，
 * 不写死 demo 的 8/20。
 */
export function mountNoxcLightNav(root: HTMLElement | null, user: any): () => void {
  if (!root) return () => {};
  const $ = (id: string) => document.getElementById(id);
  const off: (() => void)[] = [];
  const authed = !!(user && user.id);
  const isAdmin = String(user?.role || '') === 'admin';

  const name = authed ? String(user.email || 'Noxc User').split('@')[0] : '訪客';
  const avatar = name.slice(0, 1).toUpperCase();
  if ($('nlAvatar')) $('nlAvatar')!.textContent = avatar;
  if ($('nlTopAvatar')) $('nlTopAvatar')!.textContent = avatar;
  if ($('nlUser')) $('nlUser')!.textContent = name;
  if ($('nlTopUser')) $('nlTopUser')!.textContent = name;
  if ($('nlLogin')) $('nlLogin')!.hidden = authed;
  if ($('nlPasskey')) $('nlPasskey')!.hidden = authed;
  if ($('nlLogout')) $('nlLogout')!.hidden = !authed;
  root.querySelectorAll<HTMLElement>('[data-nl-admin]').forEach((el) => {
    el.hidden = !isAdmin;
    if (isAdmin) el.removeAttribute('hidden');
  });

  /* Z.103.2：mount 只在 [user, routeKey] 变化时重跑，但同一页内 hash 变化、
     浏览器前进后退、legacy 控制器调 navigate() 都不经过 React。这里补
     popstate / hashchange 两个兜底监听，保证面包屑与高亮永远跟 URL 一致。 */
  syncNavState(root);
  const onNav = () => syncNavState(root);
  window.addEventListener('popstate', onNav);
  window.addEventListener('hashchange', onNav);
  off.push(() => {
    window.removeEventListener('popstate', onNav);
    window.removeEventListener('hashchange', onNav);
  });

  const langBtn = $('nlLang');
  if (langBtn) {
    const sync = () => { langBtn.textContent = currentLang() === 'en' ? '中' : 'EN'; };
    sync();
    const fn = (e: Event) => {
      e.preventDefault();
      setI18nLang(currentLang() === 'en' ? 'zh' : 'en');
      sync();
    };
    langBtn.addEventListener('click', fn);
    off.push(() => langBtn.removeEventListener('click', fn));
  }

  const logout = $('nlLogout');
  if (logout) {
    const fn = async (e: Event) => {
      e.preventDefault();
      try {
        await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' }, body: '{}' });
      } catch { /* 网络异常也照常回登录页 */ }
      location.href = '/login';
    };
    logout.addEventListener('click', fn);
    off.push(() => logout.removeEventListener('click', fn));
  }

  /* 真实配额：只发一次 /api/config（首页已有共享 GET 时不重复） */
  let alive = true;
  void (async () => {
    try {
      const cfg: any = await fetch('/api/config', { credentials: 'same-origin',
        headers: { 'Accept': 'application/json' } }).then((r) => r.json());
      if (!alive) return;
      const quota = Number(cfg?.defaultQuota ?? 0);
      const unlimited = quota < 0 || String(user?.quotaUnlimited) === 'true';
      const used = Number(user?.used ?? NaN);
      if ($('nlPlanTitle')) $('nlPlanTitle')!.textContent = unlimited ? 'Unlimited' : 'Free Plan';
      if ($('nlPlanText')) $('nlPlanText')!.textContent = unlimited
        ? '不限量子域名配額'
        : (Number.isFinite(used) ? `已使用 ${used} / ${quota} 個子域名` : `每帳號配額 ${quota} 個子域名`);
      if ($('nlPlanBar')) ($('nlPlanBar') as HTMLElement).style.width =
        unlimited ? '100%' : (Number.isFinite(used) ? `${Math.min(100, Math.round(used / Math.max(1, quota) * 100))}%` : '0');
    } catch { /* 配置读取失败不挡导航 */ }
  })();

  return () => { alive = false; off.forEach((f) => f()); };
}
