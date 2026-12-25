/**
 * Z.125 · 面板实拍归属对应 + 注册页后缀下拉清单（专项回归）
 *
 * 站长：「anyns 是第一副图 后面是 spaceship 要对应，然后注册域名下拉清单有 bug」。
 * 图1 = AnyNS；图2 + 图3 = Spaceship（SEUS 后端）。后端清单必须逐字对应
 * 各自实拍，不能全站发一份 13 种并集让服务端事后拒绝。
 * 注册页下拉 bug：限时免费后缀的服务端价格是 0，旧代码拼成 '0 NL' 还挂
 * 促销 title，与 /check、下单、须知「限时免费」不一致。
 *
 * 真跑真源码常量 / buildRecord，外加静态守门与反向对照。
 */
import fs from 'node:fs';
import { RECORD_TYPES, TYPE_NAMES, buildRecord } from '../src/lib/records.js';
import { recordTypesFor } from '../src/lib/providerDns.js';
import { ANYNS_RECORD_TYPES } from '../src/lib/anynsDns.js';
import { SEUS_RECORD_TYPES } from '../src/lib/seusDns.js';

const ok: string[] = []; const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));
const read = (p: string) => fs.readFileSync(p, 'utf8');

const ANYNS_SHOT = ['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'NS', 'SRV', 'CAA', 'HTTPS', 'SVCB', 'TLSA', 'SSHFP'];
const SPACESHIP_SHOT = ['A', 'AAAA', 'MX', 'CNAME', 'SRV', 'TXT', 'CAA', 'NS', 'PTR', 'TLSA', 'SVCB', 'HTTPS'];
const CF_SHOT = ['A', 'AAAA', 'CNAME', 'TXT', 'MX', 'NS', 'SRV', 'CAA'];

/* ── A. 后端 ↔ 实拍逐字对应 ── */
check([...recordTypesFor('anyns')].join(',') === [...ANYNS_RECORD_TYPES].join(',')
  && [...recordTypesFor('anyns')].join(',') === ANYNS_SHOT.join(','),
  'A1 AnyNS = 图1 12 种逐字（不含 PTR）');
check([...recordTypesFor('seus')].join(',') === [...SEUS_RECORD_TYPES].join(',')
  && [...recordTypesFor('seus')].join(',') === SPACESHIP_SHOT.join(','),
  'A2 SEUS = 图2+图3 12 种逐字（不含 SSHFP）');
check([...recordTypesFor('spaceship')].join(',') === SPACESHIP_SHOT.join(','),
  'A3 Spaceship 后端不再落回 Cloudflare 8 种，同样对应图2+图3');
check([...recordTypesFor('cloudflare')].join(',') === CF_SHOT.join(','),
  'A4 Cloudflare 默认仍是 8 种，未被图片并集污染');
check(!recordTypesFor('anyns').includes('PTR') && !recordTypesFor('seus').includes('SSHFP'),
  'A5 两个后端不串项：PTR 只属 Spaceship，SSHFP 只属 AnyNS');
check(TYPE_NAMES.length === 13
  && [...new Set([...ANYNS_SHOT, ...SPACESHIP_SHOT])].every((t) => TYPE_NAMES.includes(t)),
  'A6 /api/config 全量 13 种仍是两图并集（前端回退用）');
for (const k of ['cloudflare','anyns','seus','spaceship']) {
  check(recordTypesFor(k).every((t) => !!RECORD_TYPES[t]),
    `A7·${k} 清单里的每种都能在 RECORD_TYPES 找到规格（下拉不会没描述）`);
}
const SAMPLE: Record<string, string> = {
  A: '1.2.3.4', AAAA: '2001:db8::1', CNAME: 'example.com', MX: 'mx.example.com',
  TXT: 'v=spf1 -all', NS: 'ns1.example.com', PTR: 'host.example.com',
  HTTPS: '1 . alpn="h2,h3"', SVCB: '1 svc.example.com', TLSA: '3 1 1 abcdef',
  SSHFP: '4 2 abcdef', SRV: 'sip.example.com', CAA: 'letsencrypt.org',
};
for (const t of TYPE_NAMES) {
  const extra = t === 'SRV' ? { service: '_sip', proto: '_tcp', priority: 1, weight: 5, port: 5060 }
    : t === 'CAA' ? { flags: 0, tag: 'issue' } : {};
  const r: any = buildRecord(t, { content: SAMPLE[t], ttl: 600, ...extra }, 'z125.noxc.uk');
  check(r.ok === true, `A8·${t} 全量清单真能构造 payload`);
}

/* ── B. /api/config 下发按后端分组与每根域名后端 ── */
const idx = read('src/index.ts');
check(/recordTypesByProvider: Object\.fromEntries\(/.test(idx)
  && /\['cloudflare', 'anyns', 'seus', 'spaceship'\]/.test(idx)
  && /recordTypesFor\(k\)\.map/.test(idx),
  'B1 /api/config 下发 recordTypesByProvider，四后端用真常量生成');
check(/rootBackends: Object\.fromEntries\(/.test(idx) && /backendFor\(c\.env, dnsCfg, d\)/.test(idx)
  && /dnsProvider\(c\.env\)/.test(idx),
  'B2 /api/config 下发 rootBackends，与 DNS 写接口 backendFor 同源');
check(/import \{ recordTypesFor \} from '\.\/lib\/providerDns\.js'/.test(idx),
  'B3 不另抄一份清单，直接 import providerDns 真常量');

/* ── C. 三处下拉按后端取对应清单 ── */
const dom = read('src/app/legacy/domain.ts');
const ac = read('src/app/pages/ApiConsole.tsx');
const reg = read('src/app/legacy/register.ts');
check(/function typesForDomain\(\)/.test(dom) && /cfg\.recordTypesByProvider/.test(dom)
  && /cfg\.rootBackends/.test(dom) && /const types = typesForDomain\(\)/.test(dom),
  'C1 域名详情页记录表单按 rootBackends 取对应清单');
check(/api\.get\('\/api\/config'\)/.test(ac) && /siteCfg\?\.recordTypesByProvider/.test(ac)
  && /consoleTypeKeys\.map/.test(ac),
  'C2 API 控制台从 /api/config 取清单，下拉按所选域名后端过滤');
check(/TYPE_NAMES\.map\(\(k\) => \(\{ key: k \}\)\)/.test(ac),
  'C3 后端信息缺失时回退全量清单，不会白屏');

/* ── D. 注册页下拉清单 bug ── */
check(/PARTNER_FREE_ROOTS\.indexOf\(d\) >= 0\s*\? '<span class="root-opt-free" title="限时免费">限时免费<\/span>'/.test(reg),
  'D1 限时免费后缀在下拉里直接标「限时免费」');
check(/if \(PARTNER_FREE_ROOTS\.indexOf\(d\) >= 0\) return '限时免费'/.test(reg),
  'D2 costLabel 与菜单分支同口径（服务端只在窗口内下发该清单）');
check(reg.indexOf('PARTNER_FREE_ROOTS.indexOf(d) >= 0\n                  ?') < reg.indexOf('PARTNER_NL_PRICES[d]')
  && reg.indexOf('PARTNER_FREE_ROOTS.indexOf(d) >= 0\n                  ?') > 0,
  'D3 免费分支排在 NL 价 + 促销小标分支之前');
const menu = reg.slice(reg.indexOf('function optHtml'), reg.indexOf('var menuHtml'));
check(/PARTNER_FREE_ROOTS/.test(menu), 'D4 修复落在菜单项渲染里，不是只改横幅文案');

/* ── E. CI / health 守门 + 反向对照 ── */
const ci = read('.github/workflows/deploy.yml');
const health = read('scripts/health-check.ts');
check(/z125-backend-types-regression\.ts/.test(ci) && /z125-backend-types-audit\.py/.test(ci),
  'E1 TS 回归与浏览器验收都挂进 CI');
check(/Z\.125/.test(health), 'E2 health-check 有防回流断言');
const prov = read('src/lib/providerDns.ts');
check(prov.replace("if (k === 'seus' || k === 'spaceship') return SEUS_RECORD_TYPES;",
  "if (k === 'seus') return SEUS_RECORD_TYPES;") !== prov,
  'E3 反向：撤掉 spaceship 映射，A3 必失败');
check(reg.replace("? '<span class=\"root-opt-free\" title=\"限时免费\">限时免费</span>'", "? ''") !== reg,
  'E4 反向：撤掉免费分支，浏览器验收 A1/A2 必失败');

for (const m of bad) console.log('  ✗ ' + m);
console.log(`Z.125 后端对应 / 注册下拉回归：${ok.length} 通过，${bad.length} 失败`);
if (bad.length) process.exit(1);
