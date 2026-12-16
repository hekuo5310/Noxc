/**
 * 首页动态星空风格层（Z.57，模仿 lezi-fun/feok-sub 上游 yunamo.com 的首页）
 *
 * 真源来自镜像 `yunamo.com/assets/Home-BCdsfolD.css` 与
 * `yunamo.com/rendered/index.html`：
 *   - `.home-orbit` 里的 1440×840 SVG：三条贝塞尔轨道线、三条 `.orbit-signal`
 *     用 `stroke-dasharray:2 998` + `pathLength=1000` 跑 16s `orbit-travel`；
 *     8 颗 `.orbit-star` 用 6s `star-breathe` 按 `--star-delay` 错峰呼吸
 *   - `.horizon-halo` 的径向光晕 8s breathe + scale(1.2)
 *   - `.hero-planet` 36s `planet-drift` 缓慢漂浮
 *   - `.motion-enabled .hero-enter` .85s cubic-bezier(.16,1,.3,1) 错峰入场
 *   - 右上角 `.motion-toggle` 可暂停，`:not(.motion-enabled) *` 全部 paused，
 *     `prefers-reduced-motion` 全部降级
 *
 * 本站落地口径：
 *   - 同样**注入式** `<style>`，不新增 CSS import；5 层样式与形态层最后加载
 *     的契约一字不动，删掉 main.tsx 注入段即整体回滚
 *   - 第一屏（顶栏 / 公告条 / hero / 数据带）连成深色沉浸舞台，下方 section
 *     仍走本站原有明暗主题，不把整站染黑
 *   - **零十六进制 / 零 rgb 字面量**，全走 `--zx-*` 令牌与 `color-mix`：
 *     亮色主题把 `--zx-ink`(深墨蓝) 当底、`--zx-paper`(白) 当字；
 *     暗色主题反过来用 `--zx-paper`(近黑) 当底、`--zx-ink`(近白) 当字，
 *     两个主题都自然得到深色星空，无需写死任何颜色
 *   - 动效沿用既有 `#ynMotion` 暂停开关（`html[data-motion="paused"]`），
 *     不新增按钮、不新增定时器与网络请求；SVG 是静态内联 DOM
 */
