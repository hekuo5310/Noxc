/**
 * Z.98 · demo 外观皮肤层：把「25 画面新前端」的样子套到现有功能站上。
 *
 * 只做视觉，不动结构：
 *   · 旧站 5 层 CSS 提供全部组件类名 / 布局 / 交互，照旧加载；
 *   · 历史十余层运行时注入皮肤内容全部清空，不再有青绿 / 黑白灰 / 玻璃 /
 *     @layer / !important 的层叠覆盖；
 *   · 本层是唯一视觉源，把 --zx-* / --md-* / --fur-* / --pfs-* / --nl-*
 *     全部重映射到 demo 那套 :root 令牌，并给通用元素补细线、小圆角、蓝色主按钮。
 *
 * 功能不碰：React 路由、legacy 控制器、43 条 API、登录注册 DNS 全在。
 * 删掉本层即可回到 5 层 CSS 的 Material 3 原貌。
 */
export const demoVisualCss = String.raw`
/* ── 单一视觉令牌：与 newui/style.css 的 :root 逐值一致 ─────────────── */
:root{
  --bg:#0b0d12; --surface:#12151c; --surface-2:#171b23; --surface-3:#1d222c;
  --border:#262c38; --border-strong:#333b4a;
  --text:#eef1f6; --muted:#98a1b3; --faint:#6f788a;
  --accent:#5b8cff; --accent-hover:#7ba2ff; --accent-soft:rgba(91,140,255,.12);
  --on-accent:#08142c; --ok:#5ad6a6; --warn:#f0c05a; --danger:#ff8f93;
  --r:10px; --r-lg:14px; --r-sm:6px;
  --font:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif;
  --mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;

  /* 旧设计系统令牌 → demo 暗色（5 层 CSS 有数百处引用，逐项接管） */
  --zx-paper:var(--surface); --zx-paper-2:var(--bg); --zx-ink:var(--text);
  --zx-body:var(--muted); --zx-muted:var(--faint);
  --zx-hair:var(--border); --zx-hair-2:var(--border);
  --zx-ink-a30:rgba(238,241,246,.30);
  --zx-blue:var(--accent); --zx-blue-deep:#3d6fe6; --zx-blue-soft:var(--accent-soft);
  --zx-blue-a8:rgba(91,140,255,.08); --zx-blue-a16:rgba(91,140,255,.16);
  --zx-blue-a30:rgba(91,140,255,.24);
  --zx-danger:var(--danger); --zx-danger-a16:rgba(255,143,147,.16);
  --zx-warn:var(--warn); --zx-glass:var(--surface); --zx-shadow:none;
  --zx-mono:var(--mono);

  /* M3 语义令牌 */
  --md-primary:var(--accent); --md-on-primary:var(--on-accent);
  --md-primary-container:var(--accent-soft); --md-on-primary-container:var(--accent-hover);
  --md-secondary-container:var(--surface-2); --md-on-secondary-container:var(--text);
  --md-tertiary-container:var(--surface-3); --md-on-tertiary-container:var(--text);
  --md-surface:var(--surface); --md-surface-container-lowest:var(--bg);
  --md-surface-container-low:var(--surface); --md-surface-container:var(--surface-2);
  --md-surface-container-high:var(--surface-2); --md-surface-container-highest:var(--surface-3);
  --md-on-surface:var(--text); --md-on-surface-variant:var(--muted);
  --md-outline:var(--faint); --md-outline-variant:var(--border);
  --md-inverse-surface:var(--surface-3); --md-inverse-on-surface:var(--text);
  --md-inverse-primary:var(--accent); --md-error:var(--danger); --md-on-error:var(--on-accent);
  --md-error-container:rgba(255,143,147,.12); --md-on-error-container:var(--danger);
  --md-shadow:none;

  /* 历史皮肤层令牌（内容已清空，令牌仍可能被旧组件读到） */
  --fur-bg:var(--bg); --fur-surface:var(--surface); --fur-surface-2:var(--surface-2);
  --fur-line:var(--border); --fur-ink:var(--text); --fur-muted:var(--muted);
  --fur-accent:var(--accent); --fur-on-accent:var(--on-accent);
  --pfs-bg:var(--bg); --pfs-surface:var(--surface); --pfs-surface-2:var(--surface-2);
  --pfs-line:var(--border); --pfs-ink:var(--text); --pfs-muted:var(--muted);
  --pfs-accent:var(--accent); --pfs-on-accent:var(--on-accent);
  --lgs-paper:var(--surface); --lgs-ink:var(--text); --lgs-line:var(--border);

  /* 形状：收掉全圆角 / 大药丸，回到 demo 的 6 / 10 / 14px */
  --nl-r-pill:var(--r-sm); --nl-r-full:999px;
  --radius:var(--r); --td-radius:var(--r); --r-card:var(--r-lg);
  --background:220 17% 7%; --foreground:220 20% 93%; --card:220 16% 10%;
  --popover:220 15% 12%; --border-hsl:220 14% 18%; --muted-foreground:220 10% 65%;
  --primary:222 100% 68%; --primary-foreground:222 60% 9%;
  --secondary:220 15% 13%; --accent-hsl:222 100% 68%;
  --destructive:358 100% 78%; --success:158 63% 60%; --warning:43 84% 68%;
  --ring:222 100% 68%; --shadow:none;
  color-scheme:dark;

  /* 旧 5 层里的科技感 / 云层令牌，一并收进 demo 暗色 */
  --tech-bg:var(--bg); --tech-void:var(--bg);
  --tech-grid:rgba(91,140,255,.055); --tech-grid-strong:rgba(91,140,255,.12);
  --tech-glass:var(--surface); --tech-glass-2:var(--surface-2);
  --tech-glass-line:var(--border); --tech-glass-line-hi:var(--border-strong);
  --tech-glow-a:rgba(91,140,255,.10); --tech-glow-b:rgba(91,140,255,.06);
  --tech-glow-c:transparent; --tech-grad-a:var(--accent); --tech-grad-b:var(--accent);
  --tech-grad-c:var(--accent); --tech-on-grad:var(--on-accent);
  --tech-text-glow:transparent; --tech-ring:var(--border-strong); --tech-scan:transparent;
  --tech-sky-top:var(--bg); --tech-sky-bottom:var(--bg); --tech-cloud:var(--muted);
}
html,html[data-theme="dark"],html[data-theme="light"],html:not([data-theme="dark"]){
  color-scheme:dark;

  /* 旧 5 层里的科技感 / 云层令牌，一并收进 demo 暗色 */
  --tech-bg:var(--bg); --tech-void:var(--bg);
  --tech-grid:rgba(91,140,255,.055); --tech-grid-strong:rgba(91,140,255,.12);
  --tech-glass:var(--surface); --tech-glass-2:var(--surface-2);
  --tech-glass-line:var(--border); --tech-glass-line-hi:var(--border-strong);
  --tech-glow-a:rgba(91,140,255,.10); --tech-glow-b:rgba(91,140,255,.06);
  --tech-glow-c:transparent; --tech-grad-a:var(--accent); --tech-grad-b:var(--accent);
  --tech-grad-c:var(--accent); --tech-on-grad:var(--on-accent);
  --tech-text-glow:transparent; --tech-ring:var(--border-strong); --tech-scan:transparent;
  --tech-sky-top:var(--bg); --tech-sky-bottom:var(--bg); --tech-cloud:var(--muted);
}
html,body{background:var(--bg) !important;color:var(--text) !important;
  font-family:var(--font);letter-spacing:.01em;-webkit-font-smoothing:antialiased}
body::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:0;
  background-image:radial-gradient(circle at 78% 6%,rgba(91,140,255,.10),transparent 42%),
    radial-gradient(rgba(160,185,240,.13) .7px,transparent .7px);
  background-size:auto,26px 26px}
[hidden]{display:none !important}
a{color:inherit;text-decoration:none}
button,input,select,textarea{font-family:inherit;color:inherit}
button{cursor:pointer}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}

/* 通用控件质感：细线、小圆角、蓝色主按钮，与 demo 一致 */
button,.btn,input,select,textarea{
  border-radius:var(--r-sm) !important;
}
input,select,textarea{
  background:var(--bg) !important;border:1px solid var(--border-strong) !important;
  color:var(--text) !important;outline:none;
}
input:focus,select:focus,textarea:focus{
  border-color:var(--accent) !important;box-shadow:0 0 0 3px var(--accent-soft) !important;
}
button:not(.btn),.btn{
  border:1px solid var(--border-strong) !important;background:var(--surface-2) !important;
  color:var(--text) !important;min-height:40px;
}
button:hover:not(:disabled),.btn:hover{background:var(--surface-3) !important;border-color:#44506a !important}
:is(button,.btn,[class*="btn-"],[role="button"]):is(
  .primary,.btn-primary,[class*="primary"],[type="submit"],.submit,.accent){
  background:var(--accent) !important;border-color:var(--accent) !important;
  color:var(--on-accent) !important;font-weight:600;
}
:is(button,.btn,[class*="btn-"]):is(.primary,.btn-primary,[class*="primary"],[type="submit"]):hover{
  background:var(--accent-hover) !important;border-color:var(--accent-hover) !important;
}
:is(.card,.panel,[class*="card"],[class*="panel"]){
  background:var(--surface) !important;border:1px solid var(--border) !important;
  border-radius:var(--r-lg) !important;box-shadow:none !important;
}
:is(.tag,.chip,.badge,[class*="tag"],[class*="chip"],[class*="badge"]){
  background:var(--surface-2) !important;border:1px solid var(--border) !important;
  color:var(--muted) !important;border-radius:999px !important;
}
hr,.hr,.divider{height:1px;background:var(--border) !important;border:0 !important}
:is(.muted,[class*="muted"],.subtle,small){color:var(--muted)}
:is(.mono,code,pre,kbd){font-family:var(--mono)}
table{border-collapse:collapse}
th,td{border-bottom:1px solid var(--border) !important}
::-webkit-scrollbar{width:9px;height:9px}
::-webkit-scrollbar-thumb{background:var(--border-strong);border-radius:999px}
::selection{background:var(--accent-soft);color:var(--text)}

/* 手机：单列、触控 ≥44px、零横向溢出 */
@media(max-width:720px){
  button,.btn,input,select,textarea{min-height:44px}
  body,#root{max-width:100vw;overflow-x:hidden}
}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms !important;transition-duration:.01ms !important}}

/* ── 收口段：旧 5 层有大量 html body .xxx !important，用同链更高特异性接管 ── */
html:root body,html:root[data-theme] body,html:root body.page-store,
html:root:has(body.page-store),html:root[data-theme=dark] body{
  background:#0b0d12 !important;background-image:
    radial-gradient(circle at 78% 6%,rgba(91,140,255,.10),transparent 42%),
    radial-gradient(rgba(160,185,240,.13) .7px,transparent .7px) !important;
  background-size:auto,26px 26px !important;
  background-attachment:fixed !important;
  color:#eef1f6 !important;font-family:var(--font) !important;
  -webkit-font-smoothing:antialiased;box-shadow:none !important;backdrop-filter:none !important;
}
html:root body .card,html:root body .pane,html:root body .stat-card,
html:root body .quick,html:root body .yn-panel,html:root body .yn-step,
html:root body .rv-col,html:root body .modal-card,html:root body .modal .box,
html:root body .tablewrap,html:root body .showcase-card,html:root body .st-card,
html:root body .rv-ask,html:root body .site-announcement,html:root body .welcome,
html:root[data-theme=dark] body .card,html:root[data-theme=dark] body .pane,
html:root[data-theme=dark] body .yn-panel,html:root[data-theme=dark] body .modal-card{
  background:#12151c !important;background-image:none !important;
  border:1px solid #262c38 !important;border-radius:14px !important;
  box-shadow:none !important;backdrop-filter:none !important;color:#eef1f6 !important;
}
html:root body .sidebar,html:root body .side-dock,html:root body .topbar,
html:root body .rv-head,html:root[data-theme=dark] body .sidebar{
  background:#0f1219 !important;background-image:none !important;
  border-color:#262c38 !important;box-shadow:none !important;backdrop-filter:none !important;
  color:#eef1f6 !important;
}
html:root body .btn,html:root body button,html:root body .rv-pill,
html:root body .chip,html:root body .tab,html:root body .iconbtn{
  border:1px solid #333b4a !important;border-radius:6px !important;
  background:#171b23 !important;background-image:none !important;
  color:#eef1f6 !important;box-shadow:none !important;backdrop-filter:none !important;
  min-height:40px;
}
html:root body .btn.primary,html:root body button.primary,html:root body .btn-primary,
html:root body .rv-pill.ink,html:root body .zx-nav-cta,html:root body .zx-search-btn,
html:root body .rv-ask-btn,html:root body .home-top .btn.primary,
html:root body button[type=submit],html:root[data-theme=dark] body .btn.primary{
  background:#5b8cff !important;background-image:none !important;
  border-color:#5b8cff !important;color:#08142c !important;
  box-shadow:none !important;font-weight:600;
}
html:root body .btn.primary:hover,html:root body .btn:hover,html:root body button:hover{
  background:#7ba2ff !important;border-color:#7ba2ff !important;color:#08142c !important;
}
html:root body input:not([type=checkbox]):not([type=radio]),
html:root body select,html:root body textarea,html:root body #qName,html:root body #qRoot{
  background:#0b0d12 !important;border:1px solid #333b4a !important;
  border-radius:6px !important;color:#eef1f6 !important;
  box-shadow:none !important;backdrop-filter:none !important;min-height:44px;
}
html:root body input:focus,html:root body select:focus,html:root body textarea:focus{
  border-color:#5b8cff !important;box-shadow:0 0 0 3px rgba(91,140,255,.12) !important;
}
html:root body .side-item.on,html:root body .navlink.on,html:root body .tab.on,
html:root body .tabs .tab.active,html:root body .side-item[aria-current=page]{
  background:rgba(91,140,255,.16) !important;background-image:none !important;
  color:#eef1f6 !important;box-shadow:none !important;
}
html:root body .rv-title:after,html:root body hr,html:root body .yn-rule{
  background:#262c38 !important;background-image:none !important;box-shadow:none !important;
}
html:root body .rv-title em,html:root body .rv-eyebrow,html:root body .rv-sec-no:before,
html:root body .st-badge,html:root body .sc-ico,html:root body .q-ico{
  background-image:none !important;-webkit-text-fill-color:#eef1f6 !important;
  color:#eef1f6 !important;filter:none !important;box-shadow:none !important;
  background-color:rgba(91,140,255,.12) !important;border-color:#262c38 !important;
}
html:root body code,html:root body pre,html:root body kbd,html:root body .mono,
html:root body .rv-term{background:#171b23 !important;border:1px solid #262c38 !important;
  border-radius:6px !important;color:#eef1f6 !important;font-family:var(--mono)}
html:root body .site-announcement,html:root body .yn-panel,html:root body .rv-frame{
  background-color:#12151c !important;border-radius:14px !important;
}
html:root body #bg.tech-cloud-backdrop,html:root body #bg.cloud-fallback{display:none !important}
@media(max-width:720px){html:root body .btn,html:root body button{min-height:44px}}
`;
