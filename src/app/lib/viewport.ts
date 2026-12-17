/**
 * 前端运行时地基（Z.54，参考 feok-sub 的 app/template.tsx 与 components/providers.tsx）
 *
 * 两件事，都挂在 React 之外、全局只建一次，与 mountShell / mountEnergyDebtGate
 * 同一形态，不引入依赖、不新增请求、不改任何页面 DOM 结构：
 *
 * 1) 导航级进场隔离：参考 template.tsx 用 lastPath 判断「只在 pathname 提交时」
 *    才播入场动画。本站 SPA 的 navigate() 会 pushState 后派发 popstate，
 *    所以这里同样监听 popstate，但只比较 pathname —— 查询参数变化、DNS 表单
 *    编辑、后台刷新都保持既有 DOM 与焦点，不会被动画重新扫一遍。
 *    动效默认关闭 / 系统要求减少动效时直接不挂标记。
 *
 * 2) iPad Safari 分屏宽度自愈：参考 providers.tsx 的 checkLayoutWidth。
 *    iPad 在 Stage Manager / 分屏切换后常常保留旧布局宽度，右侧留一条空白，
 *    而 resize 事件不一定触发；这里在 load 与 resize/orientationchange/pageshow/
 *    visualViewport 上做检查，宽度不一致时强制 reflow，仍不一致才 10 秒内
 *    最多 reload 一次。捏合缩放、虚拟键盘、OAuth 回调页一律跳过。
 */

const RELOAD_KEY = 'noxc-viewport-reload';
const SKIP_PATHS = ['/', '/login', '/login.html', '/energy', '/energy.html'];

export function mountViewportRuntime(): () => void {
  if (typeof window === 'undefined') return () => {};

  /* ── 1. 导航级进场隔离 ─────────────────────────────────────────── */
  let lastPath: string | undefined;
  let arriveTimer: ReturnType<typeof setTimeout> | undefined;
  let feokArriveTimer: ReturnType<typeof setTimeout> | undefined;
  const onNavigate = () => {
    const path = window.location.pathname;
    const changed = lastPath !== undefined && lastPath !== path;
    lastPath = path;
    const root = document.documentElement;
    if (!changed) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    /* Z.67：feok 舞台 / 工作区的导航进场，独立于历史「动效默认关闭」闸门。
       上游 template.tsx 只在 navigation commits 播一次，query 变化、DNS 表单
       编辑、后台刷新都保持既有 DOM 与焦点 —— 这里同样只比较 pathname。
       单独一个标记，旧皮肤动效仍按 data-motion="paused" 全停，互不干扰。 */
    if (feokArriveTimer) clearTimeout(feokArriveTimer);
    root.setAttribute('data-feok-arrive', '');
    feokArriveTimer = setTimeout(() => {
      root.removeAttribute('data-feok-arrive');
      feokArriveTimer = undefined;
    }, 420);

    if (root.getAttribute('data-motion') === 'paused') return;
    /* 不堆叠动画：先清掉上一段，再挂一次性标记 */
    if (arriveTimer) clearTimeout(arriveTimer);
    root.setAttribute('data-route-arrive', '');
    arriveTimer = setTimeout(() => {
      root.removeAttribute('data-route-arrive');
      arriveTimer = undefined;
    }, 420);
  };
  lastPath = window.location.pathname;
  window.addEventListener('popstate', onNavigate);

  /* ── 2. iPad Safari 分屏宽度自愈 ────────────────────────────────── */
  const isIPad = /iPad/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let resizeTimer: ReturnType<typeof setTimeout> | undefined;
  const checkLayoutWidth = () => {
    if (!isIPad) return;
    /* 捏合缩放与虚拟键盘是用户有意的，别把它们当成布局卡死 */
    if ((window.visualViewport?.scale ?? 1) !== 1) return;
    if (SKIP_PATHS.includes(window.location.pathname)) return;
    const root = document.documentElement;
    root.style.width = '100%';
    document.body.style.width = '100%';
    void root.offsetWidth; // 强制 reflow，多半到这一步就自愈了
    const layoutWidth = Math.max(root.clientWidth, document.body.getBoundingClientRect().width);
    const visualWidth = window.visualViewport?.width || window.innerWidth;
    const stuck = Math.abs(layoutWidth - visualWidth) > 2 || Math.abs(layoutWidth - window.innerWidth) > 2;
    if (!stuck) return;
    const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
    if (Date.now() - last > 10000) {
      sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
      window.location.reload();
    }
  };
  const onResize = () => {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(checkLayoutWidth, 300);
  };
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);
  window.addEventListener('pageshow', onResize);
  window.visualViewport?.addEventListener('resize', onResize);
  /* 从分屏返回时首次绘制就已经是窄布局、且不会再有 resize：开屏检查三次 */
  const loadChecks = [100, 600, 1500].map((ms) => setTimeout(checkLayoutWidth, ms));

  return () => {
    if (arriveTimer) clearTimeout(arriveTimer);
    if (feokArriveTimer) clearTimeout(feokArriveTimer);
    if (resizeTimer) clearTimeout(resizeTimer);
    window.removeEventListener('popstate', onNavigate);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('orientationchange', onResize);
    window.removeEventListener('pageshow', onResize);
    window.visualViewport?.removeEventListener('resize', onResize);
    loadChecks.forEach(clearTimeout);
    document.documentElement.removeAttribute('data-route-arrive');
    document.documentElement.removeAttribute('data-feok-arrive');
  };
}