export const orbitHeroCss = String.raw`
/* ── Z.57 · 深色舞台：顶栏 → 公告 → hero → 数据带 连续沉浸 ───────── */
html.page-store body.page-home.page-store {
  --feok-star: color-mix(in srgb, var(--zx-paper) 84%, var(--zx-blue));
  --feok-signal: color-mix(in srgb, var(--zx-blue) 38%, var(--feok-star));
}
html[data-theme="dark"].page-store body.page-home.page-store {
  --feok-star: color-mix(in srgb, var(--zx-ink) 84%, var(--zx-blue));
}
html.page-store body.page-home.page-store .rv-head,
html.page-store body.page-home.page-store .site-announcement,
html.page-store body.page-home.page-store .rv-hero,
html.page-store body.page-home.page-store .zx-facts {
  background: var(--zx-ink) !important;
  color: var(--zx-paper) !important;
}
html[data-theme="dark"].page-store body.page-home.page-store .rv-head,
html[data-theme="dark"].page-store body.page-home.page-store .site-announcement,
html[data-theme="dark"].page-store body.page-home.page-store .rv-hero,
html[data-theme="dark"].page-store body.page-home.page-store .zx-facts {
  background: var(--zx-paper) !important;
  color: var(--zx-ink) !important;
}
html.page-store body.page-home.page-store .rv-head {
  border-bottom-color: color-mix(in srgb, var(--feok-star) 16%, transparent) !important;
}
html.page-store body.page-home.page-store .site-announcement {
  border-color: color-mix(in srgb, var(--feok-star) 16%, transparent) !important;
}
html.page-store body.page-home.page-store .rv-nav,
html.page-store body.page-home.page-store .rv-brand b,
html.page-store body.page-home.page-store .rv-brand i,
html.page-store body.page-home.page-store .st-lang,
html.page-store body.page-home.page-store .yn-motion,
html.page-store body.page-home.page-store .st-eyebrow,
html.page-store body.page-home.page-store .st-badge,
html.page-store body.page-home.page-store .rv-lede,
html.page-store body.page-home.page-store .feok-price-line,
html.page-store body.page-home.page-store .rv-stat span,
html.page-store body.page-home.page-store .yn-try,
html.page-store body.page-home.page-store .zx-fact,
html.page-store body.page-home.page-store .site-announcement {
  color: color-mix(in srgb, var(--feok-star) 80%, transparent) !important;
}
html.page-store body.page-home.page-store .rv-head a,
html.page-store body.page-home.page-store .rv-nav a {
  color: color-mix(in srgb, var(--feok-star) 82%, transparent) !important;
}
html.page-store body.page-home.page-store .rv-pill.line,
html.page-store body.page-home.page-store .st-lang,
html.page-store body.page-home.page-store .yn-motion,
html.page-store body.page-home.page-store .st-badge {
  border-color: color-mix(in srgb, var(--feok-star) 24%, transparent) !important;
  background: color-mix(in srgb, var(--feok-star) 7%, transparent) !important;
}
html.page-store body.page-home.page-store .rv-title,
html.page-store body.page-home.page-store .st-tagline,
html.page-store body.page-home.page-store .rv-stat b,
html.page-store body.page-home.page-store .feok-visual figcaption,
html.page-store body.page-home.page-store .feok-price {
  color: var(--feok-star) !important;
}
html.page-store body.page-home.page-store .st-lang:hover,
html.page-store body.page-home.page-store .yn-motion:hover,
html.page-store body.page-home.page-store .rv-nav a:hover {
  color: var(--zx-paper) !important;
}
html[data-theme="dark"].page-store body.page-home.page-store .st-lang:hover,
html[data-theme="dark"].page-store body.page-home.page-store .yn-motion:hover,
html[data-theme="dark"].page-store body.page-home.page-store .rv-nav a:hover {
  color: var(--zx-ink) !important;
}

/* hero 自己成为定位容器，星轨铺满整屏 */
html.page-store body.page-home.page-store .rv-hero {
  position: relative !important;
  isolation: isolate !important;
  overflow: hidden !important;
}
html.page-store body.page-home.page-store .yn-hero-grid { position: relative !important; z-index: 1 !important; }

/* ── 星轨 SVG（对应 yunamo 的 .orbit-map / .home-orbit） ──────────── */
html.page-store body.page-home.page-store .feok-orbit {
  position: absolute !important; inset: 0 !important; z-index: 0 !important;
  pointer-events: none !important; overflow: hidden !important;
}
html.page-store body.page-home.page-store .feok-orbit-map {
  width: 100% !important; height: 100% !important; opacity: .72 !important;
  transform: scale(1.035);
  animation: noxc-orbit-drift 36s ease-in-out infinite alternate;
  animation-play-state: paused;
}
html.page-store body.page-home.page-store .feok-orbit-line-stop-0 { stop-color: var(--feok-star); stop-opacity: 0; }
html.page-store body.page-home.page-store .feok-orbit-line-stop-1 { stop-color: var(--feok-star); stop-opacity: .3; }
html.page-store body.page-home.page-store .feok-orbit-line-stop-2 { stop-color: var(--zx-blue); stop-opacity: .25; }
html.page-store body.page-home.page-store .feok-orbit-line-stop-3 { stop-color: var(--feok-star); stop-opacity: 0; }
/* 轨道信号点：dasharray 2 998 + pathLength=1000，16s 跑完一圈 */
html.page-store body.page-home.page-store .feok-orbit-signal {
  fill: none;
  stroke: var(--feok-signal);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-dasharray: 2 998;
  opacity: .85;
  animation: noxc-orbit-travel 16s linear infinite;
  animation-play-state: paused;
}
html.page-store body.page-home.page-store .feok-orbit-signal.signal-two { animation-duration: 22s; }
html.page-store body.page-home.page-store .feok-orbit-signal.signal-three { animation-duration: 28s; }
/* 星点：按 --star-delay 错峰呼吸 */
html.page-store body.page-home.page-store .feok-orbit-star {
  fill: var(--feok-star);
  opacity: .35;
  animation: noxc-star-breathe 6s ease-in-out infinite;
  animation-delay: var(--star-delay, 0s);
  animation-play-state: paused;
}
/* 地平线光晕：径向渐变 + 8s breathe + scale(1.2) */
html.page-store body.page-home.page-store .feok-horizon-halo {
  position: absolute !important;
  width: 38% !important; height: 12% !important;
  left: 60% !important; top: 58% !important;
  border-radius: 50% !important;
  background: radial-gradient(ellipse,
    color-mix(in srgb, var(--zx-blue) 32%, transparent), transparent 70%) !important;
  animation: noxc-horizon-breathe 8s ease-in-out infinite alternate;
  animation-play-state: paused;
}
/* 只在未暂停时运行：沿用 #ynMotion 的 data-motion="paused" 口径 */
html.page-store:not([data-motion="paused"]) body.page-home.page-store .feok-orbit-map,
html.page-store:not([data-motion="paused"]) body.page-home.page-store .feok-orbit-signal,
html.page-store:not([data-motion="paused"]) body.page-home.page-store .feok-orbit-star,
html.page-store:not([data-motion="paused"]) body.page-home.page-store .feok-horizon-halo {
  animation-play-state: running !important;
}
@keyframes noxc-orbit-travel { to { stroke-dashoffset: -1000; } }
@keyframes noxc-star-breathe { 50% { opacity: .9; } }
@keyframes noxc-horizon-breathe { to { opacity: .4; transform: scale(1.2); } }
@keyframes noxc-orbit-drift {
  0% { transform: scale(1.035) translateY(3px); }
  100% { transform: scale(1.05) translateY(-9px); }
}
@keyframes noxc-hero-arrive {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: none; }
}

/* ── 错峰入场（对应 .motion-enabled .hero-enter） ─────────────────── */
html.page-store body.page-home.page-store .yn-hero-copy .st-badge { --enter-delay: 0ms; }
html.page-store body.page-home.page-store .yn-hero-copy .yn-title { --enter-delay: 100ms; }
html.page-store body.page-home.page-store .yn-hero-copy .st-tagline { --enter-delay: 180ms; }
html.page-store body.page-home.page-store .yn-hero-copy .st-lede { --enter-delay: 260ms; }
html.page-store body.page-home.page-store .yn-hero-copy .feok-price-line { --enter-delay: 340ms; }
html.page-store body.page-home.page-store .yn-hero-copy .rv-actions { --enter-delay: 420ms; }
html.page-store body.page-home.page-store .yn-hero-copy .rv-stats { --enter-delay: 500ms; }
html.page-store body.page-home.page-store .yn-hero-panel { --enter-delay: 300ms; }
html.page-store body.page-home.page-store .feok-visual { --enter-delay: 380ms; }
html.page-store body.page-home.page-store .zx-facts { --enter-delay: 560ms; }
html.page-store:not([data-motion="paused"]) body.page-home.page-store
  :is(.st-badge, .yn-title, .st-tagline, .st-lede, .feok-price-line,
      .rv-actions, .rv-stats, .yn-hero-panel, .feok-visual, .zx-facts) {
  animation: noxc-hero-arrive .85s cubic-bezier(.16, 1, .3, 1) both !important;
  animation-delay: var(--enter-delay, 0ms) !important;
}

/* ── 右列预览融入星空：去掉自己的深色框，只留浮层按钮 ────────────── */
html.page-store body.page-home.page-store .feok-visual,
html[data-theme="dark"].page-store body.page-home.page-store .feok-visual {
  background: transparent !important;
  border: 0 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  color: inherit !important;
  min-height: 0 !important;
}
html.page-store body.page-home.page-store .feok-visual::before { opacity: .5 !important; }
html.page-store body.page-home.page-store .feok-visual figcaption {
  padding-top: clamp(30px, 5vw, 56px) !important;
}
html.page-store body.page-home.page-store .feok-preview,
html[data-theme="dark"].page-store body.page-home.page-store .feok-preview {
  background: color-mix(in srgb, var(--feok-star) 8%, transparent) !important;
  border-color: color-mix(in srgb, var(--feok-star) 38%, transparent) !important;
  color: var(--feok-star) !important;
}
html.page-store body.page-home.page-store .feok-preview:hover {
  border-color: var(--feok-star) !important;
}
/* 查询框在深底上用半透明浅底，保持四列 search-frame 形态 */
html.page-store body.page-home.page-store .rv-ask {
  background: color-mix(in srgb, var(--feok-star) 10%, transparent) !important;
  border-color: color-mix(in srgb, var(--feok-star) 26%, transparent) !important;
}
html.page-store body.page-home.page-store .rv-ask #qName,
html.page-store body.page-home.page-store .rv-root-wrap #qRoot {
  color: var(--feok-star) !important;
}
html.page-store body.page-home.page-store .rv-ask #qName::placeholder,
html.page-store body.page-home.page-store .rv-ask-ico {
  color: color-mix(in srgb, var(--feok-star) 60%, transparent) !important;
}
html.page-store body.page-home.page-store .rv-root-wrap { border-left-color: color-mix(in srgb, var(--feok-star) 20%, transparent) !important; }
html.page-store body.page-home.page-store .yn-try button {
  border-color: color-mix(in srgb, var(--feok-star) 24%, transparent) !important;
  color: color-mix(in srgb, var(--feok-star) 78%, transparent) !important;
}

/* ── 数据带深色承接（对应 yunamo 的「正在提供动力」统计带） ───────── */
html.page-store body.page-home.page-store .zx-facts {
  border-block-color: color-mix(in srgb, var(--feok-star) 18%, transparent) !important;
}
html.page-store body.page-home.page-store .zx-fact-v { color: var(--feok-star) !important; }

/* ── 降级：系统减少动效 / 用户暂停时全部停，内容仍完整可见 ────────── */
@media (prefers-reduced-motion: reduce) {
  html.page-store body.page-home.page-store .feok-orbit-map,
  html.page-store body.page-home.page-store .feok-orbit-signal,
  html.page-store body.page-home.page-store .feok-orbit-star,
  html.page-store body.page-home.page-store .feok-horizon-halo,
  html.page-store body.page-home.page-store
    :is(.st-badge, .yn-title, .st-tagline, .st-lede, .feok-price-line,
        .rv-actions, .rv-stats, .yn-hero-panel, .feok-visual, .zx-facts) {
    animation: none !important;
    transition: none !important;
  }
}
@media (max-width: 640px) {
  html.page-store body.page-home.page-store .feok-orbit-map { opacity: .45 !important; }
}
`;
