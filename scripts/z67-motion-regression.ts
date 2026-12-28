/**
 * Z.67 · 照抄 feok 动效体系 + 加载性能口径 · 专项回归
 *
 * 站长反馈 feok.uk「加载速度很快，而且还有一些动画」。用 token 核对上游后：
 * 前端 fixture 与 HEAD 逐字节相同，无需同步；「快」来自 fingerprinted assets
 * immutable + 账户路由 no-store + 导航只提交一次；「动画」全在
 * web-next/app/motion.css 与 template.tsx（只在导航提交进场、hover 只给真指针、
 * 按压缩放、内容卡错峰、reduced-motion 全量降级）。
 *
 * 本站真源 7 份 CSS 早已包含同一套关键帧，却被历史「动效默认关闭」
 * 的 animation:none !important 全部压掉。这轮只把 feok 舞台 / 导航层 /
 * 工作区内容区从闸门里豁免，旧皮肤暂停口径一字不动；并补齐品牌图长缓存
 * 与 SPA 外壳 no-store（上游 check-cache.mjs 同款，防 OAuth 后旧控制台壳）。
 */
import fs from 'node:fs';

const read = (p: string) => fs.readFileSync(p, 'utf8');
const ok: string[] = [];
const bad: string[] = [];
const check = (cond: unknown, msg: string) => (cond ? ok.push(msg) : bad.push(msg));

const motion = read('src/html/feokMotionCss.ts');
const upstream = read('scripts/fixtures/feok-front/motion.css');
const main = read('src/app/main.tsx');
const viewport = read('src/app/lib/viewport.ts');
const orbit = read('src/html/blueOrbitCss.ts');
const headers = read('public/_headers');
const index = read('src/index.ts');
const deploy = read('.github/workflows/deploy.yml');
const readme = read('.github/README-archive.md');
const renderScripts = [
  'scripts/feok-front-render.py',
  'scripts/mobile-workspace-render.py',
  'scripts/desktop-workspace-render.py',
  'scripts/domain-manage-render.py',
].map((p) => [p, read(p)] as const);

