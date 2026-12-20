/**
 * Noxc 新前端 · 唯一入口（Z.97 推倒重来）
 *
 * 一套令牌、单一样式入口、组件自己管外观；不再有皮肤注入层、桥接层、
 * @layer 覆盖或加载顺序依赖。25 个画面对齐线上真实路由（含 .html 别名），
 * 站内跳转走无刷新 SPA，刷新 / 直达 / 后退都能正确落到对应画面。
 */
import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { PAGES, type PageDef } from './pages';
import { LOGO_DATA_URI } from './logo';
import './style.css';

const BY_ID = new Map<string, PageDef>(PAGES.map((p) => [p.id, p]));
const IDS = new Set(PAGES.map((p) => p.id));
const pathOf = (id: string) => (id === 'home' ? '/' : '/' + id);

/** '/dashboard' / '/dashboard.html' / '/' 都归一到画面 id */
function idOf(path: string): string {
  let p = path.replace(/\/+$/, '') || '/';
  if (p === '/') return 'home';
  p = p.replace(/^\//, '').replace(/\.html$/, '');
  return IDS.has(p) ? p : 'home';
}

/** 与服务端 SPA 回落同一口径：去尾斜杠、认 .html 别名、未知回落首页 */
function keyOf(path: string): string { return idOf(path); }

function go(path: string) {
  const url = new URL(IDS.has(path) ? pathOf(path) : path, location.href);
  if (url.pathname === location.pathname && url.search === location.search) return;
  history.pushState({}, '', url.pathname + url.search);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

const SITE_GROUPS = ['站点'];
const WS_GROUPS = ['工作区', '账户', '管理后台'];

export default function App() {
  const [key, setKey] = useState(() => keyOf(location.pathname));
  const page = BY_ID.get(key) || BY_ID.get('home')!;

  useLayoutEffect(() => {
    const onPop = () => setKey(keyOf(location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  /* 全局站内链接：真左键、无修饰键、无 target/download 才接管 */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest?.('a') as HTMLAnchorElement | null;
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const href = a.getAttribute('href') || '';
      if (!href || /^(https?:|mailto:|tel:|#|javascript:|data:)/i.test(href)) return;
      e.preventDefault();
      go(href);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  /* 画面内交互：data-go 跳转、标签、表单中文反馈、chip 填入、抽屉收起。
     纯前端零请求；业务写操作后续按真实 API 逐页接线。 */
  useEffect(() => {
    const root = document.getElementById('view-content');
    if (!root) return;
    const off: (() => void)[] = [];
    const on = <T extends Event>(el: Element, type: string, fn: (e: T) => void) => {
      const f = fn as unknown as EventListener;
      el.addEventListener(type, f);
      off.push(() => el.removeEventListener(type, f));
    };
    root.querySelectorAll<HTMLElement>('[data-go]').forEach((el) =>
      on(el, 'click', () => go(el.dataset.go || '/')));
    root.querySelectorAll<HTMLElement>('[data-tab-group]').forEach((bar) => {
      bar.querySelectorAll<HTMLElement>('[data-tab]').forEach((t) =>
        on(t, 'click', () => {
          const g = bar.dataset.tabGroup || '';
          bar.querySelectorAll('[data-tab]').forEach((x) => x.classList.remove('on'));
          t.classList.add('on');
          root.querySelectorAll<HTMLElement>('[data-panel="' + g + '"]').forEach((pn) => {
            pn.hidden = pn.dataset.panelTab !== t.dataset.tab;
          });
        }));
    });
    root.querySelectorAll<HTMLFormElement>('form[data-demo-form]').forEach((f) =>
      on(f, 'submit', (e) => { e.preventDefault(); const n = f.querySelector('.form-note'); if (n) n.textContent = '演示模式：已填写，未发送任何请求。'; }));
    root.querySelectorAll<HTMLElement>('[data-note]').forEach((b) =>
      on(b, 'click', () => { const box = root.querySelector('.page-note'); if (box) box.textContent = b.dataset.note || ''; }));
    const q = root.querySelector<HTMLInputElement>('#q-name');
    if (q) {
      root.querySelectorAll<HTMLElement>('[data-try]').forEach((c) =>
        on(c, 'click', () => { q.value = c.dataset.try || ''; const n = root.querySelector('#search-note'); if (n) n.textContent = '已填入 ' + q.value; }));
      const sf = root.querySelector<HTMLFormElement>('#search-form');
      if (sf) on(sf, 'submit', (e) => { e.preventDefault(); const n = root.querySelector('#search-note'); if (n) n.textContent = q.value.trim() ? '「' + q.value.trim() + '.noxc.uk」可查询（演示不发请求）' : '请先填一个前缀'; });
    }
    return () => off.forEach((f) => f());
  }, [key]);

  const [drawer, setDrawer] = useState(false);
  useEffect(() => setDrawer(false), [key]);
  useEffect(() => {
    document.body.classList.toggle('drawer-open', drawer);
    return () => document.body.classList.remove('drawer-open');
  }, [drawer]);

  const groupsOf = useCallback((shell: string) => (shell === 'workspace' ? WS_GROUPS : SITE_GROUPS), []);
  const inGroup = (g: string) => PAGES.filter((p) => p.group === g);

  return (
    <>
      <header className="site-nav"><div className="wrap">
        <button id="drawer-open" className="btn btn-ghost btn-sm mobile-only" aria-label="打开导航"
          onClick={() => setDrawer(true)}>☰ 菜单</button>
        <a className="brand" href="/" aria-label="Noxc 首页">
          <img className="brand-mark" src={LOGO_DATA_URI} alt="" />Noxc</a>
        <nav className="nav-links">
          <a href="/" className={page.shell === 'site' ? 'on' : ''}>首页</a>
          <a href="/docs">文档</a>
          <a href="/announcements">公告</a>
          <a href="/showcase">用户案例</a>
        </nav>
        <div className="nav-right">
          {page.shell === 'workspace'
            ? <button className="btn btn-ghost btn-sm" onClick={() => go('/')}>返回站点</button>
            : <><button className="btn btn-ghost btn-sm" onClick={() => go('/login')}>登录</button>
               <button className="btn btn-primary btn-sm" onClick={() => go('/dashboard')}>控制台</button></>}
        </div>
      </div></header>
      <div className={'shell-' + page.shell}>
        <div className="ws">
          <aside className="ws-side" id="ws-side">
            <button id="drawer-close" className="btn btn-ghost btn-sm mobile-only" style={{ margin: '0 0 12px 8px' }}
              onClick={() => setDrawer(false)}>✕ 收起</button>
            {groupsOf(page.shell).map((g) => (
              <div className="ws-group" key={g}>
                <p className="ws-group-t">{g}</p>
                {inGroup(g).map((p) => (
                  <a className={'ws-link' + (p.id === key ? ' on' : '')} href={'/' + p.id}
                    key={p.id} onClick={() => setDrawer(false)}>{p.title}</a>
                ))}
              </div>
            ))}
            <div className="ws-user"><div className="ws-avatar">N</div>
              <div><div>Noxc 用户</div><small>已登录 · 演示</small></div></div>
          </aside>
          <main className="ws-main" id="view-content"
            dangerouslySetInnerHTML={{ __html: page.html }} />
        </div>
      </div>
    </>
  );
}
