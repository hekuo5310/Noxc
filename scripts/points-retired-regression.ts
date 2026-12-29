/**
 * 积分制度下线回归（2026-12-13）
 *
 * 站长口径：「把積分系統全部刪除，然后注册域名的价格显示 10 NL，可以在设置里改」。
 * 本轮把站点/后台/文档/API 里用户与站长可见的整套积分系统删掉：
 *   签到地 / 奖励中心、侧栏与用户菜单、积分规则与逐名定价设置、
 *   用户列表积分列与调整弹窗、/api/config 的积分字段、文档专页侧栏、
 *   积分专属回归与 CI 步骤；/api/points 四个端点改为 410 停用桩。
 * 价格改为「本站域名统一 10 NL/个，后台设置里可改」，注册页后缀菜单
 * 直接显示 10 NL。
 *
 * 保留边界（如实说明）：D1 表、历史订单 / 补发 / 备份兼容层，以及已归档
 * 原生 App 的 endpoints 契约与 schema 未动（不动线上数据、不动已交付产物）。
 *
 * 运行：npx tsx scripts/points-retired-regression.ts
 */
import { readFileSync, existsSync } from 'node:fs';

const ok: string[] = [];
const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));
const read = (p: string) => readFileSync(p, 'utf8');

const idx = read('src/index.ts');
const appTsx = read('src/app/App.tsx');
const spa = read('src/lib/spaRoutes.ts');
const runtime = read('src/app/lib/runtime.ts');
const adminUi = read('src/app/legacy/admin.ts');
const admin = read('src/routes/admin.ts');
const reg = read('src/app/legacy/register.ts');
const regPage = read('src/app/pages/Register.tsx');
const pointsRoute = read('src/routes/points.ts');
const appApi = read('src/routes/app.ts');
const docsNav = read('docs-src/.vitepress/config.mts');
const ci = read('.github/workflows/deploy.yml');
const readme = read('.github/README-archive.md');
const checkinPage = read('src/app/pages/Checkin.tsx');

/* ── A. 前端入口全删 ─────────────────────────────────────────────── */
/* Z.147：签到系统恢复，但只统计次数 / 当月天数，不发积分、不进积分池。
   下线回归守的是「积分制度不复活」，不是「签到功能永久不存在」。 */
check(/pages\/Checkin|'\/checkin'/.test(appTsx) && !/积分/.test(checkinPage),
  'A1 · 签到页恢复但为无积分版（Z.147）');
check(/'checkin'/.test(spa),
  'A2 · 无积分签到页在 SPA 直达回落清单里');
check(!/签到地|奖励中心/.test(runtime),
  'A3 · 侧栏菜单与用户下拉菜单不再有积分入口');
/* Z.47：/rewards 已恢复为「域名永久化 · 兑换码」，只保留 V 码 / PE 码，
   不带任何积分语义。这里锁死它不能退回「奖励中心」或重新发积分。 */
check(/'\/rewards': RewardsPage/.test(read('src/app/App.tsx'))
  && /'rewards'/.test(read('src/lib/spaRoutes.ts'))
  && /key: 'rewards'/.test(read('src/app/lib/runtime.ts')),
  'A3b · 域名永久化入口三处同源恢复（不含积分）');
check(!/3000 积分|DC-XXXXXX|value="points"|积分兑换码/.test(read('src/app/pages/Rewards.tsx'))
  && !/loadCombo/.test(read('src/app/pages/Rewards.tsx')),
  'A3c · 恢复后的兑换页不含组合任务 / DC 码 / 积分派发');
check(!/积分与单字积分池|Points & short pool/.test(docsNav),
  'A4 · 中英文档侧栏不再有积分专页');
check(!/每日积分|daily points/.test(read('docs-src/index.md') + read('docs-src/en/index.md')),
  'A5 · 文档首页不再宣传每日积分');

