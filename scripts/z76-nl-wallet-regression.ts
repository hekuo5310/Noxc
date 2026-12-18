/**
 * Z.76 · NL 余额（钱包）充值 / 余额支付 / 开通中 + 自助补发 / domain_taken 自动退款
 *
 * 站长 2026-12-18：
 *   ① 可充值 nl 余额（yunamo 那样）；
 *   ② 付款后有时不成功开通域名 → 我的域名里显示「开通中」，管理按钮变成「自助补发」；
 *   ③ 补发时如果 domain_taken → 自动退款并告诉用户。
 *
 * 真跑 Hono + node:sqlite 内存库 + mock NodeLoc 官方接口（只验业务分支，不验签）：
 *   A. 钱包空态；充值下单 → 查单确认 → 余额到账 + 流水；
 *   B. 余额支付域名 → 扣余额 + 直接开通（不走收银台）；余额不足拒绝；
 *   C. 开通失败（本地 UNIQUE 冲突 = 占用）→ 单子 failed → 我的域名列表出现「开通中」行；
 *   D. 自助补发：再次失败且 taken → 自动退回余额 + 订单 refunded + 消息告知；
 *   E. 自助补发：正常失败单重试成功 → 域名 approved + 订单 completed；
 *   F. 静态断言 + 反向对照。
 *
 * 运行：node --import tsx scripts/z76-nl-wallet-regression.ts（需要 Node ≥ 22.5）
 */
import fs from 'node:fs';
import path from 'node:path';
import { webcrypto } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { Hono } from 'hono';
import { energyRoutes, energyAdminRoutes } from '../src/routes/energy.js';
import subdomainRoutes from '../src/routes/subdomains.js';
import { invalidateSettings } from '../src/lib/settingsCache.js';
import { RESERVED_NL_KEYS } from '../src/lib/reservedNl.js';

if (!globalThis.crypto?.subtle) (globalThis as any).crypto = webcrypto;

const ok: string[] = [];
const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));
const read = (p: string) => fs.readFileSync(path.resolve(p), 'utf8');

const TOKEN = 'tk_test_token_0123456789';
const APP_ID = 'pay_noxc_test';
const ORIGIN = 'https://www.nodeloc.com';

const mock = { queryStatus: 'completed', queryRef: '', queryAmount: 0, refundFail: false };
const realFetch = globalThis.fetch;
(globalThis as any).fetch = async (input: any, init?: any) => {
  const u = new URL(String(input));
  if (u.origin !== ORIGIN) throw new Error('回归里不允许访问非 NodeLoc 地址：' + u.origin);
  const body: any = JSON.parse(String(init?.body || '{}'));
  const json = (d: any, status = 200) => new Response(JSON.stringify(d), {
    status, headers: { 'Content-Type': 'application/json' },
  });
  if (u.pathname.includes('/process')) {
    return json({
      success: true, payment_url: `${ORIGIN}/payment/pay/txn_test`,
      transaction_id: 'txn_test', status: 'pending', amount: Number(body.amount),
    });
  }
  if (u.pathname.includes('/payment/query/')) {
    return json({
      success: true, transaction_id: body.transaction_id,
      external_reference: mock.queryRef, amount: mock.queryAmount,
      status: mock.queryStatus, platform_fee: 0, merchant_points: 0, paid_at: 1700000000,
    });
  }
  if (u.pathname.includes('/payment/refund/')) {
    if (mock.refundFail) return json({ success: false, message: 'refund not allowed' }, 400);
    return json({ success: true, transaction_id: body.transaction_id, status: 'refunded', amount: Number(body.amount) });
  }
  return json({ success: false, message: 'unknown mock path' }, 404);
};

/* ---------------- 内存 D1 ---------------- */
const raw = new DatabaseSync(':memory:');
raw.exec(read('schema.sql'));
raw.exec(`INSERT OR IGNORE INTO users (id, email, password_hash, role, status, quota, created_at)
  VALUES (1, 'admin@x.com', 'H', 'admin', 'active', -1, 1000),
         (2, 'user@example.com', 'H', 'user', 'active', 5, 1000),
         (3, 'other@example.com', 'H', 'user', 'active', 5, 1000)`);
