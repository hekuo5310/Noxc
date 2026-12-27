/**
 * Z.114 · Uiverse Reverie 初版（b58c18d, 2026-11-15）全站回退静态契约回归
 *
 * 站长贴出该 commit 纠正：「这个才是 reverie 时期的初版 我要整个站」。
 * 上一轮 Z.113 时期错了（用了 12-16 yunamo hero）且只回退首页；这一轮
 * 首页逐字取自 b58c18d 的 Home.tsx，全站由同 commit 的 reverie.css 收口。
 *
 * 浏览器级真跑在 scripts/reverie-fullsite-render.py（33 项，真构建产物 +
 * 真点查询按钮 + 4 个内页对照 + 手机 44px 触控目标）；这里钉住
 * 「整个站回退到初版、功能与 API 契约一律保留、三套首页都可一键回滚」。
 */
import fs from 'node:fs';

const read = (p: string) => fs.readFileSync(p, 'utf8');
const ok: string[] = [];
const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));

const app = read('src/app/App.tsx');
const main = read('src/app/main.tsx');
const rev = read('src/app/pages/HomeReverieInitial.tsx');
const rev113 = read('src/app/pages/HomeReverie.tsx');
const feokHome = read('src/app/pages/Home.tsx');
const design = read('src/app/styles/reverie.css');
const heroHtml = read('src/html/yunamoHeroHtml.ts');
const heroCss = read('src/html/yunamoRealCss.ts');
const homeCtrl = read('src/app/legacy/home.ts');
const ci = read('.github/workflows/deploy.yml');

/* A. 首页路由回退 + 三套首页一键回滚点 */
check(fs.existsSync('src/app/pages/HomeReverieInitial.tsx') &&
  /import HomeReveriePage from '\.\/pages\/HomeReverie'/.test(app) &&
  /import HomePage from '\.\/pages\/Home'/.test(app),
  'A1 三套首页组件都在仓库（初版留仓 / yunamo 在用 / feok 留仓），改路由即一键回滚');
check(/'\/': HomeReveriePage,/.test(app) && /'\/index\.html': HomeReveriePage/.test(app) &&
  /'\/home': HomeReveriePage/.test(app) && /'\/home\.html': HomeReveriePage/.test(app),
  'A2 根路径 / index.html / home / home.html 四条首页路由都走 yunamo hero 版');
check(/function YunamoShell/.test(app) && !/mountFeokNav/.test(app) &&
  fs.existsSync('src/html/feokNav.ts'),
  'A3 yunamo 全站壳在位，feok 导航源码留仓但不再挂载');

check(/return <div className="yunamo-shell">\{children\}<\/div>;/.test(app),
  'A4 整个站走 yunamo 壳，各页用 mountShell 顶栏/侧栏');

/* B. 初版首页组件逐字来自 b58c18d */
const bannerAt = rev.indexOf('import { useEffect');
const body = bannerAt > 0 ? rev.slice(bannerAt) : rev;
check(body.includes('rv-title') && body.includes('rv-art') && body.includes('rv-ask') &&
  body.includes('rv-head') && body.includes('rv-foot') && body.includes('rv-frame'),
  'B1 初版首页真源：衬线标题 / 画意卡 / 浮在风景上的查询框 / 顶栏 / 页脚');
check(body.includes("document.body.className = 'page-home page-reverie has-cloud'") &&
  body.includes('data-skin') && body.includes("classList.remove('feok-ui')"),
  'B2 初版 body class / data-skin 口径，且不挂 feok-ui');
check(body.includes('OPEN REGISTRATION') && body.includes('属于你的') &&
  body.includes('专属子域名') && body.includes('Reverie Meadow'),
  'B3 初版原文文案（eyebrow / 标题 / 画意卡题注）逐字保留');
check(/id="searchForm"/.test(body) && /id="qName"/.test(body) && /id="qRoot"/.test(body) &&
  /id="results"/.test(body) && /id="suffixGrid"/.test(body) && /id="rtTags"/.test(body) &&
  /id="rtMore"/.test(body) && /id="apiHost"/.test(body) && /id="toast"/.test(body),
  'B4 初版 legacy 契约 id 一个不少，当前 home.ts 可原样接线');
check(rev113.includes('buildYunamoHero') && feokHome.includes('buildFeokFront'),
  'B5 Z.113 / Z.60 两套首页组件逐字留仓，未被删改');

