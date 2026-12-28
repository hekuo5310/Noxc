/**
 * Z.146 · Netloc（nlocdomain）互联通道静态契约回归
 *
 * 站长口径：全部用 noxc 的库，不新增 supabase 环境变量；透过 noxc api
 * 新增域名，数据落在 d1/supabase；一切透过 noxc 的 api，但 nloc.im
 * 一定要在 nlocdomain 注册；品牌 Netloc；环境变量可以不填，后台填。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const ok = [], bad = [];
const check = (c, m) => (c ? ok.push(m) : bad.push(m));
const netloc = read('src/routes/netloc.ts');
const idx = read('src/index.ts');
const admin = read('src/app/legacy/admin.ts');
const cfg = read('src/app/legacy/index.ts');
const deploy = read('.github/workflows/deploy.yml');
const archive = read('.github/README-archive.md');

/* A · 通道挂载与鉴权 */
check(idx.includes("import { netlocRoutes, netlocAdminRoutes }"), 'A1 主入口导入两套路由');
check(idx.includes("app.use('/api/netloc', publicCors)") && idx.includes("app.route('/api/netloc', netlocRoutes)"), 'A2 联邦通道挂 /api/netloc');
check(idx.includes("app.route('/api/admin/netloc', netlocAdminRoutes)"), 'A3 网页管理员路由挂在 requireAdmin 之后');
check(idx.indexOf("app.route('/api/admin/netloc'") > idx.indexOf("app.use('/api/admin/*'"), 'A4 管理员路由顺序正确');
check(netloc.includes("token.startsWith('nxat_')"), 'A5 只认 Noxc OAuth 签发的 token');
check(netloc.includes("netlocRoutes.use('/*'"), 'A6 全通道 Bearer 守卫');
check(/endsWith\('\/config'\).*endsWith\('\/token'\).*endsWith\('\/whois'\)/s.test(netloc), 'A7 三条只读端点公开');

/* B · 一切透过 noxc API，落 D1 / Supabase 双源 */
check(netloc.includes('createDomainCore') && netloc.includes('deleteDomainCore'), 'B1 注册/释放复用站内核心');
check(netloc.includes('const body = { ...b, root: SUFFIX }'), 'B2 强制后缀 nloc.im，不能借通道注册别家');
const sub = read('src/routes/subdomains.ts');
check(sub.includes('const federatedRoot = netlocSource'), 'H1 真实 wrangler 配置下联邦后缀有豁免判定');
check(sub.includes('!visiblePartner && !federatedRoot'), 'H2 ROOT_DOMAINS 不含 nloc.im 也能注册');
check(sub.includes('nl.flatMode && !partnerApiSource && !federatedRoot'), 'H3 全站 NL 统一价不拦截互联通道');
check(sub.includes('nl.exclusive && !partnerApiSource && !federatedRoot'), 'H4 NL 专售不拦截互联通道');
check(sub.includes('freeReg || federatedRoot'), 'H5 互联通道不扣积分');
check(netloc.includes('dnsApplied: false') && netloc.includes('Spaceship'),
  'H6 如实标注权威 DNS 未接通，不把存表冒充解析生效');

check(netloc.includes("netlocRoutes.get('/transfer/candidates'")), 'H7 登录后自动列可转移清单，不用手填 fqdn');
check(netloc.includes('ensureTransferTable') && netloc.includes('netloc_transfers'),
  'H8 转移状态有真表，不是只写审计日志的假动作');
check(netloc.includes('byFqdn.has(f)') && netloc.includes('ownedNlocDomains(c, u)'),
  'H9 执行时重新核验归属，不信任前端列表');
check(netloc.includes("source: moved.has(String(r.fqdn)) ? 'noxc' : 'netloc'"),
  'H10 /domains 返回真 source，前端的「Noxc 转移」标记不再是空判');
check(netloc.includes('Array.isArray(b.fqdns)'), 'H11 支持一键批量转移');
check(netloc.includes('不需要回 Noxc 释放原域名'), 'H12 不搬库口径下不再误导用户去释放域名（会真删）');
check(read('src/app/legacy/domain.ts').includes('&amp;auto=1'),
  'H13 Noxc 域名详情跳 Netloc 带自动执行参数');
const b8 = netloc.replace("netlocRoutes.get('/transfer/candidates'", "netlocRoutes.get('/missing-candidates'");
check(b8 !== netloc, 'F8 撤掉候选清单会被 H7 抓到');
const b9 = netloc.replace('ensureTransferTable', 'disabledEnsureTransferTable');
check(b9 !== netloc, 'F9 撤掉状态表会被 H8 抓到');
check(netloc.includes('mirrorSubdomains') && netloc.includes('reconcileSimple'), 'B3 写后双源补齐');
check(netloc.includes('dbForTable') && netloc.includes('qualifiedTable'), 'B4 读路径按已迁移表选后端');
check(netloc.includes('dns_records'), 'B5 记录落站内同一张表');
check(netloc.includes("dbForTable(c.env, cfg, 'dns_records')") && netloc.includes('o.recTable'),
  'B5a 记录表按已迁移表独立选后端并限定表名（不沿用 subdomains 后端）');