/* ── B. 线上接口与配置 ────────────────────────────────────────────── */
check(/const gone = \(c: any\) => fail\(c, '积分制度已取消，该接口已停用', 410/.test(pointsRoute)
  && /app\.get\('\/me', gone\)/.test(pointsRoute)
  && /app\.post\('\/checkin', gone\)/.test(pointsRoute),
  'B1 · /api/points 四个端点一律 410，不再提供签到/奖励/余额/查价');
check(/app\.route\('\/api\/points', pointRoutes\)/.test(idx),
  'B2 · 保留 410 桩的挂载，让已归档 App 的 endpoints 契约不漂移');
check(!/pointRules: \{|rootPointCosts:|showcaseRewardPoints:/.test(idx),
  'B3 · /api/config 不再下发积分规则 / 后缀积分价 / 展示奖励');
check(/nlFlatPrice: Number\(reservedNl\?\.flatPrice \|\| 0\)/.test(idx)
  && /rootNlPrices: Object\.fromEntries/.test(idx),
  'B4 · /api/config 改下发 NL 统一价与每个后缀的 NL 价格');
check(/'nlFlatPrice', 'rootNlPrices'/.test(appApi) || /nlFlatPrice/.test(appApi),
  'B5 · App bootstrap 的 site 段同步 NL 价格口径');
check(!/'pointRules'/.test(appApi.slice(appApi.indexOf('const SITE_KEYS'), appApi.indexOf('const SITE_KEYS') + 1200)),
  'B6 · bootstrap 不再挑 pointRules 作为公开配置');

/* ── C. 后台设置 ──────────────────────────────────────────────────── */
check(/<label>域名价格（NL \/ 个）<\/label>/.test(adminUi)
  && /id="sNlFlatPrice"/.test(adminUi)
  && /nlFlatPrice: document\.getElementById\('sNlFlatPrice'\)/.test(adminUi),
  'C1 · 站点设置独立一节「域名价格（NL/个）」可改价');
check(!/id="sCheckin"|id="sInitial"|id="sCost"|id="sShortCost"|id="sShowcaseReward"|id="sComboReward"|id="sReservedNl"/.test(adminUi),
  'C2 · 积分规则 / 逐名定价 / 指定后缀价等旧设置块全部删除');
check(!/普通积分', '单字积分|data-points=|调整积分/.test(adminUi),
  'C3 · 后台用户列表不再有积分列与调整积分弹窗');
check(/admin\.nl-flat-price/.test(admin) && /取消积分支付后不可关闭/.test(admin),
  'C4 · 后台保存只接受正整数，不提供关闭入口');

/* ── D. 注册页价格显示 10 NL ──────────────────────────────────────── */
check(/rootNlPrices: Object\.fromEntries\(effectiveRoots/.test(idx)
  && /partnerRootsVisible\.includes\(d\)/.test(idx),
  'D1 · 每个后缀的 NL 价由服务端算好：自有统一价 / 合作方限时价');
check(/ROOT_NL_PRICES = \(cfg\.rootNlPrices/.test(reg)
  && /return n \+ ' NL'/.test(reg),
  'D2 · 注册页后缀菜单直接显示「10 NL」而不是 Free / 多少分');
check(/faq\.textContent = cfg\.freeRegister/.test(reg) && /flatP > 0/.test(reg)
  && /本站域名统一 '/.test(reg),
  'D3 · 注册须知的价格行随后台改价实时变（免费模式下先显示免费文案）');
check(/id="flatPriceBanner"/.test(regPage) && /本站域名统一/.test(reg),
  'D4 · 注册页顶部横幅显示统一价');
check(/id="flatNlBox"/.test(regPage) && /btnNlRedeemConfirm/.test(reg),
  'D5 · 确认信息页仍有真能点的 NL 兑换主按钮');
check(/^NL_FLAT_PRICE = "10"$/m.test(read('wrangler.toml')),
  'D6 · 生产默认价 10 NL/个');

/* ── E. 回归与文档同步 ────────────────────────────────────────────── */
for (const f of ['showcase-reward-regression.ts', 'rewards-regression.ts',
  'discount-code-regression.ts', 'point-pool-regression.ts']) {
  check(!existsSync('scripts/' + f), `E1 · 积分专属回归已删除：${f}`);
}
check(!/showcase-reward-regression|rewards-regression|discount-code-regression|point-pool-regression/.test(ci),
  'E2 · CI 不再跑积分专属回归');
check(/points-retired-regression\.ts/.test(ci), 'E3 · 下线专项回归进 CI');
check(/免费注册、由 AI 自动审核/.test(read('docs-src/points.md'))
  && /free with real AI auto-review/.test(read('docs-src/en/points.md')),
  'E4b · Z.106 中英文积分文档同步「免费 + 真 AI 审核」口径');
check(/积分制度已取消/.test(read('docs-src/points.md')) && /Points retired/i.test(read('docs-src/en/points.md')),
  'E4 · 中英旧积分文档改成下线说明，不再教人攒积分');
check(/Z\.43/.test(readme), 'E5 · README Z.43 复盘');

/* ── F. 反向对照：这些断言不能恒真 ────────────────────────────────── */
const brokenA = checkinPage.replace('累计签到', '累计积分');
check(brokenA !== checkinPage && /积分/.test(brokenA),
  'F1 · 反向对照：签到页写回积分字样，A1 会真的失败');
const brokenC = adminUi.replace('id="sNlFlatPrice"', 'id="sNlFlatPriceX"');
check(brokenC !== adminUi && /id="sNlFlatPrice"/.test(adminUi),
  'F2 · 反向对照：删掉设置里的价格框，C1 会真的失败');
const brokenD = reg.replace("return n + ' NL'", "return n + ' 分'");
check(brokenD !== reg && /return n \+ ' NL'/.test(reg),
  'F3 · 反向对照：后缀菜单改回显示分数，D2 会真的失败');
const brokenB = pointsRoute.replace("fail(c, '积分制度已取消，该接口已停用', 410", "ok(c, {}), 200");
check(brokenB !== pointsRoute && /, 410/.test(pointsRoute),
  'F4 · 反向对照：停用桩改成 200，B1 会真的失败');

/* ── G. Z.49：控制台「我的积分」→「我的余额」 ────────────────────── */
const dash = read('src/app/pages/Dashboard.tsx');
const i18n = read('src/app/lib/i18n.ts');
const schemaTs = read('src/lib/appSchema.ts');
const schemaFl = read('flutter/assets/schema.json');
const schemaIos = read('ios/Noxc/Generated/schema.json');
const schemaGen = read('scripts/gen-app-schema.py');
check(/sc-lbl">我的余额<\/div>/.test(dash) && !/我的积分|My Points/.test(dash),
  'G1 · 控制台统计卡标题改成「我的余额」，页面零「我的积分」残留');
check(/'我的余额': 'My Balance'/.test(i18n) && !/'我的积分'/.test(i18n),
  'G2 · i18n 词条同步成 My Balance');
check(/"l": "我的余额"/.test(schemaTs) && /"le": "My balance"/.test(schemaTs)
  && schemaFl.includes('我的余额') && schemaFl.includes('My balance')
  && schemaIos.includes('我的余额') && schemaIos.includes('My balance')
  && /'我的余额', 'le': 'My balance'/.test(schemaGen),
  'G3 · App schema 真源 / Flutter / iOS 快照 / 生成器四处同源');
check(!/奖励中心|签到地|查看积分消耗/.test(dash)
  && /href="\/energy"/.test(dash) && /href="\/checkin"/.test(dash)
  && /域名永久化/.test(dash) && /NL 价格/.test(dash),
  'G4 · 控制台快捷入口：能量 + 无积分签到，零旧积分文案');
check(/Z\.49/.test(readme), 'G5 · README Z.49 复盘');
const brokenG1 = dash.replace('sc-lbl">我的余额<', 'sc-lbl">我的积分<');
check(brokenG1 !== dash && /我的积分/.test(brokenG1),
  'G6 · 反向对照：标题改回「我的积分」，G1 会真的失败');
const brokenG4 = dash.replace('href="/checkin"', 'href="/rewards"');
check(brokenG4 !== dash && /href="\/checkin"/.test(dash),
  'G7 · 反向对照：撤掉签到入口，G4 会真的失败');

for (const m of ok) console.log('  ✓ ' + m);
for (const m of bad) console.error('  ✗ ' + m);
console.log(`积分制度下线回归：${ok.length} 通过，${bad.length} 失败`);
if (bad.length) process.exit(1);
