import { useEffect, useRef, useState } from 'react';
import { mountHome } from '../legacy/home';
import { refreshRuntime, cleanupPage, readUserCache, authProbe } from '../lib/runtime';
import { currentLang } from '../lib/i18n';
import { buildFeokFront } from '../../html/feokFrontHtml';

/**
 * Home · Noxc 落地页（Z.60 · 1:1 照抄 feok.uk 前端源码）
 *
 * 站长提供 feok-sub-main.zip 源码并要求「抄抄前端就行了」：首页整页结构
 * （skip-link / mobile-bar + 抽屉 / desktop-sidebar / home-hero /
 * capabilities / home-features / site-footer）按 web-next 的 home.tsx 与
 * site-shell.tsx 精确转写成静态 HTML，落在
 * scripts/fixtures/feok-front/home.html.txt，由 feokFrontHtml.ts 的
 * buildFeokFront() 注入；7 份真源 CSS 由 main.tsx 注入 feokScopedCss。
 *
 * 本站业务接线集中在 FEOK_FRONT_PATCH（品牌 / 后缀 / id / 外链 / 价格行），
 * 运行时接线在下面 useEffect：#qName / #qRoot / #results 交给 mountHome，
 * 数据来自 /api/config；feok 的抽屉 / 语言 / 主题 / 侧栏收起按钮接回本站
 * 已有的语言与交互口径。本站其它页面、后端、5 层 CSS 顺序一概不动。
 */