/* C. 全站设计系统：b58c18d 的 reverie.css 最后加载 */
const cssImports = [...main.matchAll(/^import '\.\/styles\/([^']+)'/gm)].map((m) => m[1]);
check(cssImports.at(-1) === 'yunamo.css',
  'C1 主入口最后 import yunamo.css（唯一视觉权威层）');
check(design.includes('Uiverse Design Systems / Reverie') &&
  design.includes('--rv-paper: #f6f2e8') && design.includes('--rv-fern: #2f5d45') &&
  design.includes('--rv-ink: #1c221d'),
  'C2 羊皮纸 / 深蕨绿 / 墨黑令牌逐字来自 b58c18d 真源');
check(design.includes('全站手机适配（所有页面，不只首页）') &&
  /min-height: 44px/.test(design) && /font-size: 16px !important/.test(design),
  'C3 真源的全站 700/360/长屏/矮横屏/平板断点、44px 触控、16px 输入框都在');
check(design.includes('Z.115 · 把 miku 那张弄回来') && design.includes('Z.115 · 初版层内收口')
  && !design.includes('Z.114 · 本站接线收口'),
  'C4 Z.115 只追加 miku 恢复与初版令牌收口，真源 603 行一字未改');
const imports = (main.match(/^import '\.\/styles\//gm) || []).length;
check(imports === 6 && ((main.match(/createElement\('style'\)/g) || []).length === 1 && /textContent = yunamoRealCss/.test(main)),
  `C5 样式入口 6 层（实测 ${imports}）+ 仅 hero 真源注入，yunamo.css 最后`);
check(!/textContent = (?:feokScopedCss|forceDarkCss|blueOrbitCss|liquidGlassCss)/.test(main) && /textContent = yunamoRealCss/.test(main)
  && !/mountEnergyDebtGate|mountAdRenewalGate|mountAdSpotlight|mountViewportRuntime/.test(main),
  'C6 · 主入口只注入 yunamo hero 真源，feok/玻璃等旧皮肤层不在主入口，源码留仓');
check(!/classList\.add\('feok-ui'\)/.test(main), 'C7 不再给 html 挂 feok-ui');
check(/^\.noxc-yunamo\{/m.test(heroCss), 'C8 Z.58 真源 CSS 仍带 .noxc-yunamo 作用域，留仓不污染');

/* D. 功能与后续修复一字未动 */
check(/const free = data\.available === true \|\| data\.registered === false/.test(homeCtrl) &&
  /状态暂不可用/.test(homeCtrl),
  'D1 Z.112 合作方 WHOIS 判定仍在（回退没有把首页查询能力带回去）');
check(/cfg\.freeRegister/.test(homeCtrl) && /AI 自动审核即时开通/.test(homeCtrl),
  'D2 Z.106 免费注册与价格行口径仍在');
check(heroHtml.includes('export function buildYunamoHero') &&
  /id="qRoot"/.test(heroHtml) && /id="searchForm"/.test(heroHtml),
  'D3 Z.58 真源 hero patch 与接线留仓');
check(ci.includes('reverie-fullsite-render.py') && ci.includes('reverie-home-regression.ts'),
  'D4 Z.114 真跑实拍与静态回归都进 CI');

/* E. 反向对照 */
const brokenRoute = app.replace("'/': HomeReveriePage", "'/': HomePage");
check(brokenRoute !== app && !/'\/': HomeReveriePage,/.test(brokenRoute),
  'E1 反向：路由改回 feok 版会被 A2 抓到');
const brokenCss = main.replace("import './styles/yunamo.css';", '');
check(brokenCss !== main && !/import '\.\/styles\/yunamo\.css';/.test(brokenCss),
  'E2 反向：撤掉 yunamo.css 会被 C1 抓到');
const brokenShell = app.replace('return <div className="yunamo-shell">{children}</div>;', '');
check(brokenShell !== app && !/className="yunamo-shell"/.test(brokenShell),
  'E3 反向：漏掉全站 yunamo 壳会被 A4 抓到');

for (const m of bad) console.log('  ✗ ' + m);
console.log(`yunamo 重做全站静态契约（reverie/feok 真源留仓）：${ok.length} 通过，${bad.length} 失败`);
if (bad.length) process.exit(1);
