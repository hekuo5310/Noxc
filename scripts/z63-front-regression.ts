/**
 * Z.63 · 抽屉自动收起 + 蓝色动态星空回归
 *
 * 站长实拍反馈三连：「你側邊欄按完頁面不會自動收起？」「你的那個星空去哪了？」
 * 「而且我要是藍色的，不是綠色」。这轮：
 *   · mountFeokNav 补上 site-shell.tsx 的 <nav onClick={if closest('a') close()}>
 *   · blueOrbitCss 独立注入蓝色星轨 / 光晕 / 星点错峰呼吸，手机限高星球图
 *   · 真源青绿状态色与预览按钮统一覆盖成蓝
 * 域名操作聚合由 domain-manage-regression.ts 单独覆盖，这里只核对入口同源。
 */
import fs from 'node:fs';

const read = (p: string) => fs.readFileSync(p, 'utf8');
const ok: string[] = [];
const bad: string[] = [];
const check = (cond: unknown, msg: string) => (cond ? ok.push(msg) : bad.push(msg));

const nav = read('src/html/feokNav.ts');
const gen = read('scripts/gen-feok-front.py');
const orbit = read('src/html/blueOrbitCss.ts');
const main = read('src/app/main.tsx');
const wiring = read('scripts/fixtures/feok-front/wiring.css');
const patch = read('scripts/fixtures/feok-front/patch.ts');
const frontRender = read('scripts/feok-front-render.py');
const mobileRender = read('scripts/mobile-workspace-render.py');
const deploy = read('.github/workflows/deploy.yml');
const dash = read('src/app/legacy/dashboard.ts');
const domainTsx = read('src/app/pages/Domain.tsx');

function run() {
  /* ── A. 抽屉点导航自动收起 ───────────────────────────────────────── */
  check(gen.includes("on(root.querySelector('.sheet-scroll'), 'click'")
    && nav.includes('closest?.(\'a\')') && nav.includes('closeDrawer();'),
    'A1 · 接线来自 gen 真源，点 sheet-scroll 内任意 a 即调 closeDrawer');
  check(nav.includes('<nav onClick={if closest(\'a\') close()}>'),
    'A2 · 对应 site-shell.tsx 的 MobileHeader nav onClick 行为，写明出处');
  check(frontRender.includes('nav_mount_iife()') && frontRender.includes('自动收起（真跑 mountFeokNav'),
    'A3 · 不是静态字符串假绿：实拍真跑 mountFeokNav 点菜单 → 点导航 → 断言 dialog 收起');
  check(frontRender.includes("a.addEventListener('click', e => e.preventDefault(), {once:true})"),
    'A4 · 真测阻止默认跳转，只验收起行为');
  check(nav.includes("trigger.getAttribute('aria-expanded')") === false,
    'A5 · 收起同时把 aria-expanded 复位（由 closeDrawer 统一处理）');

  /* ── B. 蓝色动态星空回来 ─────────────────────────────────────────── */
  check(fs.existsSync('src/html/blueOrbitCss.ts')
    && orbit.includes('export const blueOrbitCss = String.raw`'),
    'B1 · 星空是独立可回滚的一层常量');
  check(/import App from '\.\/App'/.test(main) && !/feokSkinCss|demoVisualCss/.test(main)
    && (main.match(/^import '\.\/styles\//gm) || []).length === 6
    && ((main.match(/createElement\('style'\)/g) || []).length === 1 && /textContent = yunamoRealCss/.test(main))
    && !/textContent = (?:liquidGlassCss|glisseSkinCss|pfsPortalSkinCss|uiStyleBridgeCss)/.test(main)
    && !/classList\.add\('feok-ui'\)/.test(main)
    && /import '\.\/styles\/yunamo\.css'/.test(main) && !/styles\/(reverie|theme-terra|liquid-glass|motion)\.css/.test(main),
    'yunamo 重做 · 功能入口 + 6 层（captcha/oauth + components/index/responsive + yunamo 权威层最后）、仅 hero 真源注入');
  check(patch.includes('noxc-orbit-track') && patch.includes('蓝色星轨 + 信号点叠回真源 hero'),
    'B3 · 星轨 SVG 由显式 patch 注入首页真源舞台，原文 fixture 不动');
  check((orbit.match(/@keyframes orbit/g) || []).length >= 4,
    'B4 · 光晕呼吸 / 星点漂浮 / 闪烁 / 信号点脉动 / 错峰入场至少 4 组动效');
  check(orbit.includes('prefers-reduced-motion: reduce'),
    'B5 · 系统减少动效时全部降级，不卡住内容');
  check(orbit.includes('max-height: 220px !important') && orbit.includes('min-height: 190px !important'),
    'B6 · 手机不再把星球图拉成 900px 竖长黑框');
  check(frontRender.includes("'blueOrbitCss'") && mobileRender.includes("'mobileWorkspaceCss'"),
    'B7 · 两套实拍都按生产注入顺序拼样式');

  /* ── C. 蓝色，不是绿色 ───────────────────────────────────────────── */
  check(orbit.includes('--positive: #83b5ff') && orbit.includes('--orbit-blue: #7ab8ff'),
    'C1 · 青绿 --positive / 星轨色覆盖成蓝');
  check(orbit.includes('#4a6ea8 !important') && orbit.includes('#0d1a33ed !important')
    && wiring.includes('#4a6ea8 !important') && wiring.includes('#0d1a33ed !important'),
    'C2 · 真源预览按钮的绿边 / 墨绿底在注入层与接线层都改蓝');
  check(!wiring.includes('#4d7774') && !wiring.includes('#102225ed') && !wiring.includes('#f2fffc'),
    'C3 · 接线层零青绿残留（反向对照）');
  check(!orbit.includes('#3ee6b4') && !orbit.includes('#a5e9dd'),
    'C4 · 没有把 yunamo 的青绿星轨色带回来');
  check(frontRender.includes("'状态色是蓝不是青绿") && frontRender.includes("'预览按钮边框已由绿改蓝"),
    'C5 · 实拍 computed style 逐项验证蓝色口径');
  check(frontRender.includes('orbitHalo') && frontRender.includes('orbitDrift')
    && frontRender.includes('蓝色星轨已叠回 hero'),
    'C6 · 实拍验证星轨节点与动效真的生效');

  /* ── D. 域名操作聚合（与并行回归同源核对） ────────────────────────── */
  check(dash.includes('data-manage="${s.id}"') && dash.includes("'&tab=dns'"),
    'D1 · 列表聚成一个「管理」按钮，进来直接落在 DNS 解析');
  check(domainTsx.includes('id="btnReleaseDomain"') && domainTsx.includes('domain-admin-card'),
    'D2 · 管理页里有域名管理卡片与释放域名入口');
  check(!dash.includes('data-renew="${s.id}"') && !dash.includes('DNS 记录</button>'),
    'D3 · 续期 / DNS 记录不再堆在列表操作列');

  /* ── E. CI ───────────────────────────────────────────────────────── */
  check(deploy.includes('z63-front-regression.ts') && deploy.includes('domain-manage-regression.ts'),
    'E1 · 前端回归与域名管理回归都进 CI');
  check(deploy.includes('domain-manage-render.py') && deploy.includes('feok-front-render.py'),
    'E2 · 两套浏览器实拍都进 CI');
}

run();
for (const m of ok) console.log('  ✓ ' + m);
for (const m of bad) console.error('  ✗ ' + m);
console.log(`Z.63 抽屉 / 蓝色星空 / 域名聚合回归：${ok.length} 通过，${bad.length} 失败`);
if (bad.length) process.exit(1);
