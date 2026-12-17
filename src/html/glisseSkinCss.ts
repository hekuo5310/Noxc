/**
 * Z.71 · Glisse 液态玻璃风格层（独立注入层，最后加载，可整体回滚）
 * ──────────────────────────────────────────────────────────────────────
 * 站长给了 https://glisse.kelvinzhang.com/ 作为目标观感，另用 sites-mirror 里
 * yunamo / 乐子Domain 两套工作区实拍做对照。Glisse 的玻璃与「蓝底半透明卡」
 * 的差别是三件事：
 *
 *   ① 面 —— 中性灰玻璃（~55% 不透明）+ 大半径模糊，底下的颜色是「透」出来的，
 *           不是被染色；亮边在顶面（1px 白 34%），底面压暗，侧壁只留一圈细光。
 *   ② 形 —— 圆角更大（卡片 24、瓦片 22、胶囊 999），控件一律做成药丸，
 *           输入框 14，头部换回无衬线粗体（标题收紧字距），去掉衬线体。
 *   ③ 底 —— 玻璃要「有东西可折」：深色页底铺四团缓慢漂移的极光（蓝 / 紫 /
 *           青 / 玫），低透明度。既有星空 / 点阵仍在，只是底下多了色温变化。
 *
 * 实现口径（吸取 Z.68 三次假绿的教训）：
 *   · 只改材质 / 圆角 / 字号字重 / 光效，不动任何布局、定位、display、间距；
 *   · 既有 lgs 玻璃层通过覆盖 --lgs-* 令牌整体换材质，不为每个组件重写规则；
 *   · backdrop-filter 只挂大面（侧栏 / 顶栏 / 弹窗 / 面包屑），卡片一律不挂
 *     （每屏 2–3 个，和 Z.39 的性能红线一致）；
 *   · 动效默认关闭口径不绕过：html[data-motion="paused"] 时极光不漂。
 *
 * 回滚：删掉 main.tsx 里 noxc-glisse-skin 的注入段与 #gl-aurora 节点即可。
 */
