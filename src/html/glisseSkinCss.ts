/**
 * Z.81 · Noxc UI v2 —— 皮肤层整体重构（写作参考：HiDNS / yunamo / FurryDNS）
 *
 * 站长：「立即重构前端样式 模仿 hidns yunamo furrydns 那些 …… 舍弃以前的垃圾架构」
 * 旧版 §0–§10 是在原 shell.css 上打的三轮补丁（玻璃 → 实色 → 主题变量），
 * 规则互相覆盖、很多选择器 4~5 层 !important 叠着凑对比度。这一版把
 * 「基础视觉层」（底色 / 令牌 / 卡片 / 按钮 / 输入 / 表格 / 徽标 / 排版）
 * 整段重写；后台外壳（§11 起，Z.72~Z.78 的结构改动）原样保留在文末。
 *
 * 参考三家的共同设计语言：
 *   · HiDNS   ：扁平实色面 + 1px 描边 + 柔和投影、圆角 10/16、单一强调色主按钮、
 *               语义色（成功/警告/危险）各配 soft 底、Inter 西文；
 *   · yunamo  ：深色底 #111316 面 + 极细线、等宽小字标签、条目悬浮 #1a1d21；
 *   · FurryDNS：内边距 20~24、分组间距 24、页面标题紧字距、图标方块统一 36px。
 *
 * 设计原则（也方便回归）：
 *   1. 颜色只允许来自 --fur-* 令牌，五套风格（soft/deep/graphite/nord/mocha）只改令牌；
 *   2. 没有 backdrop-filter、没有渐变光带、没有玻璃内阴影（性能红线）；
 *   3. 基础组件只保留 1 层选择器（html body .x），不使用多层 !important 叠罗汉；
 *   4. 结构层（shell.css 等 5 层）一字未动；本层在其后加载，删掉即回滚。
 */
