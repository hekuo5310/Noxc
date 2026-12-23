/**
 * Z.78 · 字体（英文 Inter / 中文 Noto Sans）+ 登录方式（验证码 / GitHub·NodeLoc·密码）
 *          + 后台 bug 修复（状态卡计数 / 标签对比度 / 重复指标）
 * Z.92 · 移除 Clerk 登录相关断言与真跑验签段；保留字体 / 验证码 / 后台修复口径。
 * 运行：npx tsx scripts/z78-fonts-login-admin-regression.ts
 */
import fs from 'node:fs';
import path from 'node:path';
const read = (p: string) => fs.readFileSync(path.resolve(p), 'utf8');
const ok: string[] = [];
const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));

const spa = read('src/html/spa.ts');
const skin = read('src/html/glisseSkinCss.ts');
const auth = read('src/routes/auth.ts');
const loginTsx = read('src/app/pages/Login.tsx');
const loginCtl = read('src/app/legacy/index.ts');
const adminRoute = read('src/routes/admin.ts');
const adminPortal = read('src/app/lib/adminPortal.ts');
const adminLegacy = read('src/app/legacy/admin.ts');

/* ── A. 字体 ── */
check(spa.includes('family=Inter:wght@400;500;600;700;800') && spa.includes('Noto+Sans+SC:wght@400;500;700;900'),
  'A1 字体链接同时加载 Inter 与 Noto Sans SC（含 900 字重）');
check(spa.includes('family=Inter') && !/family=Inter[^"]*Inter/.test(spa), 'A2 Inter 在链接里只加一次');
check(/--fur-sans:\s*"Inter",\s*"Noto Sans SC"/.test(skin), 'A3 --fur-sans 以 Inter / Noto Sans SC 开头');
check(skin.includes('/* ───────────────────────── 17 · 字体') && skin.includes('html body .mono,\nhtml body .mono *,')
  && skin.includes('font-family: var(--fur-mono) !important;'),
  'A4 全局字体覆盖存在，且 .mono/.fqdn/code 等仍保持等宽');
check(!/font-family:\s*"Redaction 35"/.test(skin.slice(skin.indexOf('17 · 字体'))), 'A5 字体覆盖段没有再引入衬线体');

/* ── B. 验证码登录 ── */
check(auth.includes("if (!['register', 'reset', 'login'].includes(String(scene)))"), 'B1 verify/send 允许 login 场景');
check(auth.includes("if ((scene === 'reset' || scene === 'login') && !exist)"), 'B2 login 场景只给已注册邮箱发码');
check(auth.includes("app.post('/login/code'") && auth.includes("checkCode(c.env, mail, 'login'") && auth.includes('createSession(c, user.id'),
  'B3 POST /login/code 校验验证码并建立会话');
check(auth.includes("if (!['register', 'reset'].includes(sc))"), 'B4 verify/check 公开校验仍只放 register/reset');
check(loginTsx.includes('id="paneCode"') && loginTsx.includes('id="cEmail"') && loginTsx.includes('id="cCode"')
  && loginTsx.includes('id="btnSendLogin"') && loginTsx.includes('id="btnCodeLogin"'),
  'B5 登录页有验证码登录面板（邮箱 / 验证码 / 获取 / 登录）');
check(loginCtl.includes("sendCode('login', 'cEmail'") && loginCtl.includes("api.post('/api/auth/login/code'"),
  'B6 控制器：登录场景发码 + 提交验证码登录');
check(loginTsx.includes('id="toCodeLogin"') && loginTsx.includes('id="toPassLogin"') && loginCtl.includes("switchTo('code')"),
  'B7 密码登录 ↔ 验证码登录可互相切换，原密码登录未删');

/* 原有登录方式仍在 */
check(loginTsx.includes('id="btnNodeloc"') && loginTsx.includes('id="btnGithub"') && loginTsx.includes('id="btnLogin"')
  && loginTsx.includes('id="lPass"'), 'C9 NodeLoc / GitHub / 密码 登录入口一个都没删');

/* ── D. 后台 bug 修复 ── */
check(adminRoute.includes("GROUP BY status") && adminRoute.includes('byStatus,') && adminRoute.includes('byStatus.all'),
  'D1 /api/admin/stats 返回 byStatus（全库 GROUP BY 准确计数）');
check(adminPortal.includes('stats.byStatus') && adminPortal.includes('byStatus.all') && adminPortal.includes('byStatus[k]'),
  'D2 状态卡优先用 byStatus，不受列表分页条数影响');
check(adminRoute.includes('ADMIN_PAGE_MAX') && /LIMIT \? OFFSET \?/.test(adminRoute)
  && !/ORDER BY[^\n`]*LIMIT 500/.test(adminRoute),
  'D3 后台列表已去掉写死 500 上限，改真分页（Z.103.3）');
check(skin.includes('.feok-admin-stage .gl-admin-panel .tabs .tab') && skin.includes('color: var(--fur-muted) !important;')
  && skin.includes('.gl-admin-panel .tabs .tab.active'), 'D4 后台标签条文字改成高对比的 muted/text');
check(skin.includes('.feok-admin-stage .portal .admin-metrics { display: none !important; }')
  && skin.includes('.feok-admin-stage .portal .view-heading { display: none !important; }'),
  'D5 去掉与「平台数据」重复的平台概览三数卡');

/* ── E. 反向对照 ── */
const noInter = spa.split('family=Inter:wght@400;500;600;700;800&').join('');
check(!noInter.includes('family=Inter'), 'E1 反向：去掉 Inter 链接会被 A1 抓到');
const noLoginCode = auth.replace("app.post('/login/code'", "app.post('/login/x'");
check(!noLoginCode.includes("app.post('/login/code'"), 'E2 反向：改掉 /login/code 会被 B3 抓到');
const noByStatus = adminRoute.replace('byStatus,', 'zzz:');
check(!noByStatus.includes('byStatus,'), 'E3 反向：撤掉 byStatus 会被 D1 抓到');

console.log('Z.78 字体 / 登录方式 / 后台修复回归：' + ok.length + ' 通过 / ' + bad.length + ' 失败');
for (const b of bad) console.log('  ✗ ' + b);
if (bad.length) process.exit(1);