export const glisseSkinCss = String.raw`
/* ───────────────────────── 0 · 极光底（给玻璃可折的东西） ───────────────────────── */
/* 性能口径（实测：4 个 70px blur 大圆 + will-change 会把 WebView 的 GPU 进程
   打到黑屏/卡死）：极光只用软衰减径向渐变，零 filter、零 will-change、
   负 z-index 垫在内容之下；默认动效关闭时完全静止（零持续合成）。 */
#gl-aurora {
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  overflow: hidden;
}
#gl-aurora > i {
  position: absolute;
  display: block;
  border-radius: 50%;
}
#gl-aurora > i:nth-child(1) {
  left: -14vw; top: -22vh; width: 64vw; height: 64vh;
  background: radial-gradient(closest-side, rgba(64, 118, 255, .44) 0%, rgba(64, 118, 255, .22) 38%, rgba(64, 118, 255, 0) 74%);
}
#gl-aurora > i:nth-child(2) {
  right: -18vw; top: -16vh; width: 58vw; height: 58vh;
  background: radial-gradient(closest-side, rgba(146, 88, 255, .36) 0%, rgba(146, 88, 255, .18) 38%, rgba(146, 88, 255, 0) 74%);
}
#gl-aurora > i:nth-child(3) {
  right: -12vw; bottom: -26vh; width: 60vw; height: 60vh;
  background: radial-gradient(closest-side, rgba(0, 168, 224, .30) 0%, rgba(0, 168, 224, .14) 38%, rgba(0, 168, 224, 0) 74%);
}
#gl-aurora > i:nth-child(4) {
  left: -16vw; bottom: -24vh; width: 54vw; height: 54vh;
  background: radial-gradient(closest-side, rgba(255, 92, 162, .22) 0%, rgba(255, 92, 162, .10) 38%, rgba(255, 92, 162, 0) 74%);
}
/* 只有用户显式恢复动效时才漂；默认 paused / 系统减动效：完全静止 */
html:not([data-motion="paused"]) #gl-aurora > i:nth-child(1) { animation: gl-fl-a 34s ease-in-out infinite alternate; }
html:not([data-motion="paused"]) #gl-aurora > i:nth-child(2) { animation: gl-fl-b 42s ease-in-out infinite alternate; }
html:not([data-motion="paused"]) #gl-aurora > i:nth-child(3) { animation: gl-fl-c 38s ease-in-out infinite alternate; }
html:not([data-motion="paused"]) #gl-aurora > i:nth-child(4) { animation: gl-fl-d 46s ease-in-out infinite alternate; }
@keyframes gl-fl-a { from { transform: translate3d(0, 0, 0) scale(1); } to { transform: translate3d(5vw, 4vh, 0) scale(1.10); } }
@keyframes gl-fl-b { from { transform: translate3d(0, 0, 0) scale(1.04); } to { transform: translate3d(-4vw, 5vh, 0) scale(.95); } }
@keyframes gl-fl-c { from { transform: translate3d(0, 0, 0) scale(.97); } to { transform: translate3d(-5vw, -4vh, 0) scale(1.08); } }
@keyframes gl-fl-d { from { transform: translate3d(0, 0, 0) scale(1.03); } to { transform: translate3d(4vw, -3vh, 0) scale(.95); } }

/* ───────────────────────── 1 · Glisse 令牌（暗色锁定口径） ───────────────────────── */
html[data-theme="dark"] body,
html body {
  --gl-edge: rgba(255, 255, 255, .14);
  --gl-edge-hi: rgba(255, 255, 255, .34);
  --gl-base: rgba(34, 38, 48, .50);
  --gl-r-card: 24px;
  --gl-r-tile: 22px;
  --gl-r-ctl: 14px;
  --gl-r-pill: 999px;
  --gl-sh: 0 26px 52px -28px rgba(0, 0, 0, .88), 0 6px 18px -12px rgba(0, 0, 0, .55);
  --gl-rim: inset 0 1px 0 rgba(255, 255, 255, .30), inset 0 0 0 1px rgba(255, 255, 255, .05), inset 0 -1px 0 rgba(0, 0, 0, .38);

  /* 既有 lgs 材质层的五个令牌整体换材质 —— 卡片 / 导航 / 表格 / 弹窗 / 输入一次生效 */
  --lgs-fill:
    linear-gradient(112deg, rgba(255, 255, 255, 0) 28%, rgba(255, 255, 255, .11) 46%, rgba(255, 255, 255, 0) 62%),
    linear-gradient(158deg, rgba(150, 160, 178, .26) 0%, rgba(78, 86, 102, .34) 42%, rgba(36, 40, 52, .50) 100%);
  --lgs-fill-nav:
    linear-gradient(112deg, rgba(255, 255, 255, 0) 30%, rgba(255, 255, 255, .12) 48%, rgba(255, 255, 255, 0) 64%),
    linear-gradient(160deg, rgba(150, 160, 178, .30) 0%, rgba(70, 78, 92, .40) 48%, rgba(30, 34, 44, .58) 100%);
  --lgs-fill-sunk:
    linear-gradient(180deg, rgba(255, 255, 255, .07) 0%, rgba(255, 255, 255, .025) 100%);
  --lgs-edge: rgba(255, 255, 255, .15);
  --lgs-edge-2: rgba(255, 255, 255, .08);
  --lgs-ink: #f2f6ff;
  --lgs-rim:
    inset 0 1px 0 rgba(255, 255, 255, .32),
    inset 0 2px 1px -1px rgba(255, 255, 255, .16),
    inset 1px 0 0 rgba(255, 255, 255, .10),
    inset -1px 0 0 rgba(255, 255, 255, .10),
    inset 0 0 0 1px rgba(255, 255, 255, .05),
    inset 0 -1px 0 rgba(0, 0, 0, .40);
  --lgs-sh: 0 26px 52px -28px rgba(0, 0, 0, .88), 0 6px 18px -12px rgba(0, 0, 0, .50);
  --lgs-sh-hover: 0 32px 60px -30px rgba(0, 0, 0, .92), 0 8px 22px -14px rgba(0, 0, 0, .55);
  --lgs-sheen: radial-gradient(130% 86% at 6% -22%, rgba(255, 255, 255, .18) 0%, rgba(255, 255, 255, 0) 56%);
  --lgs-row-hover: rgba(255, 255, 255, .055);
  --lgs-blur: blur(22px) saturate(180%) brightness(1.05);
  --lgs-blur-nav: blur(28px) saturate(172%) brightness(1.04);
}

/* ───────────────────────── 2 · 形：更大的圆角 ───────────────────────── */
html body .stat-card,
html body .card,
html body .pane,
html body .my-card,
html body .td-card,
html body .tablewrap,
html body .yn-panel,
html body .showcase-card,
html body .modal-card,
html body .reg-card {
  border-radius: var(--gl-r-card) !important;
}
html body .quick,
html body .td-tile,
html body .feok-admin-stage .tile {
  border-radius: var(--gl-r-tile) !important;
}
html body .td-crumbbar,
html body .td-toolbar,
html body .alert,
html body .notice {
  border-radius: 18px !important;
}

/* ───────────────────────── 3 · 侧栏 / 顶栏：真玻璃（每屏 2–3 个 blur） ──────── */
html body .sidebar,
html body .side-in,
html body .side-dock {
  background-color: rgba(26, 30, 40, .52) !important;
  background-image:
    linear-gradient(180deg, rgba(255, 255, 255, .09) 0%, rgba(255, 255, 255, .02) 26%, rgba(255, 255, 255, 0) 60%),
    linear-gradient(90deg, rgba(255, 255, 255, 0) 86%, rgba(255, 255, 255, .05) 100%) !important;
  border-right: 1px solid rgba(255, 255, 255, .10) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .16), inset -1px 0 0 rgba(255, 255, 255, .04),
    16px 0 44px -34px rgba(0, 0, 0, .9) !important;
  -webkit-backdrop-filter: blur(28px) saturate(170%) brightness(1.04) !important;
  backdrop-filter: blur(28px) saturate(170%) brightness(1.04) !important;
}
html body .topbar,
html body .topbar-in {
  background-color: rgba(26, 30, 40, .50) !important;
  background-image:
    linear-gradient(180deg, rgba(255, 255, 255, .10) 0%, rgba(255, 255, 255, 0) 70%) !important;
  border: 1px solid rgba(255, 255, 255, .12) !important;
  border-radius: var(--gl-r-pill) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .26), 0 18px 40px -26px rgba(0, 0, 0, .85) !important;
  -webkit-backdrop-filter: blur(28px) saturate(170%) !important;
  backdrop-filter: blur(28px) saturate(170%) !important;
}

/* 侧栏分组标题 / 导航项：药丸高光片 */
html body .sidebar .side-gtitle {
  color: rgba(214, 226, 248, .62) !important;
  letter-spacing: .14em !important;
}
html body .sidebar .side-item,
html body .side-dock .side-item {
  border-radius: var(--gl-r-pill) !important;
  color: rgba(226, 236, 255, .82) !important;
  transition: background-color .18s ease, color .18s ease, box-shadow .18s ease !important;
}
html body .sidebar .side-item:hover,
html body .side-dock .side-item:hover {
  background: rgba(255, 255, 255, .07) !important;
  color: #fff !important;
  transform: none !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .12) !important;
}
html body .sidebar .side-item.on,
html body .side-dock .side-item.on,
html body .sidebar .side-item[aria-current="page"] {
  background-color: rgba(255, 255, 255, .10) !important;
  background-image: linear-gradient(180deg, rgba(255, 255, 255, .22) 0%, rgba(255, 255, 255, .05) 52%, rgba(255, 255, 255, .02) 100%) !important;
  border: 1px solid rgba(255, 255, 255, .26) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .45), 0 10px 22px -14px rgba(0, 0, 0, .7) !important;
  color: #fff !important;
}

/* ───────────────────────── 4 · 按钮：Glisse 药丸 ───────────────────────── */
html body .btn,
html body .ws-ghost,
html body .btn-sm,
html body .op-btn,
html body .np-btn,
html body .ak-btn {
  border-radius: var(--gl-r-pill) !important;
  background-color: rgba(255, 255, 255, .05) !important;
  background-image: linear-gradient(180deg, rgba(255, 255, 255, .15) 0%, rgba(255, 255, 255, .02) 58%, rgba(255, 255, 255, 0) 100%) !important;
  border: 1px solid rgba(255, 255, 255, .16) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .28), 0 10px 22px -16px rgba(0, 0, 0, .8) !important;
  color: #eef4ff !important;
}
html body .btn:hover,
html body .ws-ghost:hover {
  background-color: rgba(255, 255, 255, .10) !important;
  border-color: rgba(255, 255, 255, .28) !important;
}
html body .btn.primary,
html body .ws-primary,
html body .btn.ink,
html body input[type="submit"] {
  border-radius: var(--gl-r-pill) !important;
  background-color: transparent !important;
  background-image:
    linear-gradient(180deg, rgba(255, 255, 255, .38) 0%, rgba(255, 255, 255, .06) 46%, rgba(255, 255, 255, .02) 100%),
    linear-gradient(135deg, #6aa2ff 0%, #3f78f0 52%, #3566d8 100%) !important;
  border: 1px solid rgba(255, 255, 255, .34) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .55), 0 14px 30px -14px rgba(64, 128, 255, .70) !important;
  color: #fff !important;
}
html body .btn.primary:hover,
html body .ws-primary:hover {
  background-image:
    linear-gradient(180deg, rgba(255, 255, 255, .46) 0%, rgba(255, 255, 255, .08) 46%, rgba(255, 255, 255, .03) 100%),
    linear-gradient(135deg, #78adff 0%, #4a83f5 52%, #3d70e2 100%) !important;
}
html body .btn:active,
html body .ws-primary:active { transform: scale(.97) !important; }

/* ───────────────────────── 5 · 输入框 / 选择器：玻璃槽 ───────────────────────── */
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
  border-radius: var(--gl-r-ctl) !important;
  background-color: rgba(255, 255, 255, .045) !important;
  border: 1px solid rgba(255, 255, 255, .12) !important;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, .38), inset 0 0 0 1px rgba(255, 255, 255, .025) !important;
  color: #eef4ff !important;
}
html body .input:focus,
html body .field input:focus,
html body .field select:focus,
html body .td-field input:focus,
html body select:focus,
html body textarea:focus,
html body input:focus-visible {
  border-color: rgba(150, 190, 255, .60) !important;
  box-shadow: 0 0 0 4px rgba(110, 160, 255, .16), inset 0 1px 2px rgba(0, 0, 0, .38) !important;
  outline: none !important;
}
html body ::placeholder { color: rgba(206, 220, 244, .42) !important; }

/* ───────────────────────── 6 · 表格：玻璃壳 + 发丝线 ───────────────────────── */
html body .tablewrap {
  background-color: rgba(22, 26, 36, .42) !important;
  overflow: hidden;
}
html body .tablewrap thead th,
html body table thead th {
  background-image: none !important;
  background-color: rgba(255, 255, 255, .045) !important;
  color: rgba(212, 226, 250, .72) !important;
  font-weight: 600 !important;
  letter-spacing: .04em !important;
  text-shadow: none !important;
  border-bottom: 1px solid rgba(255, 255, 255, .08) !important;
}
html body .tablewrap tbody td,
html body table tbody td {
  border-bottom: 1px solid rgba(255, 255, 255, .06) !important;
  color: #e6eeff !important;
}
html body .tablewrap tbody tr:last-child td { border-bottom: none !important; }
html body .tablewrap tbody tr:hover td {
  background: rgba(255, 255, 255, .05) !important;
}

/* ───────────────────────── 7 · 排版：无衬线粗体标题 ───────────────────────── */
html body .w-hi,
html body .td-pagehead h1,
html body .wrap h1,
html body .td-cardhead h2,
html body .page-head h1,
html body .td-wrap h1 {
  font-family: -apple-system, "SF Pro Display", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif !important;
  font-weight: 800 !important;
  letter-spacing: -.022em !important;
  text-shadow: 0 1px 0 rgba(255, 255, 255, .05);
}
html body .w-sub,
html body .td-cardhint {
  color: rgba(196, 212, 240, .66) !important;
}

/* ───────────────────────── 8 · 零碎：选中 / 滚动条 / 徽标 ───────────────────────── */
html body ::selection { background: rgba(120, 170, 255, .34); color: #fff; }
html body ::-webkit-scrollbar { width: 10px; height: 10px; }
html body ::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, .14);
  border-radius: 999px;
  border: 2px solid transparent;
  background-clip: padding-box;
}
html body ::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, .24); background-clip: padding-box; }
html body .badge {
  border-radius: 999px !important;
  background-color: rgba(255, 255, 255, .07) !important;
  border: 1px solid rgba(255, 255, 255, .12) !important;
}

/* ───────────── 9 · 工作区（.feok-nav-content[data-workspace]）专项 ─────────────
   桌面（Z.64）与手机（Z.62）两套工作区层把卡片写成了实色 rgba(14,20,35,.72)
   的 !important 规则，而且选择器带 data-workspace 前缀，单靠 --lgs-* 令牌够不着。
   这里用同等前缀 + 后加载把材质换回 Glisse 玻璃（形状 / 布局 / 间距一字不动）。 */
html body .feok-nav-content[data-workspace] .stat-card,
html body .feok-nav-content[data-workspace] .card,
html body .feok-nav-content[data-workspace] .quick,
html body .feok-nav-content[data-workspace] .td-card,
html body .feok-nav-content[data-workspace] .tablewrap,
html body .feok-nav-content[data-workspace] .modal-card {
  background-color: rgba(34, 39, 52, .44) !important;
  background-image:
    linear-gradient(118deg, rgba(255, 255, 255, 0) 26%, rgba(255, 255, 255, .10) 45%, rgba(255, 255, 255, 0) 62%),
    linear-gradient(158deg, rgba(170, 180, 200, .22) 0%, rgba(82, 90, 108, .30) 42%, rgba(30, 34, 46, .46) 100%) !important;
  border: 1px solid rgba(255, 255, 255, .15) !important;
  box-shadow: var(--gl-rim), var(--gl-sh) !important;
  border-radius: var(--gl-r-card) !important;
  color: #f2f6ff !important;
  transition: transform .22s cubic-bezier(.2, 0, 0, 1), box-shadow .22s ease, border-color .22s ease !important;
}
html body .feok-nav-content[data-workspace] .stat-card:hover,
html body .feok-nav-content[data-workspace] .quick:hover,
html body .feok-nav-content[data-workspace] .card:hover {
  transform: translateY(-2px) !important;
  border-color: rgba(255, 255, 255, .28) !important;
  box-shadow: var(--gl-rim), 0 34px 64px -30px rgba(0, 0, 0, .92), 0 0 0 1px rgba(150, 190, 255, .10) !important;
}
/* 图标片：小玻璃胶囊 */
html body .feok-nav-content[data-workspace] .stat-card .sc-ico,
html body .feok-nav-content[data-workspace] .quick .q-ico {
  border-radius: 16px !important;
  background-color: rgba(255, 255, 255, .06) !important;
  background-image: linear-gradient(180deg, rgba(255, 255, 255, .16) 0%, rgba(255, 255, 255, .02) 100%) !important;
  border: 1px solid rgba(255, 255, 255, .14) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .30) !important;
}
/* 面包屑条：悬浮玻璃条 */
html body .feok-nav-content[data-workspace] .td-crumbbar {
  background: rgba(20, 24, 34, .50) !important;
  border-bottom: 1px solid rgba(255, 255, 255, .08) !important;
  -webkit-backdrop-filter: blur(24px) saturate(170%) !important;
  backdrop-filter: blur(24px) saturate(170%) !important;
}
/* 页头大标题 → 无衬线粗体（Glisse 没有衬线标题） */
html body .feok-nav-content[data-workspace] .welcome .w-hi {
  font-family: -apple-system, "SF Pro Display", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif !important;
  font-weight: 800 !important;
  letter-spacing: -.03em !important;
}
/* 右上双按钮：药丸 */
html body .feok-nav-content[data-workspace] .ws-page-actions a {
  border-radius: var(--gl-r-pill) !important;
}
html body .feok-nav-content[data-workspace] .ws-page-actions .ws-ghost {
  background: rgba(255, 255, 255, .06) !important;
  background-image: linear-gradient(180deg, rgba(255, 255, 255, .14), rgba(255, 255, 255, .02)) !important;
  border: 1px solid rgba(255, 255, 255, .16) !important;
  color: #eef4ff !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .26), 0 10px 22px -16px rgba(0, 0, 0, .8) !important;
}
html body .feok-nav-content[data-workspace] .ws-page-actions .ws-primary {
  background-color: transparent !important;
  background-image:
    linear-gradient(180deg, rgba(255, 255, 255, .38), rgba(255, 255, 255, .05) 48%, rgba(255, 255, 255, .02)),
    linear-gradient(135deg, #6aa2ff 0%, #3f78f0 55%, #3566d8 100%) !important;
  border: 1px solid rgba(255, 255, 255, .34) !important;
  color: #fff !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .55), 0 14px 30px -14px rgba(64, 128, 255, .70) !important;
}
/* 输入控件：玻璃槽 */
html body .feok-nav-content[data-workspace] :is(input, select, textarea) {
  border-radius: var(--gl-r-ctl) !important;
  background-color: rgba(255, 255, 255, .045) !important;
  background-image: none !important;
  border: 1px solid rgba(255, 255, 255, .12) !important;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, .38), inset 0 0 0 1px rgba(255, 255, 255, .025) !important;
  color: #eef4ff !important;
}
html body .feok-nav-content[data-workspace] :is(input, select, textarea):focus {
  border-color: rgba(150, 190, 255, .60) !important;
  box-shadow: 0 0 0 4px rgba(110, 160, 255, .16), inset 0 1px 2px rgba(0, 0, 0, .38) !important;
  outline: none !important;
}
/* 表格壳：半透明玻璃 + 发丝线 */
html body .feok-nav-content[data-workspace] .tablewrap thead th {
  background-color: rgba(255, 255, 255, .045) !important;
  background-image: none !important;
  color: rgba(212, 226, 250, .72) !important;
  border-bottom: 1px solid rgba(255, 255, 255, .08) !important;
}

/* ───────── 10 · 对齐 yunamo 控制台：提示条 / 状态圆点 / 域名行 ─────────
   参考 zip 里 yunamo console/domains.html 与 domains-register.html：
   提示条是半透明着色片而不是亮蓝实底（旧样式白字压浅蓝，读不清）；
   表格里状态是「圆点 + 文字」而不是胶囊；域名用品牌色等宽；操作是文字链接。 */
html body .reg-notice {
  border-radius: 18px !important;
  padding: 13px 20px !important;
  font-weight: 600 !important;
  text-align: left !important;
}
html body .reg-notice.blue {
  background: rgba(96, 148, 255, .13) !important;
  border: 1px solid rgba(120, 170, 255, .32) !important;
  color: #dbe8ff !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .10) !important;
}
html body .reg-notice.gray {
  background: rgba(255, 255, 255, .045) !important;
  border: 1px solid rgba(255, 255, 255, .10) !important;
  color: #bccbe6 !important;
  box-shadow: none !important;
}
html body .reg-notice.blue b { border-color: currentColor !important; color: inherit !important; }

/* 状态 → 圆点 + 文字（只作用于表格，卡片 / 详情页的徽标不动） */
html body .tablewrap .badge {
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
  padding: 0 !important;
  display: inline-flex !important;
  align-items: center;
  gap: 8px;
  font-weight: 600 !important;
  letter-spacing: .01em;
  font-size: 13.5px !important;
}
html body .tablewrap .badge::before {
  content: "";
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 10px currentColor;
  flex: none;
}
/* 域名：品牌色等宽（yunamo 的 mint mono 槽位） */
html body .tablewrap .fqdn,
html body .tablewrap td .fqdn {
  color: var(--zx-blue) !important;
  font-weight: 600 !important;
  letter-spacing: -.01em;
}
/* 域名列表最后一列：「管理 ›」文字链接 */
html body .tablewrap #list td.right .btn {
  background: transparent !important;
  background-image: none !important;
  border: 0 !important;
  box-shadow: none !important;
  color: var(--zx-blue) !important;
  padding: 0 4px !important;
  min-height: 0 !important;
  height: auto !important;
  width: auto !important;
  font-weight: 600 !important;
  border-radius: 8px !important;
}
html body .tablewrap #list td.right .btn::after { content: " ›"; }
html body .tablewrap #list td.right .btn:hover {
  background: rgba(168, 199, 250, .10) !important;
  color: #d6e5ff !important;
}

/* ───────── 11 · /admin 按 yunamo admin-domains 重排（Z.72） ─────────
   mountFeokAdminPortal 把节点搬成 yunamo 的顺序：面包屑 → 页头 → 五张状态卡
   → 平台数据 → 经典标签条 → 搜索+表格面板 → 平台概览 / 模块瓦片。
   这里只给新外壳（页头 / 面板 / 搜索框）与搬进面板里的块上材质。 */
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
  font-size: 13px;
  font-weight: 700;
  letter-spacing: .08em;
  color: var(--zx-blue, #a8c7fa);
}
html body .feok-admin-stage .gl-admin-head h1 {
  margin: 0 0 8px !important;
  font-family: -apple-system, "SF Pro Display", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", system-ui, sans-serif !important;
  font-size: clamp(26px, 2.6vw, 34px) !important;
  font-weight: 800 !important;
  letter-spacing: -.03em !important;
  line-height: 1.15 !important;
  color: #f2f6ff !important;
}
html body .feok-admin-stage .gl-admin-head .sub {
  margin: 0 !important;
  font-size: 14.5px !important;
  color: rgba(198, 212, 238, .62) !important;
}
html body .feok-admin-stage .gl-admin-ghost {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 18px;
  border-radius: 999px;
  font-size: 13.5px;
  font-weight: 600;
  text-decoration: none !important;
  color: #eef4ff;
  background-color: rgba(255, 255, 255, .05);
  background-image: linear-gradient(180deg, rgba(255, 255, 255, .14), rgba(255, 255, 255, .02) 60%, rgba(255, 255, 255, 0));
  border: 1px solid rgba(255, 255, 255, .16);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .26), 0 10px 22px -16px rgba(0, 0, 0, .8);
  transition: background-color .18s ease, border-color .18s ease;
}
html body .feok-admin-stage .gl-admin-ghost:hover {
  background-color: rgba(255, 255, 255, .10);
  border-color: rgba(255, 255, 255, .28);
  color: #fff;
}
html body .feok-admin-stage #stats { margin: 0 0 22px !important; }

/* 搜索 + 标签 + 表格 的大面板（yunamo 的 .y-panel） */
html body .feok-admin-stage .gl-admin-panel {
  margin: 0 0 28px;
  border-radius: 24px;
  background-color: rgba(34, 39, 52, .44);
  background-image:
    linear-gradient(118deg, rgba(255, 255, 255, 0) 26%, rgba(255, 255, 255, .08) 45%, rgba(255, 255, 255, 0) 62%),
    linear-gradient(158deg, rgba(170, 180, 200, .20) 0%, rgba(82, 90, 108, .26) 42%, rgba(30, 34, 46, .42) 100%);
  border: 1px solid rgba(255, 255, 255, .15);
  box-shadow: var(--gl-rim), var(--gl-sh);
  overflow: hidden;
}
html body .feok-admin-stage .gl-admin-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 22px;
  border-bottom: 1px solid rgba(255, 255, 255, .07);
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
  color: rgba(196, 212, 240, .55);
  pointer-events: none;
}
html body .feok-admin-stage .gl-admin-search input {
  display: block;
  width: 100% !important;
  height: 40px !important;
  min-height: 0 !important;
  padding: 0 14px 0 38px !important;
  border-radius: 14px !important;
  background-color: rgba(255, 255, 255, .045) !important;
  background-image: none !important;
  border: 1px solid rgba(255, 255, 255, .12) !important;
  color: #eef4ff !important;
  font-size: 14px !important;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, .38) !important;
}
html body .feok-admin-stage .gl-admin-search input:focus {
  border-color: rgba(150, 190, 255, .60) !important;
  box-shadow: 0 0 0 4px rgba(110, 160, 255, .16), inset 0 1px 2px rgba(0, 0, 0, .38) !important;
  outline: none !important;
}
html body .feok-admin-stage .gl-admin-count {
  font-size: 12px;
  color: rgba(196, 212, 240, .6);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
html body .feok-admin-stage .gl-admin-panel .tabs {
  margin: 0 !important;
  padding: 14px 20px 12px !important;
  border-radius: 0 !important;
  border: 0 !important;
  border-bottom: 1px solid rgba(255, 255, 255, .06) !important;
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
`;
