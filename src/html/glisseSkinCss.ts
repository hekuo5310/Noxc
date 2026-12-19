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
  background-color: var(--fur-bg) !important;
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

/* ───────────────────────── 1 · 令牌（默认 = 柔和 soft） ─────────────────────────
   Z.77：站长反馈「太暗了 做多種風格 個人資料調」+ 用户反馈签到图标太暗。
   把原来写死的 FurryDNS 近黑配色改成主题变量：默认「柔和」（比之前亮一档），
   另外四套「深邃 / 石墨 / 极地(Nord) / 摩卡(Catppuccin Mocha)」在文末按
   html[data-theme-style="…"] 覆盖；个人资料页可选风格，存 localStorage。 */
html[data-theme="dark"],
html[data-theme="dark"] body,
html body {
  --fur-bg: #15171c;
  --fur-bg-2: #1b1e24;
  --fur-surface: #20232a;
  --fur-surface-2: #2a2e37;
  --fur-surface-3: #333842;
  --fur-line: #333842;
  --fur-line-strong: #434a57;
  --fur-text: #eceef3;
  --fur-muted: #aab0bc;
  --fur-faint: #848b98;
  --fur-accent: #9fc2ff;
  --fur-accent-soft: rgba(159, 194, 255, .14);
  --fur-on-accent: #0b1a33;
  --fur-ok: #4fe3b8;
  --fur-warn: #f2c14e;
  --fur-danger: #ff6a62;
  --fur-r-sm: 8px;
  --fur-r: 16px;
  --fur-r-lg: 20px;
  --fur-r-pill: 9999px;
  --fur-mono: ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, "PingFang SC", "Microsoft YaHei", monospace;
  --fur-sans: "Inter", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif;
  --gl-r-card: 16px;
  --gl-r-tile: 16px;
  --gl-r-ctl: 8px;
  --gl-r-pill: 9999px;
  --gl-sh: none;
  --gl-rim: none;
  --gl-edge: var(--fur-line);

  /* 旧令牌层跟随主题 */
  --zx-paper: var(--fur-surface);
  --zx-paper-2: var(--fur-bg);
  --zx-ink: var(--fur-text);
  --zx-body: var(--fur-muted);
  --zx-muted: var(--fur-faint);
  --zx-hair: var(--fur-line);
  --zx-blue: var(--fur-accent);

  /* 让 Z.39 液态玻璃层的令牌整体「实体化」：渐变归零、光带归零、投影归零 */
  --lgs-fill: none;
  --lgs-fill-nav: none;
  --lgs-fill-sunk: none;
  --lgs-sheen: none;
  --lgs-blur: none;
  --lgs-blur-nav: none;
  --lgs-edge: var(--fur-line);
  --lgs-edge-2: var(--fur-line);
  --lgs-rim: none;
  --lgs-sh: none;
  --lgs-sh-hover: none;
  --lgs-ink: var(--fur-text);
  --lgs-row-hover: var(--fur-surface-2);
}

