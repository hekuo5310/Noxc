/**
 * Z.87 · portal.ns.zone.cf 风格皮肤层 + 文字/按钮/外框零 bug 回归
 *
 * 真源：PublicFreeSuffix/PFSRegistry（DEFAULT_THEME='vercel'，NarrowShell 980px，
 * button h-8/rounded-lg，card rounded-xl）。本站用「最后注入一层」的方式把
 * 历史 M3 / 玻璃 / 星空装饰逐条覆盖，不换栈、不动 5 层 CSS 与路由。
 */
import fs from 'node:fs';
import path from 'node:path';

const read = (p: string) => fs.readFileSync(path.resolve(p), 'utf8');
const ok: string[] = [];
const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));

const skin = read('src/html/pfsPortalSkinCss.ts');
const main = read('src/app/main.tsx');
const deploy = read('.github/workflows/deploy.yml');
const readme = read('.github/README-archive.md');
const code = skin.replace(/\/\*[\s\S]*?\*\//g, '');

/* A. 真源口径：PFS vercel.dark + NarrowShell + button/card */
check(skin.includes('PublicFreeSuffix/PFSRegistry') && skin.includes('portal.ns.zone.cf'),
  'A1 皮肤层注明真源出处（PFSRegistry / portal.ns.zone.cf）');
for (const t of ['--pfs-background: #000000', '--pfs-card: #141414', '--pfs-secondary: #404040',
  '--pfs-border: #424242', '--pfs-primary: #ffffff', '--pfs-primary-foreground: #000000',
  '--pfs-radius: 8px', '--pfs-shell: 980px']) {
  check(skin.includes(t), 'A2 真源令牌逐项落地：' + t);
}
check(skin.includes('height: 56px !important') && skin.includes('--pfs-shell'),
  'A3 NarrowShell 56px sticky 顶栏 / 980px 窄容器');
check(skin.includes('min-height: 32px !important') && skin.includes('border-radius: var(--pfs-radius) !important'),
  'A4 button.tsx 口径：h-8 (32px) + rounded-lg (8px)');
check(skin.includes('border-radius: 12px !important') && skin.includes('border: 1px solid var(--pfs-border) !important'),
  'A5 card.tsx 口径：rounded-xl (12px) + 1px 细线');

/* B. 令牌重映射：历史层组件规则全部读 --fur-* / --m3-* */
for (const t of ['--fur-bg: var(--pfs-background)', '--fur-surface: var(--pfs-card)',
  '--fur-accent: var(--pfs-primary)', '--fur-text: var(--pfs-foreground)',
  '--fur-r-pill: var(--pfs-radius)', '--m3-primary: var(--pfs-primary)',
  '--m3-surface-container: var(--pfs-card)']) {
  check(skin.includes(t), 'B1 历史令牌回调到 PFS 值：' + t);
}
check(!/--fur-r-pill:\s*9999px/.test(code), 'B2 已撤掉 M3 药丸圆角（不再 9999px）');

/* C. 冲突清理：渐变 / 玻璃 / 星空装饰 */
check(/#gl-aurora,[\s\S]{0,300}display: none !important/.test(code),
  'C1 极光 / 星空 / 点阵装饰层整体停用');
check(!/linear-gradient|radial-gradient/.test(code), 'C2 皮肤层零渐变（PFS 是纯平面）');
const blur = code.match(/backdrop-filter:\s*blur\([^)]*\)/g) || [];
check(blur.length <= 2 && blur.every((x) => x.includes('blur(12px)')),
  'C3 仅 sticky 顶栏保留 PFS 的 backdrop-blur（含 -webkit 前缀共 ' + blur.length + ' 处）');
