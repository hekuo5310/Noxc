/**
 * Z.83 · Material 3 皮肤层 + feok 式动效 + 切页提速 回归
 *
 * 站长：「界面全面改成 material3 design 动画像 feok.uk 那样 切换页面要快」。
 *   · 基础层（glisseSkinCss §0–§10）换成 M3：色彩角色 / M3 形状 / 状态层 /
 *     filled & outlined 按钮 / outlined 文本框 / primary tabs / filled card；
 *   · §19 侧栏 → M3 navigation drawer（56px 药丸条目、选中 tonal 面 + primary 图标）；
 *   · §20 M3 动效：280ms emphasized-decelerate 进场 + 40ms 错峰（feok page-arrive 同款思路）；
 *   · 切页提速：就绪门控 800→320ms、失败兜底 1200→520ms、悬停/按下即预取。
 */
import fs from 'node:fs';
import path from 'node:path';

const read = (p: string) => fs.readFileSync(path.resolve(p), 'utf8');
const ok: string[] = [];
const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));

const skin = read('src/html/glisseSkinCss.ts');
const runtime = read('src/app/lib/runtime.ts');
const app = read('src/app/App.tsx');

const i11 = skin.indexOf('/* ───────────────────────── 11 ·');
const head = i11 > 0 ? skin.slice(0, i11) : '';
const tail = i11 > 0 ? skin.slice(i11) : '';

/* A. 结构：基础层 + 后台外壳 */
check(!!head && !!tail, 'A1 文件分成「基础层（M3）」+「后台外壳（保留）」两段');
check(head.includes('0 · 底色') && head.includes('1 · 令牌') && head.includes('10 · 首页'), 'A2 基础层 0–10 段都在（段标题格式保持）');
check(tail.includes('11 · /admin') && tail.includes('13 · 侧栏') && tail.includes('16 · 多套风格')
  && tail.includes('17 · 字体') && tail.includes('18 · 后台可见性') && tail.includes('19 · Material 3') && tail.includes('20 · Material 3 动效'),
  'A3 后台 / 侧栏 / 多套风格 / 字体 / 可见性 + 新增 §19 侧栏 M3 + §20 动效都在');

/* B. M3 令牌 */
const tokA = head.indexOf('/* ───────────────────────── 1 ·');
const tokB = head.indexOf('/* ───────────────────────── 2 ·');
const tokens = head.slice(tokA, tokB);
for (const t of ['--m3-primary:', '--m3-on-primary:', '--m3-primary-container:', '--m3-surface-container:',
  '--m3-surface-container-high:', '--m3-on-surface:', '--m3-on-surface-variant:', '--m3-outline:',
  '--m3-outline-variant:', '--m3-state-hover:', '--m3-state-press:',
  '--m3-ease-emph-decel:', '--m3-dur-medium:', '--m3-dur-short:']) {
  if (!tokens.includes(t)) { check(false, `B 缺少 M3 令牌 ${t}`); break; }
}
check(tokens.includes('--m3-primary: var(--fur-accent)') && tokens.includes('--m3-surface-container: var(--fur-surface)')
  && tokens.includes('--m3-on-surface: var(--fur-text)'),
  'B1 M3 语义令牌回调到 --fur-* 主题变量（五套风格仍只改 --fur-*）');
check(tokens.includes('--fur-r-xs: 4px') && tokens.includes('--fur-r-sm: 8px') && tokens.includes('--fur-r-ctl: 12px')
  && tokens.includes('--fur-r: 16px') && tokens.includes('--fur-r-lg: 28px'),
  'B2 M3 shape scale 4 / 8 / 12 / 16 / 28');
check(tokens.includes('--fur-sh: none'), 'B3 M3 用 tonal elevation：卡片投影归零');

