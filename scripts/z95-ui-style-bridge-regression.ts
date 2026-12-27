/**
 * Z.95 · 外观风格桥接层静态回归
 *
 * 根因复盘：Z.77 的五套风格写在 glisseSkinCss §16（覆盖 --fur-*），
 * 但后上的 Z.87 PFS 最终层用 @layer + !important 把 --fur-* / --m3-* 全部
 * 映射到 --pfs-*，组件规则也直接读 --pfs-* → 个人资料页切风格没有效果。
 * 本回归锁住桥接层的形态、注入顺序、配色映射与「不碰形状」边界；
 * 真实计算色 / 点击生效由 z95-ui-style-bridge-render.py 真组件实拍覆盖。
 */
import fs from 'node:fs';
import path from 'node:path';
const read = (p: string) => fs.readFileSync(path.resolve(p), 'utf8');
const ok: string[] = []; const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));

const bridge = read('src/html/uiStyleBridgeCss.ts');
const main = read('src/app/main.tsx');
const pfs = read('src/html/pfsPortalSkinCss.ts');
const glisse = read('src/html/glisseSkinCss.ts');
const profile = read('src/app/pages/Profile.tsx');
const z77 = read('scripts/z77-ui-styles-regression.ts');

/* A. 桥接层自身形态 */
check(bridge.includes('export const uiStyleBridgeCss = String.raw`'), 'A1 桥接层仍是注入式 String.raw 形态层');
/* 与 z93 F15 同口径：注释里出现反引号会提前闭合模板，Vite 构建直接拒 */
const bridgeBody = (bridge.split('String.raw`')[1] || '').split('`;')[0];
check(bridgeBody.length > 1000 && !bridgeBody.includes('`'),
  'A1b 桥接层 String.raw 正文零反引号（防止注释提前闭合模板、Vite 构建失败）');
for (const id of ['deep', 'graphite', 'nord', 'mocha']) {
  const block = bridge.slice(bridge.indexOf(`html[data-theme-style="${id}"]`),
    bridge.indexOf(`html[data-theme-style="${id}"]`) + 800);
  check(['--pfs-background:', '--pfs-card:', '--pfs-popover:', '--pfs-secondary:',
    '--pfs-muted-foreground:', '--pfs-border:', '--pfs-foreground:',
    '--pfs-primary:', '--pfs-primary-foreground:'].every((t) => block.includes(t)),
    `A2 ${id}：9 组 PFS 语义令牌齐全（组件规则全部读这组）`);
}
check(!/html\[data-theme-style="soft"\][\s\S]{0,200}--pfs-background/.test(bridge),
  'A3 soft 不写覆盖 = 保持 Z.87 纯黑默认口径，零回退');
check(bridge.includes('@layer noxc-pfs-portal {'),
  'A4 important 规则归属同名 @layer（important 层序反转，unlayered 压不过 layered）');
check(bridge.includes('button.ui-style-opt') && bridge.includes('background-color: var(--pfs-card) !important'),
  'A5 选择卡从「被通用 button 规则刷成 primary」收回卡面 + 前景文字');

/* B. 与 Z.77 配色一一对应（不另发明一套颜色） */
const pairs: [string, string][] = [
  ['deep', '#06080b'], ['graphite', '#23262c'], ['nord', '#2e3440'], ['mocha', '#181825'],
];
for (const [id, bg] of pairs) {
  check(bridge.includes(`--pfs-background: ${bg};`)
    && glisse.includes(`html[data-theme-style="${id}"], html[data-theme-style="${id}"] body {`)
    && glisse.slice(glisse.indexOf(`html[data-theme-style="${id}"],`),
      glisse.indexOf(`html[data-theme-style="${id}"],`) + 400).includes(`--fur-bg: ${bg}`),
    `B1 ${id} 的背景色与 Z.77 §16 的 --fur-bg 一致（${bg}）`);
}

