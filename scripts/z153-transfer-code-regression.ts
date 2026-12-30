/**
 * Z.153 · 域名转移改为 72 小时限时转移码，后端真跑回归
 *
 * 真跑 Hono + node:sqlite 内存库，覆盖：生成 / 覆盖旧码 / 无权限 / 未开通 /
 * 验证锁定 / 核对 / 撤销 / 过期 / 领取 / 重复领取 / 别名 / 所有后缀。
 * 运行：npx tsx scripts/z153-transfer-code-regression.ts（Node ≥ 22.5）
 */
import fs from 'node:fs';
import path from 'node:path';
import { webcrypto } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { Hono } from 'hono';
import transferRoutes from '../src/routes/transfer.js';

if (!globalThis.crypto?.subtle) (globalThis as any).crypto = webcrypto;
const ok: string[] = []; const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));
const read = (p: string) => fs.readFileSync(path.resolve(p), 'utf8');
(globalThis as any).fetch = async () => new Response(
  JSON.stringify({ success: false, message: 'blocked in regression' }),
  { status: 404, headers: { 'Content-Type': 'application/json' } });

const raw = new DatabaseSync(':memory:');
raw.exec(read('schema.sql'));
raw.exec(`INSERT OR IGNORE INTO users (id, email, password_hash, role, status, quota, created_at)
  VALUES (2,'owner@example.com','H','user','active',5,1000),
         (3,'receiver@example.com','H','user','active',5,1000),
         (4,'third@example.com','H','user','active',5,1000)`);
const normArgs = (a: any[]) => a.map((v) => v === undefined ? null : (typeof v === 'boolean' ? (v ? 1 : 0) : v));
const db = { prepare(sql: string) {
  const stmt = raw.prepare(sql);
  const withArgs = (a: any[]) => ({
    first: async () => (stmt.get(...a) as any) ?? null,
    all: async () => ({ results: stmt.all(...a) as any[] }),
    run: async () => { const r: any = stmt.run(...a); return { success: true, meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; },
    bind: (...args: any[]) => withArgs(normArgs(args)),
  });
  return withArgs([]);
} };
const env: any = { DB: db, ROOT_DOMAIN: 'noxc.uk' };
let currentUser: any = null;
const app = new Hono();
app.use('*', async (c, next) => { c.set('user', currentUser); await next(); });
app.route('/api/transfer', transferRoutes);
const req = (p: string, init?: RequestInit) => app.request(p, init, env, { waitUntil: () => {}, passThroughOnException: () => {} } as any);
const j = async (r: Response) => await r.json().catch(() => ({}));
const get = (p: string) => req(p);
const post = (p: string, body: any = {}) => req(p, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});
const asUser = (id: number) => {
  const mail = ['', '', 'owner@example.com', 'receiver@example.com', 'third@example.com'][id];
  currentUser = { id, email: mail, role: 'user', status: 'active', quota: 5 };
};
const insDom = (id: number, uid: number, fqdn: string, status = 'approved') =>
  raw.prepare(`INSERT INTO subdomains (id,user_id,fqdn,label,root_domain,status,note,created_at,updated_at,expires_at,perpetual)
    VALUES (?,?,?,?,?,?,?,?,?,NULL,0)`)
    .run(id, uid, fqdn, fqdn.split('.')[0], fqdn.split('.').slice(1).join('.'), status, '', 1000, 1000);
const ownerOf = (id: number) => (raw.prepare('SELECT user_id FROM subdomains WHERE id = ?').get(id) as any)?.user_id;

/* 三个不同后缀，验证「所有域名」都走同一套口径 */
insDom(101, 2, 'alpha.noxc.uk');
insDom(102, 2, 'beta.awa.bz');
insDom(103, 2, 'gamma.fj.kg');
insDom(104, 3, 'other.noxc.uk');
insDom(105, 2, 'pending.noxc.uk', 'pending');
insDom(106, 2, 'locked.noxc.uk');
raw.prepare(`INSERT INTO dns_records (id,subdomain_id,type,host,name,content,ttl,verify_lock,created_at,updated_at)
  VALUES (900,106,'TXT','_verify','_verify.locked.noxc.uk','token',600,1,1000,1000)`).run();
raw.prepare(`INSERT INTO dns_records (id,subdomain_id,type,host,name,content,ttl,verify_lock,created_at,updated_at)
  VALUES (901,101,'A','@','alpha.noxc.uk','1.2.3.4',600,0,1000,1000)`).run();