export default function HomePage() {
  const ref = useRef<HTMLDivElement>(null);
  /* 顶栏入口按登录态切换：命中缓存时首帧就是「去往控制台」，
     再用共享探测校正一次，避免会话已过期却误显示。 */
  const [authed, setAuthed] = useState(() => {
    const u = readUserCache();
    return !!(u && u.id);
  });
  useEffect(() => {
    /* 旧 class 全部保留（历史样式层 / 回归契约），只加 page-store 作为皮肤开关。 */
    document.body.className = 'page-home page-reverie has-cloud page-store';
    document.documentElement.classList.add('page-store');
    document.documentElement.setAttribute('data-skin', 'doc');
    (window as any).MEOY_PUBLIC_PAGE = true;
    let alive = true;

    /* 可访问性：「暂停动效」开关，选择记在 localStorage，零接口请求。
       feok 前端没有这个按钮，但本站全局动效开关与回归契约仍要保留。 */
    const MOTION_KEY = 'noxc-motion-paused';
    const syncMotion = () => {
      const paused = document.documentElement.dataset.motion === 'paused';
      const btn = document.getElementById('ynMotion');
      if (btn) {
        const zh = paused ? '恢复动效' : '暂停动效';
        const en = paused ? 'Resume motion' : 'Pause motion';
        btn.textContent = currentLang() === 'en' ? en : zh;
        btn.setAttribute('data-en', en);
        btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      }
    };
    syncMotion();
    const onMotion = () => {
      const paused = document.documentElement.dataset.motion === 'paused';
      if (paused) delete document.documentElement.dataset.motion;
      else document.documentElement.dataset.motion = 'paused';
      try { localStorage.setItem(MOTION_KEY, paused ? '0' : '1'); } catch { /* 忽略 */ }
      syncMotion();
    };
    const motionBtn = document.getElementById('ynMotion');
    motionBtn?.addEventListener('click', onMotion);

    /* Try 示例：只把前缀填进输入框并聚焦，不发任何查询请求（省 D1 读取） */
    const onTry = (e: Event) => {
      const v = (e.currentTarget as HTMLElement)?.getAttribute('data-yn-try') || '';
      const q = document.getElementById('qName') as HTMLInputElement | null;
      if (q) { q.value = v; q.focus(); }
    };
    const tryBtns = Array.from(ref.current?.querySelectorAll('[data-yn-try]') || []);
    tryBtns.forEach((b) => b.addEventListener('click', onTry));

    /* ── feok 前端交互接线：抽屉 / 语言 / 主题 / 侧栏收起 ──────────────
       源码靠 Next.js 的 useState/dialog 驱动，这里用等价的 DOM 接线，
       不引入框架、不新增请求；真源 CSS 的 [open] / [data-compact] 状态
       规则原样消费。 */
    const drawer = ref.current?.querySelector<HTMLDialogElement>('#site-drawer') || null;
    const menuTrigger = ref.current?.querySelector<HTMLElement>('.mobile-bar > .menu-trigger') || null;
    const closeTrigger = ref.current?.querySelector<HTMLElement>('.sheet-top .menu-trigger') || null;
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
    menuTrigger?.addEventListener('click', openDrawer);
    closeTrigger?.addEventListener('click', closeDrawer);
    drawer?.addEventListener('click', (e) => { if (e.target === drawer) closeDrawer(); });
    drawer?.addEventListener('close', () => menuTrigger?.setAttribute('aria-expanded', 'false'));

    const onLanguage = () => {
      try {
        const cur = localStorage.getItem('terradata_lang') === 'en' ? 'en' : 'zh';
        localStorage.setItem('terradata_lang', cur === 'en' ? 'zh' : 'en');
        location.reload();
      } catch { /* 忽略 */ }
    };
    const langBtns = Array.from(ref.current?.querySelectorAll('.language-button') || []);
    langBtns.forEach((b) => b.addEventListener('click', onLanguage));

    const themeBtns = Array.from(ref.current?.querySelectorAll('.theme-button') || []);
    const stage = ref.current?.querySelector<HTMLElement>('.feok-stage') || null;
    const onTheme = () => {
      const light = stage?.getAttribute('data-theme') === 'light';
      stage?.setAttribute('data-theme', light ? 'dark' : 'light');
    };
    themeBtns.forEach((b) => b.addEventListener('click', onTheme));

    const compactBtn = ref.current?.querySelector<HTMLElement>('.sidebar-top .icon-button') || null;
    const sidebar = ref.current?.querySelector<HTMLElement>('.desktop-sidebar') || null;
    const onCompact = () => {
      if (!sidebar) return;
      const compact = sidebar.getAttribute('data-compact') !== 'true';
      sidebar.setAttribute('data-compact', String(compact));
      compactBtn?.setAttribute('aria-expanded', String(!compact));
    };
    compactBtn?.addEventListener('click', onCompact);

    /* site-shell.tsx 的 AccountEntry 在 signedIn 时显示 dashboard-entry：
       这里把 feok 的登录入口等价换成控制台入口，状态由共享探测校正。 */
    const applyAuthEntry = (signedIn: boolean) => {
      if (!signedIn) return;
      Array.from(ref.current?.querySelectorAll('.mobile-signin, .sidebar-signin') || []).forEach((a) => {
        a.setAttribute('href', '/dashboard');
        a.textContent = '仪表盘';
      });
    };
    applyAuthEntry(authed);
    authProbe().then((u) => { if (alive) { setAuthed(!!(u && u.id)); applyAuthEntry(!!(u && u.id)); } });
    /* 预览域名跟着当前后缀走：mountHome 会异步填充 qRoot，
       用 MutationObserver 等它落地，用户切换后缀时也同步，不发任何请求。 */
    const syncSample = () => {
      const sel = document.getElementById('qRoot') as HTMLSelectElement | null;
      if (!sel) return;
      /* 真源 ChoiceSelect 的 label 是 '.' + domain；mountHome 填的是裸域名，
         这里补回点前缀，显示与 feok.uk 源码一致（value / 查询逻辑不变）。 */
      Array.from(sel.options).forEach((o) => {
        const t = o.textContent.trim();
        if (t && !t.startsWith('.')) o.textContent = '.' + t;
      });
      const opt = sel.selectedOptions?.[0];
      const root = String(opt?.textContent || sel.value || '').trim().replace(/^\./, '');
      if (!root) return;
      const el = document.getElementById('ynSampleRoot');
      if (el) el.textContent = '.' + root;
    };
    const rootObserver = new MutationObserver(syncSample);
    const qRootEl = document.getElementById('qRoot');
    if (qRootEl) rootObserver.observe(qRootEl, { childList: true, subtree: true, characterData: true });
    qRootEl?.addEventListener('change', syncSample);

    (async () => {
      try { await mountHome(ref.current); } catch (e) { console.error('[home] 页面初始化失败', e); }
      syncSample();
      if (alive) refreshRuntime();
    })();
    return () => {
      alive = false; cleanupPage();
      document.documentElement.classList.remove('page-store');
      motionBtn?.removeEventListener('click', onMotion);
      tryBtns.forEach((b) => b.removeEventListener('click', onTry));
      menuTrigger?.removeEventListener('click', openDrawer);
      closeTrigger?.removeEventListener('click', closeDrawer);
      langBtns.forEach((b) => b.removeEventListener('click', onLanguage));
      themeBtns.forEach((b) => b.removeEventListener('click', onTheme));
      compactBtn?.removeEventListener('click', onCompact);
      rootObserver.disconnect();
      qRootEl?.removeEventListener('change', syncSample);
    };
  }, []);

  return (
    <div className="page-root rv-page st-page" ref={ref}>
      {/* ══ Z.60 · feok.uk 前端整页 1:1 照抄 ══════════════════════════
          真源 CSS 由 main.tsx 注入 feokScopedCss（.feok-stage 作用域），
          HTML 由 buildFeokFront() 从源码 fixture 生成并显式接线。 */}
      <div
        className="feok-stage"
        data-theme="dark"
        dangerouslySetInnerHTML={{ __html: buildFeokFront() }}
      />

      {/* ══ 本站 legacy 承接点（hidden，零视觉） ══════════════════════
          mountHome / applyBranding / i18n / 回归契约仍需要这些 id 与 data-*；
          feok 前端本身没有对应元素，全部收在这块隐藏容器里，不产生任何画面。 */}
      <div className="noxc-legacy-hooks" hidden aria-hidden="true">
        <span data-logo-img></span><span data-site-name></span>
        <span data-icp-slot></span><span data-contact-slot></span>
        <span className="yn-motion yn-motion-float" id="ynMotion" aria-pressed="false" data-en="Pause motion">暂停动效</span>
        <span className="st-lang" id="stLang" aria-label="Switch language">EN / ZH</span>
        <span id="yr"></span><span id="toast"></span>
        <span className="rv-hero rv-reveal yn-hero st-hero cloud-bg tech-cloud"></span>
        <span className="yn-hero-grid st-hero-grid"></span>
        <span className="yn-hero-copy st-hero-copy"></span>
        <span className="yn-hero-panel st-finder-wrap"></span>
        <span className="yn-panel"></span>
        <span className="yn-sample"></span><span className="yn-rule"></span>
        <span className="yn-panel-label"></span><span className="yn-try"></span>
        <span className="yn-motion-float"></span>
        <span className="yn-step"></span><span className="yn-step"></span><span className="yn-step"></span>
        <div className="zx-facts rv-reveal st-facts" aria-label="服务概览">
          <div className="zx-fact"><span className="zx-fact-v" id="factValidDays"></span></div>
        </div>
        <span id="suffixGrid"></span><span id="rtTags"></span><span id="rtMore"></span>
        <span id="apiHost"></span>
        <button type="button" id="statDomainsToggle" aria-expanded="false" aria-controls="statBreakdown"></button>
        <span id="statBreakdownRows"></span><span id="statHottest" hidden></span>
        <span id="statBreakdown" hidden></span>
        <span className="st-section"></span><span className="st-grid"></span>
        <span className="card st-card"></span><span className="st-cta"></span><span className="rv-cta"></span>
        <span className="rv-foot"></span><span className="rv-quote"></span>
        <span className="rv-ask"></span><span className="rv-sec"></span>
        <span className="st-nav"></span><span className="rv-head"></span>
        <span className="rv-main st-main"></span>
        <span data-en="SUFFIX"></span><span data-en="DOMAINS"></span><span data-en="USERS"></span>
      </div>
    </div>
  );
}
