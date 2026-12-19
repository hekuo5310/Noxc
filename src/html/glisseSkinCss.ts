/**
 * Z.83 · Material 3 皮肤层 —— 基础组件层（§0–§10）
 *
 * 站长：「界面全面改成 material3 design 动画像 feok.uk 那样 切换页面要快」。
 * 这一版把基础视觉层（底色 / 令牌 / 卡片 / 按钮 / 输入 / 表格 / 徽标 / 排版）
 * 换成 Material 3 的暗色配色 + 形状 + 状态层：
 *   · 色彩：M3 角色令牌（primary / on-primary / primary-container / surface /
 *     surface-container(-low/lowest/high/highest) / on-surface / on-surface-variant /
 *     outline / outline-variant）；由 --fur-* 别名派生，五套风格只改 --fur-* 即可。
 *   · 形状：M3 shape scale（4 / 8 / 12 / 16 / 28），按钮为 stadium（全圆角），
 *     卡片 filled（surface-container，无描边无投影），弹窗 28px。
 *   · 状态层：hover 8% / press 12% 的 tonal overlay（color-mix），focus 2px primary 描边。
 *   · 组件：filled 按钮（primary）、outlined 按钮（primary 文字 + outline 描边）、
 *     tonal 按钮、outlined 文本框（聚焦 2px primary）、primary tabs（底部 3px 指示条）、
 *     filled card / 圆形图标容器、M3 chips、tonal 提示条。
 *   · 后台外壳（§11 起）保留原样；§19 侧栏改为 M3 navigation drawer 口径；
 *     §20 给页面切换加 M3 emphasized easing 动效（feok.uk 的 page-arrive 同款）。
 *
 * 颜色只允许来自令牌；基础层组件规则 0 处写死色值、0 处 backdrop-filter。
 * 结构层（shell.css 等 5 层）一字未动；删掉 main.tsx 的注入即可整体回滚。
 */