/* ── A 生成 ── */
asUser(2);
const notice: any = await j(await get('/api/transfer/notice'));
check(notice.success === true && notice.ttlHours === 72 && notice.lines.some((l: string) => /72 小时内有效/.test(l)),
  'A1 转移须知写明 72 小时限时，且有效期来自站点策略');
const c1: any = await j(await post('/api/transfer/create', { subdomainId: 101 }));
check(c1.success === true && /^NX-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(c1.code),
  'A2 生成 16 位易读转移码：' + c1.code);
check(Number(c1.expiresAt) - Number(c1.createdAt) === 72 * 3600_000 && c1.ttlHours === 72,
  'A3 到期时间严格等于生成时间 + 72 小时');
const c1b: any = await j(await post('/api/transfer/create', { subdomainId: 101 }));
const codes1: any = await j(await get('/api/transfer/codes'));
check(c1b.success === true && c1b.code !== c1.code
  && codes1.items.find((x: any) => x.code === c1.code)?.status === 'revoked',
  'A4 同域名再生成自动撤销旧码，只留一个有效码');
const noAuth: any = await j(await post('/api/transfer/create', { subdomainId: 104 }));
check(noAuth.success === false, 'A5 不能给别人的域名生成转移码');
const notApproved: any = await j(await post('/api/transfer/create', { subdomainId: 105 }));
check(notApproved.success === false && /已开通/.test(notApproved.message || ''), 'A6 未开通域名不可生成');
const locked: any = await j(await post('/api/transfer/create', { subdomainId: 106 }));
check(locked.success === false && /验证锁定/.test(locked.message || ''), 'A7 验证锁定域名不可生成');

/* ── B 核对 ── */
asUser(3);
const badFmt: any = await j(await post('/api/transfer/check', { code: 'NOPE' }));
check(badFmt.success === false && /格式/.test(badFmt.message || ''), 'B1 格式不合法的码直接拒绝');
const missing: any = await j(await post('/api/transfer/check', { code: 'NX-AAAA-AAAA-AAAA-AAAA' }));
check(missing.success === false && /不存在/.test(missing.message || ''), 'B2 不存在的码拒绝');
asUser(2);
const selfCheck: any = await j(await post('/api/transfer/check', { code: c1b.code }));
check(selfCheck.success === false && /自己/.test(selfCheck.message || ''), 'B3 不能领取自己生成的码');
asUser(3);
const inspect: any = await j(await post('/api/transfer/check', { code: c1b.code }));
check(inspect.success === true && inspect.fqdn === 'alpha.noxc.uk'
  && inspect.recordCount === 1 && inspect.remainingHours > 0 && inspect.remainingHours <= 72,
  'B4 核对返回域名、剩余小时、DNS 记录数，不泄漏生成者邮箱');
check(!('email' in inspect) && !('fromEmail' in inspect), 'B5 核对不泄漏生成者账号信息');
const preview: any = await j(await post('/api/transfer/preview', { code: c1b.code }));
check(preview.success === true && preview.fqdn === inspect.fqdn, 'B6 /preview 与 /check 同源');
const openOld: any = await j(await post('/api/transfer/check', { fqdn: 'alpha.noxc.uk' }));
check(openOld.success === true && openOld.valid === false, 'B7 旧开放 API 只带 fqdn 的调用仍兼容');

/* ── C 撤销 ── */
asUser(2);
const c2: any = await j(await post('/api/transfer/create', { subdomainId: 102 }));
asUser(3);
const revokeOther: any = await j(await post('/api/transfer/revoke', { code: c2.code }));
asUser(2);
check(revokeOther.success === false, 'C1 别人不能撤销我的码');
const revoked: any = await j(await post('/api/transfer/revoke', { code: c2.code.replace(/-/g, '').toLowerCase() }));
check(revoked.success === true, 'C2 撤销容忍连字符与大小写差异');
asUser(3);
const afterRevoke: any = await j(await post('/api/transfer/check', { code: c2.code }));
check(afterRevoke.success === false && /撤销/.test(afterRevoke.message || ''), 'C3 撤销后核对被拒');
const redeemRevoked: any = await j(await post('/api/transfer/commit', { code: c2.code, agreed: true }));
check(redeemRevoked.success === false, 'C4 撤销后不能领取');

/* ── D 过期 ── */
asUser(2);
const c3: any = await j(await post('/api/transfer/create', { subdomainId: 103 }));
raw.prepare('UPDATE transfer_codes SET expires_at = ? WHERE code = ?')
  .run(1000, c3.code.replace(/^NX-/, '').replace(/-/g, ''));
