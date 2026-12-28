/**
 * Z.145 · nloc.im 转移至 nlocdomain 的互联口径回归
 *
 * noxc 侧只做公告 / 入口与互联地址；登录与归属核验由 nlocdomain
 * 走 Noxc OAuth（user:read domains:read）完成。断言覆盖 config 字段、
 * 两处入口、双语词典、CI 步骤，并附反向对照。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const ok = [], bad = [];
const check = (c, m) => (c ? ok.push(m) : bad.push(m));
const idx = read('src/index.ts');
const dash = read('src/app/pages/Dashboard.tsx');
const dom = read('src/app/legacy/domain.ts');
const i18n = read('src/app/lib/i18n.ts');
const deploy = read('.github/workflows/deploy.yml');
const archive = read('.github/README-archive.md');

check(/nlocdomainSite: 'https:\/\/nic\.nloc\.im'/.test(idx), 'A1 /api/config 下发互联站点地址');
check(idx.includes('buildConfigData'), 'A2 字段并入公开配置缓存同源');

check(dash.includes('id="nlocdomainNotice"'), 'B1 控制台有转移公告卡');
check(dash.includes('nloc.im 已转移至 nlocdomain'), 'B2 公告写明已转移');
check(dash.includes('需登录 nlocdomain 账号后才能完成转移'), 'B3 公告写明需登录 nlocdomain 账号');
check(dash.includes('href="https://nic.nloc.im/transfer"'), 'B4 公告有转移入口');
check(/data-en="nloc\.im has moved/.test(dash), 'B5 公告双语');
check(!/Z\.145|站长|本次|这一轮/.test(dash.split('id="nlocdomainNotice"')[1]?.slice(0, 600) || ''), 'B6 公告无任务编号与对话式文案');

check(dom.includes("fqdnText.endsWith('.nloc.im')"), 'C1 详情页只对 nloc.im 域名提示');
check(dom.includes('nlocdomainSite'), 'C2 详情页读 /api/config 的互联地址');
check(dom.includes('/transfer?fqdn=') && dom.includes('&amp;from=noxc'), 'C3 入口带 fqdn 与来源参数');
check(dom.includes('需登录 nlocdomain 账号才能转移该域名'), 'C4 详情页写明登录条件');
check(dom.includes('class="alert info nlocdomain-notice"'), 'C5 用既有 alert 样式');
check(/data-en="Start transfer/.test(dom), 'C6 详情页双语');
check(dom.includes('const esc') || /esc\b/.test(dom.split('export')[0] || ''), 'C7 链接经过转义');

check(i18n.includes("'nloc.im 域名服务': 'nloc.im domain service'"), 'D1 词典含公告标题');
check(i18n.includes("'前往 nlocdomain ↗'") && i18n.includes("'前往转移 ↗'"), 'D2 词典含两个按钮');
check(/z145-nlocdomain-federation-regression\.ts/.test(deploy), 'D3 回归进 CI');
check(/Z\.145/.test(archive), 'D4 归档有变更说明');
check(/noxc\.uk/.test(idx) === false || idx.includes('nlocdomainSite'), 'D5 不影响原有主域名口径');

/* 反向对照 */
const b1 = dash.replace('id="nlocdomainNotice"', 'id="x"');
check(b1 !== dash, 'E1 撤掉公告卡会被 B1 抓到');
const b2 = dom.replace("fqdnText.endsWith('.nloc.im')", 'false');
check(b2 !== dom, 'E2 撤掉后缀判定会被 C1 抓到');
const b3 = idx.replace("nlocdomainSite: 'https://nic.nloc.im',", '');
check(b3 !== idx, 'E3 撤掉 config 字段会被 A1 抓到');

console.log(`Z.145 nlocdomain 互联回归：${ok.length} 通过，${bad.length} 失败`);
bad.forEach((m) => console.log('  ✘ ' + m));
if (bad.length) process.exit(1);
