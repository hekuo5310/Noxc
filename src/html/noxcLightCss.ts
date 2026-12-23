/**
 * Z.103 · Noxc 浅色工作台皮肤（全站统一改版，最后加载的生效层）
 *
 * 站长口径：「新界面大概我想改成这样（noxc-subdomain-platform-demo.html），
 * 像 app.dotlo.org 那样」——全站统一换成浅色卡片工作台，停用 feok 深色落地页
 * 皮肤；数据全部接真实 API。
 *
 * 色板 / 版式取自站长提供的 demo（--bg #f5f7fb、--blue #4268ee、15px 圆角卡片、
 * 245px 固定侧栏、4 列统计块），内容层补 Dotlo 的公开统计、参数、域名目录、
 * Passkey 入口与协议页脚。
 *
 * 采用项目一贯的「追加层 + 回滚锚点」做法：**不改任何旧真源 CSS / HTML**，
 * 旧 feok 舞台与导航仅在本层视觉隐藏，DOM 与健康巡检契约原样保留。
 * 删掉 id="noxc-light-skin" 这个 style 即回原貌。
 */
export const noxcLightCss = String.raw`
/* ══ 1. 停用旧皮肤（视觉层，DOM/锚点保留） ══ */
html.noxc-light .feok-stage,
html.noxc-light .feok-nav-layer,
html.noxc-light .feok-nav-content .topbar,
html.noxc-light .feok-nav-content .sidebar,
html.noxc-light .feok-nav-content #bg,
html.noxc-light .feok-nav-content .site-announcement,
html.noxc-light .feok-nav-content .site-foot,
html.noxc-light .feok-nav-content #nekoSprite,
html.noxc-light .feok-nav-content .spark,
html.noxc-light .feok-nav-content .noxc-legacy-hooks,
html.noxc-light .feok-nav-content .yn-motion-float{display:none!important}
html.noxc-light .feok-nav-stage{display:block!important;background:transparent!important}
html.noxc-light .feok-nav-content{margin:0!important;padding:0!important;max-width:none!important;
  background:transparent!important;min-height:100vh!important}

/* ══ 2. 浅色令牌与全站基底 ══ */
html.noxc-light,html.noxc-light body{
  --nl-bg:#f5f7fb;--nl-card:#fff;--nl-ink:#182238;--nl-muted:#8490a4;--nl-line:#e8edf4;
  --nl-blue:#4268ee;--nl-soft:#edf1ff;--nl-green:#159a70;--nl-warn:#c98728;
  --nl-shadow:0 10px 30px #192a4e0d;
  --zx-paper:#f5f7fb;--zx-ink:#182238;--zx-blue:#4268ee;--zx-surface:#fff;
  background:var(--nl-bg)!important;color:var(--nl-ink)!important;
  font:14px/1.55 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans SC",sans-serif;
}
html.noxc-light body,#root,.page-root{background:var(--nl-bg)!important;color:var(--nl-ink)!important}
html.noxc-light *{box-shadow:none}
html.noxc-light a{color:var(--nl-blue)}
html.noxc-light button,html.noxc-light input,html.noxc-light select,html.noxc-light textarea{font:inherit}
html.noxc-light button{cursor:pointer}
html.noxc-light ::selection{background:#dbe3ff;color:#1b2c63}

/* 旧结构层统一改成浅色卡片风（内页 legacy 页面也一并吃到） */
html.noxc-light .card,html.noxc-light .y-panel,html.noxc-light .td-table-card,
html.noxc-light .ak-panel,html.noxc-light .modal .box{
  background:var(--nl-card)!important;border:1px solid var(--nl-line)!important;
  border-radius:15px!important;box-shadow:var(--nl-shadow)!important;color:var(--nl-ink)!important}
html.noxc-light .btn,html.noxc-light .y-button,html.noxc-light .ak-btn{
  border:1px solid var(--nl-line)!important;background:#fff!important;color:#536177!important;
  padding:9px 13px!important;border-radius:9px!important;font-size:11px!important;font-weight:700!important}
html.noxc-light .btn.primary,html.noxc-light .ws-primary,html.noxc-light .ak-btn.primary,
html.noxc-light button.primary{background:var(--nl-blue)!important;border-color:var(--nl-blue)!important;color:#fff!important}
html.noxc-light .btn.danger,html.noxc-light .ak-btn.danger{color:#c0392b!important}
html.noxc-light input,html.noxc-light select,html.noxc-light textarea,
html.noxc-light .field input,html.noxc-light .fieldbox input,html.noxc-light .ak-input{
  border:1px solid var(--nl-line)!important;background:#fff!important;color:var(--nl-ink)!important;
  border-radius:9px!important}
html.noxc-light table{width:100%;border-collapse:collapse;color:var(--nl-ink)}
html.noxc-light th{background:#fafbfe!important;color:#98a3b3!important;
  border-bottom:1px solid var(--nl-line)!important;font-size:10px!important;text-align:left;padding:12px!important}
html.noxc-light td{border-bottom:1px solid #f0f2f6!important;font-size:11px!important;padding:13px!important;color:var(--nl-ink)!important}
html.noxc-light .hint,html.noxc-light .sub,html.noxc-light .dim,html.noxc-light .muted,
html.noxc-light .ak-hint{color:var(--nl-muted)!important}
html.noxc-light .main,html.noxc-light .main-in,html.noxc-light .wrap{
  background:transparent!important;margin:0!important;max-width:none!important}
html.noxc-light .page-root{padding:0!important}
html.noxc-light h1,html.noxc-light h2,html.noxc-light h3,html.noxc-light .head h1{color:var(--nl-ink)!important}

/* ══ 3. 新版左侧栏 + 顶栏（呼应 demo 的 245px 固定栏） ══ */
.nl-side{position:fixed;inset:0 auto 0 0;width:245px;background:#fff;border-right:1px solid var(--nl-line);
  padding:24px 15px;display:flex;flex-direction:column;z-index:40;overflow-y:auto}
.nl-brand{display:flex;gap:10px;align-items:center;padding:0 9px 22px}
.nl-logo{width:38px;height:38px;border-radius:13px;background:linear-gradient(140deg,#3158e7,#8297ff);
  color:#fff;display:grid;place-items:center;font-size:20px;font-weight:850;flex:none}
.nl-brand b{font-size:19px;display:block;line-height:1.1}
.nl-brand small{display:block;font-size:9px;color:#9aa5b6;letter-spacing:1.5px;margin-top:3px}
.nl-group{font-size:10px;color:#a3adbb;letter-spacing:1.5px;font-weight:800;padding:12px}
.nl-nav{display:grid;gap:4px}
.nl-nav a{border:0;background:transparent;color:#68758a;border-radius:10px;text-align:left;
  padding:10px 12px;font-size:12px;font-weight:650;text-decoration:none;display:flex;align-items:center;gap:10px}
.nl-nav a:hover,.nl-nav a.active{background:var(--nl-soft);color:var(--nl-blue)}
.nl-nav a .nl-ic{display:inline-block;width:25px;flex:none;text-align:center;font-style:normal;font-size:14px}
.nl-foot{margin-top:auto}
.nl-plan{padding:13px;margin:12px 4px;background:#f7f8ff;border:1px solid #e9edff;border-radius:12px;font-size:11px}
.nl-plan p{color:var(--nl-muted);font-size:10px;margin:4px 0}
.nl-bar{height:5px;background:#e5e9f5;border-radius:9px;overflow:hidden}
.nl-bar i{display:block;width:40%;height:100%;background:var(--nl-blue);border-radius:9px}
.nl-profile{border-top:1px solid var(--nl-line);padding:14px 6px 0;font-size:11px;
  display:flex;align-items:center;gap:7px}
.nl-avatar{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;
  background:#e9edff;color:#4662d7;font-weight:800;vertical-align:middle;flex:none}
.nl-top{position:fixed;top:0;left:245px;right:0;height:56px;background:#fff;
  border-bottom:1px solid var(--nl-line);z-index:35;display:flex;align-items:center;
  justify-content:space-between;padding:0 28px;font-size:11px;color:var(--nl-muted)}
.nl-top b{color:#39465b}
.nl-top-r{display:flex;align-items:center;gap:12px}
.nl-top-r a{font-size:11px;text-decoration:none;color:#68758a;font-weight:650}
.nl-top-r a:hover{color:var(--nl-blue)}
html.noxc-light .feok-nav-content{margin-left:245px!important;padding-top:56px!important}
html.noxc-light .feok-nav-content>.page-root,
html.noxc-light .feok-nav-content>.main,
html.noxc-light .feok-nav-content>.ak-root{padding:26px 36px 60px!important;max-width:1600px}
html.noxc-light .ak-bar{position:static!important}
html.noxc-light .ak-wrap{max-width:1200px!important;margin:0 auto!important}

/* ══ 4. 首页公开层（Dotlo 形态：标语 + 查询 + 统计 + 参数 + 目录 + 页脚） ══ */
.nl-home{max-width:1180px;margin:0 auto;padding:30px 36px 70px}
.nl-hero{text-align:center;padding:34px 20px 26px}
.nl-hero .nl-eyebrow{font-size:10px;letter-spacing:2px;font-weight:800;color:var(--nl-blue)}
.nl-hero h1{font-size:38px;letter-spacing:-1.4px;margin:10px 0 8px;line-height:1.2}
.nl-hero h1 em{font-style:normal;color:var(--nl-blue)}
.nl-hero p{font-size:13px;color:var(--nl-muted);margin:0}
.nl-finder{background:#fff;border:1px solid var(--nl-line);border-radius:17px;
  box-shadow:var(--nl-shadow);padding:18px;max-width:760px;margin:22px auto 0}
.nl-finder-t{font-size:11px;font-weight:800;letter-spacing:.6px;color:#39465b;text-align:left;margin-bottom:10px}
.nl-finder-row{display:flex;gap:8px;flex-wrap:wrap}
.nl-finder-row input{flex:1;min-width:160px;border:1px solid var(--nl-line);border-radius:9px;padding:11px 12px;font-size:13px}
.nl-finder-row select{border:1px solid var(--nl-line);border-radius:9px;padding:0 12px;font-size:12px;min-width:130px}
.nl-finder-row button{border:0;border-radius:9px;padding:0 18px;background:var(--nl-blue);
  color:#fff;font-weight:700;font-size:12px;min-height:42px}
.nl-finder-note{font-size:11px;color:var(--nl-muted);text-align:left;margin-top:10px;min-height:18px}
.nl-finder-note.ok{color:var(--nl-green);font-weight:700}
.nl-finder-note.err{color:#c0392b}
.nl-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:22px 0}
.nl-stat{background:#fff;border:1px solid var(--nl-line);border-radius:15px;
  box-shadow:var(--nl-shadow);padding:16px 18px}
.nl-stat small{display:block;color:var(--nl-muted);font-size:10px;font-weight:700;letter-spacing:.4px}
.nl-stat strong{display:block;font-size:26px;margin:6px 0 2px;letter-spacing:-.6px}
.nl-stat span{font-size:10px;color:var(--nl-green)}
.nl-sec{margin-top:26px}
.nl-sec-h{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px}
.nl-sec-h h2{font-size:16px;margin:0}
.nl-sec-h span{font-size:10px;color:var(--nl-muted)}
.nl-grid{display:grid;grid-template-columns:1.35fr .85fr;gap:14px}
.nl-card{background:#fff;border:1px solid var(--nl-line);border-radius:15px;
  box-shadow:var(--nl-shadow);padding:18px}
.nl-card h3{font-size:13px;margin:0 0 12px}
.nl-param{display:flex;justify-content:space-between;align-items:center;padding:10px 0;
  border-bottom:1px solid #f0f2f6;font-size:11px;gap:12px}
.nl-param:last-child{border:0}
.nl-param span{color:var(--nl-muted)}
.nl-param b{font-weight:750;text-align:right}
.nl-tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.nl-tag{font-size:10px;font-weight:750;background:var(--nl-soft);color:var(--nl-blue);
  border-radius:20px;padding:4px 9px;text-decoration:none}
.nl-tag:hover{background:#dde5ff}
.nl-dir{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.nl-dir-item{background:#fff;border:1px solid var(--nl-line);border-radius:12px;
  padding:14px;text-decoration:none;color:var(--nl-ink);box-shadow:var(--nl-shadow)}
.nl-dir-item:hover{border-color:var(--nl-blue)}
.nl-dir-item b{display:block;font-size:12px;margin-bottom:4px}
.nl-dir-item small{font-size:10px;color:var(--nl-muted)}
.nl-pill{font-size:9px;font-weight:800;border-radius:20px;padding:4px 8px;
  background:#eaf8f2;color:var(--nl-green);display:inline-block}
.nl-pill.warn{background:#fff5e6;color:var(--nl-warn)}
.nl-foot{border-top:1px solid var(--nl-line);margin-top:34px;padding-top:18px;
  display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;
  font-size:10px;color:var(--nl-muted)}
.nl-foot a{color:var(--nl-muted);text-decoration:none}
.nl-foot a:hover{color:var(--nl-blue)}
.nl-cta{display:flex;gap:8px;justify-content:center;margin-top:14px}
.nl-cta a{font-size:11px;font-weight:750;border-radius:9px;padding:10px 16px;text-decoration:none}
.nl-cta .go{background:var(--nl-blue);color:#fff}
.nl-cta .ghost{background:#fff;border:1px solid var(--nl-line);color:#536177}
.nl-empty{font-size:11px;color:var(--nl-muted);padding:14px 0}

/* 登录页：Passkey 入口（沿用 td-oauth-btn 同款排布，但换浅色） */
html.noxc-light .td-oauth-wrap .td-oauth-sep{color:var(--nl-muted)!important}
html.noxc-light .td-oauth-btn{background:#fff!important;border:1px solid var(--nl-line)!important;
  color:var(--nl-ink)!important;border-radius:9px!important}
.nl-passkey-btn{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;
  border:1px solid var(--nl-line);background:#fff;color:var(--nl-ink);border-radius:9px;
  padding:11px 14px;font-size:12px;font-weight:700;margin-top:10px}
.nl-passkey-btn:hover{border-color:var(--nl-blue);color:var(--nl-blue)}
.nl-passkey-btn:disabled{opacity:.6;cursor:wait}
.nl-passkey-hint{font-size:10px;color:var(--nl-muted);text-align:center;margin-top:7px;min-height:15px}

/* 内页 legacy 头部让位给新顶栏 */
html.noxc-light .td-crumbbar{margin-top:4px!important}
html.noxc-light .ws-page-actions{justify-content:flex-end!important}
html.noxc-light .modal{background:rgba(24,34,56,.42)!important}

/* ══ 4b. 最终背景压回 demo 色板 ══
   feok 真源的 [data-theme=light] 会把 --y-bg 换成 238 244 255，且历史
   page-store 工作台规则特异性更高，单靠上面的 var(--nl-bg) 压不住 body /
   .page-root。这里用更高特异性 + 写死色值收口，保证三视口一致。 */
html.noxc-light body{
  --y-bg:245 247 251;--y-surface:255 255 255;--y-surface-2:240 243 250;
  --y-line:232 237 244;--y-text:24 34 56;--y-muted:132 144 164;
}
html.noxc-light body,
html.noxc-light body.page-home,
html.noxc-light body.page-home.page-reverie.has-cloud.page-store,
html.noxc-light body.page-home.page-reverie.has-cloud.page-store .page-root,
html.noxc-light body.page-home.page-reverie.has-cloud.page-store .st-page,
html.noxc-light body .page-root,
html.noxc-light body .main,
html.noxc-light body .main-in,
html.noxc-light body .wrap,
html.noxc-light #root{background:#f5f7fb!important}

/* ══ 4c. 内页内容层彻底浅色化（Z.103.1「要改就改全部」） ══
   Z.103 首版只把外壳（侧栏/顶栏）与首页换成浅色，dashboard 等内页的
   legacy 卡片仍是深底浅字，实机截图出现「浅色框 + 深色内容」的割裂。
   这里从**令牌根源** + **组件写死**两层一起收口，不留任何深色残留：
     · 旧层用 var(--tech-glass)/var(--glass)/hsl(var(--card)) 等取色，
       在 html.noxc-light[data-theme=light] 上重定义即全链路变浅；
     · 旧层另有若干高特异性 !important 写死 rgba(14,20,35)/rgb(6,9,18)，
       再对具体组件类写死白底深字，双保险。
   深色卡里的浅色文字、水印圆点、图标底、渐变一并换向，否则白底会看不见字。 */

html.noxc-light body,
html.noxc-light body .feok-nav-stage,
html.noxc-light body .feok-nav-content,
html.noxc-light body .feok-stage,
html.noxc-light body{
  --bg:#f5f7fb;--surface:#ffffff;--raised:#ffffff;--ink:#182238;
  --muted:#8490a4;--faint:#a3adbb;--accent:#4268ee;--button:#4268ee;
  --on-button:#ffffff;--positive:#159a70;--danger:#c0392b;
  --y-bg:245 247 251;--y-surface:255 255 255;--y-surface-2:240 243 250;
  --y-line:232 237 244;--y-line-strong:205 219 245;
  --y-text:24 34 56;--y-muted:132 144 164;--y-faint:163 173 187;
  --y-mint:66 104 238;--y-mint-hover:49 84 220;--y-mint-text:66 104 238;
  --y-on-mint:255 255 255;--y-mint-deep:37 71 200;
  --y-node:66 104 238;--y-info:66 104 238;
  --card:#ffffff;--panel:#ffffff;--panel-2:#f7f8ff;--panel-hi:#ffffff;
  --line:#e8edf4;--glass:#ffffff;--lg-glass:#ffffff;--tech-glass:#ffffff;
  --tech-glass-2:#f7f8ff;--tech-glass-line:#e8edf4;--tech-bg:#f5f7fb;
  --ink-2:#39465b;--ink-3:#8490a4;--c1:#4268ee;--c2:#182238;
  --zx-paper:#f5f7fb;--zx-ink:#182238;--zx-blue:#4268ee;--zx-surface:#ffffff;
  --zx-blue-soft:#edf1ff;--zx-body:#39465b;--zx-muted:#8490a4;
  --zx-hair:#e8edf4;--zx-hair-2:#e8edf4;--zx-ink-a30:rgba(24,34,56,.06);
  --zx-blue-a8:rgba(66,104,238,.06);--zx-blue-a16:rgba(66,104,238,.12);
  color-scheme:light;
}

/* 组件：白底 + demo 浅边框 + 圆角，压过 desktopWorkspace / M3 / feok 真源 */
html.noxc-light body .card,
html.noxc-light body .card.flat,
html.noxc-light body .welcome,
html.noxc-light body .stat-card,
html.noxc-light body .quick,
html.noxc-light body .tablewrap,
html.noxc-light body .pane,
html.noxc-light body .modal-card,
html.noxc-light body .modal .box,
html.noxc-light body .alert,
html.noxc-light body .nk-suf,
html.noxc-light body .nk-svc-card,
html.noxc-light body .yn-panel,
html.noxc-light body .yn-step,
html.noxc-light body .showcase-card,
html.noxc-light body .y-panel,
html.noxc-light body .y-inset,
html.noxc-light body .td-table-card,
html.noxc-light body .ak-panel,
html.noxc-light body .st-card{
  background:#ffffff!important;background-image:none!important;
  border:1px solid #e8edf4!important;border-radius:15px!important;
  box-shadow:0 10px 30px #192a4e0d!important;
  color:#182238!important;backdrop-filter:none!important;
}
/* 卡片内部文字：旧层把字锁成 #e8eefb，白底后必须换向 */
html.noxc-light body .card :is(h1,h2,h3,h4,b,strong,.sc-num,.sc-lbl,.w-hi,.w-sub,.q-txt,.head-row h3),
html.noxc-light body .welcome :is(h1,h2,h3,b,strong,.w-hi,.w-sub),
html.noxc-light body .stat-card :is(h1,h2,h3,b,strong,.sc-num,.sc-lbl),
html.noxc-light body .quick :is(b,strong,.q-txt),
html.noxc-light body .alert,
html.noxc-light body .td-cardhead h2,
html.noxc-light body .head-row h3{
  color:#182238!important;
}
html.noxc-light body .card :is(.sub,.hint,.dim,.muted,small,.td-cardhint,.td-count,.sc-lbl),
html.noxc-light body .welcome :is(.sub,.hint,small),
html.noxc-light body .stat-card :is(small,.sc-lbl),
html.noxc-light body .alert small{color:#8490a4!important}
html.noxc-light body .card a,
html.noxc-light body .quick,
html.noxc-light body .stat-card{color:#39465b!important}
html.noxc-light body .card a{color:#4268ee!important}
/* 「晚上好，xxx」大标题：旧层用 html body .welcome .w-hi 锁了浅色字 */
html.noxc-light body .welcome .w-hi,
html.noxc-light body .welcome .w-sub,
html.noxc-light body .td-pagehead .w-hi,
html.noxc-light body .td-pagehead .w-sub,
html.noxc-light body .welcome b,
html.noxc-light body .welcome .sub{color:#182238!important}

/* 深色卡里的圆形水印、图标底、渐变残留（截图中四颗大圆点即此项） */
html.noxc-light body .stat-card::after,
html.noxc-light body .card::before,
html.noxc-light body .card::after,
html.noxc-light body .quick::after{background:transparent!important;opacity:0!important}
html.noxc-light body .sc-ico,
html.noxc-light body .q-ico,
html.noxc-light body .symbol,
html.noxc-light body .featureicon{
  background:#edf1ff!important;background-image:none!important;color:#4268ee!important;
  border:1px solid #e8edf4!important;
}
html.noxc-light body .sc-ico svg,
html.noxc-light body .q-ico svg{fill:currentColor!important}
html.noxc-light body .stat-card.sc-pink,
html.noxc-light body .stat-card.sc-blue,
html.noxc-light body .stat-card.sc-indigo,
html.noxc-light body .stat-card.sc-amber{
  background:#ffffff!important;background-image:none!important;
}

/* 面包屑 / 工具栏 / 表格 */
html.noxc-light body .td-crumbbar{
  background:#ffffff!important;background-image:none!important;
  border-bottom:1px solid #e8edf4!important;color:#8490a4!important;
}
html.noxc-light body .td-crumb b{color:#39465b!important}
html.noxc-light body .td-toolbar .td-field,
html.noxc-light body .td-filter-select,
html.noxc-light body .tablewrap,
html.noxc-light body .ak-table,
html.noxc-light body .ak-quota,
html.noxc-light body .ak-alert{
  background:#ffffff!important;border-color:#e8edf4!important;color:#182238!important;
}
html.noxc-light body .td-toolbar input,
html.noxc-light body th,
html.noxc-light body td{color:#182238!important;background:transparent!important}
html.noxc-light body table th{background:#fafbfe!important;color:#98a3b3!important}
html.noxc-light body td code,
html.noxc-light body .card code{background:#f3f5fa!important;color:#39465b!important}

/* 输入 / 选择 / 按钮 / tab：旧层写死 rgb(6,9,18) 与 rgb(21,30,50) */
html.noxc-light body input,
html.noxc-light body select,
html.noxc-light body textarea,
html.noxc-light body .input,
html.noxc-light body .fieldbox input,
html.noxc-light body .fieldbox select,
html.noxc-light body .fieldbox textarea,
html.noxc-light body .ak-input,
html.noxc-light body .checkout-term,
html.noxc-light body .docs-pre pre,
html.noxc-light body .docs-copy,
html.noxc-light body .ak-term,
html.noxc-light body .ak-tab,
html.noxc-light body button.tab,
html.noxc-light body .tab,
html.noxc-light body .btn-sm,
html.noxc-light body .btn-ghost,
html.noxc-light body .btn-outline,
html.noxc-light body .np-pay,
html.noxc-light body .np-theme,
html.noxc-light body .ak-theme,
html.noxc-light body .lang-switch,
html.noxc-light body .ak-bar .lang-switch,
html.noxc-light body .nl-passkey-btn{
  background:#ffffff!important;background-image:none!important;
  border:1px solid #e8edf4!important;color:#182238!important;
  box-shadow:none!important;
}
html.noxc-light body .ak-term,
html.noxc-light body .checkout-term,
html.noxc-light body .docs-pre pre{background:#f7f8ff!important}
html.noxc-light body .ak-tab.on,
html.noxc-light body button.tab.active,
html.noxc-light body .tab.active,
html.noxc-light body .lang-switch button.on,
html.noxc-light body .btn.primary,
html.noxc-light body .ws-primary,
html.noxc-light body .ak-btn.primary,
html.noxc-light body .np-pay{
  background:#4268ee!important;border-color:#4268ee!important;color:#ffffff!important;
}
html.noxc-light body .ws-ghost{background:#ffffff!important;border-color:#e8edf4!important;color:#536177!important}
html.noxc-light body .pill,
html.noxc-light body .nl-pill{background:#eaf8f2!important;color:#159a70!important}
html.noxc-light body .pill.warn,
html.noxc-light body .nl-pill.warn{background:#fff5e6!important;color:#c98728!important}
html.noxc-light body .nl-bar,
html.noxc-light body .bar{background:#e5e9f5!important}
html.noxc-light body .nl-bar i,
html.noxc-light body .bar i{background:#4268ee!important}

/* 顶栏 / 工作区动作条残留的深色底 */
html.noxc-light body .topbar,
html.noxc-light body .rv-head,
html.noxc-light body .st-nav,
html.noxc-light body .ak-bar,
html.noxc-light body .ws-page-actions,
html.noxc-light body .feok-nav-content[data-workspace]{
  background:#f5f7fb!important;background-image:none!important;
}
html.noxc-light body .modal{background:rgba(24,34,56,.42)!important}

/* 4d · 顽固层收口：desktopWorkspaceCss / feok 真源用
   html body .feok-nav-content[data-workspace] .xxx（0,3,2 + !important），
   比 4c 的 0,2,1 更高。这里补齐完整前缀，把面包屑、筛选框、背景一并压回。 */
html.noxc-light body .feok-nav-content[data-workspace] .td-crumbbar,
html.noxc-light body .feok-nav-content .td-crumbbar{
  background:#ffffff!important;background-image:none!important;
  border:0!important;border-bottom:1px solid #e8edf4!important;
  color:#8490a4!important;box-shadow:none!important;backdrop-filter:none!important;
}
html.noxc-light body .feok-nav-content[data-workspace] .td-crumb,
html.noxc-light body .feok-nav-content .td-crumb{color:#8490a4!important}
html.noxc-light body .feok-nav-content[data-workspace] .td-toolbar select,
html.noxc-light body .feok-nav-content .td-filter-select,
html.noxc-light body .feok-nav-content[data-workspace] .td-toolbar .td-field,
html.noxc-light body .feok-nav-content[data-workspace] .card,
html.noxc-light body .feok-nav-content[data-workspace] .stat-card,
html.noxc-light body .feok-nav-content[data-workspace] .quick,
html.noxc-light body .feok-nav-content[data-workspace] .tablewrap,
html.noxc-light body .feok-nav-content .card.ed-sec,
html.noxc-light body .feok-nav-content .card.ed-toc{
  background:#ffffff!important;background-image:none!important;
  border-color:#e8edf4!important;color:#182238!important;backdrop-filter:none!important;
}
html.noxc-light body .feok-nav-content[data-workspace] .td-toolbar select,
html.noxc-light body .feok-nav-content .td-filter-select,
html.noxc-light body .feok-nav-content[data-workspace] .td-toolbar .td-field{
  border:1px solid #e8edf4!important;border-radius:9px!important;
}
/* 注册页等专属 --tech-bg 底：统一回 demo 色板 */
html.noxc-light body,
html.noxc-light body .page-root,
html.noxc-light body .main,
html.noxc-light body .main-in,
html.noxc-light body .wrap,
html.noxc-light body #root{background-color:#f5f7fb!important}

/* 4e · api-console / energy 的「干净页」专属层用
   html[data-page=...] body（0,2,2 + !important）压过了 4b/4c，
   补同级且后加载的规则，把底色与反色终端一并收口。 */
html.noxc-light[data-page] body,
html.noxc-light[data-page="api-console"] body,
html.noxc-light[data-page="energy"] body{
  background:#f5f7fb!important;background-image:none!important;
}
html.noxc-light[data-page="api-console"] body pre.ak-term{
  background:#f7f8ff!important;color:#182238!important;
  border:1px solid #e8edf4!important;border-radius:9px!important;
}
html.noxc-light[data-page="api-console"] body .ak-term,
html.noxc-light[data-page] body .ak-term{background:#f7f8ff!important;color:#182238!important}

/* 4f · 页头大标题：desktopWorkspace / feokFront 用
   html body .feok-nav-content[data-workspace] .welcome .w-hi（0,3,2 + !important）
   锁了 #e8eefb，补齐同结构前缀才压得住。 */
html.noxc-light body .feok-nav-content[data-workspace] .welcome .w-hi,
html.noxc-light body .feok-nav-content .welcome .w-hi,
html.noxc-light body .feok-nav-content[data-workspace] .welcome .w-sub,
html.noxc-light body .feok-nav-content .welcome .w-sub,
html.noxc-light body .feok-nav-content[data-workspace] .welcome b,
html.noxc-light body .feok-nav-content[data-workspace] .card :is(h1,h2,h3,b,strong),
html.noxc-light body .feok-nav-content[data-workspace] .stat-card :is(.sc-num,.sc-lbl),
html.noxc-light body .feok-nav-content[data-workspace] .quick .q-txt{
  color:#182238!important;
}
html.noxc-light body .feok-nav-content[data-workspace] .welcome .w-sub,
html.noxc-light body .feok-nav-content[data-workspace] .stat-card .sc-lbl,
html.noxc-light body .feok-nav-content[data-workspace] .card :is(small,.sub,.hint,.dim,.muted){
  color:#8490a4!important;
}

/* ══ 4g. /admin 后台门户舞台彻底浅色化（Z.103.2） ══
   实机截图里点「管理後台」出现一大块深蓝黑门户：buildFeokAdminPortal 的
   <div class="feok-admin-stage" data-theme="dark"> 自带一整套真源 dark 令牌
   （.feok-admin-stage{--bg:#080b14;...}），与 html/body 级覆盖完全隔离；
   且 .gl-admin-search svg 被无尺寸约束撑成 651×651 的蓝色圆环，连带把
   面板、平台数据区撑到十万像素高。这里从舞台令牌 + 组件 + 尺寸三层收口，
   不改 Z.68 真源结构与回归契约（stage 的 data-theme 仍保留 dark）。 */
html.noxc-light body .feok-admin-stage{
  --bg:#f5f7fb;--surface:#ffffff;--raised:#f7f8ff;--line:#e8edf4;--line-strong:#d7e2f5;
  --ink:#182238;--muted:#8490a4;--faint:#a3adbb;--accent:#4268ee;--button:#4268ee;
  --button-hover:#3154dc;--on-button:#ffffff;--positive:#159a70;--danger:#c0392b;
  --y-bg:245 247 251;--y-surface:255 255 255;--y-surface-2:240 243 250;
  --y-line:232 237 244;--y-line-strong:205 219 245;--y-text:24 34 56;
  --y-muted:132 144 164;--y-faint:163 173 187;--y-mint:66 104 238;
  --y-mint-hover:49 84 220;--y-mint-text:66 104 238;--y-on-mint:255 255 255;
  --y-mint-deep:37 71 200;--y-node:66 104 238;--y-info:66 104 238;
  --y-warn:201 135 40;--y-danger:192 57 43;--y-danger-text:192 57 43;
  --fur-bg:#f5f7fb;--fur-surface:#ffffff;--fur-surface-2:#f2f5fc;
  --fur-line:#e8edf4;--fur-line-strong:#d7e2f5;--fur-text:#182238;
  --fur-muted:#8490a4;--fur-faint:#a3adbb;--fur-accent:#4268ee;
  --m3-on-surface:#182238;--m3-on-surface-variant:#8490a4;--m3-primary:#4268ee;
  background:#f5f7fb!important;background-image:none!important;
  color:#182238!important;color-scheme:light!important;
  min-height:0!important;padding-inline:18px;overflow-x:clip;
}
html.noxc-light body .feok-admin-stage *{color-scheme:light}
/* 门户卡片 / 状态卡 / 面板 / 标签条：真源用 --surface 等取色，令牌已变浅；
   这里补边、圆角与个别写死深底（.tabs 的 rgb(26,35,51) 是最后一处残留）。 */
html.noxc-light body .feok-admin-stage .metric-card,
html.noxc-light body .feok-admin-stage .y-panel,
html.noxc-light body .feok-admin-stage .domain-filters button,
html.noxc-light body .feok-admin-stage .gl-admin-panel,
html.noxc-light body .feok-admin-stage #stats .stat,
html.noxc-light body .feok-admin-stage .panel,
html.noxc-light body .feok-admin-stage .card{
  background:#ffffff!important;background-image:none!important;
  border:1px solid #e8edf4!important;border-radius:15px!important;
  box-shadow:0 10px 30px #192a4e0d!important;color:#182238!important;
}
html.noxc-light body .feok-admin-stage .tabs,
html.noxc-light body .feok-admin-stage .gl-admin-panel .tabs,
html.noxc-light body .feok-admin-stage .domain-filters button[aria-pressed="true"]{
  background:#ffffff!important;background-image:none!important;
  border-color:#e8edf4!important;color:#182238!important;
}
html.noxc-light body .feok-admin-stage .gl-admin-panel .tabs .tab,
html.noxc-light body .feok-admin-stage .feok-admin-classic,
html.noxc-light body .feok-admin-stage .gl-section-title,
html.noxc-light body .feok-admin-stage .y-label,
html.noxc-light body .feok-admin-stage .gl-admin-crumb,
html.noxc-light body .feok-admin-stage .feok-admin-crumb{color:#8490a4!important}
html.noxc-light body .feok-admin-stage .gl-admin-panel .tabs .tab.active,
html.noxc-light body .feok-admin-stage h1,
html.noxc-light body .feok-admin-stage h2,
html.noxc-light body .feok-admin-stage .metric-card .font-mono,
html.noxc-light body .feok-admin-stage #stats .stat .v{color:#182238!important}
/* 搜索图标被无尺寸 SVG 撑成整屏蓝圆环：锁死 16px，连带修掉面板高度崩坏 */
html.noxc-light body .feok-admin-stage .gl-admin-search svg{
  width:16px!important;height:16px!important;
  max-width:16px!important;max-height:16px!important;flex:none!important;
}
html.noxc-light body .feok-admin-stage .gl-admin-search input,
html.noxc-light body .feok-admin-stage input,
html.noxc-light body .feok-admin-stage select,
html.noxc-light body .feok-admin-stage textarea{
  background:#ffffff!important;background-image:none!important;
  border:1px solid #e8edf4!important;color:#182238!important;
}
html.noxc-light body .feok-admin-stage #stats .stat .v{overflow-wrap:anywhere}
/* 深色舞台时看不见的两处观感：eyebrow 近白字、搜索行被压成 block 竖排 */
html.noxc-light body .feok-admin-stage .gl-eyebrow{color:#4268ee!important}
html.noxc-light body .feok-admin-stage .gl-admin-panel-head{
  display:flex!important;align-items:center!important;justify-content:space-between!important;
  gap:12px!important;flex-wrap:nowrap!important;
}
html.noxc-light body .feok-admin-stage .gl-admin-search{
  flex:1 1 auto!important;max-width:420px!important;min-width:0;
}
html.noxc-light body .feok-admin-stage .gl-admin-count{color:#8490a4!important;white-space:nowrap}

/* ══ 5. 响应式（与 demo 同断点） ══ */
@media(max-width:950px){
  html.noxc-light .feok-nav-content{margin-left:62px!important}
  .nl-side{width:62px;padding:17px 7px}
  .nl-brand{padding:0 4px 20px}.nl-brand>div:last-child,.nl-group,.nl-nav a .txt,.nl-plan,.nl-profile span{display:none}
  .nl-nav a{text-align:center;padding:12px 3px;justify-content:center}
  .nl-nav a .nl-ic{width:auto;font-size:17px}
  .nl-top{left:62px;padding:0 16px}
  html.noxc-light .feok-nav-content>.page-root,
  html.noxc-light .feok-nav-content>.main,
  html.noxc-light .feok-nav-content>.ak-root{padding:20px 16px 50px!important}
  .nl-home{padding:22px 16px 60px}
  .nl-hero h1{font-size:30px}
  .nl-stats{grid-template-columns:repeat(2,1fr)}
  .nl-grid{grid-template-columns:1fr}
  .nl-dir{grid-template-columns:repeat(2,1fr)}
}
@media(max-width:680px){
  .nl-top{height:50px}
  html.noxc-light .feok-nav-content{padding-top:50px!important}
  .nl-finder-row input{flex-basis:100%}
  .nl-finder-row select,.nl-finder-row button{flex:1;height:42px}
  .nl-dir{grid-template-columns:1fr}
  .nl-foot{flex-direction:column}
}
`;