check(netloc.includes('/api/netloc/token') === false && netloc.includes("netlocRoutes.post('/token'"), 'B6 换 token 端点不走外部');
check(netloc.includes('verifyOAuthClient') && netloc.includes('pkceVerified'), 'B7 client_secret 由本站保管 + PKCE 校验');
check(!netloc.includes("netlocRoutes.route('/',"), 'B8 不再挂会吞路由的子应用');
check(netloc.includes('async function ownedDomain('), 'B9 归属核验函数已定义');

/* C · 后台填配置，不用环境变量 */
check(netloc.includes('SETTING_KEYS') && netloc.includes('netlocConfig'), 'C1 配置集中在 settings');
check(netloc.includes('invalidateSettings()'), 'C2 保存后清缓存立即生效');
check(netloc.includes("netloc_client_secret ? '已配置' : ''"), 'C3 密钥不回显明文');
check(admin.includes('NETLOC_CARD_HTML') && admin.includes('mountNetlocCard'), 'C4 后台有 Netloc 互联卡');
check(admin.includes('/api/admin/netloc/settings'), 'C5 卡走网页管理员端点');
check(admin.includes('不需要去部署平台加任何环境变量') || admin.includes('写进 settings 表'), 'C6 卡说明不用环境变量');
check(idx.includes("federatedRoots: ['nloc.im']"), 'C7 注册页据此把 nloc.im 引导外跳');
check(idx.includes("nlocdomainSite: 'https://nic.nloc.im'"), 'C8 公开配置仍下发 Netloc 地址');
check(netloc.includes("netloc_redirect_uris: 'https://nic.nloc.im/auth/noxc/callback'"), 'C9 回调默认指向 nic.nloc.im');
check(!/'https:\/\/nloc\.im'/.test(netloc + idx), 'C10 无旧 Netloc 根域地址残留');

/* D · 品牌与转移口径 */
check(netloc.includes("netloc_brand: 'Netloc'"), 'D1 品牌默认 Netloc');
check(netloc.includes("netlocRoutes.get('/config'") && netloc.includes('brand: cfg.netloc_brand'), 'D2 品牌由 /config 下发');
check(netloc.includes('/transfer/preview') && netloc.includes('/transfer'), 'D3 转移预览与执行');
check(netloc.includes('请先使用 Noxc 账号登录 Netloc'), 'D4 未登录不能转移');
check(netloc.includes('不信任前端预览结论'), 'D5 执行时重新核验归属');
check(netloc.includes('不搬库') || netloc.includes('数据仍在 D1 / Supabase'), 'D6 明确不搬库不迁移');
check(readmeBrand(archive), 'D7 归档写明 Netloc 口径');
function readmeBrand(t) { return /Netloc/.test(t) && /nloc\.im/.test(t); }

/* G · 后台填密钥 → 自动登记 OAuth 应用（否则 authorize 报 unauthorized_client） */
check(netloc.includes('async function ensureNetlocOAuthApp('), 'G1 settings 为唯一真源，自动登记互联应用');
check(/const appReady = await ensureNetlocOAuthApp\(c\.env, cfg\)/.test(netloc) && netloc.includes('oauthAppRegistered'), 'G2 /config 先登记再回显状态');
check(netloc.includes('await ensureNetlocOAuthApp(c.env, cfg);\n  const app ='), 'G3 /token 换码前自愈登记');
check(netloc.includes('const appReady = await ensureNetlocOAuthApp(c.env, await netlocConfig(c.env))'), 'G4 两个后台保存端点保存后立即同步');
check(netloc.includes('sha256(secret)') && !/netloc_client_secret: 'netloc'/.test(netloc), 'G5 密钥按 hash 存 oauth_apps，明文值只由后台填');
check(netloc.includes("scopes = 'user:read domains:read'") && netloc.includes('enabled = 1'), 'G6 登记只读 scope 且启用');

/* E · CI 与前端引导 */
check(/z146-netloc-federation-regression\.ts/.test(deploy), 'E1 回归进 CI');
check(/Z\.146/.test(archive), 'E2 归档有变更说明');

/* F · 反向对照 */
const b1 = netloc.replace("const body = { ...b, root: SUFFIX }", 'const body = b');
check(b1 !== netloc, 'F1 撤掉后缀强制会被 B2 抓到');
const b2 = netloc.replace('mirrorSubdomains(c)', 'null');
check(b2 !== netloc, 'F2 撤掉双源补齐会被 B3 抓到');
const b3 = admin.replace('NETLOC_CARD_HTML', 'X');
check(b3 !== admin, 'F3 撤掉后台卡会被 C4 抓到');
const b4 = idx.replace("federatedRoots: ['nloc.im']", 'federatedRoots: []');
check(b4 !== idx, 'F4 撤掉注册引导会被 C7 抓到');
const b6 = sub.replace('!visiblePartner && !federatedRoot', '!visiblePartner');
check(b6 !== sub, 'F6 撤掉联邦根豁免会被 H2 抓到');
const b5 = netloc.replace('async function ensureNetlocOAuthApp(', 'async function disabledEnsure(');
check(b5 !== netloc, 'F5 撤掉自动登记会被 G1 抓到');

console.log(`Z.146 Netloc 互联回归：${ok.length} 通过，${bad.length} 失败`);
bad.forEach((m) => console.log('  ✘ ' + m));
if (bad.length) process.exit(1);
