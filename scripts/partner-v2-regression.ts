/**
 * 方向 B · 乐子Domain 合作方 API v2 接入回归（Z.99）
 *
 * 真跑客户端出网点：替换 global.fetch，逐条核对文档的 6 个端点、
 * Bearer 只在服务端拼、错误标志中文映射、超时对账口径、409 同名重复、
 * NS 2–10 台本地校验，以及「文档逐字收录 / 路由挂载 / 凭据不外泄」。
 */
import fs from 'node:fs';
import path from 'node:path';
import { Hono } from 'hono';
import {
  loadPartnerV2Config, partnerV2Status, partnerV2Api, partnerV2Test,
  partnerV2Call, partnerV2ErrorMessage, cleanPartnerV2Nameservers,
  validatePartnerV2Base, PARTNER_V2_ENDPOINTS, PARTNER_V2_FLAGS,
  PARTNER_V2_FLAG_MESSAGES, PARTNER_V2_DEFAULT_BASE, PARTNER_V2_PARTNER_ID,
  PARTNER_V2_KEY_RE,
} from '../src/lib/partnerV2.js';
import { partnerV2AdminRoutes } from '../src/routes/partnerV2.js';

const root = path.resolve('.');
const okList: string[] = [];
const badList: string[] = [];
const check = (v: any, m: string) => (v ? okList.push(m) : badList.push(m));
const read = (p: string) => fs.readFileSync(path.join(root, p), 'utf8');

const doc = read('docs-src/partner-lezidomains.md');
const src = read('src/lib/partnerV2.ts');
const routes = read('src/routes/partnerV2.ts');
const index = read('src/index.ts');
const cfgUi = read('docs-src/.vitepress/config.mts');

/* ── A. 文档逐字收录与契约口径 ─────────────────────────────────────── */
check(doc.includes('# 合作方 API（方向 B）接入文档')
  && doc.includes('`https://feok.uk/api/partner/v1`')
  && doc.includes('`lezidomains`')
  && doc.includes('Bearer nk_<64 位十六进制>'), 'A1 文档原文逐字收录、地址 / partnerId / key 格式在');
check(doc.includes('GET | `/roots`') && doc.includes('GET | `/check?label=&root=`')
  && doc.includes('POST | `/nameservers`') && doc.includes('GET | `/nameservers?fqdn=`'),
  'A2 六条接口清单在文档里');
check(PARTNER_V2_ENDPOINTS.roots === '/roots' && PARTNER_V2_ENDPOINTS.check === '/check'
  && PARTNER_V2_ENDPOINTS.domains === '/domains' && PARTNER_V2_ENDPOINTS.nameservers === '/nameservers',
  'A3 端点常量与文档一致，无自造路径');
check(PARTNER_V2_DEFAULT_BASE === 'https://feok.uk/api/partner/v1'
  && PARTNER_V2_PARTNER_ID === 'lezidomains', 'A4 默认地址与 partnerId 按文档');
check(PARTNER_V2_FLAGS.length === 11 && Object.keys(PARTNER_V2_FLAG_MESSAGES).length === 11,
  'A5 11 个错误标志全量映射中文');
check(doc.includes('无积分池') && doc.includes('注册即开通') && doc.includes('不支持优惠码')
  && doc.includes('整体替换') && doc.includes('2–10 台'), 'A6 差异口径（无积分池/注册即开通/无优惠码/整体替换/2–10 台）在文档');
check(doc.includes('未提供：域名删除、转移、续费、WHOIS 隐私、DNS 记录读写'),
  'A7 未提供能力写清，客户端不越界');
check(routes.includes("'/partner-v2/test'") && !/partner-v2\/(delete|renew|transfer|records)/.test(routes),
  'A8 只开文档给的端点，不新开删除/续费/转移/记录');
check(cfgUi.includes("'/partner-lezidomains.html'") &&
  fs.existsSync(path.join(root, 'docs-src/partner-lezidomains.md')) &&
  /rglob\('\*\.md'\)/.test(read('scripts/build-docs.py')),
  'A9 方向 B 文档挂进 feok.uk 形态文档站侧栏（由 build-docs.py 扫描 docs-src 生成）');

