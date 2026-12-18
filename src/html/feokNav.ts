/**
 * feok.uk 全站共享导航（Z.61 · 从源码 home.html.txt fixture 逐字切出）
 * 首页与所有内页都注入这一份 nav，不再各挂一套；真源 CSS 见
 * feokFrontCss.ts 的 feokNavScopedCss（.feok-nav-layer 作用域）。
 */
export const feokNavHtml = String.raw`<a href="#main-content" class="skip-link">跳到主要内容</a>
<header class="mobile-bar"><button type="button" class="menu-trigger" aria-controls="site-drawer" aria-haspopup="dialog" aria-label="菜单" aria-expanded="false"><svg xmlns="http://www.w3.org/2000/svg" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button><a href="/" class="mobile-brand"><img src="/brand/lezidomain-mark.png" width="28" height="28" alt="" /><span>乐子Domain</span></a><a href="/login" class="mobile-signin">登录</a><dialog id="site-drawer" class="mobile-sheet" aria-label="主导航"><div class="sheet-body"><div class="sheet-top"><a href="/" class="mobile-brand"><img src="/brand/lezidomain-mark.png" width="28" height="28" alt="" /><span>乐子Domain</span></a><button type="button" class="menu-trigger" aria-label="关闭"><svg xmlns="http://www.w3.org/2000/svg" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div><nav class="sheet-scroll" aria-label="主导航"><h2 class="sheet-heading">主导航</h2><a href="/" class="sheet-link" title="返回首页" aria-current="page"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 21V12h6v9"/></svg><span>返回首页</span></a><a href="/pages/documentation" class="sheet-link" title="文档"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg><span>文档</span></a><a href="/status" class="sheet-link" title="状态"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2"/>M4.93 19.07a10 10 0 0 1 0-14.14M19.07 4.93a10 10 0 0 1 0 14.14M7.76 16.24a6 6 0 0 1 0-8.48M16.24 7.76a6 6 0 0 1 0 8.48</svg><span>状态</span></a><a href="/announcements" class="sheet-link" title="公告"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 18-5v12L3 14v-3zM11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg><span>公告</span></a><a href="/domain-health" class="sheet-link" title="域名健康"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg><span>域名健康</span></a><a href="/sponsor" class="sheet-link" title="赞助"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg><span>赞助</span></a><a href="https://github.com/lezi-fun/feok-sub" class="sheet-link" title="GitHub"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 5h6v6M19 5l-9 9M18 14v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h5"/></svg><span>GitHub</span></a></nav><div class="sheet-tools"><div class="sheet-controls"><button class="icon-button language-button" type="button" title="切换为英文" aria-label="切换为英文"><svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/></svg> <span>中</span></button><button class="icon-button theme-button" type="button" title="使用浅色主题" aria-label="使用浅色主题"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/>M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41</svg></button></div></div></div></dialog></header>
<aside class="desktop-sidebar" data-compact="false" aria-label="侧栏"><div class="sidebar-top"><a href="/" class="brand" title="乐子Domain"><img src="/brand/lezidomain-mark.png" width="31" height="31" alt="" /><span>乐子Domain</span></a><button class="icon-button" type="button" title="收起侧栏" aria-label="收起侧栏" aria-controls="desktop-menu" aria-expanded="true"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18M16 15l-3-3 3-3"/></svg></button></div><nav id="desktop-menu" class="sidebar-menu" aria-label="主导航"><a href="/" class="sheet-link" title="首页" aria-current="page"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 21V12h6v9"/></svg><span>首页</span></a><h2 class="sheet-heading">站点</h2><a href="/pages/documentation" class="sheet-link" title="文档"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg><span>文档</span></a><a href="/status" class="sheet-link" title="状态"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2"/>M4.93 19.07a10 10 0 0 1 0-14.14M19.07 4.93a10 10 0 0 1 0 14.14M7.76 16.24a6 6 0 0 1 0-8.48M16.24 7.76a6 6 0 0 1 0 8.48</svg><span>状态</span></a><a href="/announcements" class="sheet-link" title="公告"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 18-5v12L3 14v-3zM11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg><span>公告</span></a><a href="/domain-health" class="sheet-link" title="域名健康"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg><span>域名健康</span></a><a href="/sponsor" class="sheet-link" title="赞助"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg><span>赞助</span></a><a href="https://github.com/lezi-fun/feok-sub" class="sheet-link" title="GitHub"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 5h6v6M19 5l-9 9M18 14v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h5"/></svg><span>GitHub</span></a></nav><div class="sidebar-bottom"><div class="sidebar-tools"><button class="icon-button language-button" type="button" title="切换为英文" aria-label="切换为英文"><svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/></svg> <span>简体中文</span></button><button class="icon-button theme-button" type="button" title="使用浅色主题" aria-label="使用浅色主题"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/>M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41</svg></button></div><a class="sidebar-signin button button-primary" href="/login" title="登录"><svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/></svg><span>登录</span></a></div></aside>`;