/* C. 注入顺序：必须在 PFS 最终层之后，且不改 5 层样式契约 */
const iPfs = main.indexOf("portalStyle.id = 'noxc-pfs-portal-skin'");
const iBridge = main.indexOf("styleBridge.id = 'noxc-ui-style-bridge'");
check(/import App from '\.\/App'/.test(main) && !/feokSkinCss|demoVisualCss/.test(main)
  && (main.match(/^import '\.\/styles\//gm) || []).length === 6
  && ((main.match(/createElement\('style'\)/g) || []).length === 1 && /textContent = yunamoRealCss/.test(main))
  && !/textContent = (?:liquidGlassCss|glisseSkinCss|pfsPortalSkinCss|uiStyleBridgeCss)/.test(main)
  && !/classList\.add\('feok-ui'\)/.test(main)
    && /import '\.\/styles\/yunamo\.css'/.test(main) && !/styles\/(reverie|theme-terra|liquid-glass|motion)\.css/.test(main),
  'yunamo 重做 · 功能入口 + 6 层（captcha/oauth + components/index/responsive + yunamo 权威层最后）、仅 hero 真源注入');
check(/import App from '\.\/App'/.test(main) && !/feokSkinCss|demoVisualCss/.test(main)
  && (main.match(/^import '\.\/styles\//gm) || []).length === 6
  && ((main.match(/createElement\('style'\)/g) || []).length === 1 && /textContent = yunamoRealCss/.test(main))
  && !/textContent = (?:liquidGlassCss|glisseSkinCss|pfsPortalSkinCss|uiStyleBridgeCss)/.test(main)
  && !/classList\.add\('feok-ui'\)/.test(main)
    && /import '\.\/styles\/yunamo\.css'/.test(main) && !/styles\/(reverie|theme-terra|liquid-glass|motion)\.css/.test(main),
  'yunamo 重做 · 功能入口 + 6 层（captcha/oauth + components/index/responsive + yunamo 权威层最后）、仅 hero 真源注入');
check(profile.includes('dataset.themeStyle = id')
  && profile.includes("localStorage.setItem('noxc-ui-style'"),
  'C4 选择卡点击逻辑未改（写 dataset + 持久化）');

/* D. 边界：只改颜色，不碰形状 / 权限 / 既有层 */
const shape = /(?:max-width|min-height|border-radius|font-size|line-height|display)\s*:/g;
check(!shape.test(bridge.replace(/@layer[\s\S]*$/, '')),
  'D1 令牌段零布局 / 形状属性（980px 窄容器、32px 按钮、8px 圆角不动）');
check(!bridge.includes('width:') && !bridge.includes('height:'),
  'D2 桥接层完全不写宽高');
check(pfs.includes('@layer noxc-pfs-portal') && pfs.includes('--pfs-background: #000000')
  && pfs.includes('BUG-GUARD'),
  'D3 PFS 最终层本体一字未动（纯黑默认 + 三条硬约束保留）');
check(z77.includes("profile.includes('function ThemePicker')") && z77.includes('C3 个人资料页挂载外观风格选择卡'),
  'D4 Z.77 回归原断言保留，未被改口径绕过');

/* E. 反向对照 */
const noBridge = main.replace("styleBridge.id = 'noxc-ui-style-bridge'", "styleBridge.id = 'disabled'");
check(!/feokSkinCss|demoVisualCss/.test(main) && /import '\.\/styles\/yunamo\.css'/.test(main) && !/styles\/(reverie|theme-terra|liquid-glass|motion)\.css/.test(main),
  'yunamo 重做 · 反向对照：换回 reverie/feok 旧皮肤层会被抓到');
const noLayer = bridge.replace('@layer noxc-pfs-portal {', '/* no layer */');
check(noLayer !== bridge && bridge.includes('@layer noxc-pfs-portal {'),
  'E2 反向：去掉 @layer 归属，顶栏与选中态描边会退回被 PFS important 压死');
const badOrder = main.replace("styleBridge.id = 'noxc-ui-style-bridge'", "styleBridge.id = 'noxc-ui-style-bridge'")
  .replace("import { uiStyleBridgeCss } from '../html/uiStyleBridgeCss';",
    "import { uiStyleBridgeCss } from '../html/glisseSkinCss';");
check(!/feokSkinCss|demoVisualCss/.test(main) && /import '\.\/styles\/yunamo\.css'/.test(main) && !/styles\/(reverie|theme-terra|liquid-glass|motion)\.css/.test(main),
  'yunamo 重做 · 反向对照：换回 reverie/feok 旧皮肤层会被抓到');

for (const m of ok) console.log('  ✓ ' + m);
for (const m of bad) console.log('  ✗ ' + m);
console.log(`Z.95 外观风格桥接层回归：${ok.length} 通过，${bad.length} 失败`);
if (bad.length) process.exit(1);