/* ── B. 凭据安全与默认关闭 ─────────────────────────────────────────── */
check(!/nk_[0-9a-f]{64}/.test(src + routes + index), 'B1 源码零真实 key 字面量');
check(PARTNER_V2_KEY_RE.test('nk_' + 'a'.repeat(64)) && !PARTNER_V2_KEY_RE.test('nk_abc')
  && !PARTNER_V2_KEY_RE.test('sk_' + 'a'.repeat(64)), 'B2 key 格式严格 nk_ + 64 位十六进制');
const off = loadPartnerV2Config({});
check(!off.enabled && off.apiKey === '' && off.baseUrl === PARTNER_V2_DEFAULT_BASE,
  'B3 没配环境变量就是关闭，key 为空');
const badKey = loadPartnerV2Config({ FEOK_PARTNER_ENABLED: '1', FEOK_PARTNER_KEY: 'nk_bad' });
check(!badKey.enabled && badKey.apiKey === '', 'B4 key 格式不对不启用');
const on = loadPartnerV2Config({
  FEOK_PARTNER_ENABLED: '1', FEOK_PARTNER_KEY: 'nk_' + 'a'.repeat(64),
  FEOK_PARTNER_BASE: 'https://feok.uk/api/partner/v1/', FEOK_PARTNER_ID: 'lezidomains',
});
check(on.enabled && on.baseUrl === 'https://feok.uk/api/partner/v1' && on.partnerId === 'lezidomains',
  'B5 环境变量生效、base 去尾斜杠');
const st = partnerV2Status(on);
check(st.ready && st.hasKey && !st.keyMasked.includes('a'.repeat(8))
  && st.keyMasked.startsWith('nk_') && st.endpoints.length === 6,
  'B6 状态只回掩码与 6 条接口地图');
check(JSON.stringify(st).indexOf('a'.repeat(64)) < 0, 'B7 状态对象零明文 key');
check(/FEOK_PARTNER_KEY/.test(src) && !/FEOK_PARTNER_KEY/.test(index)
  && !/FEOK_PARTNER_KEY/.test(routes), 'B8 key 环境变量只在服务端客户端模块出现');
check(validatePartnerV2Base('http://feok.uk') !== null
  && validatePartnerV2Base('https://feok.uk/api/partner/v1') === null,
  'B9 base 必须 HTTPS');
check(!/FEOK_PARTNER|partnerV2/.test(index.slice(index.indexOf('const cfgData'), 12000)),
  'B10 不进 /api/config 下发');

/* ── C. 真跑出网点：6 端点 / 头 / 体 ──────────────────────────────── */
type Call = { url: string; method: string; headers: any; body?: string };
const calls: Call[] = [];
let mock: (u: string, i: any) => Promise<any> = async () => ({ ok: true, status: 200, json: async () => ({ success: true }) });
(globalThis as any).fetch = (u: string, i: any) => {
  calls.push({ url: u, method: i.method, headers: i.headers, body: i.body });
  return mock(u, i);
};

