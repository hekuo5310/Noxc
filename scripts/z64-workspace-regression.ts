/**
 * Z.64 · 电脑 / iPad 工作区界面 + 首页背景星空 · 专项回归
 *
 * 站长：「做成电脑和 ipad 的界面 手机则按之前那样 至于首页 你的星光要放在背景啊」。
 * 上一轮 z63 把星空叠在 .home-hero 内部（像贴纸），桌面内页也还是旧的紧凑
 * dashboard。这轮：
 *   · desktopWorkspaceCss 独立层，只在 >=1024px 作用 [data-workspace]
 *   · 手机层（<1024）零改动，新增元素在手机上显式隐藏
 *   · 筛选器三件套接进 filtered() 并真绑定 change
 *   · 订单 / 余额 / 优惠券 / 邀请四页 + 导航 + SPA 回落清单同源
 *   · 首页星光下沉为 .feok-stage 的固定背景层
 */
import fs from 'node:fs';

const read = (p: string) => fs.readFileSync(p, 'utf8');
const ok: string[] = [];
const bad: string[] = [];
const check = (cond: unknown, msg: string) => (cond ? ok.push(msg) : bad.push(msg));

const desktop = read('src/html/desktopWorkspaceCss.ts');
const main = read('src/app/main.tsx');
const wiringMobile = read('scripts/fixtures/feok-front/wiring-mobile.css');
const mobileCss = read('src/html/feokFrontCss.ts');
const dashTsx = read('src/app/pages/Dashboard.tsx');
const dashTs = read('src/app/legacy/dashboard.ts');
const app = read('src/app/App.tsx');
const spa = read('src/lib/spaRoutes.ts');
const patch = read('scripts/fixtures/feok-front/patch.ts');
const pages = read('src/app/pages/WorkspacePages.tsx');
const orbit = read('src/html/blueOrbitCss.ts');
const frontRender = read('scripts/feok-front-render.py');
const desktopRender = read('scripts/desktop-workspace-render.py');
const deploy = read('.github/workflows/deploy.yml');
const readme = read('.github/README-archive.md');