asUser(3);
const expired: any = await j(await post('/api/transfer/commit', { code: c3.code, agreed: true }));
check(expired.success === false && /过期/.test(expired.message || ''), 'D1 72 小时到期的码不能领取');
asUser(2);
const codesExpired: any = await j(await get('/api/transfer/codes'));
check(codesExpired.items.find((x: any) => x.code === c3.code)?.status === 'expired',
  'D2 列表把过期的 active 码显示为「已过期」');

/* ── E 领取 ── */
asUser(3);
const noAgree: any = await j(await post('/api/transfer/commit', { code: c1b.code }));
check(noAgree.success === false && /确认/.test(noAgree.message || ''), 'E1 未勾选确认不能领取');
const redeem: any = await j(await post('/api/transfer/commit', { code: c1b.code, agreed: true }));
check(redeem.success === true && redeem.fqdn === 'alpha.noxc.uk', 'E2 凭码领取成功');
check(ownerOf(101) === 3, 'E3 域名归属真改到领取者名下');
const row: any = raw.prepare('SELECT * FROM transfers WHERE subdomain_id = 101').get();
check(row && row.from_user === 2 && row.to_user === 3 && row.to_email === 'receiver@example.com',
  'E4 transfers 留痕写入原持有者 / 接收者 / 邮箱');
const usedCode: any = raw.prepare('SELECT status, to_user, used_at FROM transfer_codes WHERE code = ?')
  .get(c1b.code.replace(/^NX-/, '').replace(/-/g, ''));
check(usedCode?.status === 'used' && usedCode?.to_user === 3 && usedCode?.used_at > 0,
  'E5 码标记为已用、记录领取者与领取时间');
const again: any = await j(await post('/api/transfer/commit', { code: c1b.code, agreed: true }));
check(again.success === false && /已被领取/.test(again.message || ''), 'E6 同一个码不能重复领取');
const otherRedeem: any = await j(await post('/api/transfer/redeem', { code: c1b.code, agreed: true }));
check(otherRedeem.success === false, 'E7 /redeem 别名同样拒绝已用码');
const mine: any = await j(await get('/api/transfer/mine'));
check(mine.success === true && mine.items.some((x: any) => x.fqdn === 'alpha.noxc.uk'),
  'E8 我的转移记录可查');

/* ── F 所有后缀 & 别名领取 ── */
asUser(2);
const c4: any = await j(await post('/api/transfer/create', { subdomainId: 102 }));
check(c4.success === true && c4.fqdn === 'beta.awa.bz', 'F1 合作方后缀也能生成转移码');
asUser(4);
const byAlias: any = await j(await post('/api/transfer/redeem', { code: c4.code, agreed: true }));
check(byAlias.success === true && ownerOf(102) === 4, 'F2 /redeem 别名真能领取，归属落到领取者');
check(c4.ttlHours === 72, 'F3 非本站后缀同样是 72 小时');

/* ── G 静态同源 ── */
const route = read('src/routes/transfer.ts');
const page = read('src/app/pages/Transfer.tsx');
const legacy = read('src/app/legacy/transfer.ts');
const policy = read('src/lib/sitePolicy.ts');
const gen = read('scripts/gen-app-schema.py');
const apiJava = read('android/app/src/main/java/xyz/noxc/app/Api.java');
const ci = read('.github/workflows/deploy.yml');
check(route.includes("transferCodeTtlHours") && policy.includes('transferCodeTtlHours: 72'),
  'G1 72 小时是站点策略默认值，后台可调');
check(!/toEmail|inpTo|selDom.*email/.test(legacy) && page.includes('领取域名'),
  'G2 前端不再填对方邮箱，改为生成 / 领取两块');
check(gen.includes('transferCodeCreate') && gen.includes('transferCodeRedeem')
  && apiJava.includes('transferCodeRedeem'), 'G3 App schema 与原生契约同源覆盖新端点');
check(ci.includes('z153-transfer-code-regression.ts') || ci.includes('z153-transfer-code-audit.py'),
  'G4 本回归挂进 CI');
check(!/transfer\.ts/.test(route) || !route.includes('applyGate'),
  'G5 转移路由不引入申请暂停闸门');

for (const m of bad) console.log('  ✗ ' + m);
console.log(`Z.153 72 小时转移码后端回归：${ok.length} 通过，${bad.length} 失败`);
if (bad.length) process.exit(1);