export const glisseSkinCss = String.raw`
/* ───────────────────────── 0 · 底色（M3 surface） ───────────────────────── */
html[data-theme="dark"],
html body { background-color: var(--fur-bg) !important; }
/* M3 是纯平面：去掉上一版的顶部光晕层 */
#gl-aurora { display: none !important; }

/* ───────────────────────── 1 · 令牌（Material 3 dark，默认 = 柔和 soft） ───────────────────────── */
html[data-theme="dark"],
html[data-theme="dark"] body,
html body {
  /* M3 色彩角色（暗色，蓝色种子） */
  --fur-bg: #101216;               /* surface */
  --fur-bg-2: #0b0d11;             /* surface-container-lowest */
  --fur-glow: rgba(168, 199, 250, 0);
  --fur-surface: #1a1d23;          /* surface-container */
  --fur-surface-2: #24272f;        /* surface-container-high */
  --fur-surface-3: #2f333d;        /* surface-container-highest */
  --fur-line: #343841;             /* outline-variant（分隔线） */
  --fur-line-strong: #4b505c;      /* outline */
  --fur-text: #e4e6ee;             /* on-surface */
  --fur-muted: #b4b8c6;            /* on-surface-variant */
  --fur-faint: #8a8f9e;            /* on-surface-variant（低） */
  --fur-accent: #a8c7fa;           /* primary */
  --fur-accent-soft: rgba(168, 199, 250, .16);   /* primary 8~12% 状态层 */
  --fur-accent-line: rgba(168, 199, 250, .50);
  --fur-on-accent: #0a2b55;        /* on-primary */
  --fur-ok: #5ad6a6;
  --fur-ok-soft: rgba(90, 214, 166, .16);
  --fur-warn: #f0c05a;
  --fur-warn-soft: rgba(240, 192, 90, .16);
  --fur-danger: #ffb4ab;           /* M3 error */
  --fur-danger-soft: rgba(255, 180, 171, .16);
  /* M3 shape scale */
  --fur-r-xs: 4px;
  --fur-r-sm: 8px;
  --fur-r-ctl: 12px;
  --fur-r: 16px;
  --fur-r-lg: 28px;
  --fur-r-pill: 9999px;
  --fur-sh: none;                  /* M3 用 tonal elevation，不用投影 */
  --fur-sh-lg: 0 10px 32px rgba(0, 0, 0, .5);
  /* 字体（Z.78：西文 Inter，中文 Noto Sans） */
  --fur-mono: ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, "PingFang SC", "Microsoft YaHei", monospace;
  --fur-sans: "Inter", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif;

  /* M3 语义别名 —— 组件规则优先用这些 */
  --m3-primary: var(--fur-accent);
  --m3-on-primary: var(--fur-on-accent);
  --m3-primary-container: color-mix(in srgb, var(--fur-accent) 24%, var(--fur-surface));
  --m3-on-primary-container: var(--fur-text);
  --m3-surface: var(--fur-bg);
  --m3-surface-container-lowest: var(--fur-bg-2);
  --m3-surface-container-low: var(--fur-surface);
  --m3-surface-container: var(--fur-surface);
  --m3-surface-container-high: var(--fur-surface-2);
  --m3-surface-container-highest: var(--fur-surface-3);
  --m3-on-surface: var(--fur-text);
  --m3-on-surface-variant: var(--fur-muted);
  --m3-outline: var(--fur-line-strong);
  --m3-outline-variant: var(--fur-line);
  --m3-state-hover: rgba(255, 255, 255, .08);
  --m3-state-press: rgba(255, 255, 255, .12);
  /* M3 motion（emphasized / standard 曲线） */
  --m3-ease-emph: cubic-bezier(.2, 0, 0, 1);
  --m3-ease-emph-decel: cubic-bezier(.05, .7, .1, 1);
  --m3-ease-emph-accel: cubic-bezier(.3, 0, .8, .15);
  --m3-ease-standard: cubic-bezier(.2, 0, 0, 1);
  --m3-dur-short: 200ms;
  --m3-dur-medium: 300ms;
  --m3-dur-long: 450ms;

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

/* ───────────────────────── 2 · 基础排版（M3 type scale） ───────────────────────── */
html body h1, html body h2, html body h3, html body h4 {
  color: var(--m3-on-surface);
  letter-spacing: 0;
}
html body h1 { font-size: 28px; font-weight: 500; line-height: 1.3; }
html body h2 { font-size: 22px; font-weight: 500; line-height: 1.35; }
html body h3 { font-size: 16px; font-weight: 600; line-height: 1.4; }
html body a { color: var(--m3-primary); }
html body a:hover { color: var(--fur-text); }
html body ::selection { background: var(--fur-accent-soft); color: var(--fur-text); }
html body :focus-visible { outline: 2px solid var(--m3-primary); outline-offset: 2px; }
html body ::-webkit-scrollbar { width: 10px; height: 10px; }
html body ::-webkit-scrollbar-thumb { background: var(--fur-surface-3); border-radius: 999px; border: 2px solid transparent; background-clip: padding-box; }
html body ::-webkit-scrollbar-track { background: transparent; }

/* ───────────────────────── 3 · 卡片 / 面板 / 统计卡（M3 filled card） ───────────────────────── */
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
  background: var(--m3-surface-container);
  background-image: none;
  border: 0;
  border-radius: var(--fur-r);
  box-shadow: none;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  transition: background-color var(--m3-dur-short) linear;
}
html body .card:hover { background: var(--m3-surface-container-high); }

/* 统计卡：圆形图标容器（primary-container）+ 数字 + 标签 */
html body .stat-card,
html body .stat {
  position: relative;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: var(--m3-surface-container);
  border: 0;
  border-radius: var(--fur-r);
  box-shadow: none;
  transition: background-color var(--m3-dur-short) linear;
}
html body .stat-card:hover { background: var(--m3-surface-container-high); transform: none; }
html body .stat-card .sc-ico {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex: none;
  border-radius: 50%;
  background: var(--m3-primary-container);
  color: var(--m3-on-primary-container);
  border: 0;
}
html body .stat-card .sc-ico svg { width: 22px; height: 22px; }
html body .stat-card .sc-num,
html body .stat-card b {
  font-family: var(--fur-sans);
  font-size: 28px;
  font-weight: 500;
  letter-spacing: 0;
  line-height: 1.2;
  color: var(--m3-on-surface);
}
html body .stat-card .sc-lbl,
html body .stat-card small {
  display: block;
  margin-top: 2px;
  font-size: 12.5px;
  color: var(--m3-on-surface-variant);
  letter-spacing: .01em;
}
html body .stat-card::after { display: none !important; }

/* 快捷操作瓦片 */
html body .quick {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  background: var(--m3-surface-container);
  border: 0;
  border-radius: var(--fur-r);
  text-decoration: none;
  transition: background-color var(--m3-dur-short) linear;
}
html body .quick:hover { background: var(--m3-surface-container-high); transform: none; }
html body .quick .q-ico {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  flex: none;
  border-radius: 50%;
  background: var(--m3-primary-container);
  color: var(--m3-on-primary-container);
}
html body .quick .q-ico svg { width: 20px; height: 20px; }
html body .quick .q-txt { font-size: 14px; font-weight: 500; color: var(--m3-on-surface); }
html body .quick::after { display: none; }

/* ───────────────────────── 4 · 顶栏 / 侧栏 / 弹窗 / 菜单（M3 top app bar & menu） ───────────────────────── */
html body .topbar,
html body .topbar-in,
html body .home-top,
html body .site-nav,
html body .rv-head,
html body .rv-head-in,
html body .st-nav {
  background: var(--m3-surface);
  border-bottom: 0;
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
  background: var(--m3-surface-container-high);
  border: 0;
  border-radius: var(--fur-r-lg);
  box-shadow: var(--fur-sh-lg);
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}
html body .modal { background: rgba(0, 0, 0, .55) !important; }
html body .mask { background: rgba(0, 0, 0, .55) !important; }

html body .sidebar .side-item,
html body .side-dock .side-item {
  border-radius: var(--fur-r-pill);
  color: var(--m3-on-surface-variant);
  background: transparent;
}
html body .sidebar .side-item:hover,
html body .side-dock .side-item:hover { background: var(--fur-surface-2); color: var(--m3-on-surface); }
html body .sidebar .side-item.on,
html body .side-dock .side-item.on,
html body .sidebar .side-item[aria-current="page"] { background: var(--m3-surface-container-highest); color: var(--m3-on-surface); }
html body .sidebar .side-item.on .side-ico,
html body .sidebar .side-item[aria-current="page"] .side-ico { color: var(--m3-primary); }

/* ───────────────────────── 5 · 按钮（M3 filled / outlined / tonal） ───────────────────────── */
html body .btn,
html body .ws-ghost,
html body .ws-primary,
html body button.btn,
html body a.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 40px;
  padding: 0 24px;
  border-radius: var(--fur-r-pill);
  border: 1px solid var(--m3-outline);
  background: transparent;
  background-image: none;
  color: var(--m3-primary);
  font-family: var(--fur-sans);
  font-size: 14px;
  font-weight: 500;
  letter-spacing: .01em;
  line-height: 1;
  text-decoration: none;
  white-space: nowrap;
  box-shadow: none;
  cursor: pointer;
  transition: background-color var(--m3-dur-short) linear, border-color var(--m3-dur-short) linear, transform 120ms var(--m3-ease-emph);
}
html body .btn:hover,
html body .ws-ghost:hover { background-color: var(--fur-accent-soft); border-color: var(--m3-primary); color: var(--m3-primary); }
html body .btn:active,
html body .ws-primary:active { transform: scale(.97); }
html body .btn.sm { min-height: 32px; padding: 0 14px; font-size: 13px; border-radius: var(--fur-r-sm); }
html body .btn.lg { min-height: 56px; padding: 0 32px; font-size: 16px; border-radius: 28px; }

html body .btn.primary,
html body .ws-primary,
html body .btn.ink,
html body input[type="submit"],
html body .zx-nav-cta,
html body .zx-search-btn,
html body .checker button.check,
html body .switch.on,
html body .step.active i {
  background-color: var(--m3-primary);
  background-image: none;
  color: var(--m3-on-primary);
  border: 1px solid transparent;
  font-weight: 500;
  box-shadow: none;
}
html body .btn.primary:hover,
html body .ws-primary:hover { background-color: color-mix(in srgb, var(--m3-primary) 88%, white); color: var(--m3-on-primary); border-color: transparent; }
html body .btn.primary:disabled,
html body .btn:disabled { opacity: .38; cursor: not-allowed; transform: none; }
html body .btn.danger { color: var(--fur-danger); border-color: var(--fur-danger); }
html body .btn.danger:hover { background-color: var(--fur-danger-soft); }
/* M3 tonal button：secondary-container 填充 */
html body .btn.tonal { background-color: var(--m3-primary-container); color: var(--m3-on-primary-container); border-color: transparent; }
html body .btn.tonal:hover { background-color: color-mix(in srgb, var(--m3-primary-container) 84%, white); color: var(--m3-on-primary-container); }

/* ───────────────────────── 6 · 输入框 / 选择器 / 标签条（M3 outlined field & primary tabs） ───────────────────────── */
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
  background: transparent;
  border: 1px solid var(--m3-outline);
  border-radius: var(--fur-r-sm);
  color: var(--m3-on-surface);
  font-family: var(--fur-sans);
  font-size: 14px;
  box-shadow: none;
  transition: border-color var(--m3-dur-short) linear, padding var(--m3-dur-short) linear;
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
html body input[type="number"]:focus,
html body input[type="search"]:focus {
  border: 2px solid var(--m3-primary);
  padding-left: 13px;
  outline: none;
}
html body ::placeholder { color: var(--fur-faint); opacity: 1; }

/* primary tabs：选中 = primary 文字 + 底部 3px 指示条 */
html body .tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  background: transparent;
  border-bottom: 1px solid var(--m3-outline-variant);
  border-radius: 0;
  padding: 0;
}
html body .tab {
  position: relative;
  background: transparent;
  border: 0;
  border-radius: var(--fur-r-sm) var(--fur-r-sm) 0 0;
  color: var(--m3-on-surface-variant);
  font-size: 14px;
  font-weight: 500;
  padding: 10px 16px;
  transition: background-color var(--m3-dur-short) linear, color var(--m3-dur-short) linear;
}
html body .tab:hover { color: var(--m3-on-surface); background: var(--m3-state-hover); }
html body .tab.active, html body .tab.on {
  background: transparent;
  color: var(--m3-primary);
  font-weight: 600;
  box-shadow: none;
}
html body .tab.active::after, html body .tab.on::after {
  content: "";
  display: block !important;
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 0;
  height: 3px;
  border-radius: 3px 3px 0 0;
  background: var(--m3-primary);
}

/* ───────────────────────── 7 · 表格（M3 data table / list） ───────────────────────── */
html body .tablewrap {
  background: var(--m3-surface-container);
  border: 0;
  border-radius: var(--fur-r);
  overflow-x: auto;
  box-shadow: none;
}
html body .tablewrap thead th,
html body table thead th {
  background: transparent;
  border-bottom: 1px solid var(--m3-outline-variant);
  color: var(--m3-on-surface-variant);
  font-family: var(--fur-sans);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: .02em;
  text-transform: none;
  padding: 14px 16px;
  white-space: nowrap;
}
html body .tablewrap tbody td,
html body table tbody td {
  border-bottom: 1px solid var(--m3-outline-variant);
  padding: 14px 16px;
  font-size: 14px;
  color: var(--m3-on-surface);
  vertical-align: middle;
}
html body .tablewrap tbody tr:last-child td { border-bottom: 0; }
html body .tablewrap tbody tr:hover td { background: var(--m3-surface-container-high); }
html body .fqdn {
  font-family: var(--fur-mono);
  font-size: 13.5px;
  font-weight: 500;
  color: var(--m3-on-surface);
  letter-spacing: 0;
}
html body .mono { font-family: var(--fur-mono); letter-spacing: 0; }
html body .tablewrap .fqdn, html body .tablewrap td .fqdn { color: var(--m3-on-surface); }
/* 列表行尾「管理」做成文字按钮 */
html body .tablewrap #list td.right .btn { background: transparent; border-color: transparent; padding: 0 6px; min-height: 0; color: var(--m3-primary); font-weight: 500; }
html body .tablewrap #list td.right .btn:hover { color: var(--m3-primary); background: var(--fur-accent-soft); }
html body .tablewrap #list td.right .btn::after { content: " ›"; opacity: .7; }

/* ───────────────────────── 8 · 状态徽标 / 提示条（M3 chips & tonal banners） ───────────────────────── */
html body .badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 26px;
  padding: 0 10px;
  border-radius: var(--fur-r-sm);
  border: 1px solid var(--m3-outline-variant);
  background: transparent;
  color: var(--m3-on-surface-variant);
  font-size: 12px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
}
html body .badge::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; opacity: .95; }
html body .badge.ok, html body .tag.ok { background: var(--fur-ok-soft); color: var(--fur-ok); border-color: transparent; }
html body .badge.warn, html body .tag.warn { background: var(--fur-warn-soft); color: var(--fur-warn); border-color: transparent; }
html body .badge.danger, html body .tag.danger, html body .badge.bad { background: var(--fur-danger-soft); color: var(--fur-danger); border-color: transparent; }
html body .badge.inf, html body .tag.inf { background: var(--m3-primary-container); color: var(--m3-on-primary-container); border-color: transparent; }
html body .badge.type, html body .badge.lock { background: var(--m3-surface-container-highest); color: var(--m3-on-surface); border-color: transparent; }

html body .alert,
html body .notice {
  border-radius: var(--fur-r-ctl);
  border: 0;
  background: var(--m3-surface-container-high);
  color: var(--m3-on-surface);
  padding: 12px 16px;
  font-size: 13.5px;
  line-height: 1.6;
  box-shadow: none;
}
html body .alert.info, html body .a-info, html body .alert.a-info,
html body .notice.a-info, html body .notice.a-blue { background: var(--m3-primary-container); color: var(--m3-on-primary-container); }
html body .alert.warn, html body .a-warn { background: var(--fur-warn-soft); color: var(--fur-text); }
html body .alert.danger, html body .alert.err, html body .a-red { background: var(--fur-danger-soft); color: var(--fur-text); }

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
  font-family: var(--fur-sans);
  font-size: 12px;
  letter-spacing: .01em;
  text-transform: none;
  color: var(--m3-on-surface-variant);
}
html body .feok-nav-content[data-workspace] .welcome .w-hi {
  font-family: var(--fur-sans);
  font-size: 30px;
  font-weight: 500;
  letter-spacing: 0;
  line-height: 1.25;
  color: var(--m3-on-surface);
}
html body .feok-nav-content[data-workspace] .welcome .w-sub,
html body .w-sub, html body .td-cardhint {
  color: var(--m3-on-surface-variant);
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
html body .reg-notice.blue { background: var(--m3-primary-container); border: 0; color: var(--m3-on-primary-container); }
html body .reg-notice.gray { background: var(--m3-surface-container-high); border: 0; color: var(--m3-on-surface-variant); }
html body .reg-notice.blue b { color: var(--m3-primary); }

/* 桌面 / iPad 工作区层（desktopWorkspaceCss 的旧外观）用同前缀覆盖到 M3 */
html body .feok-nav-content[data-workspace] .stat-card {
  align-items: center !important;
  gap: 16px !important;
  min-height: 0 !important;
  padding: 20px !important;
  border: 0 !important;
  border-radius: var(--fur-r) !important;
  background: var(--m3-surface-container) !important;
  box-shadow: none !important;
}
html body .feok-nav-content[data-workspace] .stat-card:hover { background: var(--m3-surface-container-high) !important; }
html body .feok-nav-content[data-workspace] .stat-card .sc-ico {
  width: 44px !important; height: 44px !important;
  border-radius: 50% !important;
  background: var(--m3-primary-container) !important;
  border: 0 !important;
  color: var(--m3-on-primary-container) !important;
}
html body .feok-nav-content[data-workspace] .stat-card .sc-ico svg { width: 22px !important; height: 22px !important; }
html body .feok-nav-content[data-workspace] .stat-card .sc-num {
  font-family: var(--fur-sans) !important;
  font-size: 28px !important;
  font-weight: 500 !important;
  letter-spacing: 0;
  color: var(--m3-on-surface) !important;
}
html body .feok-nav-content[data-workspace] .stat-card .sc-lbl { margin-top: 2px !important; font-size: 12.5px !important; color: var(--m3-on-surface-variant) !important; }

html body .feok-nav-content[data-workspace] .card {
  border: 0 !important;
  border-radius: var(--fur-r) !important;
  background: var(--m3-surface-container) !important;
  padding: 22px 24px !important;
  margin-bottom: 20px !important;
  box-shadow: none !important;
}
html body .feok-nav-content[data-workspace] .card:hover { background: var(--m3-surface-container-high) !important; }
html body .feok-nav-content[data-workspace] .card h2,
html body .feok-nav-content[data-workspace] .card h3 { font-size: 20px !important; font-weight: 500 !important; color: var(--m3-on-surface) !important; }
html body .feok-nav-content[data-workspace] .card .hint,
html body .feok-nav-content[data-workspace] .card .sub { color: var(--m3-on-surface-variant) !important; }
html body .feok-nav-content[data-workspace] .td-cardhint { color: var(--m3-on-surface-variant) !important; }

/* 快捷操作：4 列紧凑瓦片 */
html body .feok-nav-content[data-workspace] .quick-row { gap: 12px !important; margin: 18px 0 !important; }
html body .feok-nav-content[data-workspace] .quick {
  flex-direction: row !important;
  align-items: center !important;
  gap: 14px !important;
  min-height: 0 !important;
  padding: 16px 18px !important;
  border: 0 !important;
  border-radius: var(--fur-r) !important;
  background: var(--m3-surface-container) !important;
  box-shadow: none !important;
}
html body .feok-nav-content[data-workspace] .quick:hover { background: var(--m3-surface-container-high) !important; }
html body .feok-nav-content[data-workspace] .quick::after { content: none !important; display: none !important; }
html body .feok-nav-content[data-workspace] .quick .q-ico {
  width: 40px !important; height: 40px !important;
  border-radius: 50% !important;
  border: 0 !important;
  background: var(--m3-primary-container) !important;
  color: var(--m3-on-primary-container) !important;
}
html body .feok-nav-content[data-workspace] .quick .q-ico svg { width: 20px !important; height: 20px !important; }
html body .feok-nav-content[data-workspace] .quick .q-txt { font-size: 14px !important; font-weight: 500 !important; color: var(--m3-on-surface) !important; }

html body .feok-nav-content[data-workspace] .td-toolbar .td-field {
  border: 0 !important;
  border-radius: var(--fur-r-pill) !important;
  background: var(--m3-surface-container-high) !important;
}
html body .feok-nav-content[data-workspace] .stat-row { gap: 12px !important; margin-bottom: 20px !important; }

/* ───────────────────────── 10 · 首页：三步上线 / FAQ（Z.82） ───────────────────────── */
html body .home-how,
html body .home-faq { padding: 8px 0 8px; }
html body .home-how h2,
html body .home-faq h2 {
  margin: 0 0 20px;
  font-size: 22px;
  font-weight: 500;
  letter-spacing: 0;
  color: var(--m3-on-surface);
}
html body .how-grid {
  list-style: none;
  margin: 0 0 44px;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}
html body .how-step {
  position: relative;
  padding: 22px;
  border: 0;
  border-radius: var(--fur-r);
  background: var(--m3-surface-container);
  box-shadow: none;
}
html body .how-step .how-n {
  display: inline-grid;
  place-items: center;
  width: 32px;
  height: 32px;
  margin-bottom: 14px;
  border-radius: 50%;
  background: var(--m3-primary-container);
  color: var(--m3-on-primary-container);
  font-family: var(--fur-sans);
  font-size: 14px;
  font-weight: 600;
}
html body .how-step h3 { margin: 0 0 6px; font-size: 16px; font-weight: 600; color: var(--m3-on-surface); }
html body .how-step p { margin: 0; font-size: 13.5px; line-height: 1.65; color: var(--m3-on-surface-variant); }

html body .faq-list { display: grid; gap: 10px; margin-bottom: 56px; }
html body .faq-item {
  border: 0;
  border-radius: var(--fur-r-ctl);
  background: var(--m3-surface-container);
  padding: 0;
  overflow: hidden;
}
html body .faq-item summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 20px;
  cursor: pointer;
  list-style: none;
  font-size: 15px;
  font-weight: 500;
  color: var(--m3-on-surface);
}
html body .faq-item summary::-webkit-details-marker { display: none; }
html body .faq-item summary::after {
  content: "+";
  flex: none;
  font-family: var(--fur-sans);
  font-size: 18px;
  font-weight: 400;
  color: var(--m3-on-surface-variant);
  transition: transform var(--m3-dur-short) var(--m3-ease-emph);
}
html body .faq-item[open] summary::after { content: "–"; color: var(--m3-primary); }
html body .faq-item[open] summary { border-bottom: 1px solid var(--m3-outline-variant); }
html body .faq-item p {
  margin: 0;
  padding: 13px 20px 18px;
  font-size: 13.5px;
  line-height: 1.7;
  color: var(--m3-on-surface-variant);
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
  color: var(--m3-primary) !important;
  background: transparent !important;
  box-shadow: inset 0 -3px 0 var(--m3-primary) !important;
  font-weight: 600 !important;
}
/* 平台概览的 3 张数卡与「平台数据」重复：隐藏数卡及其标题，只留「管理模块」瓦片 */
html body .feok-admin-stage .portal .admin-metrics { display: none !important; }
html body .feok-admin-stage .portal .view-heading { display: none !important; }

/* ───────────────────────── 19 · Material 3：侧栏 navigation drawer / 顶栏 / 菜单 ─────────────────────────
   覆盖 §13（Z.74 yunamo 口径）：M3 navigation drawer 条目 = 56px 高、全圆角药丸、
   选中态为 secondary-container 色调面（这里是 surface-container-highest）+ 图标 primary；
   分组标题从「等宽大写」改成 M3 的 title-small（12.5px，常规大小写，on-surface-variant）。 */
html body .feok-nav-layer .desktop-sidebar {
  background: var(--m3-surface) !important;
  border-right: 0 !important;
}
html body .feok-nav-layer .sidebar-top {
  min-height: 64px !important;
  border-bottom: 0 !important;
  padding: 0 12px 0 20px !important;
}
html body .feok-nav-layer .sidebar-top .brand {
  font-size: 16px !important;
  font-weight: 500 !important;
  letter-spacing: 0 !important;
  color: var(--m3-on-surface) !important;
}
html body .feok-nav-layer .sidebar-top .brand img { border-radius: 8px !important; }
html body .feok-nav-layer .sidebar-top .icon-button { border-radius: 50% !important; min-width: 40px !important; min-height: 40px !important; }
html body .feok-nav-layer .sidebar-menu { padding: 8px 12px 18px !important; }
html body .feok-nav-layer .sidebar-menu .sheet-heading {
  margin: 16px 0 4px !important;
  padding: 0 16px !important;
  font-family: var(--fur-sans) !important;
  font-size: 12.5px !important;
  font-weight: 500 !important;
  letter-spacing: .02em !important;
  text-transform: none !important;
  color: var(--m3-on-surface-variant) !important;
  line-height: 18px !important;
}
html body .feok-nav-layer .sidebar-menu .sheet-link {
  min-height: 56px !important;
  padding: 0 16px !important;
  gap: 12px !important;
  border-radius: var(--fur-r-pill) !important;
  background: transparent !important;
  color: var(--m3-on-surface-variant) !important;
  font-family: var(--fur-sans) !important;
  font-size: 14px !important;
  font-weight: 500 !important;
  letter-spacing: .01em !important;
  margin: 0 0 4px !important;
  transition: background-color var(--m3-dur-short) linear, color var(--m3-dur-short) linear !important;
}
html body .feok-nav-layer .sidebar-menu .sheet-link + .sheet-link { margin-top: 0 !important; }
html body .feok-nav-layer .sidebar-menu .sheet-link svg { width: 18px !important; height: 18px !important; color: var(--m3-on-surface-variant) !important; stroke-width: 1.7 !important; }
html body .feok-nav-layer .sidebar-menu .sheet-link:hover {
  background: var(--m3-state-hover) !important;
  color: var(--m3-on-surface) !important;
}
html body .feok-nav-layer .sidebar-menu .sheet-link:hover svg { color: var(--m3-on-surface) !important; }
html body .feok-nav-layer .sidebar-menu .sheet-link[aria-current] {
  background: var(--m3-surface-container-highest) !important;
  color: var(--m3-on-surface) !important;
  font-weight: 600 !important;
}
html body .feok-nav-layer .sidebar-menu .sheet-link[aria-current] svg { color: var(--m3-primary) !important; }
html body .feok-nav-layer .sidebar-menu .sheet-link[aria-current]::before { display: none !important; content: none !important; }
html body .feok-nav-layer .sidebar-bottom { border-top: 1px solid var(--m3-outline-variant) !important; padding: 10px 12px !important; }
html body .feok-nav-layer .sidebar-tools .language-button { border-radius: var(--fur-r-pill) !important; min-height: 36px !important; font-family: var(--fur-sans) !important; font-size: 12.5px !important; }
html body .feok-nav-layer .sidebar-user { border-radius: var(--fur-r) !important; }
html body .feok-nav-layer .sidebar-user .sheet-avatar { border: 0 !important; border-radius: 50% !important; }
html body .feok-nav-layer .sidebar-user .sheet-logout { border-radius: 50% !important; }

/* 手机抽屉同一口径（.mobile-sheet） */
html body .feok-nav-layer .mobile-sheet .sheet-heading {
  font-family: var(--fur-sans) !important;
  font-size: 12.5px !important;
  font-weight: 500 !important;
  letter-spacing: .02em !important;
  text-transform: none !important;
  color: var(--m3-on-surface-variant) !important;
  margin: 16px 16px 4px !important;
}
html body .feok-nav-layer .mobile-sheet .sheet-link {
  min-height: 56px !important;
  border-radius: var(--fur-r-pill) !important;
  padding: 0 16px !important;
  color: var(--m3-on-surface-variant) !important;
  font-size: 14px !important;
  font-weight: 500 !important;
  margin: 0 0 2px !important;
}
html body .feok-nav-layer .mobile-sheet .sheet-link:hover { background: var(--m3-state-hover) !important; color: var(--m3-on-surface) !important; }
html body .feok-nav-layer .mobile-sheet .sheet-link[aria-current] {
  background: var(--m3-surface-container-highest) !important;
  color: var(--m3-on-surface) !important;
  font-weight: 600 !important;
}
html body .feok-nav-layer .mobile-sheet .sheet-link[aria-current] svg { color: var(--m3-primary) !important; }

/* 顶栏按钮 / 通知 / 用户胶囊按 M3 icon button 口径 */
html body .feok-nav-layer .icon-button,
html body .feok-nav-layer .mobile-bar .icon-button {
  border-radius: 50% !important;
  min-width: 40px !important;
  min-height: 40px !important;
  transition: background-color var(--m3-dur-short) linear !important;
}
html body .feok-nav-layer .icon-button:hover { background: var(--m3-state-hover) !important; }

/* ───────────────────────── 20 · Material 3 动效（页面切换 280ms emphasized-decelerate） ─────────────────────────
   「动画像 feok.uk 那样」：feok 的 page-arrive 285ms cubic-bezier(.16,1,.3,1) + 卡片 45/90ms 错峰；
   这里换成 M3 的 emphasized-decelerate（.05,.7,.1,1）+ 轻微缩放（M3 fade-through 的 shared axis 味道），
   时长 280ms，只在下一次导航提交（data-feok-arrive）时播一次；查询参数变化、表单编辑不触发。
   prefers-reduced-motion 全量降级（见文末）。 */
@keyframes m3-page-in {
  from { opacity: 0; transform: translateY(8px) scale(.985); }
  to { opacity: 1; transform: none; }
}
@keyframes m3-item-in {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: none; }
}
@keyframes m3-fab-in {
  from { opacity: 0; transform: scale(.9); }
  to { opacity: 1; transform: none; }
}
html[data-feok-arrive] .feok-nav-content .page-root .main {
  animation: m3-page-in 280ms var(--m3-ease-emph-decel) both !important;
}
html[data-feok-arrive] .feok-nav-content .page-root :is(.card, .stat-card, .panel, .quick, .how-step, .faq-item, .pane) {
  animation: m3-item-in 300ms var(--m3-ease-emph-decel) both !important;
}
html[data-feok-arrive] .feok-nav-content .page-root :is(.stat-row, .stat-grid, .quick-row, .cards, .how-grid) > :nth-child(1) { animation-delay: 0ms !important; }
html[data-feok-arrive] .feok-nav-content .page-root :is(.stat-row, .stat-grid, .quick-row, .cards, .how-grid) > :nth-child(2) { animation-delay: 40ms !important; }
html[data-feok-arrive] .feok-nav-content .page-root :is(.stat-row, .stat-grid, .quick-row, .cards, .how-grid) > :nth-child(3) { animation-delay: 80ms !important; }
html[data-feok-arrive] .feok-nav-content .page-root :is(.stat-row, .stat-grid, .quick-row, .cards, .how-grid) > :nth-child(4) { animation-delay: 120ms !important; }
html[data-feok-arrive] .feok-nav-content .page-root .card:nth-of-type(2) { animation-delay: 40ms !important; }
html[data-feok-arrive] .feok-nav-content .page-root .card:nth-of-type(3) { animation-delay: 80ms !important; }

/* 交互态：M3 状态层（hover 8% / press 12%）+ 按压缩放（feok 的 :active scale .965） */
@media (hover: hover) {
  html body .feok-nav-content .btn:hover,
  html body .feok-nav-content .ws-primary:hover,
  html body .feok-nav-content .ws-ghost:hover { translate: 0 -1px; }
}
html body .feok-nav-content :is(.btn, .ws-primary, .ws-ghost, .button):not(:disabled):active {
  scale: .97;
  transition-duration: 80ms;
}

@media (prefers-reduced-motion: reduce) {
  html[data-feok-arrive] .feok-nav-content .page-root .main,
  html[data-feok-arrive] .feok-nav-content .page-root :is(.card, .stat-card, .panel, .quick, .how-step, .faq-item, .pane) { animation: none !important; }
  html body .btn, html body .tab, html body .sheet-link, html body .card { transition: none !important; }
}
`;