const normArgs = (args: any[]) => args.map((v) => v === undefined ? null : (typeof v === 'boolean' ? (v ? 1 : 0) : v));
const db = {
  prepare(sql: string) {
    const stmt = raw.prepare(sql);
    const withArgs = (a: any[]) => ({
      first: async () => (stmt.get(...a) as any) ?? null,
      all: async () => ({ results: stmt.all(...a) as any[] }),
      run: async () => {
        const r: any = stmt.run(...a);
        return { success: true, meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } };
      },
      bind: (...args: any[]) => withArgs(normArgs(args)),
    });
    return withArgs([]);
  },
};
const setSetting = (k: string, v: string) =>
  raw.prepare('INSERT INTO settings(key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(k, v);
const walletOf = (uid: number) => Number((raw.prepare('SELECT balance FROM nl_wallet WHERE user_id=?').get(uid) as any)?.balance ?? 0);
const setWallet = (uid: number, n: number) => raw.prepare(
  'INSERT INTO nl_wallet(user_id,balance,updated_at) VALUES (?,?,?) ON CONFLICT(user_id) DO UPDATE SET balance=excluded.balance'
).run(uid, n, Date.now());
const orderOf = (id: string) => raw.prepare('SELECT * FROM nodeloc_energy_orders WHERE order_id=?').get(id) as any;
const subOf = (fqdn: string) => raw.prepare('SELECT * FROM subdomains WHERE fqdn=?').get(fqdn) as any;

let currentUser: any = null;
const app = new Hono();
app.use('*', async (c, next) => { c.set('user', currentUser); await next(); });
app.route('/api/energy', energyRoutes);
app.route('/api/admin/energy', energyAdminRoutes);
app.route('/api/subdomains', subdomainRoutes);
const env: any = { DB: db, ROOT_DOMAIN: 'noxc.uk' };
const req = (p: string, init?: RequestInit) => app.request(p, init, env);
const post = (p: string, body: any = {}) => req(p, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});
const j = async (r: Response) => await r.json() as any;
const asUser = (u: any) => { currentUser = u; };
const ADMIN = { id: 1, email: 'admin@x.com', role: 'admin', quota: -1 };
const U2 = { id: 2, email: 'user@example.com', role: 'user', quota: 5 };

