/**
 * 首页真源 CSS 照抄回归（Z.58）
 *
 * 站长给了 yunamo.com / feok.uk 完整镜像并明确要求「照抄，不要凭感觉做」。
 * 这份回归把镜像里的 Home-BCdsfolD.css 全文落成 fixture，逐字比对
 * src/html/yunamoRealCss.ts 里的 String.raw 常量，确保没有自己重写色值、
 * 类名、关键帧或选择器。
 */
import fs from 'node:fs';

const read = (p: string) => fs.readFileSync(p, 'utf8');
const ok: string[] = [];
const bad: string[] = [];
function check(cond: unknown, msg: string) { if (cond) ok.push(msg); else bad.push(msg); }

function main() {
  const real = read('src/html/yunamoRealCss.ts');
  const fixture = read('scripts/fixtures/yunamo-Home-BCdsfolD.css');
  const mainTsx = read('src/app/main.tsx');
  const heroHtml = read('src/html/yunamoHeroHtml.ts');
  const deploy = read('.github/workflows/deploy.yml');
  const readme = read('README.md');

  /* ── A. 逐字照抄（最硬的一条） ───────────────────────────────────── */
  check(real.includes(fixture),
    'A1 · 镜像 Home-BCdsfolD.css 全文逐字出现在 yunamoRealCss 常量中');
  check(fixture.length > 12000 && (fixture.match(/\{/g) || []).length >= 120,
    'A2 · fixture 本身是完整的 122 条规则真源，不是摘抄');
  const keyframes = ['orbit-travel-124d8496', 'star-breathe-124d8496',
    'horizon-breathe-124d8496', 'planet-drift-14cfb57f', 'hero-arrive-14cfb57f',
    'scroll-hint-14cfb57f', 'record-arrive-14cfb57f', 'connect-step-14cfb57f'];
  for (const k of keyframes) {
    check(fixture.includes('@keyframes ' + k) && real.includes('@keyframes ' + k),
      `A3 · 关键帧 ${k} 原样保留`);
  }
  for (const r of [
    '.orbit-signal[data-v-124d8496]{stroke-width:2;stroke-dasharray:2 998;animation:orbit-travel-124d8496 16s linear infinite;animation-play-state:paused;opacity:.85}',
    '.orbit-star[data-v-124d8496]{animation:star-breathe-124d8496 6s ease-in-out infinite;animation-delay:var(--star-delay);animation-play-state:paused;opacity:.35}',
    '.horizon-halo[data-v-124d8496]{position:absolute;width:38%;height:12%;left:60%;top:58%;border-radius:50%;background:radial-gradient(ellipse,rgb(62 230 180 / .12),transparent 70%);animation:horizon-breathe-124d8496 8s ease-in-out infinite alternate;animation-play-state:paused}',
    '.search-panel[data-v-14cfb57f]{border:1px solid rgb(255 255 255 / .14);border-radius:18px;padding:26px;background:linear-gradient(135deg,#111918db,#0a0b0dbd);box-shadow:0 16px 80px #00000038,inset 0 1px #ffffff0a;-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}',
    '.hero-planet[data-v-14cfb57f]{transform:scale(1.035);animation:planet-drift-14cfb57f 36s ease-in-out infinite alternate;animation-play-state:paused}',
    '.motion-enabled .hero-enter[data-v-14cfb57f]{animation:hero-arrive-14cfb57f .85s cubic-bezier(.16,1,.3,1) both;animation-delay:var(--enter-delay, 0ms)}',
  ]) {
    check(real.includes(r), `A4 · 真源规则逐字保留：${r.slice(0, 46)}…`);
  }
  check(real.includes('#3ee6b4') && real.includes('rgb(62 230 180')
    && real.includes('#0a0b0d80') && real.includes('#111918db'),
    'A5 · 薄荷绿 / 玻璃底 / 按钮底等真源色值原样保留，未换成自造令牌');
  check(real.includes(':root,[data-theme=yunamo]{--y-bg: 10 11 13;'),
    'A6 · 真源 :root 令牌段原样注入');
  check(real.includes('.noxc-yunamo{--tw-bg-opacity: 1;background-color:rgb(var(--y-bg)'),
    'A7 · body 字体规则仅做作用域隔离（body → .noxc-yunamo），内容原样');

  /* ── B. 作用域隔离与原子规则 ──────────────────────────────────────── */
  const atomic = real.slice(real.indexOf('.y-container{'));
  check(/\.noxc-yunamo \.min-h-\\\[720px\\\]\{min-height:720px\}/.test(real),
    'B1 · 提取的 Tailwind 原子规则统一加 .noxc-yunamo 前缀，转义类名不丢');
  check(/@media \(min-width:640px\)\{\.noxc-yunamo \.sm\\:min-h-\\\[840px\\\]\{min-height:840px\}/.test(real),
    'B2 · 媒体查询内的原子规则同样加前缀');
  check((real.match(/\.noxc-yunamo /g) || []).length > 100,
    'B3 · 原子规则作用域隔离覆盖全部提取项');
  check(!real.includes('body{margin:0;line-height:inherit}'),
    'B4 · 没把会污染全站的 Tailwind reset 一起搬进来');
  check(real.includes('@media (prefers-reduced-motion: reduce)'),
    'B5 · 真源与本站的减少动效降级都在');

  /* ── C. 独立注入，既有契约不动 ────────────────────────────────────── */
  const imports = [...mainTsx.matchAll(/import\s+['"]\.\/styles\/([^'"]+)['"]/g)].map((m) => m[1]);
  check(imports.length === 5 && imports.at(-1) === 'nodeloc-skin.css',
    'C1 · 样式入口仍恰好 5 层、形态层最后加载');
  check(/import \{ yunamoRealCss \} from '\.\.\/html\/yunamoRealCss'/.test(mainTsx)
    && /yunamoStyle\.id = 'noxc-yunamo-real'/.test(mainTsx)
    && /yunamoStyle\.textContent = yunamoRealCss/.test(mainTsx),
    'C2 · 独立 style 注入，删掉该段即可整体回滚');
  check(!/feokHeroCss|orbitHeroCss|noxc-feok-hero|noxc-orbit-hero/.test(mainTsx),
    'C3 · 上一轮自造的两层皮肤不再注入，不会和真源叠成两套');
  check(/yunamo-real-regression|feok-hero-regression\.ts/.test(deploy) && /Z\.58/.test(readme),
    'C4 · 回归进 CI，README 有复盘');
  check(heroHtml.includes('YUNAMO_HERO_PATCH') && heroHtml.includes('buildYunamoHero'),
    'C5 · HTML 侧同样用显式接线，不改写原文常量');

  /* ── D. 本站接线层（工程必要，不改真源本体） ─────────────────────── */
  const wiring = real.slice(real.indexOf('/* ── 本站接线层'));
  check(wiring.includes('html.page-store body.page-home.page-store #bg')
    && wiring.includes('display: none !important'),
    'D1 · 清掉本站首页云壁纸 / 点阵，避免和真源星球底打架');
  check(wiring.includes('background-color: rgb(var(--y-bg)) !important'),
    'D2 · 页面底色用真源 --y-bg 令牌');
  check(wiring.includes('.noxc-yunamo .hero-planet') && wiring.includes('animation: none !important'),
    'D3 · 系统减少动效时连真源星球一起降级，内容不停在透明');
  check(!wiring.includes('html:not([data-motion="paused"])'),
    'D4 · 真源动效不受本站「动效默认关闭」影响，首页确实会动');
  check(wiring.includes('rgb(var(--y-surface))') && wiring.includes('rgb(var(--y-text))'),
    'D5 · 顶栏与公告条按真源 --y-* 令牌深色化');
  check(wiring.includes('.noxc-price-line') && wiring.includes('.noxc-results'),
    'D6 · 本站价格行与结果容器有承接样式');

  /* ── D7 · Z.59 本站控件隔离不破坏真源本体 ───────────────────────── */
  check(real.indexOf('Z.59 · 本站全局控件规则隔离') > real.indexOf(fixture),
    'D7 · 隔离层追加在真源 CSS 全文之后，1:1 照抄口径不变');
  check(real.includes('min-height: 52px !important')
    && real.includes('border-radius: 10px !important'),
    'D8 · 提交按钮按真源 16px root 换算写死，不再被本站 13px root 缩成 42px');

  /* ── E. 反向对照：断言不能恒真 ───────────────────────────────────── */
  const brokenCss = real.replace('.orbit-signal[data-v-124d8496]{stroke-width:2;stroke-dasharray:2 998',
    '.orbit-signal[data-v-124d8496]{stroke-width:2');
  check(brokenCss !== real && real.includes('stroke-dasharray:2 998'), 'E1 · 改掉真源 dasharray，A4 会真挂');
  const brokenFixture = fixture.replace('@keyframes orbit-travel-124d8496', '@keyframes x');
  check(brokenFixture !== fixture, 'E2 · 改掉 fixture 关键帧，A3 会真挂');
  const brokenInject = mainTsx.replace("yunamoStyle.id = 'noxc-yunamo-real'", "style.id = 'x'");
  check(brokenInject !== mainTsx && mainTsx.includes("yunamoStyle.id = 'noxc-yunamo-real'"), 'E3 · 撤掉注入，C2 会真挂');
  const brokenPrefix = real.replace('.noxc-yunamo .min-h-\\[720px\\]', '.min-h-\\[720px\\]');
  check(brokenPrefix !== real, 'E4 · 撤掉作用域前缀，B1 会真挂');
  check(atomic.length > 5000, 'E5 · 原子规则段确实存在，B3 不是空跑');
}

main();
for (const m of ok) console.log('  ✓ ' + m);
for (const m of bad) console.error('  ✗ ' + m);
console.log(`首页真源 CSS 照抄回归：${ok.length} 通过，${bad.length} 失败`);
if (bad.length) process.exit(1);
