/**
 * Z.87 · portal.ns.zone.cf 风格皮肤层（最终层）
 *
 * 真源：PublicFreeSuffix/PFSRegistry（portal.ns.zone.cf CNAME 到
 * worker.publicfreesuffix.org，门户控制台源码）
 *   · src/styles/themes/vercel.css      默认主题 DEFAULT_THEME='vercel'（dark 段）
 *   · src/components/layout/narrow-shell.tsx  980px 窄容器 / 56px sticky 顶栏 / 第二行导航条 / 四栏 footer
 *   · src/components/ui/button.tsx     h-8 / rounded-lg / 14px / 无渐变
 *   · src/components/ui/card.tsx       rounded-xl / bg-card / ring-1
 *   · src/components/home/domain-search-client.tsx / showcase-sections.tsx
 *
 * 设计口径（Vercel 主题的 dark 段，oklch 换算为等价 sRGB）：
 *   background 纯黑 / card #141414 / secondary #404040 / border #424242 /
 *   foreground 白 / muted-foreground #b4b4b4 / primary 白 / primary-foreground 黑 /
 *   radius 8px（卡片 12px）/ 极简细线 / 零渐变 / 零玻璃 / 零彩色强调。
 *
 * 本站为多层注入式皮肤（Z.56 的教训：两套 CSS 叠成一坨）。这一层**最后注入**，
 * 用 html body 前缀 + !important 把历史层的冲突属性逐条写清，不靠猜加载顺序：
 *   · 令牌重映射 --fur-* / --m3-*（历史层组件规则全部读这两个别名）
 *   · 形状：M3 药丸 / 28px 大圆角 / 玻璃模糊 / 极光 / 星空装饰层全部收掉
 *   · 文字/按钮/外框三条硬约束，见文件末 §BUG-GUARD
 * 删掉 main.tsx 的注入即可整体回滚；结构层 5 套 CSS、路由、API 一概不动。
 */