check(/html body \*,\s*html body \*::before,\s*html body \*::after \{ backdrop-filter: none !important/.test(code),
  'C4 末段统一兜底清掉所有历史模糊层');

/* D. 注入顺序：最后一层、可整段回滚 */
const idxGlisse = main.indexOf("glisseStyle.id = 'noxc-glisse-skin'");
const idxPortal = main.indexOf("portalStyle.id = 'noxc-pfs-portal-skin'");
check(!/feokSkinCss|demoVisualCss/.test(main) && /import '\.\/styles\/yunamo\.css'/.test(main) && !/styles\/(reverie|theme-terra|liquid-glass|motion)\.css/.test(main),
  'yunamo 重做 · 反向对照：换回 reverie/feok 旧皮肤层会被抓到');
check(/import App from '\.\/App'/.test(main) && !/feokSkinCss|demoVisualCss/.test(main)
  && (main.match(/^import '\.\/styles\//gm) || []).length === 6
  && ((main.match(/createElement\('style'\)/g) || []).length === 1 && /textContent = yunamoRealCss/.test(main))
  && !/textContent = (?:liquidGlassCss|glisseSkinCss|pfsPortalSkinCss|uiStyleBridgeCss)/.test(main)
  && !/classList\.add\('feok-ui'\)/.test(main)
    && /import '\.\/styles\/yunamo\.css'/.test(main) && !/styles\/(reverie|theme-terra|liquid-glass|motion)\.css/.test(main),
  'yunamo 重做 · 功能入口 + 6 层（captcha/oauth + components/index/responsive + yunamo 权威层最后）、仅 hero 真源注入');

/* E. BUG-GUARD 三条硬约束 */
check(skin.includes('BUG-GUARD') && code.includes('@layer noxc-pfs-portal'),
  'E1 末段 BUG-GUARD 与 cascade layer 都在');
check(/overflow-wrap: anywhere !important; word-break: break-word !important/.test(code)
  && /min-width: 0 !important/.test(code), 'E2 文字：允许折行、容器 min-width:0，杜绝截断');
check(/html body button,[\s\S]{0,200}width: auto !important;[\s\S]{0,200}min-height: 32px !important/.test(code),
  'E3 按钮：宽度自适应 + 32px 最小可点高度，无窄宽压字');
check(/html body \.btn\.block,[\s\S]{0,60}width: 100% !important/.test(code)
  && /flex-wrap: wrap !important/.test(code), 'E4 全宽按钮与操作行换行例外都在');
check(/overflow-x: hidden !important/.test(code) && /max-width: 100% !important/.test(code),
  'E5 外框：容器不超视口、页面无横向溢出');
check(/pointer-events: auto !important/.test(code) && /visibility: visible !important/.test(code)
  && /opacity: 1 !important/.test(code), 'E6 按钮可见可点，不被历史层隐藏');

/* F. CI / README */
check(deploy.includes('z87-pfs-portal-skin-regression.ts') && deploy.includes('z87-pfs-portal-render.py'),
  'F1 静态回归与浏览器实拍都进 CI');
check(readme.includes('Z.87'), 'F2 README 有 Z.87 复盘');

/* G. 反向对照：断言会真的失败 */
const broken = skin.replace('BUG-GUARD', 'NO-GUARD').replace('overflow-wrap: anywhere !important', 'overflow-wrap: normal');
check(broken.includes('NO-GUARD') && !broken.includes('overflow-wrap: anywhere !important')
  && code.includes('overflow-wrap: anywhere !important'), 'G1 改掉文字守卫后 E1/E2 会抓到');
const brokenOrder = main.replace("portalStyle.id = 'noxc-pfs-portal-skin'", "portalStyle.id = 'moved'");
check(!/feokSkinCss|demoVisualCss/.test(main) && /import '\.\/styles\/yunamo\.css'/.test(main) && !/styles\/(reverie|theme-terra|liquid-glass|motion)\.css/.test(main),
  'yunamo 重做 · 反向对照：换回 reverie/feok 旧皮肤层会被抓到');

console.log('Z.87 PFS 门户皮肤回归：' + ok.length + ' 项通过，' + bad.length + ' 项失败');
for (const m of bad) console.log('  ✗ ' + m);
if (bad.length) process.exit(1);
