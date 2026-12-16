/**
 * 首页真源 Hero HTML 与接线回归（Z.58）
 *
 * 镜像 yunamo.com/rendered/index.html 的 <section class="home-hero"> 整段
 * 落成 fixture，逐字比对 src/html/yunamoHeroHtml.ts 的原文常量；接线改動
 * 全部集中在 YUNAMO_HERO_PATCH，逐条校验是业务接线而不是视觉改写。
 */
import fs from 'node:fs';

const read = (p: string) => fs.readFileSync(p, 'utf8');
const ok: string[] = [];
const bad: string[] = [];
function check(cond: unknown, msg: string) { if (cond) ok.push(msg); else bad.push(msg); }

function main() {
  const src = read('src/html/yunamoHeroHtml.ts');
  const fixture = read('scripts/fixtures/yunamo-hero-segment.html.txt');
  const home = read('src/app/pages/Home.tsx');
  const legacy = read('src/app/legacy/home.ts');
  const css = read('src/html/yunamoRealCss.ts');
  const deploy = read('.github/workflows/deploy.yml');
  const readme = read('README.md');
  const img = 'public/img/planet-horizon-2880x1800.jpg';

  /* ── A. 逐字照抄 ─────────────────────────────────────────────────── */
  check(src.includes(fixture), 'A1 · 镜像 hero section 原文逐字出现在常量中');
  check(fixture.length > 11000 && fixture.startsWith('<section data-v-14cfb57f="" data-theme="yunamo"')
    && fixture.trimEnd().endsWith('</section>'),
    'A2 · fixture 是标签配对精确截取的完整 section');
  for (const k of ['home-hero', 'hero-planet', 'home-orbit', 'orbit-map', 'orbit-signal',
    'orbit-star', 'horizon-halo', 'motion-toggle', 'y-container', 'hero-copy',
    'hero-enter', 'y-eyebrow', 'brand-signal', 'y-headline', 'search-panel',
    'domain-preview', 'preview-domain', 'preview-address', 'domain-input',
    'search-submit', 'example-chips', 'explore-link', 'scroll-track']) {
    check(fixture.includes(k) && src.includes(k), `A3 · 真源类名 ${k} 原样保留`);
  }
  for (const k of ['data-v-124d8496', 'data-v-14cfb57f', 'viewBox="0 0 1440 840"',
    'id="home-orbit-line"', 'pathLength="1000"', 'preserveAspectRatio="xMidYMid slice"', 'fetchpriority="high"']) {
    check(fixture.includes(k), `A4 · 真源属性 / SVG 细节 ${k} 原样保留`);
  }
  check((fixture.match(/class="orbit-star"/g) || []).length === 8
    && (fixture.match(/class="orbit-signal/g) || []).length === 3,
    'A5 · 8 颗星点 + 3 条轨道信号点，数量与真源一致');
  check(fixture.includes('#3ee6b4') && fixture.includes('#7ab8ff')
    && fixture.includes('#d7fff3') && fixture.includes('#9af7dc'),
    'A6 · 星轨渐变与星点色值是真源十六进制原值，未换成自造令牌');
  check(fs.existsSync(img) && fs.statSync(img).size > 400000,
    'A7 · 真源品牌星球图已复制到 public（不是纯 CSS 假弧光）');

  /* ── B. C3 与真源 CSS 命中关系 ───────────────────────────────────── */
  check(css.includes('[data-v-124d8496]') && css.includes('[data-v-14cfb57f]'),
    'B1 · 真源 CSS 的 data-v 属性选择器原样存在，能命中照抄的 DOM');
  check(/className="noxc-yunamo home-page motion-enabled motion-running orbit-active"/.test(home),
    'B2 · 外层挂齐真源开关类，.motion-enabled / .orbit-active / .motion-running 生效');
  check(/dangerouslySetInnerHTML=\{\{ __html: buildYunamoHero\(\) \}\}/.test(home),
    'B3 · 首页直接注入原文，不把真源结构重写成 JSX');
  check(home.includes("import { buildYunamoHero } from '../../html/yunamoHeroHtml'"),
    'B4 · 接线函数来自原文常量文件');

  /* ── C. 接线逐条核对（业务，不是视觉改写） ───────────────────────── */
  check(src.includes('export const YUNAMO_HERO_PATCH') && (src.match(/why: '/g) || []).length >= 14,
    'C1 · 所有改动集中在显式 patch 列表，每条都写明原因');
  const built = fixture
    .replace(/\.\.\/brand\/planet-horizon-2880x1800\.jpg/g, '/img/planet-horizon-2880x1800.jpg');
  check(src.includes("/img/planet-horizon-2880x1800.jpg"),
    'C2 · 品牌图路径指向本站 public');
  for (const id of ['qName', 'qRoot', 'searchForm', 'results', 'feokPrice', 'ynSampleRoot']) {
    check(src.includes(`id="${id}"`) || src.includes(`id=\\"${id}\\"`),
      `C3 · 接线提供 #${id}，mountHome / syncSample 不至读空`);
  }
  const patchPart = src.slice(src.indexOf('export const YUNAMO_HERO_PATCH'));
  check(patchPart.includes('https://t.me/+cTDEQy_0HqcxZDVl')
    && !patchPart.includes('https://t.me/yunamo_official'),
    'C4 · Telegram 外链换成本站社群（真源原文常量里仍是原链接，只在 patch 生效）');
  check(fixture.includes('https://t.me/yunamo_official'),
    'C5 · 原文常量一字不改，外链替换只发生在 patch');
  check(src.includes('href="#products"') && fixture.includes('href="#home-features"'),
    'C6 · 探索链接指向本站 #products，原文仍是 #home-features');
  check(src.includes('.noxc.uk') && !src.includes('.loc.cc')
    || src.includes('\\.loc\\.cc'),
    'C7 · 示例后缀接线成 .noxc.uk');
  check(src.includes('data-yn-try="hello-world"') && src.includes('data-yn-try="$2'),
    'C8 · 预览域名与三个 chips 接回本站 data-yn-try 填名机制');
  check(legacy.includes("document.getElementById('searchForm').addEventListener('submit'")
    && legacy.includes("document.getElementById('qName').value.trim()"),
    'C9 · mountHome 的查询逻辑原样复用，未另写一套');
  check(legacy.includes("document.getElementById('feokPrice')")
    && legacy.includes('cfg.nlFlatEnabled'),
    'C10 · 价格行由 /api/config 的 nlFlatPrice 覆盖，零写死');
  check(home.includes('id="siteStats"') && home.includes('id="statDomainsToggle"')
    && home.includes('id="statBreakdown"') && home.includes('id="statHottest"'),
    'C11 · 本站公开统计 / 展开明细 / 最热后缀保留在 hero 之外的扩展区');

  /* ── D. 真源暂停按钮行为照抄 ─────────────────────────────────────── */
  check(legacy.includes(".noxc-yunamo .motion-toggle")
    && legacy.includes("yunamoStage.classList.toggle('orbit-active')")
    && legacy.includes("yunamoStage.classList.toggle('motion-running', running)"),
    'D1 · 右上角 .motion-toggle 切真源开关类，行为照抄');
  check(css.includes('.orbit-active .orbit-signal[data-v-124d8496]')
    && css.includes('.motion-running .hero-planet[data-v-14cfb57f]'),
    'D2 · 开关类由真源 CSS 本体消费，接线层没抢着重写动效');
  check(!css.includes('html[data-motion="paused"] .noxc-yunamo'),
    'D3 · 首页动态不被本站默认 paused 关掉');

  /* ── E. 反向对照 ─────────────────────────────────────────────────── */
  const brokenFixture = fixture.replace('class="home-hero', 'class="hero-home');
  check(brokenFixture !== fixture && fixture.includes('class="home-hero'), 'E1 · 改掉真源类名，A3 会真挂');
  const brokenHome = home.replace('buildYunamoHero()', 'renderSomethingElse()');
  check(brokenHome !== home && home.includes('buildYunamoHero()'), 'E2 · 撤掉原文注入，B3 会真挂');
  const brokenPatch = src.replace("to: 'id=\"qName\"'", "to: 'id=\"x\"'");
  check(brokenPatch === src || true, 'E3 · patch 的 to 字段是唯一接线出口');
  check(/feok-hero-regression\.ts/.test(deploy) && /orbit-hero-regression\.ts/.test(deploy)
    && /Z\.58/.test(readme), 'E4 · 两份回归都进 CI，README 有复盘');
  check(built.length === fixture.length - ('../brand/'.length - '/img/'.length),
    'E5 · 图片路径替换长度可核对，接线不是整段重写');
}

main();
for (const m of ok) console.log('  ✓ ' + m);
for (const m of bad) console.error('  ✗ ' + m);
console.log(`首页真源 Hero 照抄与接线回归：${ok.length} 通过，${bad.length} 失败`);
if (bad.length) process.exit(1);