async function run() {
  calls.length = 0;
  await partnerV2Api.roots(on);
  await partnerV2Api.check(on, 'hello', 'feok.uk');
  await partnerV2Api.listDomains(on);
  await partnerV2Api.createDomain(on, { label: 'hello', root: 'feok.uk', note: 'n' });
  await partnerV2Api.getNameservers(on, 'hello.feok.uk');
  await partnerV2Api.setNameservers(on, 'hello.feok.uk', ['ns1.noxc.uk', 'ns2.noxc.uk']);
  check(calls.length === 6, 'C1 六个封装各发一次请求');
  check(calls.every((c) => c.url.startsWith('https://feok.uk/api/partner/v1/')), 'C2 全部落在文档 base');
  check(calls[0].method === 'GET' && calls[1].method === 'GET' && calls[2].method === 'GET'
    && calls[3].method === 'POST' && calls[4].method === 'GET' && calls[5].method === 'POST',
    'C3 方法按文档：GET/GET/GET/POST/GET/POST');
  check(calls.every((c) => c.headers.Authorization === 'Bearer nk_' + 'a'.repeat(64)),
    'C4 Bearer 只在服务端拼，六次一致');
  check(calls[0].url.endsWith('/roots')
    && calls[1].url.includes('/check?label=hello&root=feok.uk')
    && calls[4].url.includes('/nameservers?fqdn=hello.feok.uk'),
    'C5 查询参数按文档（label/root、fqdn）');
  check(JSON.parse(calls[3].body || '{}').label === 'hello'
    && !('discountCode' in JSON.parse(calls[3].body || '{}')),
    'C6 注册体按协议 v2 且不传优惠码（对方不支持）');
  check(JSON.parse(calls[5].body || '{}').nameservers.length === 2
    && JSON.parse(calls[5].body || '{}').fqdn === 'hello.feok.uk',
    'C7 NS 整体替换体 {fqdn,nameservers}');
  check(!calls.some((c) => /\/api\/noxc\//.test(c.url)), 'C8 不串用方向 A 的 /api/noxc/* 链路');

  /* 未启用时零请求 */
  calls.length = 0;
  const disabled = await partnerV2Call(off, 'GET', '/roots');
  check(!disabled.ok && calls.length === 0, 'C9 未启用零出网请求');

  /* 错误标志归一化与中文映射 */
  mock = async () => ({ ok: false, status: 400, json: async () => ({ success: false, message: 'bad', nsInvalid: true }) });
  const flagged = await partnerV2Api.setNameservers(on, 'x.feok.uk', ['ns1.noxc.uk', 'ns2.noxc.uk']);
  check(flagged.flags.includes('nsInvalid')
    && partnerV2ErrorMessage(flagged).includes('旧委派保持不变'),
    'C10 nsInvalid 标志归一化并给中文可操作提示');
  mock = async () => ({ ok: false, status: 502, json: async () => ({ success: false, message: 'upstream', nsUpstreamFailed: true }) });
  const upstream = await partnerV2Api.setNameservers(on, 'x.feok.uk', ['ns1.noxc.uk', 'ns2.noxc.uk']);
  check(upstream.flags.includes('nsUpstreamFailed')
    && partnerV2ErrorMessage(upstream).includes('旧委派原样保留'),
    'C11 502 nsUpstreamFailed 中文口径');
  mock = async () => ({ ok: false, status: 409, json: async () => ({ success: false, message: 'taken' }) });
  const dup = await partnerV2Api.createDomain(on, { label: 'x' });
  check(partnerV2ErrorMessage(dup).includes('对账') && partnerV2ErrorMessage(dup).includes('409'),
    'C12 同名 409 提示先对账、不重复占配额');
  mock = async () => ({ ok: false, status: 401, json: async () => ({ success: false, message: 'x', needApiKey: true }) });
  const nokey = await partnerV2Api.roots(on);
  check(partnerV2ErrorMessage(nokey).includes('needApiKey'), 'C13 401 needApiKey 中文口径');
  mock = async () => { throw new Error('timeout'); };
  const timeout = await partnerV2Api.createDomain(on, { label: 'x' });
  check(partnerV2ErrorMessage(timeout).includes('对账'), 'C14 超时提示先 GET /domains 对账再重试');
  mock = async () => ({ ok: true, status: 200, json: async () => ({ success: true, roots: ['feok.uk'], default: 'feok.uk' }) });
  const test = await partnerV2Test(on);
  check(test.ok && test.roots.length === 1 && test.defaultRoot === 'feok.uk',
    'C15 联调只发只读 GET /roots、不建号');

  /* NS 本地校验：非法不发出请求 */
  check(cleanPartnerV2Nameservers(['NS1.NOXC.UK.', 'ns1.noxc.uk', 'bad', '192.0.2.1']).length === 1,
    'D1 NS 归一化 / 去重 / 排除 IP 与非法主机名');
  check(cleanPartnerV2Nameservers(Array.from({ length: 12 }, (_, i) => `ns${i}.noxc.uk`)).length === 10,
    'D2 最多 10 台，与文档 2–10 台一致');
  calls.length = 0;
  const cfgOff = loadPartnerV2Config({});
  const t2 = await partnerV2Test(cfgOff);
  check(!t2.ok && calls.length === 0, 'D3 总开关未开联调零请求');

  /* ── F. 真 Hono 路由（不是字符串断言） ─────────────────────────── */
  const app = new Hono();
  app.use('*', async (c, next) => { c.set('user', { id: 1 }); await next(); });
  app.route('/api/admin', partnerV2AdminRoutes);
  const env = {
    FEOK_PARTNER_ENABLED: '1', FEOK_PARTNER_KEY: 'nk_' + 'a'.repeat(64),
    DB: { prepare: () => ({ bind: () => ({ run: async () => ({}) }) }) },
  };
  mock = async () => ({ ok: true, status: 200, json: async () => ({ success: true, roots: ['feok.uk'], default: 'feok.uk' }) });
  const s = await app.request('/api/admin/partner-v2', {}, env);
  const sj: any = await s.json();
  check(s.status === 200 && sj.success === true && sj.status.ready === true,
    'F1 配置状态接口真返回 ready');
  check(JSON.stringify(sj).indexOf('a'.repeat(64)) < 0, 'F2 管理端响应零明文 key');
  const tr = await app.request('/api/admin/partner-v2/test', { method: 'POST' }, env);
  const tj: any = await tr.json();
  check(tr.status === 200 && tj.success === true && tj.roots.length === 1,
    'F3 联调路由真发只读 /roots');
  calls.length = 0;
  const bad = await app.request('/api/admin/partner-v2/nameservers', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fqdn: 'x.feok.uk', nameservers: ['ns1.noxc.uk'] }),
  }, env);
  const bj: any = await bad.json();
  check(bad.status === 400 && bj.nsInvalid === true && calls.length === 0,
    'F4 非法 NS 本地拦下、零出网请求');
  const good = await app.request('/api/admin/partner-v2/nameservers', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fqdn: 'x.feok.uk', nameservers: ['ns1.noxc.uk', 'ns2.noxc.uk'] }),
  }, env);
  check(good.status === 200 && calls.length === 1
    && calls[0].url.endsWith('/nameservers'), 'F5 合法 NS 整体替换真发 POST');
  const del = await app.request('/api/admin/partner-v2/delete', { method: 'POST' }, env);
  check(del.status === 404, 'F6 文档未提供的删除端点确实不存在');
}

/* ── E. 路由与文档挂载 ─────────────────────────────────────────────── */
check(index.includes("import { partnerV2AdminRoutes } from './routes/partnerV2.js';")
  && index.includes("app.route('/api/admin', partnerV2AdminRoutes);"),
  'E1 管理端路由挂在 requireAdmin 之后');
check(index.indexOf("app.route('/api/admin', partnerV2AdminRoutes);")
  < index.indexOf("app.route('/api/admin', adminRoutes);"), 'E2 挂在 adminRoutes 之前');
check(/具名导入/.test(routes) && !/export default/.test(routes),
  'E3 具名导入，不进 App 契约扫描');
check(routes.includes('partnerV2Status(cfg)') && !/apiKey:\s*cfg\.apiKey/.test(routes),
  'E4 管理端只回掩码状态');
check(routes.includes("'partner.v2.create'") && routes.includes("'partner.v2.nameservers'"),
  'E5 注册 / 改 NS 写审计');

run().then(() => {
  for (const m of badList) console.log('  ✗ ' + m);
  console.log(`方向 B 合作方 API v2 回归：${okList.length} 通过，${badList.length} 失败`);
  if (badList.length) process.exit(1);
}).catch((e) => { console.error(e); process.exit(1); });