/* C. 基础层组件规则零写死色值、零模糊 */
const comp = head.slice(0, tokA) + head.slice(tokB);
const codeOnly = comp.replace(/\/\*[\s\S]*?\*\//g, '');
const hard = (codeOnly.match(/#[0-9a-fA-F]{3,8}\b/g) || []);
check(hard.length === 0, 'C1 基础层组件规则 0 处写死色值（全部 var(--m3-*) / var(--fur-*)）' + (hard.length ? `：${hard.slice(0, 4).join(' ')}` : ''));
check(!/backdrop-filter:\s*(blur|saturate)/.test(codeOnly), 'C2 基础层没有 backdrop-filter 模糊');

/* D. M3 组件证据 */
check(/html body \.btn,[\s\S]{0,700}border-radius: var\(--fur-r-pill\);[\s\S]{0,200}border: 1px solid var\(--m3-outline\);/.test(codeOnly),
  'D1 按钮默认 = outlined button（药丸 + outline 描边 + primary 文字）');
check(/html body \.btn\.primary,[\s\S]{0,500}background-color: var\(--m3-primary\);[\s\S]{0,200}color: var\(--m3-on-primary\);/.test(codeOnly),
  'D2 主按钮 = M3 filled button（primary 实底 + on-primary 文字）');
check(codeOnly.includes('html body .btn.tonal') && codeOnly.includes('var(--m3-primary-container)'),
  'D3 有 M3 tonal button');
check(/html body \.field input:focus,[\s\S]{0,500}border: 2px solid var\(--m3-primary\);/.test(codeOnly),
  'D4 输入框 = M3 outlined text field（聚焦 2px primary 描边）');
check(codeOnly.includes('html body .tab.active::after, html body .tab.on::after') && codeOnly.includes('height: 3px')
  && codeOnly.includes('background: var(--m3-primary);'),
  'D5 标签条 = M3 primary tabs（底部 3px primary 指示条）');
check(codeOnly.includes('html body .stat-card .sc-ico') && codeOnly.includes('border-radius: 50%')
  && codeOnly.includes('background: var(--m3-primary-container);'),
  'D6 统计卡图标 = 圆形 primary-container 容器');
check(/html body \.card,[\s\S]{0,900}background: var\(--m3-surface-container\);[\s\S]{0,200}border: 0;[\s\S]{0,200}border-radius: var\(--fur-r\);/.test(codeOnly),
  'D7 卡片 = M3 filled card（surface-container、无描边、16 圆角、无投影）');
check(codeOnly.includes('html body .badge') && codeOnly.includes('border-radius: var(--fur-r-sm);') && codeOnly.includes('content: ""; width: 6px; height: 6px;'),
  'D8 徽标 = M3 chip 形（8 圆角）+ 圆点');
check(codeOnly.includes('html body .feok-nav-content[data-workspace] .stat-card') && codeOnly.includes('min-height: 0 !important;'),
  'D9 工作区旧外观（Z.64 大块）覆盖为 M3 紧凑卡');

/* E. §19 侧栏 = M3 navigation drawer */
check(tail.includes('19 · Material 3：侧栏 navigation drawer') && tail.includes('min-height: 56px !important;')
  && tail.includes('border-radius: var(--fur-r-pill) !important;'),
  'E1 侧栏条目 = M3 navigation drawer（56px 高药丸）');
check(tail.includes('.sidebar-menu .sheet-link[aria-current] {') && tail.includes('background: var(--m3-surface-container-highest) !important;'),
  'E2 选中态 = tonal 面 + primary 图标（M3 active indicator）');

/* F. §20 M3 动效（feok 式进场） */
check(tail.includes('@keyframes m3-page-in') && tail.includes('@keyframes m3-item-in'), 'F1 M3 进场关键帧存在');
check(tail.includes('html[data-feok-arrive] .feok-nav-content .page-root .main {')
  && tail.includes('animation: m3-page-in 280ms var(--m3-ease-emph-decel) both !important;'),
  'F2 页面切换 280ms emphasized-decelerate 进场（feok page-arrive 同款）');
check(tail.includes('animation-delay: 40ms !important;') && tail.includes('animation-delay: 80ms !important;')
  && tail.includes('animation-delay: 120ms !important;'),
  'F3 卡片 40ms 错峰进场（feok 45/90ms 同款节奏）');
check(tail.includes('@media (prefers-reduced-motion: reduce)') && tail.includes('animation: none !important;'),
  'F4 prefers-reduced-motion 全量降级');
check(tail.includes('scale: .97;') && tail.includes('transition-duration: 80ms;'), 'F5 按压缩放 80ms（feok :active 同款）');
check(tokens.includes('--m3-ease-emph-decel: cubic-bezier(.05, .7, .1, 1)') && tokens.includes('--m3-ease-emph: cubic-bezier(.2, 0, 0, 1)'), 'F6 M3 emphasized / emphasized-decelerate 曲线');

/* G. 切页提速 */
check(/setTimeout\(r, 320\)/.test(runtime) && !/setTimeout\(r, 800\)/.test(runtime), 'G1 就绪门控硬兜底 800 → 320ms');
check(/}, 520\);/.test(app) && !/}, 1200\);/.test(app), 'G2 页面挂载失败兜底 1200 → 520ms');
check(app.includes("document.addEventListener('pointerover', onWarm") && app.includes("document.addEventListener('pointerdown', onWarm")
  && app.includes('void prefetchRoute(href);'),
  'G3 悬停 / 按下即预取目标页首屏数据（不等点击）');

/* H. 反向对照 */
const withHard = codeOnly + ' .probe { color: #123456; }';
check(/#[0-9a-fA-F]{3,8}\b/.test(withHard) && hard.length === 0, 'H1 反向：塞一个写死色值，C1 会抓到');
const noAnim = tail.replace('animation: m3-page-in 280ms var(--m3-ease-emph-decel) both !important;', '');
check(!noAnim.includes('animation: m3-page-in 280ms'), 'H2 反向：去掉进场动画，F2 会挂');
const slow = runtime.replace('setTimeout(r, 320)', 'setTimeout(r, 800)');
check(!/setTimeout\(r, 320\)/.test(slow), 'H3 反向：退回 800ms，G1 会挂');

console.log('Z.83 Material 3 皮肤 / 动效 / 切页提速回归：' + ok.length + ' 通过 / ' + bad.length + ' 失败');
for (const b of bad) console.log('  ✗ ' + b);
if (bad.length) process.exit(1);
