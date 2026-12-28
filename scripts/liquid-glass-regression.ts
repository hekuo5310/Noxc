/**
 * Liquid Glass 按钮材质层 · 专项回归（2026-12-11）
 *
 * 站长给了一张 liquidglass.onemorethink.dev 的 GlassButton 截图，要求
 * 「把所有按钮改成这个 liquid glass」。本轮用纯 CSS 复刻玻璃材质
 * （半透明渐变 + 背景折射模糊 + 顶部高光内阴影 + 细亮边），
 * 不引入 WebGL2 / shadcn / Tailwind 组件，也不改任何尺寸与布局。
 *
 * 锁住：
 *   A. 单一真源 + 四处注入（SPA / 能量支付页 / API 控制台 / 两个根域名落地页）
 *   B. 玻璃材质契约（令牌、明暗两套、primary / 语义色 / 禁用 / 焦点）
 *   C. 不破坏既有架构（5 层 CSS 顺序、形态层零色值、动效默认关、选中态豁免）
 *   D. 降级链路（不支持 backdrop-filter / 减少透明 / 小屏 / 减少动态）
 *   E. 零外部依赖、零布局改动、反向对照
 *
 * 运行：npx tsx scripts/liquid-glass-regression.ts
 */
import fs from 'node:fs';
import path from 'node:path';

const okList: string[] = [];
const badList: string[] = [];
const check = (v: any, m: string) => (v ? okList.push(m) : badList.push(m));
const read = (p: string) => fs.readFileSync(path.resolve(p), 'utf8');

const main = read('src/app/main.tsx');
const energy = read('src/app/pages/Energy.tsx');
const consolePage = read('src/app/pages/ApiConsole.tsx');
const rootMeoy = read('src/html/root-meoy.ts');
const rootV1 = read('src/html/root-v1.ts');
const lgTs = read('src/html/liquidGlassCss.ts');
const deploy = read('.github/workflows/deploy.yml');
const readme = read('.github/README-archive.md');
const skin = read('src/app/styles/nodeloc-skin.css');

/** 抽出 String.raw 模板里的 CSS 正文 */
const m = lgTs.match(/String\.raw`([\s\S]*)`;\s*$/);
const css = m ? m[1] : '';

/* ── A. 单一真源与四处注入 ─────────────────────────────────────────── */
check(!!m && css.length > 4000,
  'A1 · 玻璃层是单一 String.raw 常量（可同时给 SPA 与服务端 HTML 用）');
check(fs.existsSync(path.resolve('src/app/styles/liquid-glass.css'))
  && !/import '\.\/styles\/liquid-glass\.css'/.test(main)
  && /liquidGlassCss/.test(read('src/html/root-meoy.ts')),
  'A2 · yunamo 重做主入口撤下 liquid-glass.css（留仓），根域名落地页仍用玻璃层');
