/**
 * Z.73 · 平台皮肤层：FurryDNS / yunamo 的实色深色设计语言
 * ──────────────────────────────────────────────────────────────────────
 * 站长反馈「很多人说平台界面很差，还差过 hidns」，并给了 furrydns 镜像。
 * 读它的 style.css，头部注释写得很直白 —— 参考 yunamo 的设计语言：
 *
 *   · 深黑实色底（#0a0b0d）+ 实色卡片分层（#111316 / #1a1d21 / #22262b）
 *   · 1px 极细描边（#22262b）区分层次，不用半透明玻璃、不用大投影
 *   · 单一强调色（本站沿用品牌蓝 #a8c7fa；furrydns 用薄荷绿）
 *   · 等宽字体只用于域名与数值；表头 /  eyebrows 用等宽小写大写字母 + 字距
 *   · 圆角分层 8（控件）/ 12（小片）/ 16（卡片）/ 20（大卡）/ 9999（主按钮胶囊）
 *   · 主按钮 = 反色白胶囊（白底深字），次按钮 = 透明底 1px 线
 *
 * 这一层替换掉 Z.71 的 Glisse 液态玻璃（半透明 + 高光 + 极光）——
 * 之前那套越「玻璃」越像没做完，站长与用户都不认可。现在按 furrydns 的
 * 口径把面全部做成实色 + 1px 线，删掉所有 backdrop-filter、渐变光带与
 * 玻璃内阴影。
 *
 * 导出名 / 注入 id（glisseSkinCss / noxc-glisse-skin）保留，避免动
 * main.tsx 5 层契约与已挂进 CI 的回归；删掉 main.tsx 里这段注入即可整体回滚。
 */