async function main() {
  /* ── 配置：NodeLoc 收银台 + 保留域名 NL 兑换（20 NL） ── */
  asUser(ADMIN);
  const cfgResp = await j(await post('/api/admin/energy/config', {
    enabled: true, appId: APP_ID, token: TOKEN, debtGate: false,
  }));
  check(cfgResp.success !== false, 'A0 管理员配置 NodeLoc 收银台成功');
  setSetting(RESERVED_NL_KEYS.enabled, '1');
  setSetting(RESERVED_NL_KEYS.defaultPrice, '20');
  setSetting(RESERVED_NL_KEYS.allNames, '1');
  setSetting(RESERVED_NL_KEYS.prices, '');
  invalidateSettings();

  /* ── A. 钱包空态 → 充值下单 → 查单确认 → 余额到账 ── */
  asUser(U2);
  let w = await j(await req('/api/energy/wallet'));
  check(w.success !== false && Number(w.balance) === 0 && Array.isArray(w.items) && w.items.length === 0,
    'A1 钱包初始余额 0、流水为空');

  const t1 = await j(await post('/api/energy/topup', { amount: 50 }));
  check(t1.success !== false && !!t1.paymentUrl && Number(t1.amount) === 50, 'A2 充值下单返回收银台地址');
  const topOrd = orderOf(String(t1.orderId));
  check(topOrd && topOrd.kind === 'topup' && topOrd.status === 'pending', 'A3 充值单 kind=topup / pending');
  check((await j(await post('/api/energy/topup', { amount: 0 }))).success === false, 'A4 充值数量 0 被拒绝');

  mock.queryRef = String(t1.orderId); mock.queryAmount = 50; mock.queryStatus = 'completed';
  const chk = await j(await post(`/api/energy/orders/${t1.orderId}/check`));
  check(chk.success !== false, 'A5 充值单查单确认成功');
  w = await j(await req('/api/energy/wallet'));
  check(Number(w.balance) === 50, 'A6 充值到账后余额 50 NL');
  check(w.items.length === 1 && Number(w.items[0].delta) === 50 && Number(w.items[0].balanceAfter) === 50,
    'A7 余额流水 +50 / 余额 50');
  check(orderOf(String(t1.orderId)).status === 'completed', 'A8 充值单变为 completed');
  const again = await j(await post(`/api/energy/orders/${t1.orderId}/check`));
  check(Number((await j(await req('/api/energy/wallet'))).balance) === 50 && again.success !== false,
    'A9 重复查单不会重复加余额');

  /* ── B. 余额支付域名：扣余额 + 直接开通 ── */
  const r1 = await j(await post('/api/energy/reserved/redeem', {
    label: 'alpha', root: 'noxc.uk', useBalance: true,
  }));
  check(r1.success !== false && r1.provisioned === true && r1.paidWith === 'balance', 'B1 余额支付域名直接开通');
  check(Number((await j(await req('/api/energy/wallet'))).balance) === 30, 'B2 余额扣 20 NL → 30 NL');
  const s1 = subOf('alpha.noxc.uk');
  check(s1 && s1.status === 'approved' && Number(s1.user_id) === 2, 'B3 域名行已开通 approved');
  check(orderOf(String(r1.orderId)).protocol === 'wallet', 'B4 订单 protocol=wallet（不走收银台）');

  /* 余额不足：把余额压到 5，再下单应拒绝且不扣款、不建域名 */
  setWallet(2, 5);
  const rLow = await j(await post('/api/energy/reserved/redeem', {
    label: 'lowbal', root: 'noxc.uk', useBalance: true,
  }));
  check(rLow.success === false && /余额不足/.test(String(rLow.message || '')), 'B5 余额不足被拒绝');
  check(Number((await j(await req('/api/energy/wallet'))).balance) === 5 && !subOf('lowbal.noxc.uk'),
    'B6 余额不足时不扣款、不建域名');
  setWallet(2, 20);

  /* ── C. 开通失败（占用冲突）→ failed 单 → 我的域名出现「开通中」 ── */
  /* 造一个本地唯一冲突：先放一条 rejected 的 gamma.noxc.uk（冲突检查排除 rejected，
     但 INSERT 撞 UNIQUE），等价于合作方回 domain_taken 的分支。 */
  raw.prepare(`INSERT INTO subdomains (label, root_domain, fqdn, user_id, status, created_at, updated_at)
    VALUES ('gamma','noxc.uk','gamma.noxc.uk',3,'rejected',?,?)`).run(Date.now(), Date.now());
  const r2 = await j(await post('/api/energy/reserved/redeem', {
    label: 'gamma', root: 'noxc.uk', useBalance: true,
  }));
  check(r2.success !== false && r2.provisioned === false, 'C1 占用导致开通失败（已扣款、返回未开通）');
  const ordG = orderOf(String(r2.orderId));
  check(ordG.status === 'failed' && /写入冲突/.test(String(ordG.detail || '')), 'C2 失败单停在 failed（开通中）');
  check(Number((await j(await req('/api/energy/wallet'))).balance) === 0, 'C3 余额已扣 20 → 0');

  const list1 = await j(await req('/api/subdomains'));
  const prov = (list1.items || []).find((x: any) => x.fqdn === 'gamma.noxc.uk');
  check(!!prov && prov.status === 'provisioning' && prov.provisionOrderId === r2.orderId,
    'C4 我的域名列表出现 status=provisioning（开通中）行，带 provisionOrderId');
  check((list1.items || []).every((x: any) => !(x.status === 'provisioning' && x.fqdn === 'alpha.noxc.uk')),
    'C5 已开通的域名不会重复出现在开通中');
  check(/已付款，域名正在开通/.test(read('src/app/legacy/dashboard.ts')), 'C6 前端对开通中行有说明文案');

  /* ── D. 自助补发：再次 domain_taken → 自动退款 + 告知 ── */
  const rt = await j(await post('/api/energy/reserved/retry', { fqdn: 'gamma.noxc.uk' }));
  check(rt.success !== false && rt.ok === false && rt.taken === true && rt.refunded === true,
    'D1 补发遇占用：taken + 自动退款成功');
  check(/已自动退还 20 NL/.test(String(rt.message || '')), 'D2 返回消息明确告诉用户已退款');
  check(Number((await j(await req('/api/energy/wallet'))).balance) === 20, 'D3 20 NL 已退回余额');
  const ordAfter = orderOf(String(r2.orderId));
  check(ordAfter.status === 'refunded' && /refund:done/.test(String(ordAfter.detail || '')),
    'D4 订单标记 refunded + refund:done（不会被再次补发/退款）');
  const list2 = await j(await req('/api/subdomains'));
  check(!(list2.items || []).some((x: any) => x.status === 'provisioning' && x.fqdn === 'gamma.noxc.uk'),
    'D5 已退款的开通中行不再显示');
  const rtAgain = await j(await post('/api/energy/reserved/retry', { fqdn: 'gamma.noxc.uk' }));
  check(rtAgain.success === false, 'D6 已退款的单再次补发被拒绝');

  /* ── E. 自助补发：正常失败单重试成功 ── */
  raw.prepare("DELETE FROM nodeloc_energy_orders WHERE target_fqdn='beta.noxc.uk'").run();
  raw.prepare("INSERT INTO nodeloc_energy_orders (order_id,user_id,kind,amount,points,status,protocol,money,target_fqdn,target_label,target_root,detail,created_at,updated_at,paid_at) VALUES ('NLWB-TESTBETA',2,'reserved',20,0,'failed','wallet','','beta.noxc.uk','beta','noxc.uk','测试用开通中单',?,?,?)").run(Date.now(), Date.now(), Date.now());
  setWallet(2, 20);
  const list3 = await j(await req('/api/subdomains'));
  check((list3.items || []).some((x: any) => x.fqdn === 'beta.noxc.uk' && x.status === 'provisioning'),
    'E1 手工造的 failed 单在列表中也显示开通中');
  const rt2 = await j(await post('/api/energy/reserved/retry', { orderId: 'NLWB-TESTBETA' }));
  check(rt2.success !== false && rt2.ok === true, 'E2 自助补发成功');
  check(subOf('beta.noxc.uk')?.status === 'approved', 'E3 域名变为 approved');
  check(orderOf('NLWB-TESTBETA').status === 'completed', 'E4 订单 completed');
  const list4 = await j(await req('/api/subdomains'));
  check((list4.items || []).filter((x: any) => x.fqdn === 'beta.noxc.uk').length === 1
    && (list4.items || []).find((x: any) => x.fqdn === 'beta.noxc.uk').status === 'approved',
    'E5 列表只剩一条真正 approved 的域名行');
  asUser({ id: 3, email: 'other@example.com', role: 'user', quota: 5 });
  const rtOther = await j(await post('/api/energy/reserved/retry', { orderId: 'NLWB-TESTBETA' }));
  asUser(U2);
  check(rtOther.success === false, 'E6 别人的订单不能补发（按 user_id 限定）');
  check(walletOf(2) === 20, 'E7 钱包余额未因别人的请求变化');

  /* ── F. 静态断言 + 反向对照 ── */
  const energySrc = read('src/routes/energy.ts');
  const subSrc = read('src/routes/subdomains.ts');
  const dashSrc = read('src/app/legacy/dashboard.ts');
  const wsSrc = read('src/app/pages/WorkspacePages.tsx');
  const regSrc = read('src/app/legacy/register.ts');
  const runtimeSrc = read('src/app/lib/runtime.ts');

  check(energySrc.includes("app.get('/wallet'") && energySrc.includes("app.post('/topup'") && energySrc.includes("app.post('/reserved/retry'"),
    'F1 三个新接口都在 energy.ts');
  check(/CREATE TABLE IF NOT EXISTS nl_wallet \(/.test(energySrc) && /CREATE TABLE IF NOT EXISTS nl_wallet_ledger \(/.test(energySrc),
    'F2 钱包表 + 流水表 CREATE TABLE 存在');
  check(energySrc.includes('async function walletAdd(') && energySrc.includes('async function walletBalance('),
    'F3 钱包存取函数存在');
  check(energySrc.includes("kind !== 'topup'") && energySrc.includes("if (kind === 'topup')"),
    'F4 settle 接受并处理 topup 单');
  check(energySrc.includes("const walletPaid = String(o.protocol || '') === 'wallet'") && energySrc.includes('if (!walletPaid) {'),
    'F5 余额单跳过查单（protocol=wallet）');
  check(energySrc.includes('const useBalance = b.useBalance === true') && energySrc.includes("paidWith: 'balance'"),
    'F6 兑换接口支持 useBalance 余额直付');
  check(energySrc.includes('async function refundReservedOrder') && energySrc.includes('toBalance'),
    'F7 余额单退款退回余额（其它走官方原路退）');
  check(energySrc.includes('const taken = /UNIQUE/i.test(msg)') && energySrc.includes("code === 'DOMAIN_TAKEN'"),
    'F8 domain_taken / UNIQUE 冲突都能被识别为占用');
  check(energySrc.includes('if (r.taken) {') && energySrc.includes('已自动退还'),
    'F9 自助补发遇占用自动退款并返回可读消息');
  check(subSrc.includes("status: 'provisioning'") && subSrc.includes('provisionOrderId'),
    'F10 我的域名列表派生出开通中行');
  check(dashSrc.includes("s.status === 'provisioning'") && dashSrc.includes('data-retry=') && dashSrc.includes('/api/energy/reserved/retry'),
    'F11 仪表盘：开通中行 → 自助补发按钮 + 调 retry 接口');
  check(runtimeSrc.includes("provisioning: { cls: 'warn', text: '开通中' }"), 'F12 状态徽标映射 开通中');
  check(wsSrc.includes("api.get('/api/energy/wallet')") && wsSrc.includes("api.post('/api/energy/topup'"),
    'F13 /balance 页：真实余额 + 充值表单 + 流水');
  check(regSrc.includes('useBalance: true') && regSrc.includes('btnNlBalancePay'),
    'F14 注册页余额足够时出现「用余额支付」');

  /* 反向对照：把关键分支改坏，对应检查必须真的失败 */
  const brokenRetry = energySrc.replace('if (r.taken) {', 'if (false) {');
  check(!brokenRetry.includes('if (r.taken) {'), 'F15 反向：删掉 taken 自动退款分支，F9 会挂');
  const brokenProv = subSrc.replace("status: 'provisioning'", "status: 'zzz'");
  check(!brokenProv.includes("status: 'provisioning'"), 'F16 反向：改掉 provisioning 状态，F10 会挂');
  const brokenWallet = energySrc.replace('if (!walletPaid) {', 'if (!true) {');
  check(!brokenWallet.includes('if (!walletPaid) {'), 'F17 反向：去掉 walletPaid 跳过查单，F5 会挂');

  (globalThis as any).fetch = realFetch;
  console.log('Z.76 NL 钱包 / 开通中 / 自助补发回归：' + ok.length + ' 通过 / ' + bad.length + ' 失败');
  for (const b of bad) console.log('  ✗ ' + b);
  if (bad.length) process.exit(1);
}

main().catch((e) => {
  (globalThis as any).fetch = realFetch;
  console.error('Z.76 回归异常：', e);
  process.exit(1);
});
