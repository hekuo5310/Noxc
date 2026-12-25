/**
 * Z.123 · feok 支付回调 "registration provider request failed" 专项回归
 *
 * feok（lezi-fun/feok-sub）支付成功后走 plugins.Register → pkg/noxc.Client：
 *   GET /api/partner/v1/domains → GET /check → POST /domains → POST /nameservers
 * 客户端 HTTP timeout 20s，且 upstreamError() 会把任何非已知错误抹成
 * "registration provider request failed"。本回归真跑 Hono + 内存 D1 把这条
 * 链路整体走一遍，锁住我们这侧「接口问题」的两个来源：
 *   A. 合作方 B2B 注册同步 AI 审核最多 48s → 20s 超时（Z.121 只修了开放 API）
 *   B. Z.122 单字符禁令把 B2B 注册挡下，需给对方可机读、可自证的诊断字段
 * 外加 /diagnostics 不泄密、/status 10 端点、partnerDisabled 明确字段、
 * 静态防回流与反向对照。
 *
 * 运行：npx tsx scripts/z123-partner-payment-regression.ts（Node ≥ 22.5）
 */
import fs from 'node:fs';
import path from 'node:path';
import { webcrypto } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { Hono } from 'hono';
import { partnerServiceRoutes, PARTNER_SERVICE_ENDPOINTS } from '../src/routes/partner.js';
import { ensureApiTables, API_KEY_PREFIX } from '../src/lib/apiKeys.js';
import { invalidateSettings } from '../src/lib/settingsCache.js';

if (!globalThis.crypto?.subtle) (globalThis as any).crypto = webcrypto;
const ok: string[] = []; const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));
const read = (p: string) => fs.readFileSync(path.resolve(p), 'utf8');

const raw = new DatabaseSync(':memory:');
raw.exec(read('schema.sql'));
raw.exec(`INSERT OR IGNORE INTO users (id,email,password_hash,role,status,quota,created_at)
  VALUES (9,'partner-lezidomains@service.noxc.local','H','user','active',-1,1000)`);