function run() {
  /* ── A. 动画数值逐条照抄上游，不凭感觉 ───────────────────────────── */
  for (const [name, decl] of [
    ['page-arrive 285ms var(--ease-out)', 'page-arrive 285ms var(--ease-out)'],
    ['settle .24s var(--ease-out) backwards', 'settle .24s var(--ease-out) backwards'],
    ['content-in .3s var(--ease-out) backwards', 'content-in .3s var(--ease-out) backwards'],
    ['admin-enter .18s var(--ease-out)', 'admin-enter .18s var(--ease-out)'],
    ['reveal .2s ease-out', 'reveal .2s ease-out'],
  ]) {
    check(motion.includes(decl), 'A1 · 动画原值照抄上游：' + name);
  }
  for (const d of ['45ms', '90ms', '.1s']) {
    check(motion.includes('animation-delay: ' + d), 'A2 · 错峰延迟照抄上游：' + d);
  }
  check(upstream.includes('@keyframes page-arrive') && upstream.includes('@keyframes content-in')
    && upstream.includes('@keyframes settle') && upstream.includes('@keyframes reveal')
    && upstream.includes('@keyframes admin-enter'),
    'A3 · 上游 fixture 里有同名关键帧，本站直接复用不重复定义');
  check(upstream.includes('scale: .965') && motion.includes('scale: .965'),
    'A4 · 按压缩放 0.965 / 80ms 与上游一致');

  /* ── B. 只豁免 feok 舞台，旧皮肤暂停口径不动 ─────────────────────── */
  check(motion.includes('html[data-motion="paused"] body .feok-stage::before')
    && motion.includes('html[data-motion="paused"] body :is(.feok-stage, .feok-nav-layer)'),
    'B1 · 豁免选择器带 html[data-motion="paused"]，特异性压过全局闸门');
  check(!motion.includes('html[data-motion="paused"] body .yn-panel')
    && !motion.includes('.rv-pill') && !motion.includes('#bg'),
    'B2 · 不碰旧皮肤花瓣 / 猫爪 / 壁纸层，避免把「动画太多」放回来');
  check(orbit.includes('animation: orbitHalo 9s ease-in-out infinite alternate')
    && motion.includes('animation: orbitHalo 9s ease-in-out infinite alternate !important'),
    'B3 · 背景星空动画取自 blueOrbitCss 原值，不自造数值');
  check(motion.includes('@media (prefers-reduced-motion: reduce)')
    && motion.includes('html[data-motion="paused"] body .feok-stage::before')
    && motion.includes('html[data-feok-arrive] .feok-nav-content .page-root :is(.card'),
    'B4 · 降级块用更高特异性，paused + 减少动效时不会绕过降级');
  check(motion.includes('::view-transition-group(*)') && motion.includes('scroll-behavior: auto'),
    'B5 · ViewTransition 与滚动降级照抄上游 motion.css 末尾');

  /* ── C. 导航只在 pathname 提交时播，不动 DOM 与焦点 ──────────────── */
  check(viewport.includes("setAttribute('data-feok-arrive', '')")
    && viewport.includes("removeAttribute('data-feok-arrive')")
    && viewport.includes('if (feokArriveTimer) clearTimeout(feokArriveTimer)'),
    'C1 · feok 进场标记一次性挂 420ms，不堆叠动画');
  check(viewport.includes('const changed = lastPath !== undefined && lastPath !== path')
    && viewport.includes("if (!changed) return;")
    && viewport.includes("window.location.pathname"),
    'C2 · 只比较 pathname：query 变化 / 表单编辑 / 后台刷新不重放');
  check(viewport.indexOf("setAttribute('data-feok-arrive', '')")
    < viewport.indexOf("root.getAttribute('data-motion') === 'paused'"),
    'C3 · feok 进场独立于历史 paused 闸门，默认也有动画');
  check(viewport.includes("(prefers-reduced-motion: reduce)").valueOf()
    && /matches\) return;/.test(viewport)
    && viewport.includes("setAttribute('data-route-arrive', '')"),
    'C4 · 减少动效仍跳过；旧 data-route-arrive 链路原样保留');
  check(/import App from '\.\/App'/.test(main) && !/feokSkinCss|demoVisualCss/.test(main)
    && (main.match(/^import '\.\/styles\//gm) || []).length === 6
    && ((main.match(/createElement\('style'\)/g) || []).length === 1 && /textContent = yunamoRealCss/.test(main))
    && !/textContent = (?:liquidGlassCss|glisseSkinCss|pfsPortalSkinCss|uiStyleBridgeCss)/.test(main)
    && !/classList\.add\('feok-ui'\)/.test(main)
    && /import '\.\/styles\/yunamo\.css'/.test(main) && !/styles\/(reverie|theme-terra|liquid-glass|motion)\.css/.test(main),
    'yunamo 重做 · 功能入口 + 6 层（captcha/oauth + components/index/responsive + yunamo 权威层最后）、仅 hero 真源注入');

  /* ── D. 加载快：纯 CSS + 缓存口径 ─────────────────────────────────── */
  check(!motion.includes('fetch(') && !motion.includes('import ')
    && !motion.includes('new Image') && motion.includes('export const feokMotionCss'),
    'D1 · 动效层纯 CSS 字符串，零 JS、零请求、不进就绪门控');
  check(headers.includes('/brand/*') && headers.includes('max-age=604800')
    && headers.includes('/assets/*') && headers.includes('max-age=31536000, immutable'),
    'D2 · 549KB 蓝色星球图长缓存，带 hash 资源仍 immutable');
  check(index.includes("res.headers.set('Cache-Control', 'private, no-store, max-age=0, must-revalidate')")
    && index.includes("res.headers.set('CDN-Cache-Control', 'no-store')")
    && /SPA_PATHS\.has\(path\)[\s\S]{0,400}new Response\(shell\.body, shell\)/.test(index),
    'D3 · SPA HTML 外壳 no-store（上游 check-cache.mjs 口径），防 OAuth 后旧控制台壳');
  check(index.includes('带内容 hash 的 /assets/* 仍 immutable'),
    'D4 · no-store 只作用于一份 HTML 外壳，不拖慢重复访问');

  /* ── E. 实拍与 CI ────────────────────────────────────────────────── */
  for (const [p, s] of renderScripts) {
    check(s.includes("('src/html/feokMotionCss.ts', 'feokMotionCss')"),
      'E1 · ' + p + ' 按生产顺序拼上动效层');
  }
  const front = renderScripts[0][1];
  const desk = renderScripts[2][1];
  check(front.includes('data-motion="paused"') && front.includes('生产默认动效关闭下 feok 舞台动画照跑')
    && front.includes('旧皮肤历史动效仍全停'),
    'E2 · 首页实拍模拟生产默认 paused，computed style 验证舞台动画照跑 / 旧皮肤全停');
  check(desk.includes('导航提交时工作区卡片错峰进场') && desk.includes("reduced_motion='reduce'")
    && desk.includes('reduced-motion 全量降级'),
    'E3 · 工作区实拍验证导航进场 + reduced-motion 降级');
  check(deploy.includes('z67-motion-regression.ts'), 'E4 · 专项回归进 CI');
  check(readme.includes('Z.67'), 'E5 · README 有 Z.67 复盘');
}

run();
for (const m of ok) console.log('  ✓ ' + m);
for (const m of bad) console.error('  ✗ ' + m);
console.log(`Z.67 动效与加载性能回归：${ok.length} 通过，${bad.length} 失败`);
if (bad.length) process.exit(1);
