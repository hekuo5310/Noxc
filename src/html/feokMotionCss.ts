/**
 * Z.67 · 照抄 feok-sub web-next/app/motion.css 的动效体系 · 独立注入层（最后加载）
 *
 * 站长反馈 feok.uk「加载速度很快，而且还有一些动画」。用 token 拉上游源码核对后：
 *   · 前端最后一次改动是 61591b55（导航固定左侧 / 管理页过渡稳定 / 原生 select
 *     换成自定义），本地 fixture 与上游 HEAD 的 blob SHA 逐字节相同；
 *   · 上游的「快」来自 output:standalone + fingerprinted assets immutable +
 *     账户路由 no-store（check-cache.mjs 验证）+ 导航只提交一次 ViewTransition，
 *     不靠重跑动画撑速度；
 *   · 上游的「动画」全在 app/motion.css + app/template.tsx：只在导航提交时进场、
 *     hover 只给真指针设备、按压缩放、内容卡错峰、reduced-motion 全量降级。
 *
 * 本站的 7 份真源 CSS（含 motion.css）早已逐字 scoped 进 feokFrontCss.ts，
 * 动画清单和关键帧都在，却被历史决策「动效默认关闭」
 * （html[data-motion="paused"] * { animation:none !important }）全部压掉。
 * 直接放开全局会把当年「网站太卡、动画太多」的花瓣 / 猫爪 / 几十条 hover 过渡
 * 一起放回来，所以这一层只把 **feok 舞台 / 导航层 / 工作区内容区** 从闸门里
 * 豁免，旧皮肤（nodeloc-skin / 液态玻璃 / tech-visual）的暂停口径一字不动。
 *
 * 动画名、时长、缓动、错峰延迟全部照抄上游 motion.css 与本站 blueOrbitCss，
 * 不另造数值；纯 CSS、零 JS、零请求，不进就绪门控。删掉 main.tsx 的
 * noxc-feok-motion 注入即可回到「全站无动画」。
 */
