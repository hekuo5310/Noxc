#!/usr/bin/env python3
"""从 feok.uk 源码 fixtures 生成 src/html/feokFrontCss.ts / feokFrontHtml.ts

站长给了 feok-sub-main.zip 源码，要求「抄抄前端就行了」。这份脚本只做两件
确定性的事，绝不改写真源一个字符：

  1. 把 web-next 的 7 份 CSS 逐字拼成 feokSourceCss（回归做 includes 比对），
     再生成一份加 `.feok-stage` 作用域前缀的 feokScopedCss 供注入；
  2. 把按 home.tsx / site-shell.tsx 结构精确转写的静态 HTML fixture 包成
     feokFrontHtml 常量，接线改动集中在 YUNAMO/ FEOK_HERO_PATCH。

运行：python3 scripts/gen-feok-front.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FIX = ROOT / 'scripts/fixtures/feok-front'
CSS_FILES = [
    ('features/system.css', 'system.css'),
    ('features/details.css', 'details.css'),
    ('app/globals.css', 'globals.css'),
    ('app/navigation.css', 'navigation.css'),
    ('app/choice-select.css', 'choice-select.css'),
    ('app/domain-dialog.css', 'domain-dialog.css'),
    ('app/motion.css', 'motion.css'),
]


def parse(css):
    """按花括号深度切出顶层规则（含 @media / @supports 整块）。"""
    rules, buf, depth = [], '', 0
    for ch in css:
        buf += ch
        if ch == '{':
            depth += 1
        elif ch == '}':
            depth -= 1
            if depth == 0:
                rules.append(buf.strip())
                buf = ''
    return rules


def scope_selector(sel, stage='.feok-stage'):
    s = sel.strip()
    if s.startswith('@keyframes') or s.startswith('@font-face'):
        return None
    if s == ':root':
        return stage
    if s.startswith(':root['):
        return stage + s[len(':root'):]
    if s == 'html' or s == 'body':
        return stage
    if s == '*':
        return stage + ' *'
    if s in ('*::before', '*::after'):
        return stage + ' ' + s
    # 文档级 view-transition 伪元素不能加后代前缀（加了就不匹配）
    if s.startswith('::view-transition'):
        return s
    return stage + ' ' + s


def scope_rule(rule, stage='.feok-stage'):
    i = rule.find('{')
    # 去掉选择器里的前导注释，避免把注释拼进 scoped 选择器
    sel = re.sub(r'/\*[\s\S]*?\*/', '', rule[:i]).strip()
    body = rule[i + 1:rule.rfind('}')]
    if sel.startswith('@'):
        if sel.startswith('@keyframes') or sel.startswith('@font-face'):
            return rule
        # @media / @supports / @starting-style：递归处理内部规则
        inner = ''.join(scope_rule(x, stage) for x in parse(body))
        return sel + '{' + inner + '}'
    parts = []
    for p in sel.split(','):
        q = scope_selector(p, stage)
        if q:
            parts.append(q)
    return ', '.join(parts) + '{' + body + '}' if parts else ''


def main():
    chunks = []
    for src, name in CSS_FILES:
        text = (FIX / name).read_text(encoding='utf-8')
        chunks.append(text)
    source = '\n\n'.join(chunks)
    scoped = '\n'.join(scope_rule(r) for r in parse(source))

    wiring = (ROOT / 'scripts/fixtures/feok-front/wiring.css').read_text(encoding='utf-8')
    wiring_nav = (ROOT / 'scripts/fixtures/feok-front/wiring-nav.css').read_text(encoding='utf-8')
    nav_scoped = '\n'.join(scope_rule(r, '.feok-nav-layer') for r in parse(source))
    assert '`' not in nav_scoped and '`' not in wiring_nav
    nav_css_extra = ('\n\nexport const feokNavScopedCss = String.raw`' + nav_scoped
                     + '\n\n' + wiring_nav + '`;\n')
    # Z.62：手机工作区适配层（按 yunamo 门户实机示范写的本站接线层，非真源照抄）
    wiring_mobile = (ROOT / 'scripts/fixtures/feok-front/wiring-mobile.css').read_text(encoding='utf-8')
    assert '`' not in wiring_mobile
    mobile_css_extra = ('\n\nexport const mobileWorkspaceCss = String.raw`' + wiring_mobile + '`;\n')
    # 导航 fixture：从原文逐字切出 skip-link + mobile-bar(含抽屉) + desktop-sidebar
    hero_fixture = (FIX / 'home.html.txt').read_text(encoding='utf-8')
    skip = hero_fixture[:hero_fixture.index('<header class="mobile-bar">')].strip()
    header = hero_fixture[hero_fixture.index('<header class="mobile-bar">'):hero_fixture.index('</header>') + len('</header>')]
    aside = hero_fixture[hero_fixture.index('<aside class="desktop-sidebar"'):hero_fixture.index('</aside>') + len('</aside>')]
    nav_fixture = skip + '\n' + header + '\n' + aside
    (FIX / 'nav.html.txt').write_text(nav_fixture, encoding='utf-8')
    assert '`' not in nav_fixture
    nav_out = ("""/**
 * feok.uk 全站共享导航（Z.61 · 从源码 home.html.txt fixture 逐字切出）
 * 首页与所有内页都注入这一份 nav，不再各挂一套；真源 CSS 见
 * feokFrontCss.ts 的 feokNavScopedCss（.feok-nav-layer 作用域）。
 */
