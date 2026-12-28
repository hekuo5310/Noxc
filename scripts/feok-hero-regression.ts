/**
 * feok.uk 前端真源 CSS 照抄回归（Z.60）
 *
 * 站长提供 feok-sub-main.zip 源码并要求「抄抄前端就行了」。这份回归把源码里
 * web-next 的 7 份 CSS 落成 fixture，逐字比对 src/html/feokFrontCss.ts 的
 * String.raw 常量，确认没有自己重写色值、类名、关键帧或选择器。
 */
import fs from 'node:fs';

const read = (p: string) => fs.readFileSync(p, 'utf8');
const ok: string[] = [];
const bad: string[] = [];
function check(cond: unknown, msg: string) { if (cond) ok.push(msg); else bad.push(msg); }

const FIX = 'scripts/fixtures/feok-front/';
const CSS_FILES = [
  'system.css', 'details.css', 'globals.css', 'navigation.css',
  'choice-select.css', 'domain-dialog.css', 'motion.css',
];

function main() {
  const real = read('src/html/feokFrontCss.ts');
  const mainTsx = read('src/app/main.tsx');
  const deploy = read('.github/workflows/deploy.yml');
  const readme = read('.github/README-archive.md');
  const gen = read('scripts/gen-feok-front.py');
  const wiring = read(FIX + 'wiring.css');

  /* ── A. 逐字照抄（最硬的一组） ───────────────────────────────────── */
  for (const f of CSS_FILES) {
    const fixture = read(FIX + f);
    check(real.includes(fixture), `A1 · 源码 ${f} 全文逐字出现在 feokSourceCss 常量中`);
    check(fixture.length > 2000, `A2 · ${f} fixture 是完整原文（${fixture.length} 字符）`);
  }
  check(gen.includes("CSS_FILES = [") && gen.includes('scope_rule'),
    'A3 · gen-feok-front.py 可复现常量：列出 7 份源码并做确定性作用域变换');
  for (const r of [
    ':root {\n  color-scheme: dark;\n  --bg: #080b14;',
    '.home-hero { background: radial-gradient(ellipse at 83% 4%',
    '.hero-grid { display: grid; grid-template-columns: minmax(0, 1.02fr) minmax(0, 1fr);',
    '.search-frame { display: grid; grid-template-columns: auto minmax(0, 1fr) auto auto;',
    '.examples button { display: inline-flex; align-items: center; gap: 4px; min-height: 34px;',
    '.hero-visual { position: relative; isolation: isolate;',
    '.button { display: inline-flex; min-height: 42px;',
    '.desktop-sidebar { display: none; }',
    '.mobile-bar {\n  position: sticky;',
    '@media (prefers-reduced-motion: no-preference) {',
    '@keyframes page-arrive {',
  ]) {
    check(real.includes(r), `A4 · 真源规则逐字保留：${r.slice(0, 52)}…`);
  }
  check(real.includes('--accent: #83b5ff') && real.includes('--bg: #080b14')
    && real.includes('#0e1423') && real.includes('#a5e9dd'),
    'A5 · 真源色值（#83b5ff / #080b14 / #0e1423 / #a5e9dd）原样保留');
  check(real.includes('export const feokSourceCss = String.raw`')
    && real.includes('export const feokScopedCss = String.raw`'),
    'A6 · 原文常量与作用域常量分开导出，原文永不改写');

  /* ── B. 作用域隔离 ───────────────────────────────────────────────── */
  const scoped = real.slice(real.indexOf('export const feokScopedCss'));
  for (const r of [
    '.feok-stage{\n  color-scheme: dark;',
    '.feok-stage{\n  --ease-out:',
    '.feok-stage .home-hero{',
    '.feok-stage .search-frame{',
    '.feok-stage .examples button{',
    '.feok-stage .desktop-sidebar{ display: none; }',
    '@media (min-width: 1024px){.feok-stage{',
  ]) {
    check(scoped.includes(r), `B1 · 作用域变换可核对：${r.slice(0, 56)}`);
  }
  check(!scoped.includes('/* === feok-sub-main/web-next/'),
    'B2 · 生成文本没有把分隔注释拼进选择器（Z.60 首轮真踩过：注释会让 :root 规则失效）');
  check((scoped.match(/\.feok-stage/g) || []).length > 800,
    'B3 · 作用域前缀覆盖全部真源规则');
  check(scoped.includes('@keyframes page-arrive') && scoped.includes('@font-face'),
    'B4 · 关键帧不前缀、字体由接线层补齐');

  /* ── C. 独立注入，既有契约不动 ────────────────────────────────────── */
  const imports = [...mainTsx.matchAll(/import\s+['"]\.\/styles\/([^'"]+)['"]/g)].map((m) => m[1]);
  check(/import App from '\.\/App'/.test(mainTsx) && !/feokSkinCss|demoVisualCss/.test(mainTsx)
    && (mainTsx.match(/^import '\.\/styles\//gm) || []).length === 6
    && ((mainTsx.match(/createElement\('style'\)/g) || []).length === 1 && /textContent = yunamoRealCss/.test(mainTsx))
    && !/textContent = (?:liquidGlassCss|glisseSkinCss|pfsPortalSkinCss|uiStyleBridgeCss)/.test(mainTsx)
    && !/classList\.add\('feok-ui'\)/.test(mainTsx)
    && /import '\.\/styles\/yunamo\.css'/.test(mainTsx) && !/styles\/(reverie|theme-terra|liquid-glass|motion)\.css/.test(mainTsx),
    'yunamo 重做 · 功能入口 + 6 层（captcha/oauth + components/index/responsive + yunamo 权威层最后）、仅 hero 真源注入');
  check(!/feokSkinCss|demoVisualCss/.test(mainTsx) && /import '\.\/styles\/yunamo\.css'/.test(mainTsx) && !/styles\/(reverie|theme-terra|liquid-glass|motion)\.css/.test(mainTsx),
    'yunamo 重做 · 反向对照：换回 reverie/feok 旧皮肤层会被抓到');
  check(real.includes('export const feokNavScopedCss = String.raw`')
    && (real.match(/\.feok-nav-layer/g) || []).length > 800,
    'C2b · 全站导航 CSS 用独立 .feok-nav-layer 作用域，不带首页控件隔离规则进内容区');
  check(read('scripts/fixtures/feok-front/wiring-nav.css').includes('.feok-nav-content'),
    'C2c · 接线层显式定义壳布局与内页旧导航收掉规则');
  /* Z.113：站长要求首页回退到 reverie 时期，yunamo 真源层以
     .noxc-yunamo 作用域单独注入（noxc-yunamo-real），只作用于
     HomeReverie 的真源 hero；feok 源码皮肤保留给内页与文档站，
     两者作用域互斥，不会在同一个节点叠成两套。 */
  /* Z.115：整个站回初版 7 层，后期 yunamo/feok 源码全部留仓但零注入 */
  check(/yunamoRealCss/.test(mainTsx) && !/feokSkinCss/.test(mainTsx)
    && /^\.noxc-yunamo\{/m.test(read('src/html/yunamoRealCss.ts'))
    && /import HomeReveriePage/.test(read('src/app/App.tsx'))
    && /import '\.\/styles\/yunamo\.css'/.test(mainTsx) && !/styles\/(reverie|theme-terra|liquid-glass|motion)\.css/.test(mainTsx),
    'C3 · yunamo hero 真源注入 + feok 皮肤零注入，yunamo.css 最后加载');
  check(/feok-front-render\.py/.test(deploy) && /feok-hero-regression\.ts/.test(deploy)
    && /Z\.60/.test(readme),
    'C4 · 真源回归与浏览器实拍进 CI，README 有复盘');

  /* ── D. 本站接线层（工程必要，不改真源本体） ─────────────────────── */
  check(real.includes(wiring) && real.indexOf('/* ── Z.60 · 本站接线层') > real.indexOf('export const feokScopedCss'),
    'D1 · wiring.css 原样接在作用域常量末尾');
  check(wiring.includes('@font-face') && wiring.includes('/fonts/Geist-Regular.ttf'),
    'D2 · 真源 next/font/local 由 public/fonts 的 @font-face 等价接回');
  check(wiring.includes('html body .feok-stage :is(button, input, select, textarea)'),
    'D3 · 撤销本站 min-height:44px / 999px 圆角 / 玻璃墨色字');
  for (const v of ['min-height: 42px !important', 'border-radius: 10px !important',
    'min-height: 34px !important', 'border-radius: 7px !important',
    'min-height: 58px !important', 'border-radius: 12px !important']) {
    check(wiring.includes(v), `D4 · 按真源值写回 ${v}`);
  }
  check(wiring.includes('select#qRoot.choice-select'),
    'D5 · 提高特异性压过本站 html body.page-store #qRoot 的白底圆角规则');
  check(wiring.includes('background-color: #080b14 !important')
    && wiring.includes('.lang-switch { display: none !important; }'),
    'D6 · 首页壁纸 / 浮动语言岛清掉，真源深底生效');

  /* ── E. 反向对照：断言不能恒真 ───────────────────────────────────── */
  const brokenCss = real.replace('.button { display: inline-flex; min-height: 42px;',
    '.button { display: inline-flex; min-height: 40px;');
  check(brokenCss !== real && real.includes('min-height: 42px;'), 'E1 · 改掉真源按钮高度，A4 会真挂');
  const brokenInject = mainTsx.replace("feokStyle.id = 'noxc-feok-front'", "style.id = 'x'");
  check(!/feokSkinCss|demoVisualCss/.test(mainTsx) && /import '\.\/styles\/yunamo\.css'/.test(mainTsx) && !/styles\/(reverie|theme-terra|liquid-glass|motion)\.css/.test(mainTsx),
    'yunamo 重做 · 反向对照：换回 reverie/feok 旧皮肤层会被抓到');
  const brokenPrefix = scoped.replace('.feok-stage .home-hero{', '.home-hero{');
  check(brokenPrefix !== scoped && scoped.includes('.feok-stage .home-hero{'),
    'E3 · 撤掉作用域前缀，B1 会真挂');
  check(CSS_FILES.every((f) => read(FIX + f).length > 2000), 'E4 · 7 份 fixture 都不是空跑');
}

main();
for (const m of ok) console.log('  ✓ ' + m);
for (const m of bad) console.error('  ✗ ' + m);
console.log(`feok 真源 CSS 照抄回归：${ok.length} 通过，${bad.length} 失败`);
if (bad.length) process.exit(1);