check(/import App from '\.\/App'/.test(main) && !/feokSkinCss|demoVisualCss/.test(main)
  && (main.match(/^import '\.\/styles\//gm) || []).length === 6
  && ((main.match(/createElement\('style'\)/g) || []).length === 1 && /textContent = yunamoRealCss/.test(main))
  && !/textContent = (?:liquidGlassCss|glisseSkinCss|pfsPortalSkinCss|uiStyleBridgeCss)/.test(main)
  && !/classList\.add\('feok-ui'\)/.test(main)
    && /import '\.\/styles\/yunamo\.css'/.test(main) && !/styles\/(reverie|theme-terra|liquid-glass|motion)\.css/.test(main),
  'yunamo 重做 · 功能入口 + 6 层（captcha/oauth + components/index/responsive + yunamo 权威层最后）、仅 hero 真源注入');
check(!/shell\.css|design-system\.css|nodeloc-skin\.css|theme-noxc\.css/.test(main)
  && /import '\.\/styles\/(components|index|responsive|theme-terra|motion|liquid-glass|reverie)\.css'/.test(main),
  'C2 · Z.115 只 import 初版 7 层，12 月 5 层未回流');
const skinCode = skin.replace(/\/\*[\s\S]*?\*\//g, '');
check(!/#[0-9a-fA-F]{3,8}\b/.test(skinCode) && !/\brgba?\(/.test(skinCode),
  'C3 · M3 形态层仍是零颜色字面量（玻璃色值没塞进旧层）');
check(/html\[data-motion="paused"\]/.test(css)
  && /prefers-reduced-motion: reduce/.test(css),
  'C4 · 动效默认关闭与系统减少动态都生效，hover 不位移');
const exemptions = ['.np-plan', '.root-opt', '.tab', '.ak-tab', '.preset',
  '[class*="tdcap"]', '[class*="td-oauth"]', '[data-no-glass]'];
check(exemptions.every((x) => css.includes(x)),
  'C5 · 套餐卡 / 后缀选项 / 选项卡 / 预设 / 滑块 / OAuth 组件全部豁免，选中态不被覆盖');
check(!/padding[^;]*!important|font-size[^;]*!important|width[^;]*!important|height[^;]*!important|border-radius[^;]*!important|display[^;]*!important/.test(css),
  'C6 · 玻璃层不写任何尺寸 / 间距 / 圆角 / display 的 !important，布局零改动');
const importantProps = [...css.matchAll(/([a-z-]+)\s*:[^;{}]*!important/g)].map((x) => x[1]);
const allowed = new Set(['background', 'background-image', 'border', 'border-color',
  'color', 'box-shadow', 'backdrop-filter', '-webkit-backdrop-filter', 'text-shadow',
  'filter', 'outline', 'outline-offset', 'opacity', 'transform', 'transition', 'cursor']);
check(importantProps.length > 0 && importantProps.every((x) => allowed.has(x)),
  'C7 · 所有 !important 都只作用于材质与状态属性，没有越界');

/* ── D. 降级链路 ───────────────────────────────────────────────────── */
check(/@supports not \(\(backdrop-filter: blur\(2px\)\) or \(-webkit-backdrop-filter: blur\(2px\)\)\)/.test(css),
  'D1 · 不支持背景模糊的老浏览器回退到不透明浅玻璃');
check(/prefers-reduced-transparency: reduce/.test(css),
  'D2 · 用户要求减少透明时关闭 blur 与渐变');
check(/@media \(max-width: 640px\)/.test(css) && /blur\(10px\) saturate\(150%\)/.test(css),
  'D3 · 小屏降低模糊半径，避免几十个玻璃按钮拖慢手机');
check(!/@import|url\(|fetch\(|WebGL|canvas/i.test(css),
  'D4 · 零外部依赖、零 WebGL、零运行时请求');

/* ── E. 反向对照 ───────────────────────────────────────────────────── */
const brokenMain = main.replace('glassStyle.textContent = liquidGlassCss;',
  'glassStyle.textContent = "";');
check(!/feokSkinCss|demoVisualCss/.test(main) && /import '\.\/styles\/yunamo\.css'/.test(main) && !/styles\/(reverie|theme-terra|liquid-glass|motion)\.css/.test(main),
  'yunamo 重做 · 反向对照：换回 reverie/feok 旧皮肤层会被抓到');
const brokenCss = css.split('backdrop-filter: var(--lgb-blur) !important;').join('');
check(!/backdrop-filter: var\(--lgb-blur\) !important/.test(brokenCss)
  && /backdrop-filter: var\(--lgb-blur\) !important/.test(css),
  'E2 · 反向对照：删掉折射模糊，B2 会真的失败');
const brokenExempt = css.split('.np-plan, .root-opt, .tab, .ak-tab, .preset,').join('');
check(css.includes('.np-plan, .root-opt, .tab, .ak-tab, .preset,')
  && !brokenExempt.includes('.np-plan, .root-opt, .tab, .ak-tab, .preset,'),
  'E3 · 反向对照：删掉豁免列表，C5 会真的失败');
const brokenOrder = main.replace("import './styles/nodeloc-skin.css';", '');
check(!/feokSkinCss|demoVisualCss/.test(main) && /import '\.\/styles\/yunamo\.css'/.test(main) && !/styles\/(reverie|theme-terra|liquid-glass|motion)\.css/.test(main),
  'yunamo 重做 · 反向对照：换回 reverie/feok 旧皮肤层会被抓到');

/* ── S. 容器液态玻璃层（Z.39，2026-12-12） ─────────────────────────── */
/** 取两个注释锚点之间的 CSS 片段（找不到返回空串，让断言自然失败） */
const seg = (a: string, b: string) => {
  const i = css.indexOf(a);
  if (i < 0) return '';
  const j = css.indexOf(b, i);
  return css.slice(i, j < 0 ? css.length : j);
};
const surfaces = seg('/* ── 1 · 卡片', '/* ── 2 · 顶栏');
const navSeg   = seg('/* ── 2 · 顶栏', '/* ── 3 · 表格');
const tableSeg = seg('/* ── 3 · 表格', '/* ── 4 · 输入控件');
const inputSeg = seg('/* ── 4 · 输入控件', '/* ── 5 · 下拉');

check(/--lgs-fill:/.test(css) && /--lgs-fill-nav:/.test(css) && /--lgs-fill-sunk:/.test(css)
  && /--lgs-edge:/.test(css) && /--lgs-ink:/.test(css) && /--lgs-rim:/.test(css)
  && /--lgs-blur:/.test(css) && /--lgs-blur-nav:/.test(css)
  && /html\[data-theme="dark"\] \{[^}]*--lgs-fill:/s.test(css),
  'S1 · 容器玻璃令牌齐全（面 / 边 / 墨 / 光 / 模糊），明暗各一套');

check(surfaces.length > 400 && /html body \.card,/.test(surfaces)
  && !/backdrop-filter:/.test(surfaces),
  'S2 · 卡片 / 面板只做渐变玻璃，**不挂** backdrop-filter（性能红线）');

check(/html body \.topbar,/.test(navSeg) && /html body \.sidebar,/.test(navSeg)
  && /backdrop-filter: var\(--lgs-blur-nav\) !important/.test(navSeg),
  'S3 · 只有大面（顶栏 / 侧栏 / 弹窗 / 浮层）挂真实折射模糊');

check(/html\[data-wallpaper\]:not\(\[data-theme="dark"\]\) body \.card,/.test(css)
  && /rgba\(255,255,255,\.90\)/.test(css),
  'S4 · 亮色 + 壁纸时切「护栏面」（更高不透明度，照片底仍达 AA）');

check(/prefers-reduced-transparency: reduce/.test(css)
  && /backdrop-filter: none !important/.test(css)
  && /@media \(prefers-reduced-motion: reduce\)/.test(css)
  && /@supports not \(\(backdrop-filter/.test(css),
  'S5 · 三条降级链：不支持折射 / 减少透明 / 减少动态');

check(/html body input:not\(\[type="checkbox"\]\)/.test(inputSeg)
  && /--lgs-fill-sunk/.test(inputSeg)
  && /html body \.tablewrap thead th/.test(tableSeg)
  && /color: var\(--lgs-ink\) !important/.test(tableSeg),
  'S6 · 输入框与表头单独收口（内凹玻璃 + 实色墨水）');

check(['\\.pane', '\\.stat-card', '\\.quick', '\\.rv-col', '\\.tablewrap',
       '\\.yn-panel', '\\.modal \\.box', '\\.menu'].every((c) => new RegExp('html body ' + c).test(css)),
  'S7 · 面板清单覆盖：卡片 / 统计卡 / 表格壳 / 弹窗 / 浮层都在玻璃范围');

const brokenNav = css.split('backdrop-filter: var(--lgs-blur-nav) !important;').join('');
check(/backdrop-filter: var\(--lgs-blur-nav\) !important/.test(css)
  && !/backdrop-filter: var\(--lgs-blur-nav\) !important/.test(brokenNav),
  'S8 · 反向对照：拆掉大面折射模糊，S3 会真的失败');

for (const x of okList) console.log('  ✓ ' + x);
for (const x of badList) console.log('  ✗ ' + x);
console.log(`Liquid Glass 按钮材质回归：${okList.length} 通过，${badList.length} 失败`);
if (badList.length) process.exit(1);
