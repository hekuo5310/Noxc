/**
 * Z.112 · 首页 WHOIS 合作后缀「实际可用却显示域名不可用」静态契约回归
 *
 * 根因：src/app/legacy/home.ts 只读 data.state / data.status 标量，而合作方
 * WHOIS（/api/whois → partnerWhois）用 registered:false + available:true 表示
 * 「可注册」，status 是 WHOIS 状态数组。浏览器级真跑在
 * scripts/home-whois-partner-render.py（20 项，真构建产物 + 真点查询按钮）。
 */
import fs from 'node:fs';

const read = (p: string) => fs.readFileSync(p, 'utf8');
const ok: string[] = [];
const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));

const home = read('src/app/legacy/home.ts');
const whois = read('src/routes/whois.ts');
const partner = read('src/lib/partnerApi.ts');
const dict = read('src/app/lib/dict.en.ts');
const ci = read('.github/workflows/deploy.yml');

/* A. 前端判定：两种响应形状都认，status 数组不当注册状态 */
check(/const st = typeof data\.status === 'string' \? \(data\.state \|\| data\.status\) : \(data\.state \|\| ''\)/.test(home),
  'A1 注册状态只取标量，合作方 WHOIS 的 status 数组不进 st');
check(/const free = data\.available === true \|\| data\.registered === false\s*\|\| st === 'available' \|\| st === 'free'/.test(home),
  'A2 合作方 available:true / registered:false 判为可注册');
check(/const taken = data\.registered === true \|\| \['registered', 'taken', 'approved'\]\.includes\(st\)/.test(home),
  'A3 已注册三态齐全（含本站 approved）');
check(/const unknown = data\.registered === null && !!\(data\.error \|\| data\.partnerUnavailable\)/.test(home),
  'A4 对方端点抖动是「状态暂不可用」，不冒充已注册/被占');
check(/unknown \? '状态暂不可用'/.test(home) && /到注册页查名/.test(home),
  'A5 抖动态给中文提示 + 到注册页查名的活路');
check(/pending: '审核中', registered: '已注册', taken: '已注册', approved: '已注册'/.test(home),
  'A6 本站 approved 不再显示英文原文');
check(/data\.statusText \|\| '未知'/.test(home),
  'A7 兜底仍可读 statusText，不把数组塞进 esc()');
check(!/const st = data\.state \|\| data\.status \|\| ''/.test(home),
  'A8 旧的单一字段判定已移除');

/* B. 服务端契约：合作方 WHOIS 确实给 registered / available，status 是数组 */
check(/available: pub\.registered === false/.test(whois) && /registered: pub\.registered/.test(whois),
  'B1 partnerWhois 公开 WHOIS 分支用 registered 推导 available');
check(/status: pub\.status \|\| \[\]/.test(whois) && /status: Array\.isArray\(d\.statuses\)/.test(whois),
  'B2 合作方 status 是 WHOIS 状态数组，不是注册状态标量');
check(/registered: false, available: true/.test(partner),
  'B3 404 / No match 与 found=false 都明确判未登记可注册');
check(/app\.get\('\/whois', whoisHandler\)/.test(whois) && /\/api\/whois\?name=/.test(home),
  'B4 首页与 /api/whois 同一查询链路，没有另写一套');

/* C. i18n / CI */
check(dict.includes("'状态暂不可用': 'Status temporarily unavailable'") &&
  dict.includes("'到注册页查名 →': 'Check on the register page →'"),
  'C1 英文模式新文案有词典条目');
check(ci.includes('home-whois-partner-render.py') && ci.includes('home-whois-partner-regression.ts'),
  'C2 真跑实拍与静态回归都进 CI');

/* D. 反向对照：撤掉任一关键判定都会被 A 段抓到 */
const brokenFree = home.replace("const free = data.available === true || data.registered === false",
  "const free = false || data.registered === false");
check(brokenFree !== home && !/const free = data\.available === true/.test(brokenFree),
  'D1 反向：漏掉 available 判定会被 A2 抓到');
const scalarGuard = /const st = typeof data\.status === 'string' \? \(data\.state \|\| data\.status\) : \(data\.state \|\| ''\)/;
const brokenScalar = home.replace("const st = typeof data.status === 'string' ? (data.state || data.status) : (data.state || '')",
  "const st = data.state || data.status || ''");
check(brokenScalar !== home && !scalarGuard.test(brokenScalar),
  'D2 反向：把 status 数组当标量会被 A1 抓到');
const brokenUnknown = home.replace("const unknown = data.registered === null && !!(data.error || data.partnerUnavailable)",
  'const unknown = false');
check(brokenUnknown !== home && !/const unknown = data\.registered === null/.test(brokenUnknown),
  'D3 反向：抖动态被吞会被 A4 抓到');

for (const m of bad) console.log('  ✗ ' + m);
console.log(`Z.112 首页合作方 WHOIS 静态契约：${ok.length} 通过，${bad.length} 失败`);
if (bad.length) process.exit(1);
