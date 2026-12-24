/**
 * Z.113 · reverie 时期首页回退（feok.uk 改版之前）静态契约回归
 *
 * 站长口径：「其实我想你的前端回退到修改成 feok.uk 甚至更前 reverie 时期」。
 * 浏览器级真跑在 scripts/reverie-home-render.py（21 项，真构建产物 + 真点
 * 查询按钮 + 内页对照）；这里钉住「回退只动首页呈现层、功能与契约一律保留」。
 */
import fs from 'node:fs';

const read = (p: string) => fs.readFileSync(p, 'utf8');
const ok: string[] = [];
const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));

const app = read('src/app/App.tsx');
const main = read('src/app/main.tsx');
const rev = read('src/app/pages/HomeReverie.tsx');
const feokHome = read('src/app/pages/Home.tsx');
const heroHtml = read('src/html/yunamoHeroHtml.ts');
const heroCss = read('src/html/yunamoRealCss.ts');
const homeCtrl = read('src/app/legacy/home.ts');
const ci = read('.github/workflows/deploy.yml');

/* A. 首页路由回退 + 一键回滚点 */
check(/import HomeReveriePage from '\.\/pages\/HomeReverie'/.test(app) &&
  /import HomePage from '\.\/pages\/Home'/.test(app),
  'A1 新旧首页组件都在仓库，路由切到 reverie，feok 版留作一键回滚');
check(/'\/': HomeReveriePage,\s*'\/index\.html': HomeReveriePage/.test(app) &&
  /'\/home': HomeReveriePage,\s*'\/home\.html': HomeReveriePage/.test(app),
  'A2 根路径 / index.html / home / home.html 四条首页路由都走 reverie');
check(/function FeokShell/.test(app) && /buildFeokNav\(\)/.test(app) &&
  /mountFeokNav\(ref\.current, user\)/.test(app) && /<FeokShell workspace=/.test(app),
  'A3 内页共享 feok 导航壳完整保留（feok-nav-regression 契约不变）');
check(/if \(!workspace\) return <div className="reverie-shell">\{children\}<\/div>;/.test(app) &&
  /if \(!workspace\) return;/.test(app),
  'A4 首页不挂 Z.61 feok 导航层也不调 mountFeokNav，自带 reverie 顶栏');

/* B. reverie 组件逐字来自 Z.59 真源 */
const bannerAt = rev.indexOf('/**\n * Home · Noxc 落地页');
const body = bannerAt > 0 ? rev.slice(bannerAt) : rev;
check(body.includes('buildYunamoHero') && body.includes('mountCloudShader') &&
  body.includes('id="bg"') && body.includes('rv-head st-nav') &&
  body.includes('zx-facts') && body.includes('noxc-site-stats'),
  'B1 真源 hero / 云层背板 / store 顶栏 / 特性条 / 站点数据区齐全');
check(body.includes("document.body.className = 'page-home page-reverie has-cloud page-store'") &&
  body.includes('data-skin'),
  'B2 reverie 时期的 body class 与 data-skin 口径未改');
check(body.includes("document.documentElement.classList.remove('feok-ui')") &&
  body.includes("document.documentElement.classList.add('feok-ui')"),
  'B3 首页摘掉 Z.100 feok-ui 视觉层、切到内页时加回（回退边界只限首页）');
check(/'#qName'|getElementById\('qName'\)/.test(body) &&
  body.includes('MutationObserver') && body.includes('ynSampleRoot'),
  'B4 MutationObserver / 示例后缀 / 查询框接线原样保留');
/* 真源对照：Z.59 标志性文案 / 结构逐条钉住，不读任何本地交付或历史文件
   （CI runner 上没有 /data/workspace/_hist，硬读会挂红）。 */
check(heroHtml.includes('给你的项目') && heroHtml.includes('专属域名') &&
  body.includes('noxc-price-line') === false && heroHtml.includes('noxc-price-line'),
  'B5 标题本站化、价格行由真源 patch 注入，不是手写近似皮');
check(body.includes('How it works') && body.includes('rv-foot') &&
  body.includes('data-yn-try'),
  'B6 Z.59 的 How it works / 页脚 / 示例 chip 接线都在');

/* C. 真源 CSS 注入与 5 层入口 */
check(main.includes("import { yunamoRealCss } from '../html/yunamoRealCss'") &&
  /id = 'noxc-yunamo-real'/.test(main) && /textContent = yunamoRealCss/.test(main),
  'C1 入口最后加载 Z.58 真源 CSS（noxc-yunamo-real）');
check(/^\.noxc-yunamo\{/m.test(heroCss) && /\.noxc-yunamo \.y-headline/.test(heroCss),
  'C2 真源 CSS 全部带 .noxc-yunamo 作用域，不污染内页');
const imports = (main.match(/^import '\.\/styles\//gm) || []).length;
check(imports === 5, `C3 样式入口仍是 5 层（实测 ${imports}），health-check 契约不变`);
check(heroHtml.includes('export function buildYunamoHero') &&
  /id="qRoot"/.test(heroHtml) && /id="searchForm"/.test(heroHtml),
  'C4 真源 hero patch 仍补了 #qName/#qRoot/#searchForm/#results 接线');

/* D. 功能与后续修复一字未动 */
check(/const free = data\.available === true \|\| data\.registered === false/.test(homeCtrl) &&
  /状态暂不可用/.test(homeCtrl),
  'D1 Z.112 合作方 WHOIS 判定仍在（回退没有把首页查询能力带回去）');
check(/cfg\.freeRegister/.test(homeCtrl) && /AI 自动审核即时开通/.test(homeCtrl),
  'D2 Z.106 免费注册与价格行口径仍在');
check(feokHome.includes('buildFeokFront'),
  'D3 Z.60 feok 首页组件留仓（删 App.tsx 四行即可回滚）');
check(ci.includes('reverie-home-render.py') && ci.includes('reverie-home-regression.ts'),
  'D4 真跑实拍与静态回归都进 CI');

/* E. 反向对照 */
const brokenRoute = app.replace("'/': HomeReveriePage", "'/': HomePage");
check(brokenRoute !== app && !/'\/': HomeReveriePage/.test(brokenRoute),
  'E1 反向：路由改回 feok 版会被 A2 抓到');
const brokenCss = main.replace("id = 'noxc-yunamo-real'", "id = 'disabled'");
check(brokenCss !== main && !/id = 'noxc-yunamo-real'/.test(brokenCss),
  'E2 反向：撤掉真源 CSS 注入会被 C1 抓到');
const brokenSwitch = rev.replace("document.documentElement.classList.remove('feok-ui')", '');
check(brokenSwitch !== rev && !/classList\.remove\('feok-ui'\)/.test(brokenSwitch),
  'E3 反向：漏掉 feok-ui 摘除会被 B3 抓到');

for (const m of bad) console.log('  ✗ ' + m);
console.log(`Z.113 reverie 首页回退静态契约：${ok.length} 通过，${bad.length} 失败`);
if (bad.length) process.exit(1);
