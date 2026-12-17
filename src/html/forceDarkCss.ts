/**
 * Z.65 · 强制黑夜模式（独立注入层，最后加载，可整体回滚）
 *
 * 站长实机截图里浅色主题把工作区打成了「白底蓝点阵 + 灰卡 + 看不清的浅字」，
 * 明确要求「强制黑夜模式 白天模式删了」。这层做三件事：
 *   1) 主题切换按钮一律隐藏（顶栏 / 抽屉 / 桌面侧栏，含旧缓存里残留的那颗）
 *   2) 两套真源令牌（--bg 系列与 --y-* 系列）无条件锁回 dark 值，
 *      color-scheme 锁 dark；无论 data-theme 被谁写成 light 都不生效
 *   3) 舞台 / 内容区 / body 背景锁深黑，避免 :has(light) 那条把底翻白
 *
 * 真源 7 份 CSS 与 fixture 一字未改；主题按钮的 DOM 由 FEOK_FRONT_PATCH
 * 从导航产物里移除，交互由 mountFeokNav 改成只写 dark。
 * 删掉 main.tsx 的 noxc-force-dark 注入即可回到双主题。
 */
export const forceDarkCss = String.raw`
/* 白天模式入口：按钮不显示、不可点、不占位 */
html body .feok-nav-layer .theme-button,
html body .feok-nav-stage .theme-button,
html body .feok-stage .theme-button,
html body .theme-button {
  display: none !important;
  visibility: hidden !important;
  pointer-events: none !important;
}

/* 令牌无条件锁回 dark：属性写成 light 也按黑夜算 */
html body .feok-nav-stage,
html body .feok-nav-layer,
html body .feok-stage,
html body .feok-nav-layer[data-theme="light"],
html body .feok-stage[data-theme="light"] {
  color-scheme: dark !important;
  --bg: #080b14;
  --surface: #0e1423;
  --raised: #141d30;
  --line: #22304a;
  --line-strong: #324563;
  --ink: #e8eefb;
  --muted: #a5b2c9;
  --faint: #8a9ab8;
  --accent: #83b5ff;
  --button: #83b5ff;
  --button-hover: #a9cbff;
  --on-button: #071b39;
  --positive: #83b5ff;
  --danger: #ffafb2;
  --y-bg: 6 9 18;
  --y-surface: 13 19 34;
  --y-surface-2: 21 30 50;
  --y-line: 33 45 70;
  --y-line-strong: 48 64 96;
  --y-text: 232 238 250;
  --y-muted: 164 178 201;
  --y-faint: 130 146 173;
  --y-mint: 127 179 255;
  --y-mint-hover: 168 199 250;
  --y-mint-text: 127 179 255;
  --y-on-mint: 6 34 77;
  --y-mint-deep: 11 87 208;
  --y-node: 127 179 255;
  --y-ember: 255 170 120;
  --y-danger: 255 110 100;
  --y-danger-text: 255 150 140;
  --y-warn: 242 193 78;
  --y-info: 127 179 255;
  --y-dot: 168 199 250;
}

/* 底色锁死：真源 :has(light) 会把 .feok-nav-stage 翻成 #f7f9fd */
html body .feok-nav-stage { background: #080b14 !important; }
html body .feok-nav-content[data-workspace] { background: var(--zx-paper, #080b14) !important; }
html body { background-color: #080b14 !important; color: var(--zx-ink, #e6eeff) !important; }
`;
