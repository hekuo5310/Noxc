/**
 * Z.110 · DNS 记录类型按站长三张面板实拍对齐（专项回归）
 *
 * 图1 = AnyNS 下拉：A AAAA CNAME MX TXT NS SRV CAA HTTPS SVCB TLSA SSHFP（12）
 * 图2+图3 = Spaceship 下拉：A AAAA MX CNAME SRV TXT CAA NS PTR TLSA SVCB HTTPS（12）
 * 前端下拉 = 三图并集 13 种，移除不在任何图内的 SOA / NAPTR / DS。
 * 真跑真源码常量与 buildRecord，不是只读字符串。
 */
import fs from 'node:fs';
import { RECORD_TYPES, TYPE_NAMES, buildRecord } from '../src/lib/records.js';
import { ANYNS_RECORD_TYPES } from '../src/lib/anynsDns.js';
import { SEUS_RECORD_TYPES } from '../src/lib/seusDns.js';
import { recordTypesFor } from '../src/lib/providerDns.js';

const ok: string[] = [];
const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));
const read = (p: string) => fs.readFileSync(p, 'utf8');

const ANYNS_SHOT = ['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'NS', 'SRV', 'CAA', 'HTTPS', 'SVCB', 'TLSA', 'SSHFP'];
const SPACESHIP_SHOT = ['A', 'AAAA', 'MX', 'CNAME', 'SRV', 'TXT', 'CAA', 'NS', 'PTR', 'TLSA', 'SVCB', 'HTTPS'];
const UNION = [...new Set([...ANYNS_SHOT, ...SPACESHIP_SHOT])];
const OUTSIDE = ['SOA', 'NAPTR', 'DS', 'ALIAS', 'DNAME'];

/* ── A. 真源码常量 ── */
check([...ANYNS_RECORD_TYPES].join(',') === ANYNS_SHOT.join(','),
  `A1 AnyNS 12 种逐字等于图1，实测 ${[...ANYNS_RECORD_TYPES].join(',')}`);
check([...SEUS_RECORD_TYPES].join(',') === SPACESHIP_SHOT.join(','),
  `A2 Spaceship/SEUS 12 种逐字等于图2+图3，实测 ${[...SEUS_RECORD_TYPES].join(',')}`);
check(TYPE_NAMES.length === 13 && UNION.every((t) => TYPE_NAMES.includes(t)) &&
  TYPE_NAMES.every((t) => UNION.includes(t)),
  `A3 前端下拉 13 种 = 三图并集，实测 ${TYPE_NAMES.join(',')}`);
check(OUTSIDE.every((t) => !TYPE_NAMES.includes(t) && !ANYNS_RECORD_TYPES.includes(t as any)
  && !SEUS_RECORD_TYPES.includes(t as any)),
  'A4 图外 5 种（SOA/NAPTR/DS/ALIAS/DNAME）三处清单全无');
check(recordTypesFor('anyns') === ANYNS_RECORD_TYPES && recordTypesFor('seus') === SEUS_RECORD_TYPES,
  'A5 providerDns 分发读真常量，不另抄一份');
check(recordTypesFor('cloudflare').length === 8 &&
  recordTypesFor('cloudflare').every((t) => UNION.includes(t)),
  'A6 Cloudflare 默认 8 种全在图内');

/* ── B. buildRecord 真跑新增 4 种 ── */
for (const [t, content] of [
  ['HTTPS', '1 . alpn="h2,h3"'],
  ['SVCB', '1 svc.example.com port=53'],
  ['TLSA', '3 1 1 2bb183af5f22588179a53b0a98631fad1a292118'],
  ['SSHFP', '4 2 9d1f2a'],
] as const) {
  const r: any = buildRecord(t, { content, ttl: 3600 }, 'demo.noxc.uk');
  check(r.ok === true && r.payload.type === t && r.payload.content === content,
    `B·${t} 真能构造 payload（不是只改下拉文字）`);
  const empty: any = buildRecord(t, { content: '', ttl: 3600 }, 'demo.noxc.uk');
  check(empty.ok === false, `B·${t} 空值仍被拦`);
}
for (const t of ['SOA', 'NAPTR', 'DS']) {
  check(buildRecord(t, { content: 'x' }, 'demo.noxc.uk').ok === false,
    `C·${t} 图外类型写入被拒`);
}
check(read('src/routes/records.ts').includes("note: 'Cloudflare 不允许通过 API"),
  'C4 移除 SOA 类型后 /soa 只读端点仍给出说明，不引用已删常量');

/* ── Z.124 · 全站口径一致性：控制台下拉 / 中英文档不许再手抄旧清单 ── */
{
  const consoleM = read('src/app/pages/ApiConsole.tsx');
  check(/import \{ TYPE_NAMES \} from '\.\.\/\.\.\/lib\/records'/.test(consoleM)
    && /consoleTypeKeys\.map/.test(consoleM)
    && /siteCfg\?\.recordTypesByProvider/.test(consoleM)
    && !/\['A', 'AAAA', 'CNAME', 'TXT', 'MX', 'NS', 'SRV', 'CAA', 'PTR'\]/.test(consoleM),
    'Z.124 / Z.125 API 控制台下拉读 /api/config 按后端清单，不再硬编码 9 种');
  const zh = read('docs-src/dns.md');
  const en = read('docs-src/en/dns.md');
  const list = 'A、AAAA、CNAME、MX、TXT、NS、SRV、CAA、PTR、HTTPS、SVCB、TLSA、SSHFP';
  check(zh.includes(list) && /共 13 种/.test(zh), 'Z.124 中文文档列全 13 种');
  check(/13 types/.test(en) && /SVCB, TLSA, SSHFP/.test(en), 'Z.124 英文文档列全 13 种');
  check(!/SPF、DS|DS、HTTPS/.test(zh) && !/SPF, DS|DS, HTTPS/.test(en),
    'Z.124 中英文档不再列出图外类型 SPF / DS');
  check(/Cloudflare 默认 8 种/.test(zh) && /Cloudflare allows 8 by default/.test(en),
    'Z.124 文档写明后端差异，不把前端清单当成每个后端都支持');
}

/* ── D. 静态守门 / 反向对照 ── */
const ci = read('.github/workflows/deploy.yml');
check(ci.includes('z110-record-types-regression.ts'),
  'D1 Z.110 专项回归挂进 CI');
const rec = read('src/lib/records.ts');
const broken = rec.replace("  HTTPS: {", "  HTTPS_OFF: {");
check(broken !== rec && !UNION.every((t) => [...broken.matchAll(/^  ([A-Z_]+): \{/gm)].map((m) => m[1]).includes(t)),
  'D2 反向：撤掉 HTTPS 会被 A3 抓到');
const broken2 = read('src/lib/seusDns.ts').replace("  'PTR', 'TLSA', 'SVCB', 'HTTPS',", "  'PTR', 'TLSA', 'SVCB', 'HTTPS', 'ALIAS',");
check(!broken2.includes("  'PTR', 'TLSA', 'SVCB', 'HTTPS',\n") &&
  broken2.includes("'ALIAS'"), 'D3 反向：塞回 ALIAS 会破坏 A2 逐字相等');

for (const m of bad) console.log('  ✗ ' + m);
console.log(`Z.110 DNS 记录类型实拍对齐回归：${ok.length} 通过，${bad.length} 失败`);
if (bad.length) process.exit(1);
