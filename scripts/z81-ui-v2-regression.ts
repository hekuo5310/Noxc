/**
 * Z.81 · 前端基础皮肤层重构（UI v2，参考 HiDNS / yunamo / FurryDNS）
 *
 * 旧 §0–§10 是三轮补丁叠出来的（玻璃 → 实色 → 主题变量），选择器互相覆盖。
 * 这次把基础组件层整段重写：颜色只来自 --fur-* 令牌、无 backdrop-filter、
 * 卡片 / 按钮 / 输入框 / 表格 / 徽标 / 排版 统一为一套（HiDNS 的扁平 + 细线 + 柔和投影，
 * yunamo 的深色面与等宽小标签，FurryDNS 的紧凑间距）。后台外壳（§11 起）原样保留。
 */
import fs from 'node:fs';
import path from 'node:path';

const read = (p: string) => fs.readFileSync(path.resolve(p), 'utf8');
const ok: string[] = [];
const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));

const skin = read('src/html/glisseSkinCss.ts');
const i11 = skin.indexOf('/* ───────────────────────── 11 ·');
const head = i11 > 0 ? skin.slice(0, i11) : '';
const tail = i11 > 0 ? skin.slice(i11) : '';

/* A. 结构：基础层 + 后台外壳都在 */
check(!!head && !!tail, 'A1 文件分成「基础层（新）」+「后台外壳（保留）」两段');
check(head.includes('/* ───────────────────────── 0 · 底色') && head.includes('9 · 工作区'), 'A2 基础层含 0–9 段');
check(tail.includes('11 · /admin') && tail.includes('13 · 侧栏') && tail.includes('16 · 多套风格')
  && tail.includes('17 · 字体') && tail.includes('18 · 后台可见性'),
  'A3 后台 / 侧栏 / 多套风格 / 字体 / 后台可见性这些既有段都还在');

/* B. 颜色只能来自令牌；基础层不再有写死的颜色 */
/* 令牌定义段（§1）本身要写色值；检查 §0 与 §2–§9 的组件规则 */
const tokA = head.indexOf('/* ───────────────────────── 1 ·');
const tokB = head.indexOf('/* ───────────────────────── 2 ·');
const comp = head.slice(0, tokA) + head.slice(tokB);
const codeOnly = comp.replace(/\/\*[\s\S]*?\*\//g, '');   // 去掉注释里的说明文字
const hard = (codeOnly.match(/#[0-9a-fA-F]{3,8}\b/g) || []);
check(hard.length === 0, 'B1 基础层组件规则 0 处写死色值（全部 var(--fur-*)）' + (hard.length ? `：${hard.slice(0, 5).join(' ')}` : ''));
check(head.includes('--fur-surface:') && head.includes('--fur-line:') && head.includes('--fur-accent:')
  && head.includes('--fur-ok-soft:') && head.includes('--fur-warn-soft:') && head.includes('--fur-danger-soft:')
  && head.includes('--fur-r-ctl:') && head.includes('--fur-glow:'),
  'B2 令牌齐全（面 / 线 / 强调 / 三语义 soft 底 / 控件圆角 / 光晕）');

/* C. 性能红线：基础层无模糊 */
check(!/backdrop-filter:\s*blur/.test(head) && !/backdrop-filter:\s*saturate/.test(head), 'C1 基础层没有 backdrop-filter 模糊');
check(!/-webkit-backdrop-filter:\s*blur/.test(head), 'C2 也没有 -webkit- 版模糊');

/* D. 组件设计证据（对应三家参考） */
check(/html body \.stat-card,[\s\S]{0,200}display: flex;[\s\S]{0,200}gap: 14px;[\s\S]{0,400}border: 1px solid var\(--fur-line\);[\s\S]{0,200}box-shadow: var\(--fur-sh\);/.test(head),
  'D1 统计卡：横向 flex + 细线 + 柔和投影（HiDNS / FurryDNS）');
check(head.includes('.stat-card .sc-ico') && head.includes('background: var(--fur-surface-2);') && head.includes('color: var(--fur-accent);'),
  'D2 统计卡图标统一小方块 + 强调色');
check(head.includes('.tablewrap thead th') && head.includes('font-family: var(--fur-mono);') && head.includes('text-transform: uppercase;')
  && head.includes('letter-spacing: .08em;'),
  'D3 表头等宽大写 .08em（yunamo）');
check(head.includes('html body .badge::before { content: ""; width: 6px; height: 6px; border-radius: 50%;'),
  'D4 状态徽标带圆点（yunamo 的圆点 + 文字）');

/* E. 按钮体系：主按钮 = 强调色实底 + on-accent 文字（不再是白色药丸补丁） */
check(/html body \.btn\.primary,[\s\S]{0,400}background: var\(--fur-accent\);[\s\S]{0,200}color: var\(--fur-on-accent\);/.test(head),
  'E1 主按钮：accent 实底 + on-accent 文字');
check(head.includes('border-radius: var(--fur-r-ctl);') && head.includes('html body .btn.sm'), 'E2 按钮统一 10px 圆角，sm 30px 高');
check(head.includes('html body .field input:focus') && head.includes('box-shadow: 0 0 0 3px var(--fur-accent-soft);'),
  'E3 输入框聚焦：accent 边 + 3px 柔光环（HiDNS 的 focus-ring）');
check(head.includes('html body :focus-visible { outline: 2px solid var(--fur-accent);'), 'E4 全局 focus-visible 轮廓');

/* F. 工作区旧外观（desktopWorkspaceCss Z.64 大圆角/大块）被覆盖到新语言 */
check(head.includes('html body .feok-nav-content[data-workspace] .stat-card {') && head.includes('min-height: 0 !important;'),
  'F1 工作区统计卡改成紧凑卡（不再 154px 高）');
check(head.includes('html body .feok-nav-content[data-workspace] .quick {') && head.includes('flex-direction: row !important;'),
  'F2 工作区快捷瓦片改横向紧凑（不再 210px 大块）');
check(head.includes('html body .feok-nav-content[data-workspace] .card {') && head.includes('background: var(--fur-surface) !important;'),
  'F3 工作区卡片改用主题面（不再 rgba(14,20,35,.72) 旧底）');

/* G. 反向对照 */
const withHard = codeOnly + ' /* x */ .probe { color: #123456; }';
check(/#[0-9a-fA-F]{3,8}\b/.test(withHard) && hard.length === 0, 'G1 反向：塞一个写死色值，B1 的检查会抓到');
const noAccent = head.replace('background: var(--fur-accent);', 'background: #fff;');
check(!/html body \.btn\.primary,[\s\S]{0,400}background: var\(--fur-accent\);/.test(noAccent), 'G2 反向：主按钮改回写死白色，E1 会挂');

console.log('Z.81 UI v2 皮肤层回归：' + ok.length + ' 通过 / ' + bad.length + ' 失败');
for (const b of bad) console.log('  ✗ ' + b);
if (bad.length) process.exit(1);
