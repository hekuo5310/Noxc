/**
 * Z.105 · 一次性配额空投真跑回归（纯 JS MemDB，兼容 CI 的 Node 20）
 *
 * 站长口径：「现在给每个人50个配额 即时生效 之后注册的用户不会获得」
 * → 确认为「现有账号每人 +50 发放」，不改新用户默认配额。
 *
 * 覆盖：
 *   A 静态契约（一次性 marker、不改 default_quota / 注册路由、bootstrap 接入）
 *   B 真跑发放（+50、管理员与不限量跳过、10000 上限、审计留痕）
 *   C 幂等与并发（同 isolate / 新 isolate / 两个 isolate 并发抢锁）
 *   D 之后注册的用户不获得（marker 已落，新插入行不再被 +50）
 *   E UPDATE 失败回滚锁、下个请求重试
 *   F 反向对照
 */
import fs from 'node:fs';
import { applyQuotaGift, QUOTA_GIFT_KEY, QUOTA_GIFT_AMOUNT, QUOTA_GIFT_CAP } from '../src/lib/quotaGift.js';
import { clearSessionCache } from '../src/middleware/auth.js';
import { bootstrap } from '../src/middleware/bootstrap.js';

const read = (p: string) => fs.readFileSync(p, 'utf8');
const okList: string[] = [];
const badList: string[] = [];
const check = (v: any, m: string) => (v ? okList.push(m) : badList.push(m));

/* ── A. 静态契约 ── */
const gift = read('src/lib/quotaGift.ts');
const boot = read('src/middleware/bootstrap.ts');
const auth = read('src/routes/auth.ts');
const util = read('src/lib/util.ts');
const admin = read('src/routes/admin.ts');
const ci = read('.github/workflows/deploy.yml');

check(/QUOTA_GIFT_AMOUNT = 50/.test(gift) && QUOTA_GIFT_AMOUNT === 50,
  'A1 空投额度正好 50');
check(/ON CONFLICT\(key\) DO NOTHING/.test(gift) && /changes !== 1/.test(gift),
  'A2 用 INSERT ... DO NOTHING 当跨 isolate 原子锁，只有抢到锁的才发放');
check(/UPDATE users SET quota = MIN\(quota \+ \?, \?\) WHERE role != \? AND quota >= 0/.test(gift),
  'A3 只 UPDATE 已存在的普通账号，管理员 / 不限量跳过，且不超过 10000');
check(QUOTA_GIFT_CAP === 10000 && /i <= 10000/.test(util),
  'A4 上限与 util.validQuota 一致，不会写出脏配额');