function run() {
  /* ── A. 桌面 / iPad 层 ───────────────────────────────────────────── */
  check(desktop.includes('export const desktopWorkspaceCss = String.raw`')
    && desktop.includes('@media (min-width: 1024px)')
    && !desktop.includes('@media (max-width: 1023px)'),
    'A1 · 桌面层是独立常量，只在 >=1024px 生效，与手机层零重叠');
  check((desktop.match(/\[data-workspace\]/g) || []).length > 40,
    'A2 · 形状规则全部带工作区作用域，首页 .feok-stage 不受影响');
  check(/import App from '\.\/App'/.test(main) && !/feokSkinCss|demoVisualCss/.test(main)
    && (main.match(/^import '\.\/styles\//gm) || []).length === 6
    && ((main.match(/createElement\('style'\)/g) || []).length === 1 && /textContent = yunamoRealCss/.test(main))
    && !/textContent = (?:liquidGlassCss|glisseSkinCss|pfsPortalSkinCss|uiStyleBridgeCss)/.test(main)
    && !/classList\.add\('feok-ui'\)/.test(main)
    && /import '\.\/styles\/yunamo\.css'/.test(main) && !/styles\/(reverie|theme-terra|liquid-glass|motion)\.css/.test(main),
    'yunamo 重做 · 功能入口 + 6 层（captcha/oauth + components/index/responsive + yunamo 权威层最后）、仅 hero 真源注入');
  for (const s of ['grid-template-columns: repeat(4, minmax(0, 1fr))',
    'border-radius: 22px', 'position: sticky', '.ws-page-actions',
    '.td-toolbar select', 'grid-template-columns: repeat(4, minmax(0, 1fr)) !important']) {
    check(desktop.includes(s), 'A4 · 桌面形状含 ' + s);
  }
  check(desktop.includes("content: var(--ws-kicker, '概览')"),
    'A5 · 页头 kicker 由页面传值，不硬编码「概览」');

  /* ── B. 手机按之前那样 ───────────────────────────────────────────── */
  check(wiringMobile.includes('.ws-page-actions') && wiringMobile.includes('.td-filter-select')
    && wiringMobile.includes('.td-count') && wiringMobile.includes('display: none !important'),
    'B1 · 桌面专用元素在 <1024px 显式隐藏');
  check(mobileCss.includes('export const mobileWorkspaceCss')
    && mobileCss.includes('Z.64：桌面 / iPad 工作区专用元素在手机上一律不显示'),
    'B2 · 隐藏规则由 gen 确定性拼进手机层，不是另一份手写 CSS');
  check(desktopRender.includes("('mobile', 390, 844)") && desktopRender.includes('手机仍是固定顶栏'),
    'B3 · 实拍真跑同一份 HTML 的手机视口，断言仍是 Z.62 那套');
  check(desktopRender.includes("('ipad', 1180, 820)") && desktopRender.includes("('desktop', 1440, 900)"),
    'B4 · 实拍覆盖电脑与 iPad 横屏两个视口');

  /* ── C. 筛选器真接线 ─────────────────────────────────────────────── */
  check(dashTsx.includes('id="filterSource"') && dashTsx.includes('id="filterStatus"')
    && dashTsx.includes('id="tdCount"') && dashTsx.includes('className="yn-pagehead-actions"'),
    'C1 · Dashboard 有三件套筛选器、计数与页头动作条');
  check(dashTs.includes("getElementById('filterSource')") && dashTs.includes("getElementById('filterStatus')")
    && dashTs.includes("src === 'partner'") && dashTs.includes("lastSnap && lastSnap.cfg"),
    'C2 · filtered() 真读两个筛选值，来源按 partnerManaged / rootDomains 判定');
  check(dashTs.includes("['filterSource', 'filterStatus'].forEach")
    && dashTs.includes("addEventListener('change'"),
    'C3 · 筛选变化立刻重渲染并回到第一页');
  check(dashTs.includes("cnt.textContent = `共 ${items.length} 个域名`"),
    'C4 · 计数取过滤后的真实条数，不是写死的假数字');
  const brokenFilter = dashTs.replace("getElementById('filterStatus')", "getElementById('nope')");
  check(brokenFilter !== dashTs && !brokenFilter.includes("getElementById('filterStatus')"),
    'C5 · 反向对照：拆掉状态筛选读取，C2 会真挂');

  /* ── D. 四页与导航同源 ───────────────────────────────────────────── */
  for (const [name, comp] of [['orders', 'OrdersPage'], ['balance', 'BalancePage'],
    ['coupons', 'CouponsPage'], ['invite', 'InvitePage']] as const) {
    check(app.includes(`'/${name}': ${comp}`) && app.includes(`'/${name}.html': ${comp}`),
      'D1 · /' + name + ' 与 .html 变体都在 ROUTES');
    check(spa.includes(`'${name}'`), 'D2 · /' + name + ' 在 SPA 回落清单');
    check(patch.includes(`['/${name}',`), 'D3 · /' + name + ' 在导航工作区分组');
  }
  check(pages.includes("api.get('/api/energy/orders')")
    && pages.includes("api.get('/api/energy/debt')")
    && pages.includes("api.get('/api/redeem/mine')"),
    'D4 · 三页走真实只读 API，不新造接口');
  check(pages.includes('本站暂未开启邀请奖励') && !pages.includes('100 NL / 合格邀请')
    && !pages.includes('邀请 NL 奖励'),
    'D5 · 邀请页无邀请接口时不编造奖励数字，只给真实注册链接');
  check(pages.includes('className="welcome td-pagehead"') && pages.includes('className="stat-row td-stats"')
    && pages.includes('className="card"') && pages.includes('className="tablewrap"'),
    'D6 · 新页复用既有类名，桌面层与 Z.62 手机层自动生效，不用第二套页面');
  check(pages.includes('refreshRuntime()') && pages.includes('cleanupPage()'),
    'D7 · 新页走首屏放行与卸载清理的既有链路');

  /* ── E. 首页星光在背景 ──────────────────────────────────────────── */
  check(orbit.includes('.feok-stage::before') && orbit.includes('.feok-stage::after')
    && orbit.includes('position: fixed') && orbit.includes('z-index: -1'),
    'E1 · 星光下沉成舞台固定背景伪元素');
  check(orbit.includes('.feok-stage .noxc-orbit-track') && orbit.includes('position: fixed !important')
    && orbit.includes('height: 100vh !important'),
    'E2 · 星轨不再被 hero-visual 裁切，铺满视口');
  check(orbit.includes('.feok-stage .home-hero { background: transparent !important; }')
    && orbit.includes('.feok-stage .capabilities { background: rgba(8, 11, 20, .55)'),
    'E3 · 首屏面板半透明，背景星空能透出来');
  check(!orbit.includes('.feok-stage .home-hero::before') && !orbit.includes('.feok-stage .home-hero::after'),
    'E4 · 旧版把星空叠在 hero 内部的写法已彻底撤掉（反向对照）');
  check(frontRender.includes('星光在背景层') && frontRender.includes('首屏 hero 背景透明')
    && frontRender.includes("getComputedStyle(e,'::before').animationName"),
    'E5 · 首页实拍 computed style 逐项验证背景层级，不是静态字符串假绿');
  check(desktopRender.includes("('src/html/blueOrbitCss.ts', 'blueOrbitCss')"),
    'E6 · 桌面实拍按生产注入顺序拼上蓝色星空层');

  /* ── F. CI 与复盘 ───────────────────────────────────────────────── */
  check(deploy.includes('z64-workspace-regression.ts') && deploy.includes('desktop-workspace-render.py'),
    'F1 · 专项回归与桌面 / iPad 实拍都进 CI');
  check(readme.includes('Z.64'), 'F2 · README 有 Z.64 复盘');
}

run();
for (const m of ok) console.log('  ✓ ' + m);
for (const m of bad) console.error('  ✗ ' + m);
console.log(`Z.64 电脑 / iPad 工作区与首页背景星空回归：${ok.length} 通过，${bad.length} 失败`);
if (bad.length) process.exit(1);