""" + 'export const feokNavHtml = String.raw`' + nav_fixture + '`;\n\n'
           + """import { FEOK_FRONT_PATCH, ADMIN_NAV_LINKS } from './feokFrontHtml.ts';

/** 与首页共用同一组接线 patch，保证两边品牌 / logo / 链接完全一致。 */
export function buildFeokNav(): string {
  let html = feokNavHtml;
  for (const p of FEOK_FRONT_PATCH) html = html.replace(p.from, p.to);
  /* Z.68：管理后台三层导航。镜像 feok.uk/console/admin.html 的 desktop-sidebar
     在「管理后台」分组下列出 16 项；这里只在 /admin 路径注入同一结构，
     每项都指向本站真实功能，纯路由链接走 SPA，带 tab 的由 mountFeokNav 接线。 */
  if (typeof location !== 'undefined' && /^\\/admin(\\.html)?\\/?$/.test(location.pathname)) {
    const group = '<h2 class="sheet-heading">管理后台</h2>' + ADMIN_NAV_LINKS.map(([href, label, d, tab]) =>
      `<a href="${href}" class="sheet-link" title="${label}"` + (tab ? ` data-admin-tab="${tab}"` : '') + '>' +
      `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>` +
      `<span>${label}</span></a>`).join('');
    html = html.replace('<h2 class="sheet-heading">站点</h2>', group + '<h2 class="sheet-heading">站点</h2>');
    /* 手机抽屉没有「站点」标题，接在「返回首页」之后，与工作区分组同源。 */
    html = html.replace(/(<a[^>]*title="返回首页"[^>]*>[\\s\\S]*?<\\/a>)/, '$1' + group);
  }
  return html;
}

/**
 * feok 前端交互接线（纯 DOM，首页与内页共用）：
 * 抽屉 / 语言 / 主题 / 侧栏收起 / 登录态入口。不引入框架、不新增请求。
 */
export function mountFeokNav(root: HTMLElement | null, user: { username?: string; email?: string } | null = null): () => void {
  const signedIn = !!user;
  if (!root) return () => {};
  const off: Array<() => void> = [];
  const on = (el: Element | null, type: string, fn: EventListener) => {
    if (!el) return;
    el.addEventListener(type, fn);
    off.push(() => el.removeEventListener(type, fn));
  };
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
""")
    (ROOT / 'src/html/feokNav.ts').write_text(nav_out, encoding='utf-8')


    css_header = """/**
 * feok.uk 前端真源样式（Z.60 · 1:1 照抄源码，不凭感觉重写）
 *
 * 来源：站长提供的 feok-sub-main.zip → web-next/ 的 7 份 CSS，逐字落在
 * scripts/fixtures/feok-front/。feokSourceCss 是这 7 份原文的逐字拼接，
 * 回归直接做 includes(fixture) 比对；feokScopedCss 由 gen-feok-front.py
 * 确定性加 `.feok-stage` 作用域前缀，再接上 wiring.css 的本站接线层。
 *
 * 真源 CSS 本体一字未改；前缀、字体 @font-face、本站全局控件规则隔离都在
 * 生成脚本与 wiring.css 里显式可查。删掉 main.tsx 的注入段即可整体回滚。
 */
"""
    assert '`' not in source and '`' not in scoped and '`' not in wiring
    css_out = (css_header
               + 'export const feokSourceCss = String.raw`' + source + '`;\n\n'
               + 'export const feokScopedCss = String.raw`' + scoped + '\n\n' + wiring + '`;\n'
               + nav_css_extra + mobile_css_extra)
    (ROOT / 'src/html/feokFrontCss.ts').write_text(css_out, encoding='utf-8')

    hero = (FIX / 'home.html.txt').read_text(encoding='utf-8')
    html_header = """/**
 * feok.uk 落地页前端结构（Z.60 · 按 web-next/components/home.tsx +
 * site-shell.tsx 的 JSX 逐段精确转写成静态 HTML，类名 / 顺序 / 文案 / 图标位
 * 与源码一一对应）。原文落在 scripts/fixtures/feok-front/home.html.txt，
 * 回归逐字比对；所有本站业务接线集中在 FEOK_FRONT_PATCH，每条写明 why。
 */
"""
    patch = (ROOT / 'scripts/fixtures/feok-front/patch.ts').read_text(encoding='utf-8')
    assert '`' not in hero
    html_out = (html_header + 'export const feokFrontHtml = String.raw`' + hero + '`;\n\n' + patch)
    (ROOT / 'src/html/feokFrontHtml.ts').write_text(html_out, encoding='utf-8')
    print('generated: feokFrontCss.ts (%d bytes), feokFrontHtml.ts (%d bytes), feokNav.ts (%d bytes)'
          % (len(css_out.encode()), len(html_out.encode()), len(nav_out.encode())))


if __name__ == '__main__':
    main()
