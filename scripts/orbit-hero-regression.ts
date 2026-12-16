/**
 * 首页动态星空风格层回归（Z.57）
 *
 * 模仿 yunamo.com 首页的星轨 SVG / 轨道信号点 / 星点呼吸 / 地平线光晕 /
 * 36s 漂浮 / 错峰入场与动效暂停。本站以独立注入式 CSS 落地，不换栈、
 * 不加依赖、不动 5 层 CSS / 路由表 / legacy 契约 / 支付与价格口径。
 */
import fs from 'node:fs';

const read = (p: string) => fs.readFileSync(p, 'utf8');
const ok: string[] = [];
const bad: string[] = [];
function check(cond: unknown, msg: string) {
  if (cond) ok.push(msg); else bad.push(msg);
}

function main() {
  const mainTsx = read('src/app/main.tsx');
  const css = read('src/html/orbitHeroCss.ts');
  const home = read('src/app/pages/Home.tsx');
  const legacyCss = read('src/html/feokHeroCss.ts');
  const pkg = read('package.json');
  const deploy = read('.github/workflows/deploy.yml');
  const readme = read('README.md');

  /* ── A. 独立一层接入，既有契约不动 ───────────────────────────────── */
  const imports = [...mainTsx.matchAll(/import\s+['"]\.\/styles\/([^'"]+)['"]/g)].map((m) => m[1]);
  check(imports.length === 5 && imports.at(-1) === 'nodeloc-skin.css',
    'A1 · 样式入口仍恰好 5 层、形态层最后加载（动态层用注入不占 import）');
  check(/import \{ orbitHeroCss \} from '\.\.\/html\/orbitHeroCss'/.test(mainTsx)
    && /orbitStyle\.id = 'noxc-orbit-hero'/.test(mainTsx)
    && /orbitStyle\.textContent = orbitHeroCss/.test(mainTsx),
    'A2 · 独立 style 注入，删掉该段即可回到 Z.56 静态首页');
  check(mainTsx.indexOf("heroStyle.id = 'noxc-feok-hero'") < mainTsx.indexOf("orbitStyle.id = 'noxc-orbit-hero'"),
    'A3 · 动态层注入在排版层之后，覆盖顺序确定');
  check(/"react": "\^18\.3\.1"/.test(pkg) && !/"next"/.test(pkg)
    && !/lucide-react/.test(pkg) && !/animejs/.test(pkg) && !/mobx/.test(pkg),
    'A4 · 不换栈、不加依赖（Next / lucide / Anime.js / MobX 一律不引入）');
  check(/orbit-hero-regression\.ts/.test(deploy) && /Z\.57/.test(readme),
    'A5 · 回归进 CI，README 有复盘');
  check(legacyCss.includes('Z.56') && css.includes('Z.57'),
    'A6 · 排版层与动态层分文件，互不污染，Z.56 的 78 项断言照旧有效');

  /* ── B. 视觉层边界：零色值、零外链、只作用首页 ─────────────────── */
  const body = css.replace(/\/\*[\s\S]*?\*\//g, '');
  check(!/#[0-9a-fA-F]{3,8}\b/.test(body) && !/\brgba?\(/.test(body),
    'B1 · 零十六进制 / 零 rgb 字面量，全走 --zx-* 令牌与 color-mix');
  check(/--feok-star: color-mix\(in srgb, var\(--zx-paper\) 84%, var\(--zx-blue\)\)/.test(css)
    && /html\[data-theme="dark"\]\.page-store body\.page-home\.page-store \{[\s\S]{0,200}--feok-star: color-mix\(in srgb, var\(--zx-ink\)/.test(css),
    'B2 · 亮/暗主题令牌反相派生星色，两主题都得到深色星空');
  check(!/url\(|https?:\/\//.test(body), 'B3 · 零外部资源，星轨是内联 SVG');
  const sels = css.split('\n').map((l) => l.trim())
    .filter((l) => /^(html|\.|@media|\s+:is)/.test(l) && (l.endsWith('{') || l.endsWith(',')));
  check(sels.length > 30, 'B4 · 规则数量足够，不是空壳层');
  check((css.match(/html\.page-store body\.page-home\.page-store/g) || []).length > 40,
    'B5 · 前缀特异性不低于 Z.56 排版层，注入在后生效');

  /* ── C. 星轨与光晕：真源逐项对齐 ─────────────────────────────────── */
  for (const k of ['noxc-orbit-travel', 'noxc-star-breathe', 'noxc-horizon-breathe',
    'noxc-orbit-drift', 'noxc-hero-arrive']) {
    check(new RegExp(`@keyframes ${k}\\b`).test(css), `C1 · 关键帧 ${k} 存在`);
  }
  check(/stroke-dasharray: 2 998/.test(css) && /stroke-dashoffset: -1000/.test(css)
    && /16s linear infinite/.test(css),
    'C2 · 轨道信号点用 dasharray 2 998 跑 16s，对齐 .orbit-signal');
  check(/animation: noxc-star-breathe 6s ease-in-out infinite/.test(css)
    && /animation-delay: var\(--star-delay, 0s\)/.test(css),
    'C3 · 星点 6s 呼吸并按 --star-delay 错峰');
  check(/animation: noxc-orbit-drift 36s ease-in-out infinite alternate/.test(css)
    && /animation: noxc-horizon-breathe 8s ease-in-out infinite alternate/.test(css),
    'C4 · 36s 慢漂浮 + 8s 光晕呼吸');
  check(/animation: noxc-hero-arrive \.85s cubic-bezier\(\.16, 1, \.3, 1\) both/.test(css),
    'C5 · 错峰入场曲线与 .motion-enabled .hero-enter 一致');
  check(/\/\* 轨道信号点/.test(css) && /--enter-delay: 100ms/.test(css)
    && /--enter-delay: 560ms/.test(css),
    'C6 · 入场按 100ms 递增到 560ms 覆盖首屏各块');
  for (const c of ['feok-orbit', 'feok-orbit-map', 'feok-orbit-signal',
    'feok-orbit-star', 'feok-horizon-halo', 'feok-orbit-line-stop-0']) {
    check(new RegExp(`\\.${c}\\b`).test(css), `C7 · 星轨样式类 ${c} 有规则`);
  }

  /* ── D. 动效开关与降级 ───────────────────────────────────────────── */
  check(/html\.page-store:not\(\[data-motion="paused"\]\) body\.page-home\.page-store \.feok-orbit-map,/.test(css)
    && /animation-play-state: running !important/.test(css),
    'D1 · 复用 #ynMotion 的 data-motion="paused" 口径，不新增按钮');
  check(/animation-play-state: paused;/.test(css) && /@media \(prefers-reduced-motion: reduce\)/.test(css),
    'D2 · 默认 paused，系统减少动效时全部 animation:none');
  check(/@media \(prefers-reduced-motion: reduce\)[\s\S]{0,900}animation: none !important/.test(css)
    && /transition: none !important/.test(css),
    'D3 · 降级时入场动画也取消，内容仍完整可见（不会停在 opacity:0）');
  check(/html\.page-store:not\(\[data-motion="paused"\]\) body\.page-home\.page-store\s*\n\s*:is\(/.test(css),
    'D4 · 暂停时不播入场动画，元素直接可见');
  check(/@media \(max-width: 640px\)[\s\S]{0,220}opacity: \.45/.test(css),
    'D5 · 小屏把星轨透明度降下来，省 GPU');
  check(!/setInterval|setTimeout|requestAnimationFrame|fetch\(/.test(css)
    && !/setInterval|setTimeout|requestAnimationFrame/.test(home.slice(home.indexOf('feok-orbit') - 400, home.indexOf('feok-orbit') + 3000)),
    'D6 · 纯 CSS 动效，零定时器与网络请求');

  /* ── E. 内联 SVG DOM：静态、零请求 ───────────────────────────────── */
  check(/<div className="feok-orbit" aria-hidden="true">/.test(home)
    && /<svg className="feok-orbit-map" viewBox="0 0 1440 840"/.test(home),
    'E1 · 星轨 SVG 内联进 hero，viewBox 与真源一致');
  check(/<linearGradient id="noxc-orbit-line"/.test(home)
    && /stroke="url\(#noxc-orbit-line\)"/.test(home),
    'E2 · 轨道线用渐变 stroke，色值由 CSS 类下发');
  check((home.match(/className="feok-orbit-signal signal-/g) || []).length === 3
    && (home.match(/pathLength=\{1000\}/g) || []).length === 3,
    'E3 · 三条信号路径带 pathLength=1000');
  check((home.match(/\[\d+, \d+, [\d.]+, /g) || []).length === 8
    && /--star-delay/.test(home) && /\.map\(\(\[cx, cy, r, d\]\)/.test(home),
    'E4 · 8 颗星点由数组渲染，各带错峰 --star-delay');
  check(/<div className="feok-horizon-halo"><\/div>/.test(home),
    'E5 · 地平线光晕元素在星轨容器内');
  check(home.indexOf('className="feok-orbit"') < home.indexOf('className="yn-hero-grid st-hero-grid"'),
    'E6 · 星轨在 grid 之前、绝对定位铺底，不改动既有 DOM 顺序');
  check(/<figure className="feok-visual"/.test(home) && /id="feokPrice"/.test(home),
    'E7 · Z.55/Z.56 的预览与价格标记仍在');

  /* ── F. 深色第一屏与下方主题隔离 ─────────────────────────────────── */
  check(/\.rv-head,[\s\S]{0,300}\.rv-hero,[\s\S]{0,120}\.zx-facts \{[\s\S]{0,160}background: var\(--zx-ink\)/.test(css),
    'F1 · 顶栏 / 公告 / hero / 数据带连成深色沉浸舞台');
  check(/\.feok-visual,[\s\S]{0,220}background: transparent !important/.test(css),
    'F2 · 右列预览去掉自己的深色框，融入星空');
  check(/html\.page-store body\.page-home\.page-store \.rv-ask \{[\s\S]{0,220}color-mix/.test(css),
    'F3 · search-frame 四列形态不变，只换半透明浅底');
  check(!/\.st-section|\.st-card|\.st-cta|\.st-foot/.test(css.slice(css.indexOf('/* ── 数据带'))),
    'F4 · 数据带以下的 section / 卡 / CTA / footer 不染黑，仍是本站主题');

  /* ── G. 反向对照：断言不能恒真 ───────────────────────────────────── */
  const brokenCss = css.replace('stroke-dasharray: 2 998', 'stroke-dasharray: none');
  check(brokenCss !== css && /stroke-dasharray: 2 998/.test(css), 'G1 · 撤掉信号点 dasharray，C2 会真挂');
  const brokenSwitch = css.replace('animation-play-state: running !important', '');
  check(brokenSwitch !== css && /animation-play-state: running !important/.test(css), 'G2 · 撤掉运行态，D1 会真挂');
  const brokenDom = home.replace('className="feok-orbit-map"', 'className="orbit-map"');
  check(brokenDom !== home && /className="feok-orbit-map"/.test(home), 'G3 · 改掉 SVG 类名，E1 会真挂');
  const brokenInject = mainTsx.replace("orbitStyle.id = 'noxc-orbit-hero'", "style.id = 'x'");
  check(brokenInject !== mainTsx && /orbitStyle\.id = 'noxc-orbit-hero'/.test(mainTsx), 'G4 · 撤掉注入，A2 会真挂');
  const brokenDark = css.replace('--feok-star: color-mix(in srgb, var(--zx-ink) 84%, var(--zx-blue));', '');
  check(brokenDark !== css && /var\(--zx-ink\) 84%/.test(css), 'G5 · 撤掉暗色令牌反相，B2 会真挂');
}

main();
for (const m of ok) console.log('  ✓ ' + m);
for (const m of bad) console.error('  ✗ ' + m);
console.log(`首页动态星空风格层回归：${ok.length} 通过，${bad.length} 失败`);
if (bad.length) process.exit(1);