import { FEOK_FRONT_PATCH, ADMIN_NAV_LINKS } from './feokFrontHtml.ts';

/** 与首页共用同一组接线 patch，保证两边品牌 / logo / 链接完全一致。 */
export function buildFeokNav(): string {
  let html = feokNavHtml;
  for (const p of FEOK_FRONT_PATCH) html = html.replace(p.from, p.to);
  /* Z.69：管理后台分组在**所有页面**都注入，只是默认隐藏，由 mountFeokNav
     按 user.role 显隐。之前只在 /admin 路径注入，等于把入口藏在后台页自己
     里面，站长在工作区/首页根本点不到后台（CI 实拍伪造 location=/admin 才绿）。
     /admin 页展开成镜像的 16 项三层导航，其它页只留一个「管理后台」入口。 */
  const onAdminPage = typeof location !== 'undefined' && /^\/admin(\.html)?\/?$/.test(location.pathname);
  const navLinks: Array<[string, string, string, string]> = onAdminPage
    ? ADMIN_NAV_LINKS
    : [['/admin', '后台总览', ADMIN_NAV_LINKS[0][2], '']];   /* Z.73：分组标题已叫「管理后台」，条目不再重名 */
  const group = '<div data-admin-nav hidden style="display:none">'
    + '<h2 class="sheet-heading">管理后台</h2>' + navLinks.map(([href, label, d, tab]) =>
      `<a href="${href}" class="sheet-link" title="${label}"` + (tab ? ` data-admin-tab="${tab}"` : '') + '>' +
      `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>` +
      `<span>${label}</span></a>`).join('') + '</div>';
  html = html.replace('<h2 class="sheet-heading">站点</h2>', group + '<h2 class="sheet-heading">站点</h2>');
  /* 手机抽屉没有「站点」标题，接在「返回首页」之后，与工作区分组同源。 */
  html = html.replace(/(<a[^>]*title="返回首页"[^>]*>[\s\S]*?<\/a>)/, '$1' + group);
  return html;
}

/**
 * feok 前端交互接线（纯 DOM，首页与内页共用）：
 * 抽屉 / 语言 / 主题 / 侧栏收起 / 登录态入口。不引入框架、不新增请求。
 */