export const pfsPortalSkinCss = String.raw`
/* Cascade Layer：important 声明在 layered 中优先于所有 unlayered 历史层，
   不再靠堆选择器特异性硬碰（Z.56 的教训）。 */
@layer noxc-pfs-portal {

/* ================= 0 · 令牌（PFS vercel.dark 1:1 口径） ================= */
html[data-theme="dark"],
html[data-theme="dark"] body,
html body {
  --pfs-background: #000000;
  --pfs-foreground: #ffffff;
  --pfs-card: #141414;
  --pfs-card-foreground: #ffffff;
  --pfs-popover: #2e2e2e;
  --pfs-secondary: #404040;
  --pfs-muted: #3b3b3b;
  --pfs-muted-foreground: #b4b4b4;
  --pfs-border: #424242;
  --pfs-input: #525252;
  --pfs-primary: #ffffff;
  --pfs-primary-foreground: #000000;
  --pfs-destructive: #e5484d;
  --pfs-radius: 8px;
  --pfs-shell: 980px;
  --pfs-font: Geist, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif;
  --pfs-mono: "Geist Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;

  /* 历史皮肤层的令牌别名，全部指向 PFS 值（组件规则不用改） */
  --fur-bg: var(--pfs-background) !important;
  --fur-bg-2: var(--pfs-background) !important;
  --fur-glow: transparent !important;
  --fur-surface: var(--pfs-card) !important;
  --fur-surface-2: var(--pfs-popover) !important;
  --fur-surface-3: var(--pfs-secondary) !important;
  --fur-line: var(--pfs-border) !important;
  --fur-line-strong: var(--pfs-muted-foreground) !important;
  --fur-text: var(--pfs-foreground) !important;
  --fur-muted: var(--pfs-muted-foreground) !important;
  --fur-faint: var(--pfs-muted-foreground) !important;
  --fur-accent: var(--pfs-primary) !important;
  --fur-accent-soft: rgba(255,255,255,.10) !important;
  --fur-accent-line: rgba(255,255,255,.50) !important;
  --fur-on-accent: var(--pfs-primary-foreground) !important;
  --fur-ok: #7ee2a8 !important;
  --fur-ok-soft: rgba(126,226,168,.12) !important;
  --fur-warn: #f0c05a !important;
  --fur-warn-soft: rgba(240,192,90,.12) !important;
  --fur-danger: #ff8f93 !important;
  --fur-danger-soft: rgba(229,72,77,.14) !important;
  --fur-r-xs: 4px !important;
  --fur-r-sm: var(--pfs-radius) !important;
  --fur-r-ctl: var(--pfs-radius) !important;
  --fur-r: 12px !important;
  --fur-r-lg: 12px !important;
  --fur-r-pill: var(--pfs-radius) !important;

  --m3-primary: var(--pfs-primary) !important;
  --m3-on-primary: var(--pfs-primary-foreground) !important;
  --m3-surface: var(--pfs-background) !important;
  --m3-surface-container: var(--pfs-card) !important;
  --m3-on-surface: var(--pfs-foreground) !important;
  --m3-on-surface-variant: var(--pfs-muted-foreground) !important;
  --m3-outline: var(--pfs-border) !important;
  --m3-outline-variant: var(--pfs-border) !important;
}

/* 强制深色：沿用 Z.65，PFS vercel.dark 正是黑白深底 */
html, html[data-theme="dark"] { color-scheme: dark !important; }
html body,
html[data-theme="dark"] body {
  background: var(--pfs-background) !important;
  background-image: none !important;
  color: var(--pfs-foreground) !important;
  font-family: var(--pfs-font) !important;
  font-size: 14px !important;
  line-height: 1.55 !important;
  letter-spacing: 0 !important;
  -webkit-font-smoothing: antialiased;
}

/* 历史装饰层：极光 / 星空 / 点阵 / 壁纸，PFS 是纯平面 */
#gl-aurora,
html body #bg,
html body .page-root #bg,
.noxc-blue-orbit,
.orbit-hero,
.feok-stage .orbit,
.feok-stage .starfield { display: none !important; }
html body::before,
html body::after,
html body .page-root::before,
html body .page-root::after,
html body .feok-stage::before,
html body .feok-stage::after,
html body .feok-nav-stage::before,
html body .feok-nav-stage::after { content: none !important; background: none !important; background-image: none !important; animation: none !important; }

/* ================= 1 · 外壳：980px 窄容器 / 56px sticky 顶栏 ================= */
html body .feok-nav-content,
html body .feok-nav-content[data-workspace],
html body .feok-stage,
html body .page-root .main,
html body main {
  max-width: var(--pfs-shell) !important;
  margin-left: auto !important;
  margin-right: auto !important;
  width: 100% !important;
  box-sizing: border-box !important;
  background: transparent !important;
}
html body .mobile-bar,
html body .topbar,
html body header.site-nav,
html body .feok-nav-content .breadcrumb {
  background: rgba(0,0,0,.90) !important;
  backdrop-filter: blur(12px) !important;
  -webkit-backdrop-filter: blur(12px) !important;
  border-bottom: 1px solid var(--pfs-border) !important;
  box-shadow: none !important;
  position: sticky !important;
  top: 0 !important;
  z-index: 40 !important;
  height: 56px !important;
  min-height: 56px !important;
  padding: 0 16px !important;
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
}
html body .desktop-sidebar {
  background: #0a0a0a !important;
  border-right: 1px solid var(--pfs-border) !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}
html body .desktop-sidebar .sheet-link,
html body .mobile-sheet .sheet-link {
  border-radius: 6px !important;
  font-size: 12px !important;
  font-weight: 500 !important;
  min-height: 28px !important;
  padding: 4px 10px !important;
  color: var(--pfs-muted-foreground) !important;
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
}
html body .desktop-sidebar .sheet-link[aria-current="page"],
html body .desktop-sidebar .sheet-link.active,
html body .mobile-sheet .sheet-link[aria-current="page"] {
  background: var(--pfs-secondary) !important;
  color: var(--pfs-foreground) !important;
}
html body .desktop-sidebar .sheet-heading,
html body .mobile-sheet .sheet-heading {
  font-size: 11px !important;
  font-weight: 600 !important;
  letter-spacing: .06em !important;
  text-transform: uppercase !important;
  color: var(--pfs-muted-foreground) !important;
}
html body .mobile-sheet,
html body dialog.mobile-sheet {
  background: #0a0a0a !important;
  border: 1px solid var(--pfs-border) !important;
  border-radius: 12px !important;
  box-shadow: 0 8px 30px rgba(0,0,0,.6) !important;
}

/* ================= 2 · 卡片：rounded-xl / 1px 细线 / 零投影 ================= */
html body .card,
html body .stat-card,
html body .quick,
html body .how-step,
html body .card-tile,
html body .feok-admin-stage .card,
html body .feok-nav-content[data-workspace] .card,
html body .feok-nav-content[data-workspace] .stat-card,
html body .feok-nav-content[data-workspace] .quick,
html body .modal,
html body .modal-card,
html body .alert,
html body .panel,
html body .tablewrap {
  background: var(--pfs-card) !important;
  background-image: none !important;
  color: var(--pfs-foreground) !important;
  border: 1px solid var(--pfs-border) !important;
  border-radius: 12px !important;
  box-shadow: none !important;
  outline: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  box-sizing: border-box !important;
  max-width: 100% !important;
}
html body .card::before,
html body .card::after,
html body .stat-card::before,
html body .quick::before,
html body .modal::before { content: none !important; }
html body .card:hover,
html body .stat-card:hover,
html body .quick:hover { border-color: rgba(255,255,255,.40) !important; transform: none !important; }
html body .stat-card .sc-ico,
html body .quick .q-ico,
html body .feok-nav-content[data-workspace] .stat-card .sc-ico,
html body .feok-nav-content[data-workspace] .quick .q-ico {
  background: var(--pfs-muted) !important;
  border: 1px solid var(--pfs-border) !important;
  border-radius: var(--pfs-radius) !important;
  box-shadow: none !important;
  color: var(--pfs-foreground) !important;
}
html body .stat-card .sc-val,
html body .feok-nav-content[data-workspace] .stat-card .sc-val {
  font-size: 28px !important;
  font-weight: 600 !important;
  letter-spacing: -.02em !important;
  color: var(--pfs-foreground) !important;
}
html body .stat-card .sc-lbl,
html body .feok-nav-content[data-workspace] .stat-card .sc-lbl {
  font-size: 12px !important;
  color: var(--pfs-muted-foreground) !important;
}

/* ================= 3 · 按钮：h-8 / rounded-lg / 14px / 无渐变 ================= */
html body button,
html body .btn,
html body .button,
html body input[type="button"],
html body input[type="submit"],
html body .feok-nav-content[data-workspace] .btn {
  font-family: var(--pfs-font) !important;
  font-size: 14px !important;
  font-weight: 500 !important;
  line-height: 1 !important;
  min-height: 32px !important;
  height: auto !important;
  padding: 0 10px !important;
  border: 1px solid transparent !important;
  border-radius: var(--pfs-radius) !important;
  background: var(--pfs-primary) !important;
  background-image: none !important;
  color: var(--pfs-primary-foreground) !important;
  box-shadow: none !important;
  outline: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  text-shadow: none !important;
  white-space: nowrap !important;
  min-width: 0 !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
  transform: none !important;
  transition: background-color .15s ease, border-color .15s ease, color .15s ease !important;
  pointer-events: auto !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 6px !important;
}
html body button:hover:not(:disabled),
html body .btn:hover:not(:disabled) { background: rgba(255,255,255,.80) !important; }
html body button:active:not(:disabled),
html body .btn:active:not(:disabled) { transform: translateY(1px) !important; }
html body button:focus-visible,
html body .btn:focus-visible,
html body a:focus-visible {
  outline: 2px solid rgba(255,255,255,.72) !important;
  outline-offset: 2px !important;
}
html body button:disabled,
html body .btn:disabled { opacity: .5 !important; pointer-events: none !important; }
html body .btn.sm,
html body .btn.xs,
html body button.sm,
html body .button.sm { min-height: 28px !important; padding: 0 8px !important; font-size: 13px !important; }
html body .btn.lg,
html body button.lg,
html body .button.lg { min-height: 36px !important; padding: 0 12px !important; font-size: 14px !important; border-radius: var(--pfs-radius) !important; }
/* outlined / secondary / danger 变体（PFS button.tsx 口径） */
html body .btn.ghost,
html body .btn.outline,
html body .btn.secondary,
html body .btn[class*="outline"],
html body .btn[class*="secondary"],
html body .icon-button,
html body .menu-trigger,
html body .tab,
html body .tabs .tab,
html body .theme-button,
html body .language-button {
  background: transparent !important;
  color: var(--pfs-foreground) !important;
  border: 1px solid var(--pfs-border) !important;
  border-radius: var(--pfs-radius) !important;
  box-shadow: none !important;
}
html body .btn.ghost:hover:not(:disabled),
html body .btn.outline:hover:not(:disabled),
html body .icon-button:hover:not(:disabled),
html body .menu-trigger:hover:not(:disabled) { background: var(--pfs-muted) !important; }
html body .btn.danger,
html body .btn[class*="danger"] { background: rgba(229,72,77,.10) !important; color: #ff8f93 !important; border: 1px solid rgba(229,72,77,.35) !important; }
html body .btn.primary,
html body .btn[class*="primary"],
html body .button-primary,
html body .sidebar-signin { background: var(--pfs-primary) !important; color: var(--pfs-primary-foreground) !important; border-color: transparent !important; }
/* 表格行内的小文字按钮（Z.63 的「管理」等） */
html body .tablewrap #list td.right .btn,
html body .tablewrap td .btn,
html body .list-actions .btn {
  background: transparent !important;
  border: 1px solid var(--pfs-border) !important;
  color: var(--pfs-foreground) !important;
  min-height: 28px !important;
  padding: 0 10px !important;
  font-size: 12px !important;
}

/* ================= 4 · 输入 / 选择 / 徽标 / 标签 ================= */
html body input,
html body select,
html body textarea,
html body .field input,
html body .feok-nav-content[data-workspace] input,
html body .feok-nav-content[data-workspace] select {
  background: transparent !important;
  background-image: none !important;
  color: var(--pfs-foreground) !important;
  border: 1px solid var(--pfs-input) !important;
  border-radius: var(--pfs-radius) !important;
  box-shadow: none !important;
  outline: none !important;
  font-family: var(--pfs-font) !important;
  font-size: 14px !important;
  min-height: 36px !important;
  padding: 0 10px !important;
  box-sizing: border-box !important;
  max-width: 100% !important;
}
html body input:focus,
html body select:focus,
html body textarea:focus,
html body .field input:focus { border-color: var(--pfs-primary) !important; outline: 2px solid rgba(255,255,255,.50) !important; outline-offset: 0 !important; }
html body input::placeholder,
html body textarea::placeholder { color: var(--pfs-muted-foreground) !important; opacity: 1 !important; }
html body .badge,
html body .chip,
html body .pill {
  background: var(--pfs-secondary) !important;
  color: var(--pfs-foreground) !important;
  border: 1px solid var(--pfs-border) !important;
  border-radius: var(--pfs-radius) !important;
  font-size: 12px !important;
  font-weight: 500 !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
}
html body .tabs,
html body .tab-bar { border-bottom: 1px solid var(--pfs-border) !important; background: transparent !important; box-shadow: none !important; }
html body .tab.active,
html body .tabs .tab.active { background: transparent !important; color: var(--pfs-foreground) !important; border-bottom: 2px solid var(--pfs-primary) !important; border-radius: 0 !important; }

/* ================= 5 · 排版（PFS 小字号紧凑口径，防截断） ================= */
html body h1 { font-size: clamp(24px, 4vw, 30px) !important; font-weight: 700 !important; letter-spacing: -.02em !important; line-height: 1.25 !important; }
html body h2 { font-size: 18px !important; font-weight: 600 !important; letter-spacing: -.01em !important; line-height: 1.35 !important; }
html body h3 { font-size: 14px !important; font-weight: 600 !important; line-height: 1.4 !important; }
html body p, html body .sub, html body .dim, html body .hint,
html body .card p, html body .stat-card p { font-size: 13px !important; color: var(--pfs-muted-foreground) !important; }
html body .card h3,
html body .feok-nav-content[data-workspace] .card h3 { font-size: 14px !important; font-weight: 600 !important; color: var(--pfs-foreground) !important; }
html body .mono, html body code, html body .fqdn { font-family: var(--pfs-mono) !important; }

/* ================= 6 · 首页真源舞台 / 后台舞台 ================= */
html body .feok-stage { background: transparent !important; }
html body .feok-stage .home-hero,
html body .feok-stage .capabilities,
html body .feok-stage .feature-card,
html body .feok-stage .hero-visual,
html body .feok-stage .search-frame,
html body .feok-admin-stage .card,
html body .feok-admin-stage .tile {
  background: var(--pfs-card) !important;
  background-image: none !important;
  border: 1px solid var(--pfs-border) !important;
  border-radius: 12px !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  color: var(--pfs-foreground) !important;
}
html body .feok-stage .hero-visual img { object-fit: cover !important; }
html body .feok-stage .search-frame { display: flex !important; flex-wrap: wrap !important; gap: 8px !important; }
html body .feok-stage .search-frame input { flex: 1 1 160px !important; min-width: 0 !important; }
html body .feok-stage .search-frame .btn,
html body .feok-stage .domain-search .btn { flex: 0 0 auto !important; }
/* 示例 chips 按真源 12px / 8px padding，长域名不挤出按钮外框 */
html body .feok-stage button[data-yn-try] { font-size: 12px !important; padding: 0 8px !important; min-height: 28px !important; }

/* ================= 7 · 表格 / 弹窗 / 提示条 ================= */
html body table { border-collapse: collapse !important; width: 100% !important; }
html body th, html body td { border-bottom: 1px solid var(--pfs-border) !important; color: var(--pfs-foreground) !important; font-size: 13px !important; }
html body th { color: var(--pfs-muted-foreground) !important; font-size: 12px !important; font-weight: 600 !important; }
html body .alert, html body .notice, html body .announcement {
  background: var(--pfs-card) !important;
  border: 1px solid var(--pfs-border) !important;
  border-radius: var(--pfs-radius) !important;
  color: var(--pfs-foreground) !important;
  box-shadow: none !important;
}
html body .alert.warn, html body .alert.danger { border-color: rgba(229,72,77,.40) !important; }
html body .modal-card, html body .dialog {
  background: var(--pfs-popover) !important;
  border: 1px solid var(--pfs-border) !important;
  border-radius: 12px !important;
  box-shadow: 0 8px 30px rgba(0,0,0,.6) !important;
  max-width: min(560px, calc(100vw - 32px)) !important;
}

/* ================= 8 · footer（PFS 四栏、11px） ================= */
html body footer,
html body .site-footer,
html body .feok-stage footer {
  background: rgba(59,59,59,.25) !important;
  border-top: 1px solid var(--pfs-border) !important;
  color: var(--pfs-muted-foreground) !important;
  font-size: 11px !important;
  box-shadow: none !important;
}
html body footer h3, html body footer h4 { font-size: 11px !important; letter-spacing: .08em !important; text-transform: uppercase !important; }
html body footer a { color: var(--pfs-muted-foreground) !important; }
html body footer a:hover { color: var(--pfs-foreground) !important; }

/* ================= 9 · 动效：只保留 PFS 的极简状态过渡 ================= */
html body *,
html body *::before,
html body *::after { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }
html body .card, html body .stat-card, html body .quick,
html body .btn, html body button {
  animation: none !important;
}
@media (prefers-reduced-motion: reduce) {
  html body *, html body *::before, html body *::after { animation: none !important; transition: none !important; }
}

/* ================= BUG-GUARD · 文字 / 按钮 / 外框三条硬约束 ================= */
/* 文字：长域名、长邮箱、长按钮文案一律允许折行，不产生截断与溢出；
   小屏字号不缩小到 12px 以下，避免「文字挤成一坨」。 */
html body *,
html body *::before,
html body *::after { box-sizing: border-box !important; }
html body div,
html body section,
html body article,
html body li,
html body td,
html body th,
html body p,
html body h1, html body h2, html body h3, html body h4,
html body label,
html body span,
html body a { min-width: 0 !important; overflow-wrap: anywhere !important; word-break: break-word !important; }
html body .truncate,
html body [class*="ellipsis"] { overflow: visible !important; text-overflow: clip !important; white-space: normal !important; }
/* 按钮：文字 nowrap 但宽度自适应，绝不固定窄宽或负边距；
   所有按钮保持可点击尺寸与可见文字。 */
html body button,
html body .btn,
html body .button,
html body a.btn {
  width: auto !important;
  min-height: 32px !important;
  min-width: 0 !important;
  overflow: visible !important;
  visibility: visible !important;
  opacity: 1 !important;
  flex-shrink: 0 !important;
  margin: 0 !important;
}
html body button > span,
html body .btn > span { min-width: 0 !important; overflow: visible !important; }
html body .btn.block,
html body button.block { width: 100% !important; display: flex !important; }
/* 操作行 / 工具条允许换行，避免长文案按钮把外框撑破 */
html body .row,
html body .toolbar,
html body .card-actions,
html body .tabs,
html body .tablewrap td.right,
html body .sheet-tools,
html body .sidebar-bottom { flex-wrap: wrap !important; gap: 8px !important; }
/* 外框：卡片/容器不超出视口，不出现双边框、错位圆角、横向滚动 */
html body .page-root,
html body .main,
html body .wrap,
html body .container,
html body .card,
html body .stat-card,
html body .quick,
html body .tablewrap,
html body .feok-nav-content,
html body .feok-stage,
html body .feok-admin-stage { width: 100% !important; max-width: 100% !important; min-width: 0 !important; }
html body .page-root { overflow-x: hidden !important; }
html body .feok-nav-content,
html body .feok-stage,
html body .feok-admin-stage { max-width: var(--pfs-shell) !important; }
html body table,
html body img,
html body svg,
html body video { max-width: 100% !important; }

/* PFS NarrowShell 只有一条顶栏：桌面隐藏手机栏，避免双 logo / 双语言键 */
@media (min-width: 1024px) {
  html body .mobile-bar { display: none !important; }
}

}
`;
