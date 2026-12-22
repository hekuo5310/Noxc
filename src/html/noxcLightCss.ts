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
html.noxc-light[data-theme="light"]{
  --y-bg:245 247 251;--y-surface:255 255 255;--y-surface-2:240 243 250;
  --y-line:232 237 244;--y-text:24 34 56;--y-muted:132 144 164;
}
html.noxc-light[data-theme="light"] body,
html.noxc-light[data-theme="light"] body.page-home,
html.noxc-light[data-theme="light"] body.page-home.page-reverie.has-cloud.page-store,
html.noxc-light[data-theme="light"] body.page-home.page-reverie.has-cloud.page-store .page-root,
html.noxc-light[data-theme="light"] body.page-home.page-reverie.has-cloud.page-store .st-page,
html.noxc-light[data-theme="light"] body .page-root,
html.noxc-light[data-theme="light"] body .main,
html.noxc-light[data-theme="light"] body .main-in,
html.noxc-light[data-theme="light"] body .wrap,
html.noxc-light #root{background:#f5f7fb!important}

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