/* feok 导航层 / 控制台门户的 --y-* 三元组与 --bg/--ink 等也跟随主题 */
html body .feok-nav-stage,
html body .feok-nav-layer,
html body .feok-stage {
  --bg: var(--fur-bg);
  --surface: var(--fur-surface);
  --raised: var(--fur-surface-2);
  --line: var(--fur-line);
  --line-strong: var(--fur-line-strong);
  --ink: var(--fur-text);
  --muted: var(--fur-muted);
  --faint: var(--fur-faint);
  --accent: var(--fur-accent);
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
  background-color: var(--fur-bg-2) !important;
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
  background-color: var(--fur-bg-2) !important;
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
  border-color: var(--fur-line-strong) !important;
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
html body .tablewrap #list td.right .btn:hover { background: transparent !important; color: var(--fur-text) !important; }
html body ::selection { background: rgba(168, 199, 250, .30); color: #fff; }
html body ::-webkit-scrollbar { width: 10px; height: 10px; }
html body ::-webkit-scrollbar-thumb {
  background: var(--fur-line-strong);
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
  background: var(--fur-bg-2) !important;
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
html body .feok-admin-stage .gl-admin-ghost:hover { background: var(--fur-surface-2); border-color: var(--fur-line-strong); color: var(--fur-text); }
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
     · 256px 宽、var(--fur-surface) 底、右侧 1px 线；56px 品牌栏下压 1px 线
     · 分组标题是「等宽 11px 大写 .08em」的淡字 var(--fur-faint)（不是大号粗体）
     · 条目 14px var(--fur-muted)、圆角 6、悬停 / 选中都是 var(--fur-surface-2) 底 + var(--fur-text) 字；
       选中只把图标点亮成强调色 —— 没有左侧蓝条、没有蓝色高亮块
     · 底部用户区 border-top + 32px 圆头像 + 14px 名 + 12px 淡邮箱 + 退出小按钮 */
html body .feok-nav-layer .desktop-sidebar:not([data-compact="true"]) {
  width: 256px !important;
}
html body .feok-nav-layer .desktop-sidebar {
  background: var(--fur-surface) !important;
  border-right: 1px solid var(--fur-line) !important;
  box-shadow: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
html body .feok-nav-layer .sidebar-top {
  min-height: 56px !important;
  padding: 0 10px 0 20px !important;
  border-bottom: 1px solid var(--fur-line) !important;
  background: transparent !important;
}
html body .feok-nav-layer .sidebar-top .brand {
  font-size: 17px !important;
  letter-spacing: -.02em !important;
  gap: 10px !important;
  color: var(--fur-text) !important;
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
  color: var(--fur-faint) !important;
  border-radius: 6px !important;
  background: transparent !important;
}
html body .feok-nav-layer .sidebar-top .icon-button:hover {
  background: var(--fur-surface-2) !important;
  color: var(--fur-text) !important;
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
  color: var(--fur-faint) !important;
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
  color: var(--fur-muted) !important;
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
  color: var(--fur-faint) !important;
  stroke-width: 1.5 !important;
}
html body .feok-nav-layer .sidebar-menu .sheet-link:hover {
  background: var(--fur-surface-2) !important;
  color: var(--fur-text) !important;
}
html body .feok-nav-layer .sidebar-menu .sheet-link:hover svg {
  color: var(--fur-muted) !important;
}
html body .feok-nav-layer .sidebar-menu .sheet-link[aria-current] {
  background: var(--fur-surface-2) !important;
  color: var(--fur-text) !important;
  font-weight: 500 !important;
}
html body .feok-nav-layer .sidebar-menu .sheet-link[aria-current] svg {
  color: var(--fur-accent) !important;
}
html body .feok-nav-layer .sidebar-menu .sheet-link[aria-current]::before {
  display: none !important;
  content: none !important;
}

html body .feok-nav-layer .sidebar-bottom {
  padding: 12px !important;
  border-top: 1px solid var(--fur-line) !important;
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
  color: var(--fur-muted) !important;
  font-family: var(--fur-mono) !important;
  font-size: 12px !important;
  font-weight: 500 !important;
  background: transparent !important;
}
html body .feok-nav-layer .sidebar-tools .language-button:hover {
  background: var(--fur-surface-2) !important;
  color: var(--fur-text) !important;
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
  background: var(--fur-surface-2) !important;
}
html body .feok-nav-layer .sidebar-user .sheet-avatar {
  width: 32px !important;
  height: 32px !important;
  border-radius: 50% !important;
  border: 1px solid var(--fur-line) !important;
  background: var(--fur-surface-2) !important;
  flex: none !important;
  object-fit: cover;
}
html body .feok-nav-layer .sidebar-user .sheet-who strong {
  font-size: 14px !important;
  font-weight: 500 !important;
  color: var(--fur-text) !important;
  line-height: 18px !important;
}
html body .feok-nav-layer .sidebar-user .sheet-who small {
  font-size: 12px !important;
  color: var(--fur-faint) !important;
  line-height: 16px !important;
}
html body .feok-nav-layer .sidebar-user .sheet-logout {
  min-width: 32px !important;
  min-height: 32px !important;
  padding: 0 !important;
  border-radius: 6px !important;
  background: transparent !important;
  color: var(--fur-faint) !important;
  flex: none !important;
}
html body .feok-nav-layer .sidebar-user .sheet-logout:hover {
  background: var(--fur-line) !important;
  color: var(--fur-danger) !important;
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
  color: var(--fur-faint) !important;
}
html body .feok-nav-layer .mobile-sheet .sheet-link {
  min-height: 42px !important;
  border-radius: 6px !important;
  color: var(--fur-muted) !important;
  font-size: 15px !important;
  font-weight: 400 !important;
}
html body .feok-nav-layer .mobile-sheet .sheet-link:hover,
html body .feok-nav-layer .mobile-sheet .sheet-link[aria-current] {
  background: var(--fur-surface-2) !important;
  color: var(--fur-text) !important;
}
html body .feok-nav-layer .mobile-sheet .sheet-link[aria-current] svg {
  color: var(--fur-accent) !important;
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

/* ───────────────────────── 16 · 多套风格（Z.77） ─────────────────────────
   默认 = 柔和（上方令牌）。其余四套只覆盖变量；feok 导航层的 --y-* 三元组
   用 rgb() 形式单独配一份，保证侧栏 / 门户 / 旧层全部跟着变。 */
html[data-theme-style="deep"], html[data-theme-style="deep"] body {
  --fur-bg: #06080b; --fur-bg-2: #0b0e13; --fur-surface: #0f1218; --fur-surface-2: #181c24;
  --fur-surface-3: #1f242e; --fur-line: #1c212a; --fur-line-strong: #2b3340;
  --fur-text: #f4f6fa; --fur-muted: #a7b0bf; --fur-faint: #7f8899;
  --fur-accent: #8fb8ff; --fur-accent-soft: rgba(143, 184, 255, .14); --fur-on-accent: #061226;
}
html[data-theme-style="graphite"], html[data-theme-style="graphite"] body {
  --fur-bg: #23262c; --fur-bg-2: #292c33; --fur-surface: #2f333b; --fur-surface-2: #3a3f49;
  --fur-surface-3: #444a56; --fur-line: #414752; --fur-line-strong: #525a68;
  --fur-text: #f0f2f5; --fur-muted: #b8bec9; --fur-faint: #9098a6;
  --fur-accent: #a6c8ff; --fur-accent-soft: rgba(166, 200, 255, .16); --fur-on-accent: #0a1a33;
}
html[data-theme-style="nord"], html[data-theme-style="nord"] body {
  --fur-bg: #2e3440; --fur-bg-2: #333a47; --fur-surface: #3b4252; --fur-surface-2: #434c5e;
  --fur-surface-3: #4c566a; --fur-line: #434c5e; --fur-line-strong: #4c566a;
  --fur-text: #eceff4; --fur-muted: #d8dee9; --fur-faint: #9aa4b8;
  --fur-accent: #88c0d0; --fur-accent-soft: rgba(136, 192, 208, .18); --fur-on-accent: #10222a;
  --fur-ok: #a3be8c; --fur-warn: #ebcb8b; --fur-danger: #bf616a;
}
html[data-theme-style="mocha"], html[data-theme-style="mocha"] body {
  --fur-bg: #181825; --fur-bg-2: #1b1b29; --fur-surface: #1e1e2e; --fur-surface-2: #2a2a3c;
  --fur-surface-3: #313244; --fur-line: #313244; --fur-line-strong: #45475a;
  --fur-text: #cdd6f4; --fur-muted: #a6adc8; --fur-faint: #8388a6;
  --fur-accent: #89b4fa; --fur-accent-soft: rgba(137, 180, 250, .16); --fur-on-accent: #111527;
  --fur-ok: #a6e3a1; --fur-warn: #f9e2af; --fur-danger: #f38ba8;
}
/* 控制台门户（feok 导航层的 rgb 三元组）也按主题给一份 */
html[data-theme-style="soft"] body .feok-nav-stage,
html[data-theme-style="soft"] body .feok-nav-layer,
html[data-theme-style="soft"] body .feok-stage,
html:not([data-theme-style]) body .feok-nav-stage,
html:not([data-theme-style]) body .feok-nav-layer,
html:not([data-theme-style]) body .feok-stage {
  --y-bg: 21 23 28; --y-surface: 32 35 42; --y-surface-2: 42 46 55; --y-line: 51 56 66;
  --y-line-strong: 67 74 87; --y-text: 236 238 243; --y-muted: 170 176 188; --y-faint: 132 139 152;
  --y-mint: 159 194 255; --y-mint-hover: 190 214 255; --y-mint-text: 159 194 255; --y-on-mint: 11 26 51;
  --y-mint-deep: 60 100 180; --y-node: 159 194 255; --y-dot: 159 194 255;
}
html[data-theme-style="deep"] body .feok-nav-stage,
html[data-theme-style="deep"] body .feok-nav-layer,
html[data-theme-style="deep"] body .feok-stage {
  --y-bg: 6 8 11; --y-surface: 15 18 24; --y-surface-2: 24 28 36; --y-line: 28 33 42;
  --y-line-strong: 43 51 64; --y-text: 244 246 250; --y-muted: 167 176 191; --y-faint: 127 136 153;
  --y-mint: 143 184 255; --y-mint-hover: 178 206 255; --y-mint-text: 143 184 255; --y-on-mint: 6 18 38;
  --y-mint-deep: 48 90 170; --y-node: 143 184 255; --y-dot: 143 184 255;
}
html[data-theme-style="graphite"] body .feok-nav-stage,
html[data-theme-style="graphite"] body .feok-nav-layer,
html[data-theme-style="graphite"] body .feok-stage {
  --y-bg: 35 38 44; --y-surface: 47 51 59; --y-surface-2: 58 63 73; --y-line: 65 71 82;
  --y-line-strong: 82 90 104; --y-text: 240 242 245; --y-muted: 184 190 201; --y-faint: 144 152 166;
  --y-mint: 166 200 255; --y-mint-hover: 196 218 255; --y-mint-text: 166 200 255; --y-on-mint: 10 26 51;
  --y-mint-deep: 70 110 190; --y-node: 166 200 255; --y-dot: 166 200 255;
}
html[data-theme-style="nord"] body .feok-nav-stage,
html[data-theme-style="nord"] body .feok-nav-layer,
html[data-theme-style="nord"] body .feok-stage {
  --y-bg: 46 52 64; --y-surface: 59 66 82; --y-surface-2: 67 76 94; --y-line: 67 76 94;
  --y-line-strong: 76 86 106; --y-text: 236 239 244; --y-muted: 216 222 233; --y-faint: 154 164 184;
  --y-mint: 136 192 208; --y-mint-hover: 163 212 224; --y-mint-text: 136 192 208; --y-on-mint: 16 34 42;
  --y-mint-deep: 46 128 150; --y-node: 136 192 208; --y-dot: 136 192 208;
}
html[data-theme-style="mocha"] body .feok-nav-stage,
html[data-theme-style="mocha"] body .feok-nav-layer,
html[data-theme-style="mocha"] body .feok-stage {
  --y-bg: 24 24 37; --y-surface: 30 30 46; --y-surface-2: 42 42 60; --y-line: 49 50 68;
  --y-line-strong: 69 71 90; --y-text: 205 214 244; --y-muted: 166 173 200; --y-faint: 131 136 166;
  --y-mint: 137 180 250; --y-mint-hover: 170 202 255; --y-mint-text: 137 180 250; --y-on-mint: 17 21 39;
  --y-mint-deep: 60 100 180; --y-node: 137 180 250; --y-dot: 137 180 250;
}

/* ── 个人资料页：外观风格选择卡（参考反馈图那种 2 行预览 + 名称 + 说明 + 勾） ──
   全局按钮规则（液态玻璃层 html body button:not(…) / M3 形态层）会把这些
   <button> 压成药丸 + 横向 flex + 灰色渐变底，所以这里逐项 !important 写回。 */
html body .ui-style-grid {
  display: grid !important;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)) !important;
  gap: 12px !important;
  margin-top: 14px !important;
}
html body .page-root .ui-style-grid button.ui-style-opt,
html body button.ui-style-opt {
  position: relative !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: stretch !important;
  justify-content: flex-start !important;
  gap: 0 !important;
  flex-wrap: nowrap !important;
  width: 100% !important;
  min-height: 0 !important;
  height: auto !important;
  text-align: left !important;
  white-space: normal !important;
  padding: 10px !important;
  border-radius: var(--fur-r) !important;
  border: 1px solid var(--fur-line) !important;
  background-color: var(--fur-surface) !important;
  background-image: none !important;
  box-shadow: none !important;
  color: var(--fur-text) !important;
  font-family: var(--fur-sans) !important;
  cursor: pointer !important;
  transition: border-color .15s ease, background-color .15s ease !important;
}
html body button.ui-style-opt:hover { border-color: var(--fur-line-strong) !important; background-color: var(--fur-surface-2) !important; }
html body button.ui-style-opt.on { border-color: var(--fur-accent) !important; box-shadow: 0 0 0 1px var(--fur-accent) !important; background-color: var(--fur-surface) !important; }
html body .ui-style-opt .us-preview {
  width: 100% !important;
  box-sizing: border-box !important;
  flex: none !important;
  display: block !important;
  border-radius: 10px !important;
  padding: 12px 10px !important;
  border: 1px solid rgba(255, 255, 255, .06) !important;
  margin-bottom: 10px !important;
}
html body .ui-style-opt .us-line { display: block !important; height: 5px !important; width: 62% !important; border-radius: 4px !important; }
html body .ui-style-opt .us-line.short { width: 78% !important; margin-top: 5px !important; margin-bottom: 8px !important; }
html body .ui-style-opt .us-dots { display: flex !important; gap: 6px !important; align-items: center !important; }
html body .ui-style-opt .us-dots i { display: block !important; width: 18px !important; height: 8px !important; border-radius: 999px !important; }
html body .ui-style-opt .us-dots i:last-child { width: 8px !important; height: 8px !important; border-radius: 50% !important; }
html body .ui-style-opt .us-name { display: block !important; font-size: 14px !important; font-weight: 600 !important; line-height: 1.3 !important; color: var(--fur-text) !important; }
html body .ui-style-opt .us-desc { display: block !important; margin-top: 2px !important; font-size: 12px !important; line-height: 1.35 !important; color: var(--fur-faint) !important; }
html body .ui-style-opt .us-check {
  position: absolute !important;
  right: 10px !important;
  bottom: 12px !important;
  width: 20px !important;
  height: 20px !important;
  border-radius: 50% !important;
  display: grid !important;
  place-items: center !important;
  background: var(--fur-ok) !important;
  color: #06140f !important;
  font-size: 12px !important;
  font-weight: 700 !important;
  line-height: 1 !important;
}

/* ───────────────────────── 17 · 字体：英文 Inter / 中文 Noto Sans（Z.78） ─────────────────────────
   站长：「中文全面采用 Noto Sans 英文采用 Inter」。西文（含数字）命中 Inter 的字形，
   中文回落到 Noto Sans SC；等宽语义（.mono/.fqdn/code/pre/kbd/samp）保持等宽字体。 */
html body :not(code):not(pre):not(kbd):not(samp):not(.mono):not(.fqdn) {
  font-family: "Inter", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif !important;
}
html body .mono,
html body .mono *,
html body .fqdn,
html body code,
html body pre,
html body kbd,
html body samp {
  font-family: var(--fur-mono) !important;
}

/* ───────────────────────── 18 · 后台可见性修复（Z.78） ─────────────────────────
   截图反馈：经典控制台的标签文字几乎看不见（深蓝字压深底）；「平台数据」与
   「平台概览」的三张数卡重复显示同一组数字（用户 / 域名 / DNS 记录）。 */
html body .feok-admin-stage .gl-admin-panel .tabs .tab,
html body .feok-admin-stage .gl-admin-panel .tabs button.tab {
  color: var(--fur-muted) !important;
  background: transparent !important;
  border-radius: 8px !important;
  padding: 8px 14px !important;
  font-weight: 500 !important;
}
html body .feok-admin-stage .gl-admin-panel .tabs .tab:hover {
  color: var(--fur-text) !important;
  background: var(--fur-surface-2) !important;
}
html body .feok-admin-stage .gl-admin-panel .tabs .tab.active,
html body .feok-admin-stage .gl-admin-panel .tabs .tab.on {
  color: var(--fur-text) !important;
  background: var(--fur-surface-2) !important;
  font-weight: 600 !important;
}
/* 平台概览的 3 张数卡与「平台数据」重复：隐藏数卡及其标题，只留「管理模块」瓦片 */
html body .feok-admin-stage .portal .admin-metrics { display: none !important; }
html body .feok-admin-stage .portal .view-heading { display: none !important; }
`;
