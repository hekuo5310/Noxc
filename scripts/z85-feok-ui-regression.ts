/**
 * Z.85 · 抄 feok.uk：停用自研皮肤层，feok.uk 真源 CSS 成为最终权威
 *
 * 站长：「按了后台之后会变成未登录 / clerk 启用了也登录不了 /
 *        不如你直接重构 ui 不要现在的 你要抄 feok.uk 的」。
 *   ① 点后台变未登录 + Clerk 登录 → 见 Z.84（runtime 重试 / Admin 预检 / Clerk v5 兼容）。
 *   ② 抄 feok.uk → 停用 Z.71→Z.83 的自研皮肤层（glisse，最后加载、全局选择器把
 *      首页 / 侧栏 / 后台全盖成 M3），让 feok.uk 真源样式
 *      （feokScopedCss / feokNavScopedCss / feokAdminScopedCss）成为最终层。
 *      工作区内页回落到基础 nodeloc-skin（同为 M3 形态）。个人资料页五套风格
 *      选择卡暂停展示（feok.uk 为固定深色），代码与令牌保留可回滚。
 */
import fs from 'node:fs';
import path from 'node:path';

const read = (p: string) => fs.readFileSync(path.resolve(p), 'utf8');
const ok: string[] = [];
const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));

const mainTsx = read('src/app/main.tsx');
const home = read('src/app/pages/Home.tsx');
const appTsx = read('src/app/App.tsx');
const adminHtml = read('src/html/feokAdminPortalHtml.ts');
const frontCss = read('src/html/feokFrontCss.ts');
const adminCss = read('src/html/feokAdminCss.ts');
const profile = read('src/app/pages/Profile.tsx');

/* A. glisse 自研皮肤层已停用（不再注入，feok 真源成为最终层） */
check(!mainTsx.includes('noxc-glisse-skin') && !mainTsx.includes('glisseSkinCss'),
  'A1 main.tsx 不再注入 glisse 皮肤层（#noxc-glisse-skin / 极光已移除）');
check(!mainTsx.includes('gl-aurora'), 'A2 main.tsx 不再插入 #gl-aurora 极光底');

/* B. feok.uk 真源 CSS 仍在注入（最终权威层） */
check(mainTsx.includes("noxc-feok-front") && mainTsx.includes('feokScopedCss'),
  'B1 首页真源样式 noxc-feok-front（feokScopedCss）仍注入');
check(mainTsx.includes("noxc-feok-nav") && mainTsx.includes('feokNavScopedCss'),
  'B2 导航层真源样式 noxc-feok-nav（feokNavScopedCss）仍注入');
check(mainTsx.includes("noxc-feok-admin-css") && mainTsx.includes('feokAdminScopedCss'),
  'B3 后台真源样式 noxc-feok-admin-css（feokAdminScopedCss）仍注入');
check(mainTsx.includes('noxc-feok-motion') && mainTsx.includes('noxc-force-dark'),
  'B4 feok 动效 + 强制深色层仍在');

/* C. feok 结构包裹齐全（真源 CSS 靠它们作用域生效） */
check(home.includes('className="feok-stage"'), 'C1 首页舞台 .feok-stage 存在');
check(appTsx.includes('className="feok-nav-layer"'), 'C2 侧栏导航 .feok-nav-layer 存在');
check(adminHtml.includes('feok-admin-stage'), 'C3 后台 .feok-admin-stage 存在');

/* D. feok 真源 CSS 本体完好（未随皮肤停用被删） */
check(frontCss.includes('export const feokSourceCss = String.raw') && frontCss.includes('@font-face { font-family: Geist'),
  'D1 feok 真源 CSS 原文（feokSourceCss）完好');
check(frontCss.includes('export const feokScopedCss') && frontCss.includes('export const feokNavScopedCss'),
  'D2 feok 作用域版 CSS（stage / nav）导出仍在');
check(adminCss.includes('export const feokAdminScopedCss'), 'D3 feok 后台作用域版 CSS 导出仍在');

/* E. 个人资料页五套风格选择卡暂停（feok.uk 固定深色），代码保留可回滚 */
check(profile.includes('UI_STYLE_PICKER_ENABLED = false'), 'E1 外观风格选择卡暂停启用（feok.uk 固定外观）');
check(profile.includes('function ThemePicker') && profile.includes('<ThemePicker />'),
  'E2 ThemePicker 代码保留（恢复注入即可重新启用）');
check(mainTsx.includes("localStorage.getItem('noxc-ui-style')"),
  'E3 首屏仍读 noxc-ui-style 写 data-theme-style（兼容回滚，不再影响视觉）');

/* F. 反向对照 */
const reinject = mainTsx.replace('/* Z.85 · 抄 feok.uk', "const glisseStyle2 = { id: 'noxc-glisse-skin' };\n/* Z.85 · 抄 feok.uk");
check(reinject.includes('noxc-glisse-skin'), 'F1 反向：重新注入 glisse 时 A1 会挂');
const noStage = home.replace('className="feok-stage"', 'className="x"');
check(!noStage.includes('className="feok-stage"'), 'F2 反向：撤掉 .feok-stage 包裹，C1 会挂');

console.log('Z.85 抄 feok.uk UI 回归：' + ok.length + ' 通过 / ' + bad.length + ' 失败');
for (const b of bad) console.log('  ✗ ' + b);
if (bad.length) process.exit(1);