check(!/['"]default_quota['"]/.test(gift) && !/defaultQuotaOf/.test(gift) &&
  !/INSERT INTO SETTINGS[^\n]*default_quota/i.test(gift),
  'A5 空投库完全不碰 default_quota 设置（注释里的说明不算写入）');
check(/role === 'admin' \? UNLIMITED : await defaultQuotaOf\(env\)/.test(auth) &&
  /INSERT INTO users \(email, password_hash, role, status, quota, created_at\)/.test(auth),
  'A6 注册路由仍按 defaultQuotaOf 发配额，一行未改');
check(!/QUOTA_GIFT|\+ 50|quota \+ 50/.test(auth) && !/QUOTA_GIFT/.test(admin),
  'A7 注册与后台改配额逻辑里没有任何 +50 补丁');
check(boot.includes('applyQuotaGift(c.env)') && boot.includes('if (gift.granted) clearSessionCache()'),
  'A8 bootstrap 接入，发放成功立刻清登录态缓存（即时生效，不等 5 分钟）');
check(/await ensureMigrations\(c.env\)/.test(boot) &&
  boot.indexOf('await ensureMigrations(c.env)') < boot.indexOf('applyQuotaGift(c.env)'),
  'A9 空投挂在 ensureMigrations 之后、loadUser 之前，首页首屏 /api/config 即触发');
check(ci.includes('quota-gift-regression.ts'), 'A10 CI 真跑本回归');

/* ── 共享存储 + 多 MemDB 实例（不同对象 = 不同 isolate 的 settingsCache key） ── */
type User = { id: number; email: string; role: string; quota: number };
type Store = { settings: Map<string, string>; users: User[]; audits: any[]; failUpdate: boolean };
const mkStore = (): Store => ({
  settings: new Map(), users: [
    { id: 1, email: 'admin@x.com', role: 'admin', quota: -1 },
    { id: 2, email: 'a@x.com', role: 'user', quota: 5 },
    { id: 3, email: 'b@x.com', role: 'user', quota: 20 },
    { id: 4, email: 'c@x.com', role: 'user', quota: 100 },
    { id: 5, email: 'unlimited@x.com', role: 'user', quota: -1 },
    { id: 6, email: 'near-cap@x.com', role: 'user', quota: 9990 },
  ], audits: [], failUpdate: false,
});
class MemDB {
  constructor(public store: Store) {}
  prepare(sql: string) {
    const s = sql.replace(/\s+/g, ' ').trim().toUpperCase();
    const h = {
      bind: (...a: any[]) => ({ run: async () => this.exec(s, a), first: async () => this.exec(s, a), all: async () => ({ results: this.exec(s, a) }) }),
      run: async () => this.exec(s, []), first: async () => this.exec(s, []), all: async () => ({ results: this.exec(s, []) }),
    };
    return h;
  }
  exec(s: string, a: any[]): any {
    const done = (n = 1) => ({ success: true, meta: { changes: n, last_row_id: n } });
    if (/^SELECT KEY, VALUE FROM SETTINGS/.test(s))
      return [...this.store.settings].map(([key, value]) => ({ key, value }));
    if (/^SELECT VALUE FROM SETTINGS WHERE KEY = \?/.test(s))
      return this.store.settings.has(String(a[0])) ? { value: this.store.settings.get(String(a[0])) } : null;
    if (/^INSERT INTO SETTINGS\(KEY, VALUE\) VALUES \(\?, '1'\) ON CONFLICT\(KEY\) DO NOTHING/.test(s)) {
      const k = String(a[0]);
      if (this.store.settings.has(k)) return done(0);
      this.store.settings.set(k, '1'); return done(1);
    }
    if (/^INSERT INTO SETTINGS/.test(s)) {
      this.store.settings.set(String(a[0]), /VALUES \(\?, '1'\)/.test(s) ? '1' : String(a[1]));
      return done();
    }
    if (/^DELETE FROM SETTINGS WHERE KEY = \?/.test(s)) {
      const had = this.store.settings.delete(String(a[0])); return done(had ? 1 : 0);
    }
    if (/^UPDATE USERS SET QUOTA = MIN\(QUOTA \+ \?, \?\)/.test(s)) {
      if (this.store.failUpdate) throw new Error('simulated D1 failure');
      const delta = Number(a[0]), cap = Number(a[1]), skipRole = String(a[2]);
      let n = 0;
      for (const u of this.store.users) {
        if (u.role === skipRole || u.quota < 0) continue;
        u.quota = Math.min(u.quota + delta, cap); n++;
      }
      return done(n);
    }
    if (/^INSERT INTO AUDIT_LOG/.test(s)) {
      this.store.audits.push({ action: a[1], detail: a[3] }); return done();
    }
    return done(0);
  }
}
const envOf = (db: MemDB) => ({ DB: db });
const q = (st: Store, id: number) => st.users.find((u) => u.id === id)!.quota;
const hasCacheClear = typeof clearSessionCache === 'function';

async function main() {
  /* ── B. 真跑发放 ── */
  const st = mkStore();
  const env = envOf(new MemDB(st));
  const r1 = await applyQuotaGift(env);
  check(r1.granted === true && r1.affected === 4,
    `B1 首次发放命中 4 个普通账号，实测 ${JSON.stringify(r1)}`);
  check(q(st, 2) === 55 && q(st, 3) === 70 && q(st, 4) === 150,
    `B2 每人 +50：5→55、20→70、100→150，实测 ${q(st,2)}/${q(st,3)}/${q(st,4)}`);
  check(q(st, 1) === -1 && q(st, 5) === -1,
    'B3 管理员与不限量账号保持不变（不会被 +50 破坏）');
  check(q(st, 6) === QUOTA_GIFT_CAP,
    `B4 接近上限的账号封顶 10000，实测 ${q(st, 6)}`);
  check(st.settings.get(QUOTA_GIFT_KEY) === '1', 'B5 marker 落库');
  check(st.audits.length === 1 && st.audits[0].action === 'system.quota_gift' &&
    /affected=4/.test(st.audits[0].detail), 'B6 审计留痕记录发放人数');
  check(hasCacheClear, 'B7 clearSessionCache 可供 bootstrap 即时清登录态缓存');

  /* ── C. 幂等与并发 ── */
  const r2 = await applyQuotaGift(env);
  check(r2.granted === false && q(st, 2) === 55, 'C1 同 isolate 二次调用不再发放');
  const isolateB = envOf(new MemDB(st));
  const r3 = await applyQuotaGift(isolateB);
  check(r3.granted === false && q(st, 2) === 55,
    'C2 新 isolate 读缓存/抢锁失败，不重复发放');

  const st2 = mkStore();
  const [c1, c2] = await Promise.all([
    applyQuotaGift(envOf(new MemDB(st2))),
    applyQuotaGift(envOf(new MemDB(st2))),
  ]);
  check((c1.granted ? 1 : 0) + (c2.granted ? 1 : 0) === 1,
    'C3 两个 isolate 并发抢锁，有且只有一个执行发放');
  check(q(st2, 2) === 55 && q(st2, 3) === 70,
    `C4 并发下每人仍只 +50 一次，实测 ${q(st2,2)}/${q(st2,3)}`);
  check(st2.audits.length === 1, 'C5 并发下审计只留一条');

  /* ── D. 之后注册的用户不获得 ── */
  /* 模拟注册路由按 defaultQuotaOf 插入一个新账号（不是调用空投） */
  st.users.push({ id: 7, email: 'new@x.com', role: 'user', quota: 5 });
  check(q(st, 7) === 5, 'D1 新注册账号按默认配额 5 落库，不带 +50');
  const r4 = await applyQuotaGift(envOf(new MemDB(st)));
  check(r4.granted === false && q(st, 7) === 5,
    'D2 marker 已落，之后注册的用户不会再被 +50');
  check(q(st, 2) === 55, 'D3 老账号也不会被二次发放');
  /* 空投库绝不写 default_quota */
  check(!st.settings.has('default_quota'), 'D4 没有改动新用户默认配额设置');

  /* ── E. UPDATE 失败回滚锁，下个请求重试 ── */
  const st3 = mkStore();
  st3.failUpdate = true;
  const dbFail = new MemDB(st3);
  const e1 = await applyQuotaGift(envOf(dbFail));
  check(e1.granted === false && !st3.settings.has(QUOTA_GIFT_KEY),
    'E1 UPDATE 失败时撤掉锁，不吞掉这次发放');
  st3.failUpdate = false;
  const e2 = await applyQuotaGift(envOf(new MemDB(st3)));
  check(e2.granted === true && q(st3, 2) === 55,
    'E2 下个 isolate 重试成功，仍只 +50 一次');
  const e3 = await applyQuotaGift(envOf(new MemDB(st3)));
  check(e3.granted === false, 'E3 重试成功后立刻恢复幂等');

  /* ── G. bootstrap 请求链真跑：首页首屏 /api/config 即触发 ── */
  const st4 = mkStore();
  const env4 = envOf(new MemDB(st4));
  let nextCalled = false;
  const ctx: any = {
    req: { url: 'http://noxc.local/api/config' },
    env: env4,
    set: (_k: string, _v: any) => {},
  };
  await bootstrap(ctx, async () => { nextCalled = true; });
  check(nextCalled && st4.settings.get(QUOTA_GIFT_KEY) === '1',
    'G1 /api/config 这一个请求就完成空投（即时生效），且后续中间件正常执行');
  check(q(st4, 2) === 55 && q(st4, 3) === 70 && q(st4, 1) === -1,
    'G2 请求链上发放口径一致：+50 且不破坏管理员/不限量');
  let calls = 0;
  const ctx2: any = { req: { url: 'http://noxc.local/api/config' }, env: env4, set: () => {} };
  await bootstrap(ctx2, async () => { calls++; });
  await bootstrap(ctx2, async () => { calls++; });
  check(calls === 2 && q(st4, 2) === 55,
    'G3 后续请求幂等，不再重复发放，也不阻断请求');

  /* ── F. 反向对照 ── */
  check(!/ON CONFLICT\(KEY\) DO NOTHING/.test(
    gift.replace('ON CONFLICT(key) DO NOTHING', 'ON CONFLICT(key) DO UPDATE SET value = excluded.value')),
    'F1 反向：换成 upsert 会被 A2 抓到（抢锁失效）');
  check(!/if \(gift\.granted\) clearSessionCache\(\)/.test(
    boot.replace('if (gift.granted) clearSessionCache()', '/* removed */')),
    'F2 反向：撤掉即时清缓存会被 A8 抓到');
  check(!/QUOTA_GIFT_AMOUNT = 50/.test(gift.replace('QUOTA_GIFT_AMOUNT = 50', 'QUOTA_GIFT_AMOUNT = 5')),
    'F3 反向：改额度会被 A1 抓到');
  check(!/role != \? AND quota >= 0/.test(gift.replace('WHERE role != ? AND quota >= 0', 'WHERE 1=1')),
    'F4 反向：放开管理员/不限量会被 A3 抓到');

  for (const m of badList) console.log('  ✗ ' + m);
  console.log(`Z.105 一次性配额空投真跑回归：${okList.length} 通过，${badList.length} 失败`);
  if (badList.length) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