export const feokMotionCss = String.raw`
/* ── 1. 背景星空：从 paused 闸门豁免，原值照抄 blueOrbitCss ─────────── */
html[data-motion="paused"] body .feok-stage::before {
  animation: orbitHalo 9s ease-in-out infinite alternate !important;
}
html[data-motion="paused"] body .feok-stage::after {
  animation: orbitDrift 36s linear infinite alternate, orbitTwinkle 6s ease-in-out infinite !important;
}
html[data-motion="paused"] body .feok-stage .noxc-orbit-track {
  animation: orbitDrift 28s linear infinite alternate-reverse !important;
}
html[data-motion="paused"] body .feok-stage .noxc-orbit-track circle {
  animation: orbitPulse 3.2s ease-in-out infinite !important;
}
html[data-motion="paused"] body .feok-stage .noxc-orbit-track circle:nth-of-type(2) { animation-delay: -1.1s !important; }
html[data-motion="paused"] body .feok-stage .noxc-orbit-track circle:nth-of-type(3) { animation-delay: -2.2s !important; }
html[data-motion="paused"] body .feok-stage .home-hero .hero-copy,
html[data-motion="paused"] body .feok-stage .home-hero .hero-visual {
  animation: orbitEnter .85s cubic-bezier(.16, 1, .3, 1) both !important;
}
html[data-motion="paused"] body .feok-stage .home-hero .hero-visual { animation-delay: .18s !important; }

/* ── 2. 真源 motion.css 的动画清单：舞台与导航层原值恢复 ───────────── */
/* .page-arrival[data-arrive]:not(:has(.oauth-stage)) { animation: page-arrive 285ms var(--ease-out) } */
html[data-motion="paused"] body :is(.feok-stage, .feok-nav-layer) .page-arrival[data-arrive]:not(:has(.oauth-stage)) {
  animation: page-arrive 285ms var(--ease-out) !important;
}
/* .account-card, .oauth-panel, .view-empty, .view-toast, .portal .modal-open .modal-box */
html[data-motion="paused"] body :is(.feok-stage, .feok-nav-layer)
  :is(.account-card, .oauth-panel, .view-empty, .view-toast, .portal .modal-open .modal-box) {
  animation: settle .24s var(--ease-out) backwards !important;
}
/* .search-result, .feedback, .domain-detail, .recent-domains, .docs-body,
   .stat-grid > *, .feature-grid > *, .portal:not([data-path^="/admin"]) .y-link-tile,
   .portal .workspace-page .y-panel */
html[data-motion="paused"] body :is(.feok-stage, .feok-nav-layer)
  :is(.search-result, .feedback, .domain-detail, .recent-domains, .docs-body,
      .stat-grid > *, .feature-grid > *, .portal:not([data-path^="/admin"]) .y-link-tile,
      .portal .workspace-page .y-panel) {
  animation: content-in .3s var(--ease-out) backwards !important;
}
html[data-motion="paused"] body :is(.feok-stage, .feok-nav-layer) :is(.stat-grid, .feature-grid) > :nth-child(2) { animation-delay: 45ms !important; }
html[data-motion="paused"] body :is(.feok-stage, .feok-nav-layer) :is(.stat-grid, .feature-grid) > :nth-child(3) { animation-delay: 90ms !important; }
html[data-motion="paused"] body :is(.feok-stage, .feok-nav-layer) .recent-domains { animation-delay: .1s !important; }
html[data-motion="paused"] body :is(.feok-stage, .feok-nav-layer) .admin-content { animation: admin-enter .18s var(--ease-out) !important; }
html[data-motion="paused"] body :is(.feok-stage, .feok-nav-layer) .portal:not([data-path^="/admin"]) .y-table tbody,
html[data-motion="paused"] body :is(.feok-stage, .feok-nav-layer) .record-table tbody {
  animation: reveal .2s ease-out !important;
}
html[data-motion="paused"] body :is(.feok-stage, .feok-nav-layer) :is(.view-loader, .loading-shell) {
  animation: reveal .16s ease-out .1s backwards !important;
}
html[data-motion="paused"] body :is(.feok-stage, .feok-nav-layer) .portal .dropdown:focus-within > .dropdown-content {
  animation: settle .18s var(--ease-out) !important;
  transform-origin: top;
}

/* ── 3. 本站工作区：导航提交时进场 + 卡片错峰（上游同款关键帧） ─────
   viewport.ts 的 data-feok-arrive 只在 pathname 提交时挂 420ms，
   查询参数变化 / 表单编辑 / 后台刷新不动 DOM 与焦点。 */
html[data-feok-arrive] .feok-nav-content .page-root .main {
  animation: page-arrive 285ms var(--ease-out) !important;
}
html[data-feok-arrive] .feok-nav-content :is(.card, .stat-card, .panel) {
  animation: content-in .3s var(--ease-out) backwards !important;
}
html[data-feok-arrive] .feok-nav-content :is(.stat-grid, .cards, .td-grid) > :nth-child(2) { animation-delay: 45ms !important; }
html[data-feok-arrive] .feok-nav-content :is(.stat-grid, .cards, .td-grid) > :nth-child(3) { animation-delay: 90ms !important; }
html[data-feok-arrive] .feok-nav-content .card:nth-of-type(2) { animation-delay: .1s !important; }

/* 按压缩放与 hover 位移：照抄上游「只给真指针设备」的收口，
   :active 一律 0.965 / 80ms，绝不叠加到输入框或整屏。 */
@media (hover: hover) {
  html:not([data-motion="paused"]) .feok-stage .button-primary:not(:disabled):hover,
  html:not([data-motion="paused"]) .feok-stage .examples button:hover,
  html:not([data-motion="paused"]) .feok-stage .feature:hover { translate: 0 -2px; }
  html:not([data-motion="paused"]) .feok-nav-content .ws-primary:hover,
  html:not([data-motion="paused"]) .feok-nav-content .ws-ghost:hover { translate: 0 -2px; }
}
html .feok-nav-content :is(.ws-primary, .ws-ghost, .btn, .button):not(:disabled):active {
  scale: .965;
  transition-duration: 80ms;
}

/* ── 4. reduced-motion 全量降级（上游 motion.css 末尾同款） ─────────── */
@media (prefers-reduced-motion: reduce) {
  /* 特异性必须压过上面带 [data-motion="paused"] 的豁免规则，否则
     生产默认「动效关闭」+ 系统减少动效时，舞台动画反而绕过了降级。 */
  html[data-motion="paused"] body .feok-stage::before,
  html[data-motion="paused"] body .feok-stage::after,
  html[data-motion="paused"] body .feok-stage .noxc-orbit-track,
  html[data-motion="paused"] body .feok-stage .noxc-orbit-track circle,
  html[data-motion="paused"] body .feok-stage .home-hero .hero-copy,
  html[data-motion="paused"] body .feok-stage .home-hero .hero-visual,
  html[data-motion="paused"] body :is(.feok-stage, .feok-nav-layer) *,
  html:not([data-motion]) body :is(.feok-stage, .feok-nav-layer) *,
  html[data-feok-arrive] .feok-nav-content .page-root *,
  html[data-feok-arrive] .feok-nav-content .page-root :is(.card, .stat-card, .panel, .main),
  html[data-feok-arrive] .feok-nav-content .page-root .main {
    animation: none !important;
  }
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) {
    animation: none !important;
  }
  html { scroll-behavior: auto; }
}
`;