export const glisseSkinCss = String.raw`
/* ───────────────────────── 0 · 底色 ───────────────────────── */
html[data-theme="dark"],
html body { background-color: var(--fur-bg) !important; }

/* 顶部的品牌色光晕：只留一团极淡的，不做漂移（动效默认暂停口径） */
#gl-aurora { opacity: 1 !important; pointer-events: none; }
#gl-aurora > i { animation: none !important; }
#gl-aurora > i:nth-child(1) {
  left: 50%; top: -38vh; width: 130vw; height: 70vh; margin-left: -65vw;
  background: radial-gradient(closest-side, var(--fur-glow) 0%, transparent 74%);
}
#gl-aurora > i:nth-child(2),
#gl-aurora > i:nth-child(3),
#gl-aurora > i:nth-child(4) { display: none !important; }

/* ───────────────────────── 1 · 令牌（默认 = 柔和 soft） ───────────────────────── */
html[data-theme="dark"],
html[data-theme="dark"] body,
html body {
  /* 底色 / 面 */
  --fur-bg: #15171c;
  --fur-bg-2: #1a1d24;
  --fur-glow: rgba(156, 192, 255, .075);
  --fur-surface: #1f232b;
  --fur-surface-2: #282d37;
  --fur-surface-3: #323845;
  --fur-line: #2c323c;
  --fur-line-strong: #3d4553;
  /* 文字 */
  --fur-text: #eef0f5;
  --fur-muted: #a9b1bf;
  --fur-faint: #828a99;
  /* 强调与语义 */
  --fur-accent: #9cc0ff;
  --fur-accent-soft: rgba(156, 192, 255, .14);
  --fur-accent-line: rgba(156, 192, 255, .38);
  --fur-on-accent: #0a1730;
  --fur-ok: #46d9a8;
  --fur-ok-soft: rgba(70, 217, 168, .13);
  --fur-warn: #f0bd4a;
  --fur-warn-soft: rgba(240, 189, 74, .14);
  --fur-danger: #ff6a62;
  --fur-danger-soft: rgba(255, 106, 98, .14);
  /* 形状 */
  --fur-r-xs: 6px;
  --fur-r-sm: 8px;
  --fur-r-ctl: 10px;
  --fur-r: 16px;
  --fur-r-lg: 20px;
  --fur-r-pill: 9999px;
  --fur-sh: 0 1px 2px rgba(0, 0, 0, .24);
  --fur-sh-lg: 0 18px 48px -16px rgba(0, 0, 0, .55);
  /* 字体 */
  --fur-mono: ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, "PingFang SC", "Microsoft YaHei", monospace;
  --fur-sans: "Inter", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif;

  /* 旧令牌层跟随主题 */
  --zx-paper: var(--fur-surface);
  --zx-paper-2: var(--fur-bg);
  --zx-ink: var(--fur-text);
  --zx-body: var(--fur-muted);
  --zx-muted: var(--fur-faint);
  --zx-hair: var(--fur-line);
  --zx-blue: var(--fur-accent);
  --lg-edge: var(--fur-line);
  --lg-stroke: var(--fur-line);

  /* Z.39 液态玻璃层：渐变 / 光带 / 模糊 / 投影全部归零 */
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
  --gl-r-card: var(--fur-r);
  --gl-r-tile: var(--fur-r);
  --gl-r-ctl: var(--fur-r-ctl);
  --gl-r-pill: var(--fur-r-pill);
  --gl-sh: none;
  --gl-rim: none;
  --gl-edge: var(--fur-line);
  color-scheme: dark;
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

/* ───────────────────────── 2 · 基础排版 ───────────────────────── */
html body h1, html body h2, html body h3, html body h4 {
  color: var(--fur-text);
  letter-spacing: -.015em;
}
html body h1 { font-size: 26px; font-weight: 700; line-height: 1.25; }
html body h2 { font-size: 18px; font-weight: 650; line-height: 1.35; }
html body h3 { font-size: 15px; font-weight: 600; }
html body a { color: var(--fur-accent); }
html body a:hover { color: var(--fur-text); }
html body ::selection { background: var(--fur-accent-soft); color: var(--fur-text); }
html body :focus-visible { outline: 2px solid var(--fur-accent); outline-offset: 2px; }
html body ::-webkit-scrollbar { width: 10px; height: 10px; }
html body ::-webkit-scrollbar-thumb { background: var(--fur-surface-3); border-radius: 999px; border: 2px solid transparent; background-clip: padding-box; }
html body ::-webkit-scrollbar-track { background: transparent; }

/* ───────────────────────── 3 · 卡片 / 面板 / 统计卡 ───────────────────────── */
html body .card,
html body .pane,
html body .tile,
html body .td-card,
html body .box,
html body .nk-svc-card,
html body .nk-res,
html body .quote,
html body .checks,
html body .todo,
html body .rv-col,
html body .rv-frame,
html body .rv-ask,
html body .rv-breakdown,
html body .yn-panel,
html body .yn-step,
html body .zx-fact,
html body .ws-card {
  background: var(--fur-surface);
  background-image: none;
  border: 1px solid var(--fur-line);
  border-radius: var(--fur-r);
  box-shadow: var(--fur-sh);
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}

/* 统计卡：标签上、数字下（HiDNS 口径），图标独立小方块 */
html body .stat-card,
html body .stat {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 20px;
  background: var(--fur-surface);
  border: 1px solid var(--fur-line);
  border-radius: var(--fur-r);
  box-shadow: var(--fur-sh);
  transition: border-color .15s ease, transform .15s ease;
}
html body .stat-card:hover { border-color: var(--fur-line-strong); transform: translateY(-1px); }
html body .stat-card .sc-ico {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  flex: none;
  border-radius: var(--fur-r-ctl);
  background: var(--fur-surface-2);
  color: var(--fur-accent);
  border: 1px solid var(--fur-line);
}
html body .stat-card .sc-ico svg { width: 20px; height: 20px; }
html body .stat-card .sc-num,
html body .stat-card b {
  font-family: var(--fur-mono);
  font-size: 26px;
  font-weight: 600;
  letter-spacing: -.02em;
  line-height: 1.15;
  color: var(--fur-text);
}
html body .stat-card .sc-lbl,
html body .stat-card small {
  display: block;
  margin-top: 2px;
  font-size: 12px;
  color: var(--fur-faint);
  letter-spacing: .02em;
}
html body .stat-card::after { display: none !important; }

/* 快捷操作瓦片 */
html body .quick {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 18px;
  background: var(--fur-surface);
  border: 1px solid var(--fur-line);
  border-radius: var(--fur-r);
  text-decoration: none;
  transition: border-color .15s ease, background .15s ease, transform .15s ease;
}
html body .quick:hover { border-color: var(--fur-line-strong); background: var(--fur-surface-2); transform: translateY(-1px); }
html body .quick .q-ico {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex: none;
  border-radius: var(--fur-r-ctl);
  background: var(--fur-accent-soft);
  color: var(--fur-accent);
}
html body .quick .q-ico svg { width: 18px; height: 18px; }
html body .quick .q-txt { font-size: 14px; font-weight: 600; color: var(--fur-text); }
html body .quick::after { display: none; }

/* ───────────────────────── 4 · 顶栏 / 侧栏 / 弹窗 / 菜单 ───────────────────────── */
html body .topbar,
html body .topbar-in,
html body .home-top,
html body .site-nav,
html body .rv-head,
html body .rv-head-in,
html body .st-nav {
  background: var(--fur-bg);
  border-bottom: 1px solid var(--fur-line);
  box-shadow: none;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}
html body .modal .box,
html body .modal-card,
html body .user-menu,
html body .notif-panel,
html body .dropdown-content,
html body .root-picker-menu {
  background: var(--fur-surface);
  border: 1px solid var(--fur-line-strong);
  border-radius: var(--fur-r);
  box-shadow: var(--fur-sh-lg);
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}
html body .modal { background: rgba(5, 7, 11, .68) !important; }
html body .mask { background: rgba(5, 7, 11, .68) !important; }

html body .sidebar .side-item,
html body .side-dock .side-item {
  border-radius: var(--fur-r-sm);
  color: var(--fur-muted);
  background: transparent;
}
html body .sidebar .side-item:hover,
html body .side-dock .side-item:hover { background: var(--fur-surface-2); color: var(--fur-text); }
html body .sidebar .side-item.on,
html body .side-dock .side-item.on,
html body .sidebar .side-item[aria-current="page"] { background: var(--fur-surface-2); color: var(--fur-text); }
html body .sidebar .side-item.on .side-ico,
html body .sidebar .side-item[aria-current="page"] .side-ico { color: var(--fur-accent); }

/* ───────────────────────── 5 · 按钮 ───────────────────────── */
html body .btn,
html body .ws-ghost,
html body .ws-primary,
html body button.btn,
html body a.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 36px;
  padding: 0 14px;
  border-radius: var(--fur-r-ctl);
  border: 1px solid var(--fur-line-strong);
  background: var(--fur-surface-2);
  background-image: none;
  color: var(--fur-text);
  font-family: var(--fur-sans);
  font-size: 13.5px;
  font-weight: 550;
  line-height: 1;
  text-decoration: none;
  white-space: nowrap;
  box-shadow: none;
  cursor: pointer;
  transition: background .15s ease, border-color .15s ease, color .15s ease, transform .1s ease;
}
html body .btn:hover,
html body .ws-ghost:hover { background: var(--fur-surface-3); border-color: var(--fur-line-strong); color: var(--fur-text); }
html body .btn:active,
html body .ws-primary:active { transform: translateY(1px); }
html body .btn.sm { min-height: 30px; padding: 0 10px; font-size: 12.5px; border-radius: var(--fur-r-sm); }
html body .btn.lg { min-height: 44px; padding: 0 20px; font-size: 15px; border-radius: var(--fur-r-ctl); }

html body .btn.primary,
html body .ws-primary,
html body .btn.ink,
html body input[type="submit"],
html body .zx-nav-cta,
html body .zx-search-btn,
html body .checker button.check,
html body .switch.on,
html body .step.active i {
  background: var(--fur-accent);
  background-image: none;
  color: var(--fur-on-accent);
  border: 1px solid transparent;
  font-weight: 650;
  box-shadow: none;
}
html body .btn.primary:hover,
html body .ws-primary:hover { background: var(--fur-text); color: var(--fur-on-accent); border-color: transparent; }
html body .btn.primary:disabled,
html body .btn:disabled { opacity: .5; cursor: not-allowed; transform: none; }
html body .btn.danger { color: var(--fur-danger); border-color: rgba(255, 106, 98, .35); }
html body .btn.danger:hover { background: var(--fur-danger-soft); }

/* ───────────────────────── 6 · 输入框 / 选择器 / 标签条 ───────────────────────── */
html body .field input,
html body .field select,
html body .field textarea,
html body .input,
html body .textarea,
html body input[type="text"],
html body input[type="email"],
html body input[type="password"],
html body input[type="number"],
html body input[type="search"],
html body input[type="url"],
html body select,
html body textarea {
  background: var(--fur-bg-2);
  border: 1px solid var(--fur-line);
  border-radius: var(--fur-r-ctl);
  color: var(--fur-text);
  font-family: var(--fur-sans);
  font-size: 14px;
  box-shadow: none;
  transition: border-color .15s ease, box-shadow .15s ease;
}
html body .field input:focus,
html body .field select:focus,
html body .field textarea:focus,
html body .input:focus,
html body select:focus,
html body textarea:focus,
html body input[type="text"]:focus,
html body input[type="email"]:focus,
html body input[type="password"]:focus,
html body input[type="number"]:focus {
  border-color: var(--fur-accent);
  box-shadow: 0 0 0 3px var(--fur-accent-soft);
  outline: none;
}
html body ::placeholder { color: var(--fur-faint); opacity: 1; }

/* 标签条：透明底，选中 = 表面色 + 亮字，不再有蓝块 */
html body .tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  background: transparent;
  border-bottom: 1px solid var(--fur-line);
  border-radius: 0;
  padding: 0;
}
html body .tab {
  background: transparent;
  border: 0;
  border-radius: var(--fur-r-sm);
  color: var(--fur-muted);
  font-size: 13.5px;
  font-weight: 500;
  padding: 8px 14px;
}
html body .tab:hover { color: var(--fur-text); background: var(--fur-surface-2); }
html body .tab.active, html body .tab.on {
  background: var(--fur-surface-2);
  color: var(--fur-text);
  font-weight: 600;
  box-shadow: none;
}
html body .tab.active::after, html body .tab.on::after { display: none !important; }

/* ───────────────────────── 7 · 表格 ───────────────────────── */
html body .tablewrap {
  background: var(--fur-surface);
  border: 1px solid var(--fur-line);
  border-radius: var(--fur-r);
  overflow-x: auto;
  box-shadow: var(--fur-sh);
}
html body .tablewrap thead th,
html body table thead th {
  background: transparent;
  border-bottom: 1px solid var(--fur-line);
  color: var(--fur-faint);
  font-family: var(--fur-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: .08em;
  text-transform: uppercase;
  padding: 12px 16px;
  white-space: nowrap;
}
html body .tablewrap tbody td,
html body table tbody td {
  border-bottom: 1px solid var(--fur-line);
  padding: 14px 16px;
  font-size: 14px;
  color: var(--fur-text);
  vertical-align: middle;
}
html body .tablewrap tbody tr:last-child td { border-bottom: 0; }
html body .tablewrap tbody tr:hover td { background: var(--fur-surface-2); }
html body .fqdn {
  font-family: var(--fur-mono);
  font-size: 13.5px;
  font-weight: 500;
  color: var(--fur-text);
  letter-spacing: -.01em;
}
html body .mono { font-family: var(--fur-mono); letter-spacing: -.01em; }
html body .tablewrap .fqdn, html body .tablewrap td .fqdn { color: var(--fur-text); }
/* 列表行尾「管理」做成文字链接（yunamo 口径） */
html body .tablewrap #list td.right .btn { background: transparent; border-color: transparent; padding: 0 4px; min-height: 0; color: var(--fur-accent); font-weight: 550; }
html body .tablewrap #list td.right .btn:hover { color: var(--fur-text); background: transparent; }
html body .tablewrap #list td.right .btn::after { content: " ›"; opacity: .7; }

/* ───────────────────────── 8 · 状态徽标 / 提示条 ───────────────────────── */
html body .badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 22px;
  padding: 0 9px;
  border-radius: var(--fur-r-pill);
  border: 1px solid var(--fur-line);
  background: var(--fur-surface-2);
  color: var(--fur-muted);
  font-size: 12px;
  font-weight: 550;
  line-height: 1;
  white-space: nowrap;
}
html body .badge::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; opacity: .9; }
html body .badge.ok, html body .tag.ok { background: var(--fur-ok-soft); color: var(--fur-ok); border-color: transparent; }
html body .badge.warn, html body .tag.warn { background: var(--fur-warn-soft); color: var(--fur-warn); border-color: transparent; }
html body .badge.danger, html body .tag.danger, html body .badge.bad { background: var(--fur-danger-soft); color: var(--fur-danger); border-color: transparent; }
html body .badge.inf, html body .tag.inf { background: var(--fur-accent-soft); color: var(--fur-accent); border-color: transparent; }
html body .badge.type, html body .badge.lock { background: var(--fur-surface-3); color: var(--fur-text); border-color: transparent; }

html body .alert,
html body .notice {
  border-radius: var(--fur-r-ctl);
  border: 1px solid var(--fur-line);
  background: var(--fur-surface-2);
  color: var(--fur-text);
  padding: 12px 14px;
  font-size: 13.5px;
  line-height: 1.6;
  box-shadow: none;
}
html body .alert.info, html body .a-info, html body .alert.a-info,
html body .notice.a-info, html body .notice.a-blue { background: var(--fur-accent-soft); border-color: var(--fur-accent-line); color: var(--fur-text); }
html body .alert.warn, html body .a-warn { background: var(--fur-warn-soft); border-color: rgba(240, 189, 74, .35); color: var(--fur-text); }
html body .alert.danger, html body .alert.err, html body .a-red { background: var(--fur-danger-soft); border-color: rgba(255, 106, 98, .35); color: var(--fur-text); }

/* ───────────────────────── 9 · 工作区（电脑 / iPad）专项 ───────────────────────── */
html body .feok-nav-content[data-workspace] .td-crumbbar {
  position: static !important;
  min-height: 0 !important;
  background: transparent !important;
  border: 0 !important;
  padding: 0 !important;
  margin: 0 0 14px !important;
  box-shadow: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
html body .feok-nav-content[data-workspace] .td-crumb {
  font-family: var(--fur-mono);
  font-size: 11px;
  letter-spacing: .08em;
  text-transform: uppercase;
  color: var(--fur-faint);
}
html body .feok-nav-content[data-workspace] .welcome .w-hi {
  font-family: var(--fur-sans);
  font-size: 30px;
  font-weight: 700;
  letter-spacing: -.03em;
  line-height: 1.2;
  color: var(--fur-text);
}
html body .feok-nav-content[data-workspace] .welcome .w-sub,
html body .w-sub, html body .td-cardhint {
  color: var(--fur-faint);
  font-size: 13px;
}
html body .feok-nav-content[data-workspace] .ws-page-actions { gap: 10px; }
html body .feok-nav-content[data-workspace] .td-cardhead { padding: 0 0 14px; }
html body .feok-nav-content[data-workspace] .td-cardhead h2 { margin: 0; }
html body .feok-nav-content[data-workspace] .card { padding: 22px 24px; }
html body .feok-nav-content[data-workspace] .tablewrap th:first-child { padding-left: 18px; }
html body .feok-nav-content[data-workspace] .tablewrap td:first-child { padding-left: 18px; }
html body .feok-nav-content[data-workspace] .tablewrap th:last-child,
html body .feok-nav-content[data-workspace] .tablewrap td:last-child { padding-right: 18px; }

/* 工作区里的提示条 */
html body .reg-notice {
  border-radius: var(--fur-r-ctl) !important;
  padding: 12px 16px;
  font-size: 13px;
  font-weight: 500;
  text-align: left;
}
html body .reg-notice.blue { background: var(--fur-accent-soft); border: 1px solid var(--fur-accent-line); color: var(--fur-text); }
html body .reg-notice.gray { background: var(--fur-surface-2); border: 1px solid var(--fur-line); color: var(--fur-muted); }
html body .reg-notice.blue b { color: var(--fur-accent); }


/* 桌面 / iPad 工作区层（desktopWorkspaceCss，Z.64 的「大圆角 + 20% 蓝」旧外观）
   选择器优先级比通用规则高，这里用同一前缀逐项改回 v2 语言。 */
html body .feok-nav-content[data-workspace] .stat-card {
  align-items: center !important;
  gap: 14px !important;
  min-height: 0 !important;
  padding: 18px 20px !important;
  border: 1px solid var(--fur-line) !important;
  border-radius: var(--fur-r) !important;
  background: var(--fur-surface) !important;
  box-shadow: var(--fur-sh) !important;
}
html body .feok-nav-content[data-workspace] .stat-card:hover { border-color: var(--fur-line-strong) !important; }
html body .feok-nav-content[data-workspace] .stat-card .sc-ico {
  width: 40px !important; height: 40px !important;
  border-radius: var(--fur-r-ctl) !important;
  background: var(--fur-surface-2) !important;
  border: 1px solid var(--fur-line);
  color: var(--fur-accent);
}
html body .feok-nav-content[data-workspace] .stat-card .sc-ico svg { width: 20px !important; height: 20px !important; }
html body .feok-nav-content[data-workspace] .stat-card .sc-num {
  font-family: var(--fur-mono) !important;
  font-size: 26px !important;
  font-weight: 600 !important;
  letter-spacing: -.02em;
  color: var(--fur-text) !important;
}
html body .feok-nav-content[data-workspace] .stat-card .sc-lbl { margin-top: 2px !important; font-size: 12px !important; color: var(--fur-faint) !important; }

html body .feok-nav-content[data-workspace] .card {
  border: 1px solid var(--fur-line) !important;
  border-radius: var(--fur-r) !important;
  background: var(--fur-surface) !important;
  padding: 22px 24px !important;
  margin-bottom: 20px !important;
  box-shadow: var(--fur-sh) !important;
}
html body .feok-nav-content[data-workspace] .card h2,
html body .feok-nav-content[data-workspace] .card h3 { font-size: 18px !important; font-weight: 650 !important; color: var(--fur-text) !important; }
html body .feok-nav-content[data-workspace] .card .hint,
html body .feok-nav-content[data-workspace] .card .sub { color: var(--fur-faint) !important; }
html body .feok-nav-content[data-workspace] .td-cardhint { color: var(--fur-faint) !important; }

/* 快捷操作：4 列紧凑瓦片（不再是 210px 高的大方块） */
html body .feok-nav-content[data-workspace] .quick-row { gap: 12px !important; margin: 18px 0 !important; }
html body .feok-nav-content[data-workspace] .quick {
  flex-direction: row !important;
  align-items: center !important;
  gap: 12px !important;
  min-height: 0 !important;
  padding: 16px 18px !important;
  border: 1px solid var(--fur-line) !important;
  border-radius: var(--fur-r) !important;
  background: var(--fur-surface) !important;
  box-shadow: var(--fur-sh) !important;
}
html body .feok-nav-content[data-workspace] .quick:hover { border-color: var(--fur-line-strong) !important; background: var(--fur-surface-2) !important; }
html body .feok-nav-content[data-workspace] .quick::after { content: none !important; display: none !important; }
html body .feok-nav-content[data-workspace] .quick .q-ico {
  width: 36px !important; height: 36px !important;
  border-radius: var(--fur-r-ctl) !important;
  border: 0 !important;
  background: var(--fur-accent-soft) !important;
  color: var(--fur-accent) !important;
}
html body .feok-nav-content[data-workspace] .quick .q-ico svg { width: 18px !important; height: 18px !important; }
html body .feok-nav-content[data-workspace] .quick .q-txt { font-size: 14px !important; font-weight: 600 !important; color: var(--fur-text) !important; }

html body .feok-nav-content[data-workspace] .td-toolbar .td-field {
  border: 1px solid var(--fur-line) !important;
  border-radius: var(--fur-r-ctl) !important;
  background: var(--fur-bg-2) !important;
}
html body .feok-nav-content[data-workspace] .stat-row { gap: 12px !important; margin-bottom: 20px !important; }

/* ───────────────────────── 10 · 首页：三步上线 / FAQ（Z.82） ─────────────────────────
   模板来自 nic.fj.kg/links 里各家子域名分发平台（is-my.app「One file. One PR. Live.」、
   awesomeprojects「From request to live」、linkora「three steps」、isroot.in / go-live.me / is-cod.in 的 FAQ 手风琴）。 */
html body .home-how,
html body .home-faq { padding: 8px 0 8px; }
html body .home-how h2,
html body .home-faq h2 {
  margin: 0 0 20px;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -.02em;
  color: var(--fur-text);
}
html body .how-grid {
  list-style: none;
  margin: 0 0 44px;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  counter-reset: none;
}
html body .how-step {
  position: relative;
  padding: 20px 22px;
  border: 1px solid var(--fur-line);
  border-radius: var(--fur-r);
  background: var(--fur-surface);
  box-shadow: var(--fur-sh);
}
html body .how-step .how-n {
  display: inline-grid;
  place-items: center;
  width: 30px;
  height: 30px;
  margin-bottom: 14px;
  border-radius: 50%;
  background: var(--fur-accent-soft);
  color: var(--fur-accent);
  font-family: var(--fur-mono);
  font-size: 13px;
  font-weight: 600;
}
html body .how-step h3 { margin: 0 0 6px; font-size: 16px; font-weight: 650; color: var(--fur-text); }
html body .how-step p { margin: 0; font-size: 13.5px; line-height: 1.65; color: var(--fur-muted); }

html body .faq-list { display: grid; gap: 10px; margin-bottom: 56px; }
html body .faq-item {
  border: 1px solid var(--fur-line);
  border-radius: var(--fur-r-ctl);
  background: var(--fur-surface);
  padding: 0;
  overflow: hidden;
}
html body .faq-item summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 15px 18px;
  cursor: pointer;
  list-style: none;
  font-size: 14.5px;
  font-weight: 600;
  color: var(--fur-text);
}
html body .faq-item summary::-webkit-details-marker { display: none; }
html body .faq-item summary::after {
  content: "+";
  flex: none;
  font-family: var(--fur-mono);
  font-size: 16px;
  font-weight: 500;
  color: var(--fur-faint);
  transition: transform .15s ease;
}
html body .faq-item[open] summary::after { content: "–"; color: var(--fur-accent); }
html body .faq-item[open] summary { border-bottom: 1px solid var(--fur-line); }
html body .faq-item p {
  margin: 0;
  padding: 13px 18px 16px;
  font-size: 13.5px;
  line-height: 1.7;
  color: var(--fur-muted);
}
@media (max-width: 760px) {
  html body .how-grid { grid-template-columns: 1fr; }
}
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
  --fur-glow: rgba(120, 165, 255, .06); --fur-bg: #06080b; --fur-bg-2: #0b0e13; --fur-surface: #0f1218; --fur-surface-2: #181c24;
  --fur-surface-3: #1f242e; --fur-line: #1c212a; --fur-line-strong: #2b3340;
  --fur-text: #f4f6fa; --fur-muted: #a7b0bf; --fur-faint: #7f8899;
  --fur-accent: #8fb8ff; --fur-accent-soft: rgba(143, 184, 255, .14); --fur-on-accent: #061226;
}
html[data-theme-style="graphite"], html[data-theme-style="graphite"] body {
  --fur-glow: rgba(190, 210, 255, .10); --fur-bg: #23262c; --fur-bg-2: #292c33; --fur-surface: #2f333b; --fur-surface-2: #3a3f49;
  --fur-surface-3: #444a56; --fur-line: #414752; --fur-line-strong: #525a68;
  --fur-text: #f0f2f5; --fur-muted: #b8bec9; --fur-faint: #9098a6;
  --fur-accent: #a6c8ff; --fur-accent-soft: rgba(166, 200, 255, .16); --fur-on-accent: #0a1a33;
}
html[data-theme-style="nord"], html[data-theme-style="nord"] body {
  --fur-glow: rgba(136, 192, 208, .10); --fur-bg: #2e3440; --fur-bg-2: #333a47; --fur-surface: #3b4252; --fur-surface-2: #434c5e;
  --fur-surface-3: #4c566a; --fur-line: #434c5e; --fur-line-strong: #4c566a;
  --fur-text: #eceff4; --fur-muted: #d8dee9; --fur-faint: #9aa4b8;
  --fur-accent: #88c0d0; --fur-accent-soft: rgba(136, 192, 208, .18); --fur-on-accent: #10222a;
  --fur-ok: #a3be8c; --fur-warn: #ebcb8b; --fur-danger: #bf616a;
}
html[data-theme-style="mocha"], html[data-theme-style="mocha"] body {
  --fur-glow: rgba(137, 180, 250, .09); --fur-bg: #181825; --fur-bg-2: #1b1b29; --fur-surface: #1e1e2e; --fur-surface-2: #2a2a3c;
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