export function mountFeokNav(root: HTMLElement | null, user: { username?: string; email?: string; role?: string } | null = null): () => void {
  const signedIn = !!user;
  if (!root) return () => {};
  const off: Array<() => void> = [];
  const on = (el: Element | null, type: string, fn: EventListener) => {
    if (!el) return;
    el.addEventListener(type, fn);
    off.push(() => el.removeEventListener(type, fn));
  };
  /* Z.70：logo 若被后台设置的失效地址覆盖或旧缓存指向不存在的文件，
     直接隐藏破图占位符，只留「Noxc」文字，不出现浏览器破图图标。 */
  root.querySelectorAll<HTMLImageElement>('[data-logo-img]').forEach((img) => {
    const hide = () => { img.style.display = 'none'; };
    if (img.complete && img.naturalWidth === 0) hide();
    on(img, 'error', hide as EventListener);
  });

  /* Z.69：管理后台分组只在管理员登录态显示。初始 HTML 带 hidden + inline
     display:none，authProbe 回来后这里解开；普通用户与未登录绝不可见。 */
  const isAdmin = user?.role === 'admin';
  root.querySelectorAll<HTMLElement>('[data-admin-nav]').forEach((el) => {
    if (isAdmin) { el.removeAttribute('hidden'); el.style.display = ''; }
    else { el.setAttribute('hidden', ''); el.style.display = 'none'; }
  });
  const drawer = root.querySelector<HTMLDialogElement>('#site-drawer');
  const menuTrigger = root.querySelector<HTMLElement>('.mobile-bar > .menu-trigger');
  const closeTrigger = root.querySelector<HTMLElement>('.sheet-top .menu-trigger');
  const openDrawer = () => {
    if (!drawer) return;
    try { drawer.showModal(); } catch { drawer.setAttribute('open', ''); }
    menuTrigger?.setAttribute('aria-expanded', 'true');
  };
  const closeDrawer = () => {
    if (!drawer) return;
    try { drawer.close(); } catch { drawer.removeAttribute('open'); }
    menuTrigger?.setAttribute('aria-expanded', 'false');
  };
  on(menuTrigger, 'click', openDrawer);
  on(closeTrigger, 'click', closeDrawer);
  on(drawer, 'click', ((e: Event) => { if (e.target === drawer) closeDrawer(); }) as EventListener);
  on(drawer, 'close', (() => menuTrigger?.setAttribute('aria-expanded', 'false')) as EventListener);

  /* site-shell.tsx 的 <nav onClick={if closest('a') close()}>：
     点抽屉里任意导航项后自动收起，不再停在原地挡着页面。 */
  on(root.querySelector('.sheet-scroll'), 'click', ((e: Event) => {
    if ((e.target as Element | null)?.closest?.('a')) closeDrawer();
  }) as EventListener);

  const onLanguage = () => {
    try {
      const cur = localStorage.getItem('terradata_lang') === 'en' ? 'en' : 'zh';
      localStorage.setItem('terradata_lang', cur === 'en' ? 'zh' : 'en');
      location.reload();
    } catch { /* 忽略 */ }
  };
  root.querySelectorAll('.language-button').forEach((b) => on(b, 'click', onLanguage));

  /* Z.65：强制黑夜模式。主题切换按钮已从导航 DOM 移除（FEOK_FRONT_PATCH），
     这里每次挂载都把舞台属性写死 dark，旧缓存或外部脚本写出 light 也会被拉回。 */
  const stage = root.matches('.feok-nav-layer') ? root : root.closest<HTMLElement>('.feok-stage, .feok-nav-stage');
  stage?.setAttribute('data-theme', 'dark');

  const compactBtn = root.querySelector<HTMLElement>('.sidebar-top .icon-button');
  const sidebar = root.querySelector<HTMLElement>('.desktop-sidebar');
  on(compactBtn, 'click', (() => {
    if (!sidebar) return;
    const compact = sidebar.getAttribute('data-compact') !== 'true';
    sidebar.setAttribute('data-compact', String(compact));
    compactBtn?.setAttribute('aria-expanded', String(!compact));
  }) as EventListener);

  /* Z.68：后台三层导航 / 模块瓦片里带 data-admin-tab 的项，就地触发经典
     控制台对应 .tab（复用 legacy/admin.ts 已绑的监听器），不重载 /admin 路由。 */
  root.querySelectorAll<HTMLElement>('[data-admin-tab]').forEach((el) => {
    if (el.hasAttribute('data-admin-tab-bound')) return;
    el.setAttribute('data-admin-tab-bound', '');
    on(el, 'click', ((e: Event) => {
      const tab = el.getAttribute('data-admin-tab') || '';
      const btn = document.querySelector<HTMLElement>('.tabs .tab[data-tab="' + tab + '"]');
      if (!btn) return;
      e.preventDefault();
      btn.click();
      document.querySelector<HTMLElement>('.feok-admin-classic')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }) as EventListener);
  });

  /* site-shell.tsx 的 AccountEntry：signedIn 时登录入口换成仪表盘入口。 */
  if (signedIn) {
    root.querySelectorAll<HTMLAnchorElement>('.mobile-signin, .sidebar-signin').forEach((a) => {
      a.setAttribute('href', '/dashboard');
      a.textContent = '仪表盘';
    });
    /* Z.62：抽屉底部用户卡（头像 / 用户名 / 邮箱 / 退出），照 yunamo 门户示范。 */
    const tools = root.querySelector<HTMLElement>('.mobile-sheet .sheet-tools');
    if (tools && !tools.querySelector('.sheet-user')) {
      const card = document.createElement('div');
      card.className = 'sheet-user';
      const name = user?.username || '我的账户';
      const mail = user?.email || '';
      card.innerHTML = '<img class="sheet-avatar" src="/img/avatar/miku-headset.webp" alt="" />'
        + '<span class="sheet-who"><strong></strong><small></small></span>'
        + '<button class="sheet-logout" type="button" title="退出登录" aria-label="退出登录">'
        + '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/></svg></button>';
      const strong = card.querySelector('strong'), small = card.querySelector('small');
      if (strong) strong.textContent = name;
      if (small) small.textContent = mail;
      tools.appendChild(card);
      const btn = card.querySelector<HTMLElement>('.sheet-logout');
      on(btn, 'click', (() => { void fetch('/api/auth/logout', { method: 'POST' }).finally(() => { location.href = '/login'; }); }) as EventListener);
    }
    /* Z.64：电脑 / iPad 侧栏底部用户卡，照 yunamo 工作区实机截图。
       与抽屉共用同一份登录态数据，退出走同一条 /api/auth/logout。 */
    const sb = root.querySelector<HTMLElement>('.desktop-sidebar .sidebar-bottom');
    if (sb && !sb.querySelector('.sidebar-user')) {
      const card = document.createElement('div');
      card.className = 'sidebar-user';
      card.innerHTML = '<img class="sheet-avatar" src="/img/avatar/miku-headset.webp" alt="" />'
        + '<span class="sheet-who"><strong></strong><small></small></span>'
        + '<button class="sheet-logout" type="button" title="退出登录" aria-label="退出登录">'
        + '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/></svg></button>';
      const strong = card.querySelector('strong'), small = card.querySelector('small');
      if (strong) strong.textContent = user?.username || '我的账户';
      if (small) small.textContent = user?.email || '';
      const signin = sb.querySelector<HTMLElement>('.sidebar-signin');
      if (signin) signin.hidden = true;
      sb.appendChild(card);
      const logout = card.querySelector<HTMLElement>('.sheet-logout');
      on(logout, 'click', (() => { void fetch('/api/auth/logout', { method: 'POST' }).finally(() => { location.href = '/login'; }); }) as EventListener);
    }
  }
  return () => { for (const fn of off) fn(); };
}