export const glisseSkinCss = String.raw`
/* ───────────────────────── 0 · 底色与背景光 ───────────────────────── */
html[data-theme="dark"],
html body {
  background-color: #0a0b0d !important;
}
/* 极光层不再漂：只留顶部一团极淡的品牌蓝光晕（furrydns 的 .fbx-bg 同款） */
#gl-aurora { opacity: 1 !important; }
#gl-aurora > i { animation: none !important; }
#gl-aurora > i:nth-child(1) {
  left: 50%; top: -34vh; width: 120vw; height: 70vh;
  margin-left: -60vw;
  background: radial-gradient(closest-side, rgba(168, 199, 250, .07) 0%, rgba(168, 199, 250, .03) 45%, rgba(168, 199, 250, 0) 76%);
}
#gl-aurora > i:nth-child(2),
#gl-aurora > i:nth-child(3),
#gl-aurora > i:nth-child(4) { display: none !important; }

/* ───────────────────────── 1 · 令牌 ───────────────────────── */
html[data-theme="dark"] body,
html body {
  --fur-bg: #0a0b0d;
  --fur-surface: #111316;
  --fur-surface-2: #1a1d21;
  --fur-surface-3: #22262b;
  --fur-line: #22262b;
  --fur-line-strong: #2a2e35;
  --fur-text: #ededed;
  --fur-muted: #9aa0a8;
  --fur-faint: #6b7179;
  --fur-accent: #a8c7fa;
  --fur-accent-soft: rgba(168, 199, 250, .12);
  --fur-on-accent: #06102b;
  --fur-ok: #3ee6b4;
  --fur-warn: #f2c14e;
  --fur-danger: #ff5a52;
  --fur-r-sm: 8px;
  --fur-r: 16px;
  --fur-r-lg: 20px;
  --fur-r-pill: 9999px;
  --fur-mono: ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, "PingFang SC", "Microsoft YaHei", monospace;
  --fur-sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif;
  --gl-r-card: 16px;
  --gl-r-tile: 16px;
  --gl-r-ctl: 8px;
  --gl-r-pill: 9999px;
  --gl-sh: none;
  --gl-rim: none;

  /* 让 Z.39 液态玻璃层的令牌整体「实体化」：渐变归零、光带归零、投影归零 */
  --lgs-fill: none;
  --lgs-fill-nav: none;
  --lgs-fill-sunk: none;
  --lgs-sheen: none;
  --lgs-blur: none;
  --lgs-blur-nav: none;
  --lgs-edge: #22262b;
  --lgs-edge-2: #22262b;
  --lgs-rim: none;
  --lgs-sh: none;
  --lgs-sh-hover: none;
  --lgs-ink: #ededed;
  --lgs-row-hover: #1a1d21;
}

/* ───────────────────────── 2 · 卡片 / 面板：实色 + 1px 线 ───────────────────────── */
html body .card,
html body .pane,
html body .stat-card,
html body .quick,
html body .modal-card,
html body .tablewrap,
html body .yn-panel,
html body .yn-step,
html body .zx-fact,
html body .rv-col,
html body .rv-frame,
html body .rv-ask,
html body .rv-breakdown,
html body .showcase-card,
html body .showcase-empty,
html body .site-announcement,
html body .nk-suf,
html body .side-mod,
html body .reg-card,
html body .auth-card,
html body .alert,
html body .notice {
  background-color: var(--fur-surface) !important;
  background-image: none !important;
  border: 1px solid var(--fur-line) !important;
  box-shadow: none !important;
  color: var(--fur-text) !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
html body .stat-card:hover,
html body .quick:hover,
html body .card:hover {
  border-color: var(--fur-line-strong) !important;
  box-shadow: none !important;
}

/* ───────────────────────── 3 · 侧栏 / 顶栏 / 弹窗 ───────────────────────── */
html body .sidebar,
html body .side-in,
html body .side-dock {
  background-color: #0c0e11 !important;
  background-image: none !important;
  border-right: 1px solid var(--fur-line) !important;
  box-shadow: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
html body .topbar,
html body .topbar-in,
html body .home-top,
html body .site-nav,
html body .rv-head,
html body .rv-head-in,
html body .st-nav {
  background-color: #0c0e11 !important;
  background-image: none !important;
  border: 0 !important;
  border-bottom: 1px solid var(--fur-line) !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  color: var(--fur-text) !important;
}
html body .modal .box,
html body .modal-card,
html body .user-menu,
html body .notif-panel {
  background-color: var(--fur-surface) !important;
  background-image: none !important;
  border: 1px solid var(--fur-line-strong) !important;
  border-radius: var(--fur-r) !important;
  box-shadow: 0 18px 40px rgba(0, 0, 0, .45) !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}

/* 侧栏分组标题 / 导航项：yunamo & furrydns 的「无高亮片」侧栏 */
html body .sidebar .side-gtitle { color: var(--fur-faint) !important; letter-spacing: .12em !important; }
html body .sidebar .side-item,
html body .side-dock .side-item {
  border-radius: var(--fur-r-sm) !important;
  border: 0 !important;
  color: var(--fur-muted) !important;
  background: transparent !important;
  box-shadow: none !important;
  transform: none !important;
}
html body .sidebar .side-item:hover,
html body .side-dock .side-item:hover {
  background: var(--fur-surface-2) !important;
  color: var(--fur-text) !important;
}
html body .sidebar .side-item.on,
html body .side-dock .side-item.on,
html body .sidebar .side-item[aria-current="page"] {
  background: var(--fur-surface-2) !important;
  background-image: none !important;
  border: 0 !important;
  box-shadow: none !important;
  color: var(--fur-text) !important;
}
html body .sidebar .side-item.on .side-ico,
html body .sidebar .side-item[aria-current="page"] .side-ico { color: var(--fur-accent) !important; }

/* ───────────────────────── 4 · 按钮：1px 线次按钮 + 反色白胶囊主按钮 ───────────────────────── */
html body .btn,
html body .ws-ghost,
html body .btn-sm,
html body .op-btn,
html body .np-btn,
html body .ak-btn {
  border-radius: var(--fur-r-sm) !important;
  background-color: transparent !important;
  background-image: none !important;
  border: 1px solid var(--fur-line-strong) !important;
  box-shadow: none !important;
  color: var(--fur-text) !important;
  font-weight: 500 !important;
}
html body .btn:hover,
html body .ws-ghost:hover {
  background-color: var(--fur-surface-2) !important;
  border-color: #363b44 !important;
  color: var(--fur-text) !important;
}
html body .btn.primary,
html body .ws-primary,
html body .btn.ink,
html body input[type="submit"],
html body .zx-nav-cta,
html body .zx-search-btn,
html body .st-submit {
  border-radius: var(--fur-r-pill) !important;
  background-color: var(--fur-text) !important;
  background-image: none !important;
  border: 1px solid transparent !important;
  box-shadow: none !important;
  color: var(--fur-bg) !important;
  font-weight: 600 !important;
}
html body .btn.primary:hover,
html body .ws-primary:hover {
  background-color: #ffffff !important;
  background-image: none !important;
  color: var(--fur-bg) !important;
}
html body .btn:active,
html body .ws-primary:active { transform: none !important; }

/* ───────────────────────── 5 · 输入框 / 选择器 ───────────────────────── */
html body .input,
html body .field input,
html body .field select,
html body .field textarea,
html body .td-field input,
html body .td-field select,
html body .td-filter-select,
html body select,
html body textarea,
html body input[type="text"],
html body input[type="email"],
html body input[type="password"],
html body input[type="search"] {
  border-radius: var(--fur-r-sm) !important;
  background-color: var(--fur-bg) !important;
  background-image: none !important;
  border: 1px solid var(--fur-line) !important;
  box-shadow: none !important;
  color: var(--fur-text) !important;
}
html body .input:focus,
html body .field input:focus,
html body .field select:focus,
html body .td-field input:focus,
html body select:focus,
html body textarea:focus,
html body input:focus-visible {
  border-color: var(--fur-accent) !important;
  box-shadow: none !important;
  outline: none !important;
}
html body ::placeholder { color: var(--fur-faint) !important; }

/* ───────────────────────── 6 · 表格 ───────────────────────── */
html body .tablewrap {
  background-color: var(--fur-surface) !important;
  overflow: hidden;
}
html body .tablewrap thead th,
html body table thead th {
  background-color: transparent !important;
  background-image: none !important;
  color: var(--fur-faint) !important;
  font-family: var(--fur-mono) !important;
  font-size: 11px !important;
  font-weight: 500 !important;
  letter-spacing: .08em !important;
  text-transform: uppercase !important;
  text-shadow: none !important;
  border-bottom: 1px solid var(--fur-line) !important;
}
html body .tablewrap tbody td,
html body table tbody td {
  border-bottom: 1px solid var(--fur-line) !important;
  color: var(--fur-text) !important;
}
html body .tablewrap tbody tr:last-child td { border-bottom: none !important; }
html body .tablewrap tbody tr:hover td { background: var(--fur-surface-2) !important; }

/* ───────────────────────── 7 · 排版 ───────────────────────── */
html body .w-hi,
html body .td-pagehead h1,
html body .wrap h1,
html body .td-cardhead h2,
html body .page-head h1,
html body .td-wrap h1 {
  font-family: var(--fur-sans) !important;
  font-weight: 700 !important;
  letter-spacing: -.02em !important;
  text-shadow: none !important;
}
html body .w-sub,
html body .td-cardhint {
  color: var(--fur-faint) !important;
  font-family: var(--fur-mono) !important;
  letter-spacing: .04em !important;
}
html body .fqdn,
html body .mono {
  font-family: var(--fur-mono) !important;
}

/* ───────────────────────── 8 · 状态徽标 / 零碎 ───────────────────────── */
html body .tablewrap .badge {
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
  padding: 0 !important;
  display: inline-flex !important;
  align-items: center;
  gap: 7px;
  font-weight: 500 !important;
  font-size: 13px !important;
  letter-spacing: 0 !important;
}
html body .tablewrap .badge::before {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 8px currentColor;
  flex: none;
}
html body .tablewrap .fqdn,
html body .tablewrap td .fqdn {
  color: var(--fur-text) !important;
  font-weight: 500 !important;
  letter-spacing: -.01em;
}
html body .tablewrap #list td.right .btn {
  background: transparent !important;
  background-image: none !important;
  border: 0 !important;
  box-shadow: none !important;
  color: var(--fur-accent) !important;
  padding: 0 4px !important;
  min-height: 0 !important;
  height: auto !important;
  width: auto !important;
  font-weight: 500 !important;
  border-radius: var(--fur-r-sm) !important;
}
html body .tablewrap #list td.right .btn::after { content: " →"; }
html body .tablewrap #list td.right .btn:hover { background: transparent !important; color: #d6e5ff !important; }
html body ::selection { background: rgba(168, 199, 250, .30); color: #fff; }
html body ::-webkit-scrollbar { width: 10px; height: 10px; }
html body ::-webkit-scrollbar-thumb {
  background: #2a2e35;
  border-radius: 999px;
  border: 2px solid transparent;
  background-clip: padding-box;
}
html body .badge {
  border-radius: 999px !important;
  background-color: var(--fur-surface-2) !important;
  border: 1px solid var(--fur-line) !important;
}

/* ───────────────────────── 9 · 工作区专项（覆盖桌面 / 手机工作区层） ─────────────────────────
   两套工作区层把卡片写成实色 rgba(14,20,35,.72) 的 !important 规则，且选择器带
   data-workspace 前缀 —— 必须用同前缀 + 后加载。形状 / 布局 / 间距一字不动。 */
html body .feok-nav-content[data-workspace] .stat-card,
html body .feok-nav-content[data-workspace] .card,
html body .feok-nav-content[data-workspace] .quick,
html body .feok-nav-content[data-workspace] .td-card,
html body .feok-nav-content[data-workspace] .tablewrap,
html body .feok-nav-content[data-workspace] .modal-card {
  background-color: var(--fur-surface) !important;
  background-image: none !important;
  border: 1px solid var(--fur-line) !important;
  box-shadow: none !important;
  border-radius: var(--fur-r) !important;
  color: var(--fur-text) !important;
  transition: border-color .15s ease, background-color .15s ease !important;
}
html body .feok-nav-content[data-workspace] .stat-card:hover,
html body .feok-nav-content[data-workspace] .quick:hover,
html body .feok-nav-content[data-workspace] .card:hover {
  transform: none !important;
  border-color: var(--fur-line-strong) !important;
  box-shadow: none !important;
  background-color: var(--fur-surface) !important;
}
html body .feok-nav-content[data-workspace] .stat-card .sc-ico,
html body .feok-nav-content[data-workspace] .quick .q-ico {
  border-radius: 12px !important;
  background-color: var(--fur-surface-2) !important;
  background-image: none !important;
  border: 1px solid var(--fur-line) !important;
  box-shadow: none !important;
}
html body .feok-nav-content[data-workspace] .td-crumbbar {
  background: #0c0e11 !important;
  border-bottom: 1px solid var(--fur-line) !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
html body .feok-nav-content[data-workspace] .welcome .w-hi {
  font-family: var(--fur-sans) !important;
  font-weight: 700 !important;
  letter-spacing: -.02em !important;
}
html body .feok-nav-content[data-workspace] .ws-page-actions a {
  border-radius: var(--fur-r-sm) !important;
}
html body .feok-nav-content[data-workspace] .ws-page-actions .ws-ghost {
  background: transparent !important;
  background-image: none !important;
  border: 1px solid var(--fur-line-strong) !important;
  color: var(--fur-text) !important;
  box-shadow: none !important;
}
html body .feok-nav-content[data-workspace] .ws-page-actions .ws-primary {
  background-color: var(--fur-text) !important;
  background-image: none !important;
  border: 1px solid transparent !important;
  border-radius: var(--fur-r-pill) !important;
  color: var(--fur-bg) !important;
  box-shadow: none !important;
}
html body .feok-nav-content[data-workspace] :is(input, select, textarea) {
  border-radius: var(--fur-r-sm) !important;
  background-color: var(--fur-bg) !important;
  background-image: none !important;
  border: 1px solid var(--fur-line) !important;
  box-shadow: none !important;
  color: var(--fur-text) !important;
}
html body .feok-nav-content[data-workspace] :is(input, select, textarea):focus {
  border-color: var(--fur-accent) !important;
  box-shadow: none !important;
  outline: none !important;
}
html body .feok-nav-content[data-workspace] .tablewrap thead th {
  background-color: transparent !important;
  background-image: none !important;
  color: var(--fur-faint) !important;
  border-bottom: 1px solid var(--fur-line) !important;
}

/* ───────────────────────── 10 · 注册页提示条 ───────────────────────── */
html body .reg-notice {
  border-radius: var(--fur-r) !important;
  padding: 13px 20px !important;
  font-weight: 500 !important;
  text-align: left !important;
}
html body .reg-notice.blue {
  background: var(--fur-surface) !important;
  border: 1px solid var(--fur-line-strong) !important;
  color: var(--fur-text) !important;
  box-shadow: none !important;
}
html body .reg-notice.gray {
  background: var(--fur-surface) !important;
  border: 1px solid var(--fur-line) !important;
  color: var(--fur-muted) !important;
  box-shadow: none !important;
}
html body .reg-notice.blue b { border-color: var(--fur-accent) !important; color: var(--fur-accent) !important; }

/* ───────────────────────── 11 · /admin 重排后的外壳（Z.72 结构不变，只换材质） ───────────────────────── */
html body .feok-admin-stage[data-gl-order] { display: block !important; }

html body .feok-admin-stage .gl-admin-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin: 6px 0 22px;
}
html body .feok-admin-stage .gl-admin-head-txt { min-width: 0; }
html body .feok-admin-stage .gl-admin-head .gl-eyebrow {
  margin: 0 0 8px;
  font-family: var(--fur-mono);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: .1em;
  text-transform: uppercase;
  color: var(--fur-accent);
}
html body .feok-admin-stage .gl-admin-head h1 {
  margin: 0 0 8px !important;
  font-family: var(--fur-sans) !important;
  font-size: clamp(26px, 2.6vw, 34px) !important;
  font-weight: 700 !important;
  letter-spacing: -.02em !important;
  line-height: 1.15 !important;
  color: var(--fur-text) !important;
}
html body .feok-admin-stage .gl-admin-head .sub {
  margin: 0 !important;
  font-size: 14px !important;
  color: var(--fur-muted) !important;
}
html body .feok-admin-stage .gl-admin-ghost {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 16px;
  border-radius: var(--fur-r-sm);
  font-size: 13.5px;
  font-weight: 500;
  text-decoration: none !important;
  color: var(--fur-text);
  background: transparent;
  border: 1px solid var(--fur-line-strong);
  box-shadow: none;
  transition: background-color .15s ease, border-color .15s ease;
}
html body .feok-admin-stage .gl-admin-ghost:hover { background: var(--fur-surface-2); border-color: #363b44; color: var(--fur-text); }
html body .feok-admin-stage #stats { margin: 0 0 22px !important; }

html body .feok-admin-stage .gl-admin-panel {
  margin: 0 0 28px;
  border-radius: var(--fur-r);
  background-color: var(--fur-surface);
  background-image: none;
  border: 1px solid var(--fur-line);
  box-shadow: none;
  overflow: hidden;
}
html body .feok-admin-stage .gl-admin-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 22px;
  border-bottom: 1px solid var(--fur-line);
}
html body .feok-admin-stage .gl-admin-search {
  position: relative;
  display: block;
  flex: 1 1 auto;
  max-width: 420px;
  margin: 0;
}
html body .feok-admin-stage .gl-admin-search svg {
  position: absolute;
  left: 13px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  color: var(--fur-faint);
  pointer-events: none;
}
html body .feok-admin-stage .gl-admin-search input {
  display: block;
  width: 100% !important;
  height: 40px !important;
  min-height: 0 !important;
  padding: 0 14px 0 38px !important;
  border-radius: var(--fur-r-sm) !important;
  background-color: var(--fur-bg) !important;
  background-image: none !important;
  border: 1px solid var(--fur-line) !important;
  color: var(--fur-text) !important;
  font-size: 14px !important;
  box-shadow: none !important;
}
html body .feok-admin-stage .gl-admin-search input:focus {
  border-color: var(--fur-accent) !important;
  box-shadow: none !important;
  outline: none !important;
}
html body .feok-admin-stage .gl-admin-count {
  font-family: var(--fur-mono);
  font-size: 12px;
  color: var(--fur-faint);
  white-space: nowrap;
}
html body .feok-admin-stage .gl-admin-panel .tabs {
  margin: 0 !important;
  padding: 14px 20px 12px !important;
  border-radius: 0 !important;
  border: 0 !important;
  border-bottom: 1px solid var(--fur-line) !important;
  background: transparent !important;
  background-image: none !important;
  box-shadow: none !important;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
html body .feok-admin-stage .gl-admin-panel > .card {
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  border-radius: 0 !important;
  background: transparent !important;
  background-image: none !important;
  box-shadow: none !important;
}
html body .feok-admin-stage .gl-admin-panel .tablewrap {
  border: 0 !important;
  border-radius: 0 !important;
  background: transparent !important;
  background-image: none !important;
  box-shadow: none !important;
}
html body .feok-admin-stage .gl-admin-panel .tablewrap th:first-child,
html body .feok-admin-stage .gl-admin-panel .tablewrap td:first-child { padding-left: 22px !important; }
html body .feok-admin-stage .gl-admin-panel .tablewrap th:last-child,
html body .feok-admin-stage .gl-admin-panel .tablewrap td:last-child { padding-right: 22px !important; }
html body .feok-admin-stage .portal { margin-top: 6px; }

/* ───────────────────────── 12 · 页脚 ───────────────────────── */
html body .main-foot,
html body .site-foot,
html body .footer,
html body .nk-foot {
  background: transparent !important;
  background-image: none !important;
  border: 0 !important;
  border-top: 1px solid var(--fur-line) !important;
  border-radius: 0 !important;
  color: var(--fur-faint) !important;
  font-family: var(--fur-mono) !important;
  font-size: 12px !important;
  box-shadow: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
html body .main-foot a,
html body .site-foot a,
html body .nk-foot a { color: var(--fur-muted) !important; text-decoration: none !important; }
html body .main-foot a:hover,
html body .site-foot a:hover,
html body .nk-foot a:hover { color: var(--fur-text) !important; }
body:has(.main-foot) .site-foot { display: none !important; }

/* ───────── 13 · 侧栏彻底对齐 yunamo（Z.74） ─────────
   参照 zip 里 yunamo/console/dashboard.html 的 .drawer-side：
     · 256px 宽、#111316 底、右侧 1px 线；56px 品牌栏下压 1px 线
     · 分组标题是「等宽 11px 大写 .08em」的淡字 #6b7179（不是大号粗体）
     · 条目 14px #9aa0a8、圆角 6、悬停 / 选中都是 #1a1d21 底 + #ededed 字；
       选中只把图标点亮成强调色 —— 没有左侧蓝条、没有蓝色高亮块
     · 底部用户区 border-top + 32px 圆头像 + 14px 名 + 12px 淡邮箱 + 退出小按钮 */
html body .feok-nav-layer .desktop-sidebar:not([data-compact="true"]) {
  width: 256px !important;
}
html body .feok-nav-layer .desktop-sidebar {
  background: #111316 !important;
  border-right: 1px solid #22262b !important;
  box-shadow: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
html body .feok-nav-layer .sidebar-top {
  min-height: 56px !important;
  padding: 0 10px 0 20px !important;
  border-bottom: 1px solid #22262b !important;
  background: transparent !important;
}
html body .feok-nav-layer .sidebar-top .brand {
  font-size: 17px !important;
  letter-spacing: -.02em !important;
  gap: 10px !important;
  color: #ededed !important;
}
html body .feok-nav-layer .sidebar-top .brand img {
  width: 26px !important;
  height: 26px !important;
  border-radius: 7px !important;
  object-fit: cover;
}
html body .feok-nav-layer .sidebar-top .icon-button {
  min-width: 32px !important;
  min-height: 32px !important;
  color: #6b7179 !important;
  border-radius: 6px !important;
  background: transparent !important;
}
html body .feok-nav-layer .sidebar-top .icon-button:hover {
  background: #1a1d21 !important;
  color: #ededed !important;
}

html body .feok-nav-layer .sidebar-menu {
  padding: 20px 12px 18px !important;
}
html body .feok-nav-layer .sidebar-menu .sheet-heading {
  margin: 0 0 4px !important;
  padding: 0 12px !important;
  font-family: var(--fur-mono) !important;
  font-size: 11px !important;
  font-weight: 500 !important;
  letter-spacing: .08em !important;
  text-transform: uppercase !important;
  color: #6b7179 !important;
  line-height: 16px !important;
}
/* 组与组之间 24px（yunamo 的 space-y-6）；首个分组标题不压上留白 */
html body .feok-nav-layer .sidebar-menu > .sheet-heading:not(:first-child) {
  margin-top: 24px !important;
}
html body .feok-nav-layer .sidebar-menu > [data-admin-nav] {
  margin-top: 24px !important;
}
html body .feok-nav-layer .sidebar-menu .sheet-link {
  min-height: 38px !important;
  padding: 8px 12px !important;
  gap: 12px !important;
  border-radius: 6px !important;
  background: transparent !important;
  color: #9aa0a8 !important;
  font-family: var(--fur-sans) !important;
  font-size: 14px !important;
  font-weight: 400 !important;
  line-height: 20px !important;
  margin: 0 !important;
}
html body .feok-nav-layer .sidebar-menu .sheet-link + .sheet-link {
  margin-top: 4px !important;
}
html body .feok-nav-layer .sidebar-menu .sheet-link svg {
  width: 16px !important;
  height: 16px !important;
  color: #6b7179 !important;
  stroke-width: 1.5 !important;
}
html body .feok-nav-layer .sidebar-menu .sheet-link:hover {
  background: #1a1d21 !important;
  color: #ededed !important;
}
html body .feok-nav-layer .sidebar-menu .sheet-link:hover svg {
  color: #9aa0a8 !important;
}
html body .feok-nav-layer .sidebar-menu .sheet-link[aria-current] {
  background: #1a1d21 !important;
  color: #ededed !important;
  font-weight: 500 !important;
}
html body .feok-nav-layer .sidebar-menu .sheet-link[aria-current] svg {
  color: #a8c7fa !important;
}
html body .feok-nav-layer .sidebar-menu .sheet-link[aria-current]::before {
  display: none !important;
  content: none !important;
}

html body .feok-nav-layer .sidebar-bottom {
  padding: 12px !important;
  border-top: 1px solid #22262b !important;
  background: transparent !important;
}
html body .feok-nav-layer .sidebar-tools {
  padding: 0 !important;
}
html body .feok-nav-layer .sidebar-tools .language-button {
  min-height: 34px !important;
  padding-inline: 8px !important;
  gap: 8px !important;
  border-radius: 6px !important;
  color: #9aa0a8 !important;
  font-family: var(--fur-mono) !important;
  font-size: 12px !important;
  font-weight: 500 !important;
  background: transparent !important;
}
html body .feok-nav-layer .sidebar-tools .language-button:hover {
  background: #1a1d21 !important;
  color: #ededed !important;
}
html body .feok-nav-layer .sidebar-user {
  margin-top: 6px !important;
  padding: 6px 6px !important;
  gap: 12px !important;
  border-radius: 6px !important;
  align-items: center !important;
  transition: background-color .15s ease;
}
html body .feok-nav-layer .sidebar-user:hover {
  background: #1a1d21 !important;
}
html body .feok-nav-layer .sidebar-user .sheet-avatar {
  width: 32px !important;
  height: 32px !important;
  border-radius: 50% !important;
  border: 1px solid #22262b !important;
  background: #1a1d21 !important;
  flex: none !important;
  object-fit: cover;
}
html body .feok-nav-layer .sidebar-user .sheet-who strong {
  font-size: 14px !important;
  font-weight: 500 !important;
  color: #ededed !important;
  line-height: 18px !important;
}
html body .feok-nav-layer .sidebar-user .sheet-who small {
  font-size: 12px !important;
  color: #6b7179 !important;
  line-height: 16px !important;
}
html body .feok-nav-layer .sidebar-user .sheet-logout {
  min-width: 32px !important;
  min-height: 32px !important;
  padding: 0 !important;
  border-radius: 6px !important;
  background: transparent !important;
  color: #6b7179 !important;
  flex: none !important;
}
html body .feok-nav-layer .sidebar-user .sheet-logout:hover {
  background: #22262b !important;
  color: #ff5a52 !important;
}
html body .feok-nav-layer .sidebar-user .sheet-logout svg {
  width: 16px !important;
  height: 16px !important;
}
/* 手机抽屉同一套口径（.mobile-sheet 里的 sheet-heading / sheet-link） */
html body .feok-nav-layer .mobile-sheet .sheet-heading {
  margin: 20px 12px 6px !important;
  font-family: var(--fur-mono) !important;
  font-size: 11px !important;
  font-weight: 500 !important;
  letter-spacing: .08em !important;
  text-transform: uppercase !important;
  color: #6b7179 !important;
}
html body .feok-nav-layer .mobile-sheet .sheet-link {
  min-height: 42px !important;
  border-radius: 6px !important;
  color: #9aa0a8 !important;
  font-size: 15px !important;
  font-weight: 400 !important;
}
html body .feok-nav-layer .mobile-sheet .sheet-link:hover,
html body .feok-nav-layer .mobile-sheet .sheet-link[aria-current] {
  background: #1a1d21 !important;
  color: #ededed !important;
}
html body .feok-nav-layer .mobile-sheet .sheet-link[aria-current] svg {
  color: #a8c7fa !important;
}

/* ───────── 14 · 后台结构整理（Z.75） ─────────
   页头动作组 / 平台数据区 / 平台概览区 / 经典控制台标签条。 */
html body .feok-admin-stage .gl-admin-head-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
html body .feok-admin-stage .gl-admin-section {
  margin: 0 0 28px;
}
html body .feok-admin-stage .gl-section-title {
  margin: 0 0 12px;
  font-family: var(--fur-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: .08em;
  text-transform: uppercase;
  color: var(--fur-faint);
  line-height: 16px;
}
html body .feok-admin-stage .feok-admin-classic {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 6px 0 12px !important;
  font-family: var(--fur-mono) !important;
  font-size: 11px !important;
  font-weight: 500 !important;
  letter-spacing: .08em !important;
  text-transform: uppercase !important;
  color: var(--fur-faint) !important;
  background: transparent !important;
  border: 0 !important;
}
html body .feok-admin-stage .feok-admin-classic::after {
  content: "";
  flex: 1;
  height: 1px;
  background: var(--fur-line);
}
/* 平台数据（#stats）→ 一排实色小卡，与门户三数卡同一材质 */
html body .feok-admin-stage #stats {
  display: grid !important;
  grid-template-columns: repeat(auto-fit, minmax(148px, 1fr)) !important;
  gap: 12px !important;
  border: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
}
html body .feok-admin-stage #stats .stat {
  border: 1px solid var(--fur-line) !important;
  border-radius: var(--fur-r) !important;
  background: var(--fur-surface) !important;
  background-image: none !important;
  box-shadow: none !important;
  padding: 14px 16px !important;
  overflow: hidden;
}
html body .feok-admin-stage #stats .stat::after { display: none !important; }
html body .feok-admin-stage #stats .stat .v {
  display: block;
  font-family: var(--fur-mono) !important;
  font-size: 22px !important;
  font-weight: 600 !important;
  letter-spacing: -.02em;
  line-height: 1.15;
  color: var(--fur-text) !important;
  overflow-wrap: anywhere;
}
html body .feok-admin-stage #stats .stat .l {
  display: block;
  margin-top: 6px;
  font-family: var(--fur-mono) !important;
  font-size: 11px !important;
  letter-spacing: .06em;
  text-transform: uppercase;
  color: var(--fur-faint) !important;
}
/* 平台概览区：只留一个「平台概览」小标题，说明文字不要（页头已有说明） */
html body .feok-admin-stage .portal .view-heading {
  margin: 0 0 14px !important;
  padding: 0 !important;
  display: block !important;
}
html body .feok-admin-stage .portal .view-heading .view-description { display: none !important; }
html body .feok-admin-stage .portal .view-heading h1 {
  margin: 0 !important;
  font-family: var(--fur-mono) !important;
  font-size: 11px !important;
  font-weight: 500 !important;
  letter-spacing: .08em !important;
  text-transform: uppercase !important;
  color: var(--fur-faint) !important;
}
`;
