/**
 * Z.64 · 电脑 / iPad 工作区界面（独立注入层，可整体回滚）
 *
 * 站长给了 yunamo.com 工作区在 iPad 横屏下的整套实机截图（控制台 / 域名
 * 管理 / 订单 / 余额 / 优惠券 / 邀请），要求「做成电脑和 ipad 的界面，手机
 * 则按之前那样」。所以这一层**只在 >= 1024px** 作用于
 * .feok-nav-content[data-workspace]，与 Z.62 手机层（< 1024px）零重叠：
 * 手机端一字不改，仍是固定顶栏 + 大标题 + 单列大卡 + 表格转行卡。
 *
 * 形状语言照截图：左侧固定侧栏右边的宽幅内容区、顶部面包屑条、
 * kicker + 大标题 + 灰说明 + 右上动作按钮、四列统计大卡、22px 圆角细边卡、
 * 搜索/来源/状态三件套筛选器、紧凑表格（操作列只有「管理 ›」）、
 * 四列 88px 图标快捷卡。配色仍走本站蓝（--zx-*），不换对方青绿。
 *
 * 删掉 main.tsx 的注入段即可回到上一版桌面内页。
 */
export const desktopWorkspaceCss = String.raw`
@media (min-width: 1024px) {
  html body .feok-nav-content[data-workspace] {
    background: var(--zx-paper, #080b14);
    min-height: 100vh;
  }
  html body .feok-nav-content[data-workspace] .main {
    padding: 0 !important;
    background: transparent !important;
  }
  html body .feok-nav-content[data-workspace] .main-in,
  html body .feok-nav-content[data-workspace] .main-in > .wrap {
    max-width: none !important;
    margin-inline: 0 !important;
  }

  /* ── 顶部面包屑条：工作区 / 当前页，粘性细边 ─────────────────────── */
  html body .feok-nav-content[data-workspace] .td-crumbbar {
    position: sticky;
    top: 0;
    z-index: 5;
    display: flex !important;
    align-items: center;
    min-height: 62px;
    padding: 0 clamp(24px, 3vw, 44px) !important;
    margin: 0 !important;
    border: 0 !important;
    border-bottom: 1px solid rgba(131, 181, 255, .14) !important;
    background: rgba(8, 11, 20, .88) !important;
    -webkit-backdrop-filter: blur(10px);
    backdrop-filter: blur(10px);
  }
  html body .feok-nav-content[data-workspace] .td-crumbbar .td-crumb {
    font-size: 13px;
    color: rgba(232, 238, 251, .58);
    letter-spacing: .01em;
  }
  html body .feok-nav-content[data-workspace] .td-crumbbar .td-crumb span { opacity: .45; margin-inline: 8px; }
  html body .feok-nav-content[data-workspace] .td-crumbbar .td-crumb b { color: #e8eefb; font-weight: 600; }

  /* ── 内容区：宽幅 + 统一左右留白 ─────────────────────────────────── */
  html body .feok-nav-content[data-workspace] .wrap {
    position: relative;
    max-width: 1480px !important;
    margin-inline: auto !important;
    padding: 34px clamp(24px, 3vw, 44px) 64px !important;
  }

  /* ── 页头：kicker / 大标题 / 灰说明 / 右上动作按钮 ────────────────── */
  html body .feok-nav-content[data-workspace] .welcome {
    display: block !important;
    padding: 6px 0 26px !important;
    margin: 0 !important;
    border: 0 !important;
    background: transparent !important;
    box-shadow: none !important;
  }
  html body .feok-nav-content[data-workspace] .welcome::before {
    content: var(--ws-kicker, '概览');
    display: block;
    margin-bottom: 10px;
    color: var(--zx-blue, #83b5ff);
    font-size: 13px;
    font-weight: 700;
    letter-spacing: .06em;
  }
  html body .feok-nav-content[data-workspace] .welcome .w-av { display: none !important; }
  /* 截图里页头只有一颗右上主按钮，旧的工具行收起（手机层早就这样） */
  html body .feok-nav-content[data-workspace] .welcome > .row { display: none !important; }
  html body .feok-nav-content[data-workspace] .welcome .w-hi {
    font-size: clamp(30px, 3vw, 40px) !important;
    line-height: 1.2 !important;
    font-weight: 700 !important;
    letter-spacing: -.03em;
    color: #e8eefb !important;
  }
  html body .feok-nav-content[data-workspace] .welcome .w-sub,
  html body .feok-nav-content[data-workspace] .welcome .w-txt > small {
    margin-top: 10px !important;
    font-size: 15px !important;
    color: rgba(232, 238, 251, .55) !important;
  }
  html body .feok-nav-content[data-workspace] .ws-page-actions {
    position: absolute;
    top: 96px;               /* 落在面包屑条之下、与大标题齐平 */
    right: clamp(24px, 3vw, 44px);
    display: flex;
    gap: 10px;
    align-items: center;
    z-index: 6;
  }
  html body .feok-nav-content[data-workspace] .ws-page-actions a {
    min-height: 44px;
    padding: 0 18px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 12px !important;
    font-size: 14px;
    font-weight: 600;
    text-decoration: none !important;
    white-space: nowrap;
  }
  html body .feok-nav-content[data-workspace] .ws-page-actions .ws-ghost {
    border: 1px solid rgba(131, 181, 255, .28);
    color: #dbe7ff;
    background: rgba(14, 20, 35, .7);
  }
  html body .feok-nav-content[data-workspace] .ws-page-actions .ws-primary {
    border: 1px solid transparent;
    color: #071b39;
    background: var(--zx-blue, #83b5ff);
  }

  /* ── 四列统计大卡 ────────────────────────────────────────────────── */
  html body .feok-nav-content[data-workspace] .stat-row {
    display: grid !important;
    grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
    gap: 16px !important;
    margin: 0 0 26px !important;
  }
  html body .feok-nav-content[data-workspace] .stat-card {
    display: flex !important;
    align-items: flex-start;
    gap: 16px;
    min-height: 154px;
    padding: 24px !important;
    border: 1px solid rgba(131, 181, 255, .14) !important;
    border-radius: 22px !important;
    background: rgba(14, 20, 35, .72) !important;
    box-shadow: none !important;
  }
  html body .feok-nav-content[data-workspace] .stat-card .sc-ico {
    width: 46px; height: 46px; flex: none;
    display: grid; place-items: center;
    border-radius: 13px;
    background: rgba(131, 181, 255, .10);
  }
  html body .feok-nav-content[data-workspace] .stat-card .sc-ico svg { width: 22px; height: 22px; }
  html body .feok-nav-content[data-workspace] .stat-card .sc-num {
    font-size: 34px !important;
    line-height: 1.1;
    font-weight: 700;
    color: #e8eefb;
  }
  html body .feok-nav-content[data-workspace] .stat-card .sc-lbl {
    margin-top: 8px !important;
    font-size: 13px;
    color: rgba(232, 238, 251, .52);
  }

  /* ── 通用大圆角卡片 ──────────────────────────────────────────────── */
  html body .feok-nav-content[data-workspace] .card {
    border: 1px solid rgba(131, 181, 255, .14) !important;
    border-radius: 22px !important;
    background: rgba(14, 20, 35, .72) !important;
    padding: 26px 28px !important;
    margin-bottom: 22px !important;
    box-shadow: none !important;
  }
  html body .feok-nav-content[data-workspace] .card h2,
  html body .feok-nav-content[data-workspace] .card h3 { font-size: 19px; font-weight: 700; color: #e8eefb; }
  html body .feok-nav-content[data-workspace] .card .hint,
  html body .feok-nav-content[data-workspace] .card .sub { color: rgba(232, 238, 251, .55); }
  html body .feok-nav-content[data-workspace] .td-cardhead {
    display: flex; align-items: center; justify-content: space-between;
    gap: 12px; margin-bottom: 18px;
  }
  html body .feok-nav-content[data-workspace] .td-cardhint { font-size: 11px; letter-spacing: .08em; color: rgba(232, 238, 251, .35); }

  /* ── 筛选器：搜索 / 全部来源 / 全部状态 + 计数 ────────────────────── */
  html body .feok-nav-content[data-workspace] .td-toolbar {
    display: flex !important;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    margin-bottom: 18px;
  }
  html body .feok-nav-content[data-workspace] .td-toolbar .td-field {
    display: flex; align-items: center; gap: 8px;
    min-width: 210px; max-width: 420px; flex: 1 1 260px !important;
    padding: 0 14px;
    border: 1px solid rgba(131, 181, 255, .18);
    border-radius: 12px;
    background: rgba(8, 11, 20, .6);
  }
  html body .feok-nav-content[data-workspace] .td-toolbar label { display: none; }
  html body .feok-nav-content[data-workspace] .td-toolbar input {
    flex: 1; min-width: 0; height: 44px;
    border: 0 !important; background: transparent !important;
    color: #e8eefb; font-size: 14px;
  }
  html body .feok-nav-content[data-workspace] .td-toolbar select {
    width: auto !important;
    flex: none !important;
    height: 44px; min-width: 132px;
    padding: 0 12px;
    border: 1px solid rgba(131, 181, 255, .18) !important;
    border-radius: 12px !important;
    background: rgba(8, 11, 20, .6) !important;
    color: #e8eefb !important;
    font-size: 13px;
  }
  html body .feok-nav-content[data-workspace] .td-toolbar .td-count {
    margin-left: auto;
    font-size: 13px;
    color: rgba(232, 238, 251, .5);
    white-space: nowrap;
  }
  html body .feok-nav-content[data-workspace] .td-toolbar > a.btn.sm.ghost { display: none !important; }

  /* ── 表格：紧凑行 + 细线 + 蓝色「管理 ›」 ───────────────────────── */
  html body .feok-nav-content[data-workspace] .tablewrap {
    border: 0 !important;
    background: transparent !important;
    overflow-x: auto;
  }
  html body .feok-nav-content[data-workspace] table { min-width: 760px; border-collapse: collapse; }
  html body .feok-nav-content[data-workspace] thead th {
    padding: 14px 12px;
    border-bottom: 1px solid rgba(131, 181, 255, .14);
    font-size: 12px; font-weight: 500; text-align: left;
    color: rgba(232, 238, 251, .45);
  }
  html body .feok-nav-content[data-workspace] tbody td {
    padding: 20px 12px;
    border-bottom: 1px solid rgba(131, 181, 255, .09);
    font-size: 14px;
    color: #dbe4f5;
  }
  html body .feok-nav-content[data-workspace] tbody tr:last-child td { border-bottom: 0; }
  html body .feok-nav-content[data-workspace] tbody .fqdn { color: #83b5ff; font-weight: 600; }
  html body .feok-nav-content[data-workspace] tbody .badge {
    display: inline-flex; align-items: center; justify-content: center;
    min-height: 30px; padding: 0 13px;
    border-radius: 999px;
    border: 1px solid rgba(131, 181, 255, .22);
    font-size: 12px;
  }
  html body .feok-nav-content[data-workspace] tbody td.right { text-align: right; }
  html body .feok-nav-content[data-workspace] tbody td.right .btn.sm {
    min-height: 36px;
    padding: 0 14px;
    border-radius: 10px !important;
    border: 1px solid rgba(131, 181, 255, .28) !important;
    background: rgba(131, 181, 255, .08) !important;
    color: #83b5ff !important;
    font-size: 13px;
  }

  /* ── 快捷操作：四列 88px 图标卡 ──────────────────────────────────── */
  html body .feok-nav-content[data-workspace] .quick-row {
    display: grid !important;
    grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
    gap: 16px !important;
    margin: 26px 0 !important;
  }
  html body .feok-nav-content[data-workspace] .quick {
    position: relative;
    display: flex !important; flex-direction: column; align-items: flex-start;
    gap: 20px;
    min-height: 210px;
    padding: 24px !important;
    border: 1px solid rgba(131, 181, 255, .14) !important;
    border-radius: 22px !important;
    background: rgba(14, 20, 35, .72) !important;
    text-decoration: none !important;
  }
  html body .feok-nav-content[data-workspace] .quick::after {
    content: '↗';
    position: absolute; top: 22px; right: 24px;
    color: rgba(232, 238, 251, .4); font-size: 17px;
  }
  html body .feok-nav-content[data-workspace] .quick .q-ico {
    width: 56px; height: 56px; flex: none;
    display: grid; place-items: center;
    border: 1px solid rgba(131, 181, 255, .18);
    border-radius: 14px;
    background: rgba(131, 181, 255, .08);
  }
  html body .feok-nav-content[data-workspace] .quick .q-ico svg { width: 24px; height: 24px; }
  html body .feok-nav-content[data-workspace] .quick .q-txt { font-size: 17px; font-weight: 600; color: #e8eefb; }

  /* 桌面/iPad 不显示手机版专用元素 */
  html body .feok-nav-content[data-workspace] .ws-mobile-only { display: none !important; }
}

/* 顶部工具条：面包屑右侧的语言 / 主题 / 返回网站由真源侧栏提供，
   这里只在 >=1024 把侧栏底部登录入口做成用户卡形态。 */
@media (min-width: 1024px) {
  .feok-nav-layer .sidebar-user {
    display: flex; align-items: center; gap: 12px;
    padding: 14px 18px;
    border-top: 1px solid var(--line);
  }
  .feok-nav-layer .sidebar-user .sheet-avatar { width: 40px; height: 40px; border-radius: 50%; flex: none; }
  .feok-nav-layer .sidebar-user .sheet-who { display: grid; gap: 2px; min-width: 0; flex: 1; }
  .feok-nav-layer .sidebar-user .sheet-who strong { font-size: 14px; font-weight: 700; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .feok-nav-layer .sidebar-user .sheet-who small { font-size: 12px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .feok-nav-layer .sidebar-user .sheet-logout { flex: none; min-height: 40px; padding: 0 6px; }
}
`;