const db = {
  prepare(sql: string) {
    const stmt = raw.prepare(sql);
    const withArgs = (a: any[]) => ({
      first: async () => (stmt.get(...a) as any) ?? null,
      all: async () => ({ results: stmt.all(...a) as any[] }),
      run: async () => { const r: any = stmt.run(...a); return { success: true, meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; },
      bind: (...args: any[]) => withArgs(args.map((v) => v === undefined ? null : (typeof v === 'boolean' ? (v ? 1 : 0) : v))),
    });
    return withArgs([]);
  },
};
const env: any = {
  DB: db, ROOT_DOMAIN: 'noxc.uk', ROOT_DOMAINS: 'noxc.uk,meoy.top,v-1.top,noxc.cc,nloc.im',
  FREE_REGISTER: '1', REQUIRE_APPROVAL: '0', CAPTCHA_ENABLED: '0',
  /* DNS 后端走仓库自带 CF_MOCK，不依赖外部 fetch / 线上后端配置 */
  CF_MOCK: '1', CF_API_TOKEN: 'test', CF_ZONE_ID: 'test-zone',
  AI_API_KEY: 'test-key', AI_API_URL: 'https://ai.example.test', AI_MODEL: 'test-model',
};
const app = new Hono();
app.route('/api/partner/v1', partnerServiceRoutes);
const req = (p: string, init?: RequestInit) => app.request(p, init, env,
  { waitUntil: () => {}, passThroughOnException: () => {} } as any);
const j = async (r: Response) => await r.json().catch(() => ({})) as any;

const KEY = API_KEY_PREFIX + 'z123partner_' + 'a'.repeat(40);
const hash = async (s: string) => {
  const b = await webcrypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
};
const H = { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` };
const setPartnerCfg = (v: any) => {
  raw.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value')
    .run('partner_api_config', JSON.stringify(v));
  invalidateSettings();
};
const clearDomains = () => {
  raw.exec('DELETE FROM subdomains; DELETE FROM dns_records; DELETE FROM user_points; DELETE FROM point_logs;');
  invalidateSettings();
};

/* 可控 AI 网关：schema.sql 预置 ai_api_url（apihub），所有外部 fetch 统一按 scenario 处理 */
type Scenario = 'pass' | 'slow' | 'down';
let scenario: Scenario = 'pass';
let aiCalls = 0;
const realFetch = globalThis.fetch;
(globalThis as any).fetch = async (_url: any, init: any) => {
  aiCalls++;
  if (scenario === 'down') throw new Error('network down');
  if (scenario === 'slow') {
    return new Promise((_resolve, reject) => {
      init?.signal?.addEventListener?.('abort', () => reject(new Error('AbortError')));
    }) as any;
  }
  return new Response(JSON.stringify({ choices: [{ message: { content: 'PASS：用途正常' } }] }),
    { status: 200, headers: { 'Content-Type': 'application/json' } });
};

/** 完整模拟 feok pkg/noxc.Client.Register 的四步调用，返回每步 (状态, 响应, 耗时) */
async function feokRegister(label: string, root = 'noxc.uk') {
  const steps: any[] = [];
  const t0 = Date.now();
  const call = async (p: string, init?: RequestInit) => {
    const r = await req(p, init);
    steps.push({ path: p, status: r.status, body: await j(r), ms: Date.now() - t0 });
    return steps[steps.length - 1];
  };
  await call('/api/partner/v1/domains', { headers: H });
  const ck = await call(`/api/partner/v1/check?label=${label}&root=${root}`, { headers: H });
  if (!ck.body.available || ck.body.nlOnly || !ck.body.enough) return { steps, ok: false };
  const post = await call('/api/partner/v1/domains', {
    method: 'POST', headers: H,
    body: JSON.stringify({ label, root, note: 'from lezidomains' }),
  });
  if (post.status >= 300 || !post.body.success) return { steps, ok: false };
  const ns = await call('/api/partner/v1/nameservers', {
    method: 'POST', headers: H,
    body: JSON.stringify({ fqdn: `${label}.${root}`, nameservers: ['ns1.feok.uk', 'ns2.feok.uk'] }),
  });
  return { steps, ok: ns.status < 300 && !!ns.body.success, totalMs: Date.now() - t0 };
}

async function main() {
  await ensureApiTables(env);
  raw.prepare(`INSERT INTO api_keys (user_id,name,key_hash,key_plain,key_prefix,scopes,enabled,created_at)
    VALUES (9,'z123',?,'',?,?,1,?)`)
    .run(await hash(KEY), KEY.slice(0, 12), 'domains:read,domains:create', Date.now());
  setPartnerCfg({
    enabled: true, baseUrl: 'https://nic.fj.kg', token: 'test-token',
    roots: ['fj.kg'], nameservers: ['ns1.dns.zerexa.net', 'ns2.dns.zerexa.net'],
    accounts: [{ partnerId: 'lezidomains', serviceUserId: 9 }],
  });

  /* ── A. 正常双字符：整条支付注册链路全绿且远快于 20s ── */
  scenario = 'pass'; aiCalls = 0; clearDomains();
  let r: any = await feokRegister('z123ok');
  check(r.ok === true && r.steps.length === 4 && r.steps.every((s: any) => s.status < 300),
    'A1 真跑 feok Register 四步：/domains → /check → POST /domains → POST /nameservers 全 200');
  check(r.totalMs < 12000, `A2 全链路 ${r.totalMs}ms << feok 客户端 20s 超时`);
  check(r.steps[1].body.via === 'partner-api' && r.steps[1].body.nlOnlyExempt === true
    && r.steps[1].body.aiBudgetMs === 6000,
    'A3 /check 明确回 via / nlOnly 豁免 / 6s AI 预算');
  check(r.steps[2].body.success === true && r.steps[2].body.status === 'approved',
    'A4 注册即时开通，不会掉进 pending 让支付事务回滚');
  check(r.steps[3].body.delegated === true, 'A5 NS 委派成功（feok Register 的最后一步）');

  /* ── B. AI 网关慢：合作方通道 6s 截断，不再拖成 20s 超时 ── */
  scenario = 'slow'; aiCalls = 0; clearDomains();
  const t0 = Date.now();
  r = await feokRegister('z123slow');
  const dt = Date.now() - t0;
  check(r.ok === true && r.steps.length === 4,
    'B1 慢 AI 网关下整条链路仍成功（旧实现 POST /domains 最多 48s → feok 20s 超时）');
  check(dt >= 5000 && dt < 13000, `B2 实测 ${dt}ms：6s 预算截断，留足 20s 余量`);
  check(r.steps[2].body.approvalSource === 'free-ai-unavailable'
    && /未生效|免审核/.test(r.steps[2].body.aiSkipText || ''),
    'B3 超时降级来源诚实写明，后台队列可继续复审');

  /* ── C. 单字符：明确可机读字段，不再只有抹平文案 ── */
  scenario = 'pass'; clearDomains();
  const ck = await j(await req('/api/partner/v1/check?label=a&root=noxc.uk', { headers: H }));
  check(ck.available === false && ck.singleCharBlocked === true
    && /单字符/.test(ck.singleCharMessage || '') && /单字符/.test(ck.message || ''),
    'C1 /check 对单字符回 available:false + singleCharBlocked + 可读原因');
  const post = await req('/api/partner/v1/domains', {
    method: 'POST', headers: H, body: JSON.stringify({ label: 'a', root: 'noxc.uk' }),
  });
  const pb = await j(post);
  check(post.status === 403 && pb.success === false && pb.singleCharBlocked === true,
    'C2 直接 POST 也被 403 明确拦下（B2B 通道不是禁令旁路）');
  check(Number((raw.prepare('SELECT COUNT(*) AS n FROM subdomains').get() as any).n) === 0,
    'C3 拦下不写库、不扣分、不送审');

  /* ── D. 诊断端点 / 状态自证 ── */
  const diag = await j(await req('/api/partner/v1/diagnostics', { headers: H }));
  check(diag.success === true && diag.partnerEnabled === true
    && diag.serviceAccounts === 1 && diag.singleCharRegAllowed === false
    && diag.aiBudgetMs === 6000 && Array.isArray(diag.recent),
    'D1 /diagnostics 自证：开关 / 服务账号数 / 单字符禁令 / AI 预算 / 最近审计');
  check(!JSON.stringify(diag).includes(KEY) && !JSON.stringify(diag).includes('test-token')
    && !/nk_[A-Za-z0-9_\\-]{30,}/.test(JSON.stringify(diag)),
    'D2 诊断端点不回任何 key / token 明文');
  check(diag.clientTimeoutHint.includes('20s') && diag.endpoints.diagnostics === 'GET /api/partner/v1/diagnostics',
    'D3 端点地图含 /diagnostics，并写明对方 20s 超时口径');
  const st = await j(await req('/api/partner/v1/status', { headers: H }));
  check(Object.keys(st.endpoints || {}).length === 10
    && st.singleCharRegAllowed === false && st.aiBudgetMs === 6000,
    'D4 /status 下发 10 个端点 + 单字符禁令状态 + AI 预算');
  check(Object.keys(PARTNER_SERVICE_ENDPOINTS).length === 10, 'D5 源码端点地图同口径');

  /* ── E. 通道关闭时明确字段 ── */
  setPartnerCfg({ enabled: false, baseUrl: 'https://nic.fj.kg', accounts: [] });
  const off = await req('/api/partner/v1/status', { headers: H });
  const ob = await j(off);
  check(off.status === 403 && ob.partnerDisabled === true,
    'E1 partner 通道关闭时回 403 + partnerDisabled，不是含糊 5xx');

  /* ── F. 静态防回流 + 反向对照 ── */
  const core = read('src/routes/subdomains.ts');
  const route = read('src/routes/partner.ts');
  const ci = read('.github/workflows/deploy.yml');
  const health = read('scripts/health-check.ts');
  check(/opts\.source === 'partner-api' \? \{ budgetMs: 6000 \}/.test(core),
    'F1 合作方通道 6s AI 预算写死在源码里');
  check(/\/diagnostics/.test(route) && /singleCharBlocked: !!data\.singleCharBlocked/.test(route),
    'F2 诊断端点与 /check 单字符字段都在');
  check(/z123-partner-payment-regression\.ts/.test(ci), 'F3 本回归挂进 CI');
  check(/z123|budgetMs: 6000/.test(health), 'F4 健康巡检有防回流断言');
  check(core.replace("opts.source === 'partner-api' ? { budgetMs: 6000 }", "opts.source === 'partner-api' ? {}") !== core,
    'F5 反向：撤掉 6s 预算后 B2 断言必须失败');
}

main().then(() => {
  (globalThis as any).fetch = realFetch;
  for (const m of ok) console.log('  ✓ ' + m);
  for (const m of bad) console.error('  ✗ ' + m);
  console.log(`Z.123 feok 支付注册链路回归：${ok.length} 通过，${bad.length} 失败`);
  if (bad.length) process.exit(1);
}).catch((e) => { (globalThis as any).fetch = realFetch; console.error(e); process.exit(1); });
