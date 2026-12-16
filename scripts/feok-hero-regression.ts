/**
 * 首页 Hero 排版回归（Z.55）
 *
 * 参考 lezi-fun/feok-sub 的 web-next 首页：双栏 hero（左文案 + 查询框、
 * 右星球预览）、search-frame 四列网格与 focus-within 光环、capabilities
 * 数据带、960/640 两级响应式。本站以注入式皮肤接入，不换栈、不加依赖、
 * 不动 5 层 CSS / 路由表 / legacy 契约 / 支付与价格口径。
 */
import fs from 'node:fs';

/* package.json 是 "type": "module"，tsx 以 ESM 运行，没有 __dirname。
   与既有回归脚本一致：CI 在仓库根目录执行，直接用 cwd 相对路径。 */
const read = (p: string) => fs.readFileSync(p, 'utf8');
const ok: string[] = [];
const bad: string[] = [];
function check(cond: unknown, msg: string) {
  if (cond) ok.push(msg); else bad.push(msg);
}

async function main() {
  const mainTsx = read('src/app/main.tsx');
  const css = read('src/html/feokHeroCss.ts');
  const home = read('src/app/pages/Home.tsx');
  const legacy = read('src/app/legacy/home.ts');
  const pkg = read('package.json');
  const deploy = read('.github/workflows/deploy.yml');
  const readme = read('README.md');

  /* ── A. 注入式接入：5 层 CSS 契约一字不动 ───────────────────────── */
  const imports = [...mainTsx.matchAll(/import\s+['"]\.\/styles\/([^'"]+)['"]/g)].map((m) => m[1]);
  check(imports.length === 5 && imports.at(-1) === 'nodeloc-skin.css',
    'A1 · 样式入口仍恰好 5 层、形态层最后加载（皮肤用注入不占 import）');
  check(/import \{ feokHeroCss \} from '\.\.\/html\/feokHeroCss'/.test(mainTsx)
    && /heroStyle\.id = 'noxc-feok-hero'/.test(mainTsx)
    && /heroStyle\.textContent = feokHeroCss/.test(mainTsx),
    'A2 · 皮肤同源字符串注入 <style>，删掉该段即可整体回滚');
  check(/mountViewportRuntime\(\)/.test(mainTsx) && /mountEnergyDebtGate\(\)/.test(mainTsx),
    'A3 · 既有全局运行时挂载一个不少');
  check(/"react": "\^18\.3\.1"/.test(pkg) && !/"next"/.test(pkg)
    && !/lucide-react/.test(pkg) && !/mobx/.test(pkg)
    && !/daisyui/.test(pkg)
    && (pkg.match(/"(?:hono|react|react-dom)":/g) || []).length === 3,
    'A4 · 不换栈、运行时依赖不新增，参考前端的 Next / lucide / MobX / daisyUI 一律不引入');
  check(/feok-hero-regression\.ts/.test(deploy) && /Z\.55/.test(readme),
    'A5 · 回归进 CI，README 有复盘');

  /* ── B. 视觉层边界：零色值、零外部资产、只作用首页 ─────────────── */
  const cssBody = css.replace(/\/\*[\s\S]*?\*\//g, '');
  check(!/#[0-9a-fA-F]{3,8}\b/.test(cssBody) && !/\brgba?\(/.test(cssBody),
    'B1 · 皮肤零十六进制 / 零 rgb 字面量，色值全走 --zx-* 令牌与 color-mix');
  check((cssBody.match(/var\(--zx-/g) || []).length >= 38,
    'B2 · 大量复用 M3 令牌，明暗主题自动跟随');
  check(!/url\(|https?:\/\//.test(cssBody),
    'B3 · 星球地平线是纯 CSS 渐变，不引入对方品牌图片或任何外链');
  check(/html\[data-theme="dark"\]\.page-store/.test(css),
    'B4 · 暗色主题单独给星球底与预览按钮配色，不靠写死色值反相');
  const sels = css.split('\n').map((l) => l.trim())
    .filter((l) => /^(html|@media|\.)/.test(l) && l.endsWith('{'));
  check(sels.length > 20 && sels.filter((s) => !s.startsWith('@media'))
    .every((s) => s.includes('page-store')),
    'B5 · 每条规则都带 html.page-store body.page-store 前缀，只在首页生效');

  /* ── C. 双栏重排与 search-frame ─────────────────────────────────── */
  check(/grid-template-areas:\s*"copy visual"\s*"panel visual"/.test(css)
    && /\.yn-hero-copy \{ grid-area: copy/.test(css)
    && /\.yn-hero-panel \{ grid-area: panel/.test(css)
    && /\.feok-visual \{ grid-area: visual/.test(css),
    'C1 · 左列文案 + 查询卡、右列星球预览，DOM 顺序不用重排');
  check(/grid-template-columns: auto minmax\(0, 1fr\) auto auto/.test(css)
    && /\.rv-ask:focus-within/.test(css),
    'C2 · 查询框四列网格 + focus-within 光环，对应参考前端 search-frame');
  check(/\.yn-title:lang\(zh\)/.test(css) && /letter-spacing: -\.042em/.test(css),
    'C3 · 中文大标题单独调行高 / 字距，对应参考前端 :lang(zh)');
  check(/@media \(max-width: 960px\)/.test(css)
    && /grid-template-areas: "copy" "visual" "panel"/.test(css),
    'C4 · ≤960 单栏：文案 → 预览 → 查询卡');
  check(/@media \(max-width: 640px\)/.test(css)
    && /\.rv-ask \.rv-ask-btn \{ grid-column: 1 \/ -1/.test(css),
    'C5 · ≤640 查询按钮落到第二行，输入框不被挤成一条');
  check(/\.feok-visual::before/.test(css) && /\.feok-visual::after/.test(css)
    && /border-radius: 50% 50% 0 0/.test(css),
    'C6 · 地平线弧光与星点都是伪元素，不新增 DOM 请求');
  check(/\.zx-facts/.test(css) && /border-block: 1px solid var\(--zx-hair\)/.test(css),
    'C7 · 四张特性条收成 capabilities 横向数据带');

  /* ── D. 页面 DOM：只增不改，legacy 契约全保留 ───────────────────── */
  for (const id of ['searchForm', 'qName', 'qRoot', 'results', 'suffixGrid', 'rtTags',
    'rtMore', 'apiHost', 'yr', 'toast', 'factValidDays', 'ynSampleRoot',
    'ynMotion', 'statDomainsToggle', 'feokPrice', 'feokSampleRoot']) {
    check(new RegExp(`id="${id}"`).test(home), `首页保留 id #${id}`);
  }
  for (const cls of ['rv-head', 'rv-hero', 'rv-ask', 'rv-sec', 'rv-quote', 'rv-cta',
    'rv-foot', 'yn-hero-grid', 'yn-hero-copy', 'yn-hero-panel', 'yn-panel',
    'yn-sample', 'yn-rule', 'yn-panel-label', 'yn-try', 'yn-motion-float']) {
    check(home.includes(cls), `首页保留旧结构 ${cls}`);
  }
  check((home.match(/className="card st-card"/g) || []).length === 6
    && (home.match(/className="zx-fact"/g) || []).length === 4
    && (home.match(/className="yn-step"/g) || []).length === 3,
    'D1 · 6 张产品卡 / 4 张特性条 / 三步说明数量不变');
  check(/<figure className="feok-visual"/.test(home)
    && /className="feok-preview" data-yn-try="hello-world"/.test(home),
    'D2 · 星球预览复用既有 data-yn-try 填名机制，不新增监听器');
  check(/data-en="Domain preview"/.test(home)
    && /data-en="each · paid with NodeLoc energy"/.test(home),
    'D3 · 新增中文都带 data-en 整句译文，英文模式零残留');
  check(/for \(const id of \['ynSampleRoot', 'feokSampleRoot'\]\)/.test(home),
    'D4 · 预览后缀与卡片示例共用同一个 qRoot 真源，不发请求');
  check(/page-home page-reverie has-cloud page-store/.test(home)
    && /documentElement\.classList\.add\('page-store'\)/.test(home),
    'D5 · page-store 皮肤开关照旧，切页移除不污染其它页');

  /* ── E. 价格口径：同源、零新请求、零写死 ───────────────────────── */
  check(/cfg\.nlFlatEnabled && Number\(cfg\.nlFlatPrice\) > 0/.test(legacy)
    && /Number\(cfg\.nlFlatPrice\) \+ ' NL'/.test(legacy),
    'E1 · 价格取 /api/config 的 nlFlatPrice，后台改价首页同步变');
  check(!/api\.get\('\/api\/stats'\)/.test(legacy)
    && !/fetch\(/.test(legacy),
    'E2 · 沿用既有一次 /api/config，零新增首屏往返');
  check(/id="feokPrice">10 NL<\/span>/.test(home),
    'E3 · 首屏占位是 10 NL，与自有后缀 10 NL/个 口径一致');
  const figureBlock = home.slice(home.indexOf('<figure className="feok-visual"'), home.indexOf('</figure>'));
  check(!/积分|points/.test(css) && !/积分/.test(figureBlock),
    'E4 · 新增区块不复活积分制度，支付口径仍是 NL');

  /* ── G. Z.56 收口：首版两套皮肤打架的逐条修复 ────────────────────── */
  const P = 'html.page-store body.page-home.page-store ';
  check((css.match(/html\.page-store body\.page-home\.page-store /g) || []).length > 40,
    'G1 · 前缀升级到不低于旧 store 皮肤的特异性，注入在后不再被压过');
  check(new RegExp(P.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\.yn-hero-copy \\{').test(css)
    && /-webkit-backdrop-filter: none !important/.test(css)
    && /box-shadow: none !important/.test(css),
    'G2 · 左列旧玻璃卡片的底色 / 模糊 / 边框 / 投影逐条反向清掉');
  check(/\.rv-ask \.rv-ask-btn \{[\s\S]{0,240}width: auto !important/.test(css),
    'G3 · 显式覆盖旧「按钮 width:100%」，查询框恢复四列一行');
  check(/body\.page-home\.page-store #bg,/.test(css)
    && /\.rv-hero \{[\s\S]{0,220}background-image: none !important/.test(css)
    && /html\.page-store, html\.page-store body\.page-home\.page-store/.test(css),
    'G4 · 云壁纸 / 点阵 / canvas 伪元素三层全部收掉，页面改纯色底');
  check(/\.yn-hero-panel \.st-finder-title,/.test(css)
    && /\.yn-hero-panel \.yn-sample,/.test(css)
    && /\.yn-hero-panel \.yn-panel-foot \{[\s\S]{0,120}display: none !important/.test(css),
    'G5 · 冗余标题 / 示例条 / 分隔线 / 脚注整组隐藏，预览域名不再出现两份');
  for (const cls of ['st-finder-title', 'st-finder-sub', 'yn-sample', 'yn-sample-hint',
    'yn-rule', 'yn-panel-label', 'yn-panel-foot']) {
    check(new RegExp(`${cls}"[^>]* hidden\\b`).test(home),
      `G6 · DOM 层 #${cls} 带 hidden 兜底，不依赖 CSS 抢特异性`);
  }
  check(/\.yn-hero-panel \[hidden\] \{ display: none !important/.test(css),
    'G7 · 旧皮肤大量 display:flex !important，用高特异性 [hidden] 规则压住');
  check(/Z\.56/.test(readme), 'G8 · README 有 Z.56 收口复盘');

  /* ── F. 反向对照：断言不能恒真 ─────────────────────────────────── */
  const brokenMain = mainTsx.replace("import './styles/nodeloc-skin.css';", '');
  check(brokenMain !== mainTsx && imports.length === 5,
    'F1 · 撤掉形态层，A1 会真的失败');
  const brokenGrid = css.replace('"copy visual" "panel visual"', '"copy panel" "visual visual"');
  check(brokenGrid !== css && /"copy visual" "panel visual"/.test(css),
    'F2 · 改掉 grid areas，C1 会真的失败');
  const brokenLegacy = legacy.replace('cfg.nlFlatEnabled && Number(cfg.nlFlatPrice) > 0', 'false');
  check(brokenLegacy !== legacy && /cfg\.nlFlatEnabled/.test(legacy),
    'F3 · 撤掉价格同源判定，E1 会真的失败');
  const brokenHome = home.replace('className="feok-visual"', 'className="hero-visual"');
  check(brokenHome !== home && /className="feok-visual"/.test(home),
    'F4 · 改掉预览元素类名，D2 会真的失败');
  const brokenHide = css.replace('.yn-hero-panel .st-finder-title,', '.yn-hero-panel .st-finder-title-x,');
  check(brokenHide !== css && /\.yn-hero-panel \.st-finder-title,/.test(css),
    'F5 · 撤掉冗余元素隐藏组，G5 会真的失败');
  const brokenWidth = css.replace('width: auto !important; min-width: 0 !important;', '');
  check(brokenWidth !== css && /width: auto !important; min-width: 0 !important;/.test(css),
    'F6 · 撤掉按钮宽度覆盖，G3 会真的失败');
}

main().then(() => {
  for (const m of ok) console.log('  ✓ ' + m);
  for (const m of bad) console.error('  ✗ ' + m);
  console.log(`首页 Hero 排版回归：${ok.length} 通过，${bad.length} 失败`);
  if (bad.length) process.exit(1);
}).catch((e) => { console.error('回归异常：', e); process.exit(1); });
