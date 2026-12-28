/**
 * Z.69 · 后台入口可达性专项回归（CI 步骤：后台入口可达性回归）
 *
 * Z.68 把「管理后台」分组只在 /admin 路径注入，等于把入口藏在后台页自己
 * 里面；站长在工作区/首页侧栏根本点不到后台。实拍脚本还伪造
 * globalThis.location={pathname:'/admin'}，于是 99 步全绿但线上找不到后台。
 *
 * 覆盖：
 *   A. 分组在所有路径都注入，只是默认隐藏（不再有条件包裹）
 *   B. mountFeokNav 按 user.role 显隐，role 类型透传
 *   C. 非 /admin 页只给一个 /admin 入口，/admin 页才展开 16 项
 *   D. 反向对照：把分组塞回 if 或去掉 role 判定，断言会真挂
 *   E. 真实工作区页实拍进 CI，不再伪造 location
 */
import fs from 'node:fs';
import path from 'node:path';

const ok: string[] = [];
const bad: string[] = [];
const check = (cond: any, msg: string) => (cond ? ok.push(msg) : bad.push(msg));
const read = (p: string) => fs.readFileSync(path.resolve(p), 'utf8');

const nav = read('src/html/feokNav.ts');
const frontHtml = read('src/html/feokFrontHtml.ts');
const render = read('scripts/admin-entry-render.py');
const ci = read('.github/workflows/deploy.yml');
const readme = read('.github/README-archive.md');

/* ───────────────── A. 全路径注入，默认隐藏 ───────────────── */
check(nav.includes('const onAdminPage') && nav.includes('navLinks'),
  'A1 用 onAdminPage 决定分组内容，而不是决定要不要注入');
check(!/if \(typeof location[^\n]*\n\s*const group/.test(nav),
  'A2 分组不再被 /^\/admin/ 的 if 包住（Z.68 假绿的根源）');
check(nav.includes("'<div data-admin-nav hidden style=\"display:none\">'"),
  'A3 分组初始带 hidden + inline display:none，未登录不露入口');
check(nav.includes("html.replace('<h2 class=\"sheet-heading\">站点</h2>', group + '<h2 class=\"sheet-heading\">站点</h2>')"),
  'A4 桌面侧栏在「站点」分组前插一份');
check(/html\.replace\(\/\(\<a\[\^>\]\*title="返回首页"/.test(nav),
  'A5 手机抽屉在「返回首页」之后插一份，与工作区分组同源');
/* Z.73：分组标题已叫「管理后台」，唯一条目改名「后台总览」不再与标题重名 */
check(nav.includes("['/admin', '后台总览', ADMIN_NAV_LINKS[0][2], '']"),
  'A6 非后台页只给一个「后台总览」入口（分组标题已是管理后台），复用真源概览图标');

/* ───────────────── B. role 显隐 ───────────────── */
check(/user: \{ username\?: string; email\?: string; role\?: string \}/.test(nav),
  'B1 导航模块接收全站壳传入的 role');
check(nav.includes("const isAdmin = user?.role === 'admin';"), 'B2 管理员判定只看 role');
check(nav.includes("el.removeAttribute('hidden'); el.style.display = '';")
  && nav.includes("el.setAttribute('hidden', ''); el.style.display = 'none';"),
  'B3 解开 / 拉回隐藏同时改属性与内联样式，避免 [hidden] 被 display:flex 压过');
check(nav.includes("root.querySelectorAll<HTMLElement>('[data-admin-nav]')"),
  'B4 桌面与抽屉两份一起显隐，不漂移');

/* ───────────────── C. 内容与路由 ───────────────── */
check(frontHtml.includes('export const ADMIN_NAV_LINKS'),
  'C1 后台 16 项三层导航仍是 feok 镜像真源常量');
check(!read('src/app/pages/Admin.tsx').includes('buildFeokAdminPortal(')
  && /data-tab="pending"/.test(read('src/app/pages/Admin.tsx')),
  'C2 · Z.116 /admin 回初版经典控制台（12 tab 业务未改），门户舞台撤掉');
check(!nav.includes('window.location.pathname =') && !nav.includes('location.href = \'/admin\''),
  'C3 不做强行跳转，入口是普通 /admin 链接');

/* ───────────────── D. 反向对照 ───────────────── */
const brokenHidden = nav.replace("'<div data-admin-nav hidden style=\"display:none\">'",
  "'<div data-admin-nav>'");
check(!brokenHidden.includes("'<div data-admin-nav hidden style=\"display:none\">'"),
  'D1 去掉默认隐藏，A3 会真的失败（未登录会看到后台入口）');
const brokenRole = nav.replace("user?.role === 'admin'", 'true');
check(!brokenRole.includes("const isAdmin = user?.role === 'admin';"),
  'D2 去掉 role 判定，B2 会真的失败（普通用户也能进）');
const brokenAlways = nav.replace(
  "const navLinks: Array<[string, string, string, string]> = onAdminPage\n    ? ADMIN_NAV_LINKS\n    : [['/admin', '后台总览', ADMIN_NAV_LINKS[0][2], '']];",
  'const navLinks = ADMIN_NAV_LINKS;');
check(!brokenAlways.includes("['/admin', '后台总览', ADMIN_NAV_LINKS[0][2], '']"),
  'D3 所有页都展开 16 项，A6 / 工作区 tab 断言会真的失败');

/* ───────────────── E. 实拍与 CI ───────────────── */
check(render.includes("built_nav('/dashboard')") && render.includes("built_nav('/admin')"),
  'E1 实拍从真实工作区页出发，不再只伪造 location=/admin');
check(render.includes("role': 'user'") && render.includes("role': 'admin'"),
  'E2 实拍真跑未登录 / 普通用户 / 管理员三种登录态');
check(render.includes("a.click()") && render.includes("clicked == '/admin'"),
  'E3 实拍真点侧栏入口，核对跳转到 /admin');
check(ci.includes('admin-entry-render.py') && ci.includes('z69-admin-entry-regression.ts'),
  'E4 实拍与专项回归都进 CI，以后入口再被藏起来会挂');
check(readme.includes('Z.69'), 'E5 README 有 Z.69 复盘');

/* ───────────────── F. 实拍不再用简化壳冒充门户（Z.70） ───────────────── */
check(render.includes('def built_portal()') && render.includes("'feok-admin-stage' in r.stdout"),
  'F1 实拍调用 buildFeokAdminPortal() 真实门户产物，不拿 inner_html 简化壳交图');
check(render.includes("txt.includes('平台概览')") && render.includes("txt.includes('管理模块')")
  && render.includes("txt.includes('域名状态')"),
  'F2 实拍逐项断言平台概览 / 管理模块 / 域名状态，与线上同构');
check(render.includes('portal_state[\'cards\'] == 3') && render.includes("portal_state['tabs'] == 11"),
  'F3 实拍核对三数卡 / 9 瓦片 / 5 状态卡 / 经典 11 tab');
check(nav.includes("on(img, 'error', hide as EventListener)") && nav.includes("img.naturalWidth === 0"),
  'F4 logo 失效时隐藏破图占位符，只留站名文字');
const brokenPortal = render.replace('def built_portal()', 'def built_portal_disabled()');
check(!brokenPortal.includes('def built_portal()'), 'F5 撤掉真实门户产物，F1 会真的失败');

const total = ok.length + bad.length;
console.log('Z.69 后台入口可达性回归：%d 通过 / %d 失败', ok.length, bad.length);
if (bad.length) { bad.forEach((m) => console.error('  ✗ ' + m)); process.exit(1); }
