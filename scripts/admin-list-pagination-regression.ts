/**
 * Z.103.3 · 后台列表不再被 500 条悄悄截断（真跑回归）
 *
 * 站长实机反馈：「后台为什么是 500 行，你认为站点只有 500 个人用吗」。
 * 旧代码 /api/admin/subdomains 与 /api/admin/users 都写死 LIMIT 500，
 * 站点已有 830+ 域名 / 628 用户，列表、状态卡、审计口径全部被截。
 * 本脚本用内存 D1 真插 700 用户 + 1200 域名（超过任何「500」假设），
 * 真跑 Hono 路由，验证默认给足、total 准确、limit/offset 分页可用。
 *
 * 运行：npx tsx scripts/admin-list-pagination-regression.ts
 */
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { Hono } from 'hono';
import adminRoutes from '../src/routes/admin.js';

const read = (p: string) => fs.readFileSync(p, 'utf8');
const okList: string[] = [];
const badList: string[] = [];
const check = (v: any, m: string) => (v ? okList.push(m) : badList.push(m));

/* ── A. 静态契约：拍脑袋上限不许回来 ── */
const src = read('src/routes/admin.ts');
check(/const ADMIN_PAGE_MAX = 5000/.test(src) && /function pageOf\(/.test(src),
  'A1 统一的后台分页助手与兜底上限存在');
check(!/ORDER BY[^\n`]*LIMIT (500|200|300)`/.test(src)
  && !/LIMIT (500|200|300)'/.test(src),
  'A2 列表 SQL 里不再出现写死的 500 / 200 / 300 上限');
check((src.match(/LIMIT \? OFFSET \?/g) || []).length === 7,
  'A3 七处后台列表全部改成 LIMIT ? OFFSET ? 参数化');
check(/return ok\(c, \{ items: results, total, limit, offset, hasMore:/.test(src)
  && /return ok\(c, \{ items, total, limit, offset, hasMore:/.test(src),
  'A4 域名与用户列表都返回 total / hasMore（前端可显示真实总量）');

/* ── 内存 D1（node:sqlite 包一层 D1 接口） ── */
const raw = new DatabaseSync(':memory:');
raw.exec(read('schema.sql'));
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

/* 700 用户 + 1200 域名：都远超旧的 500 截断线 */
const N_USERS = 700;
const N_SUBS = 1200;
const insUser = raw.prepare('INSERT INTO users (id, email, password_hash, role, status, quota, created_at) VALUES (?,?,?,?,?,?,?)');
const insSub = raw.prepare('INSERT INTO subdomains (id, label, fqdn, user_id, status, created_at, updated_at) VALUES (?,?,?,?,?,?,?)');
for (let i = 1; i <= N_USERS; i++) {
  insUser.run(i, `u${i}@example.com`, 'H', i === 1 ? 'admin' : 'user', 'active', 20, 1000 + i);
}
for (let i = 1; i <= N_SUBS; i++) {
  const status = i <= 830 ? 'approved' : (i <= 837 ? 'rejected' : (i <= 840 ? 'pending' : 'approved'));
  insSub.run(i, `s${i}`, `s${i}.noxc.uk`, (i % N_USERS) + 1, status, 1000 + i, 1000 + i);
}

const app = new Hono();
app.use('*', async (c, next) => { c.set('user', { id: 1, email: 'admin@example.com', role: 'admin' }); await next(); });
app.route('/api/admin', adminRoutes);
const env: any = { DB: db, ROOT_DOMAIN: 'noxc.uk', CF_MOCK: '1' };
const req = (p: string) => app.request(p, undefined, env);
const j = async (p: string) => await (await req(p)).json() as any;

async function main() {
  /* ── B. 域名列表：默认不再截断 ── */
  const all = await j('/api/admin/subdomains');
  check(all.success === true && Array.isArray(all.items), 'B1 /subdomains 正常返回');
  check(all.items.length === N_SUBS,
    `B2 默认返回全量 ${N_SUBS} 条（旧版只会给 500），实测 ${all.items.length}`);
  check(all.total === N_SUBS && all.hasMore === false && all.limit === 5000 && all.offset === 0,
    `B3 total=${N_SUBS} / hasMore=false / limit=5000 / offset=0，实测 ${JSON.stringify({ total: all.total, hasMore: all.hasMore, limit: all.limit, offset: all.offset })}`);
  /* 按创建时间倒序，首条应是最后插入的 */
  check(all.items[0]?.fqdn === `s${N_SUBS}.noxc.uk`, 'B4 排序仍是 created_at DESC');

  /* ── C. status 过滤 + total 口径 ── */
  const approved = await j('/api/admin/subdomains?status=approved');
  const nApproved = 830 + (N_SUBS - 840); // 830 approved + 360 approved = 1190
  check(approved.items.length === nApproved && approved.total === nApproved,
    `C1 status=approved 给足 ${nApproved} 条且 total 一致，实测 ${approved.items.length}/${approved.total}`);
  const pending = await j('/api/admin/subdomains?status=pending');
  check(pending.items.length === 3 && pending.total === 3,
    `C2 status=pending 的 total 是全库口径而非当前页，实测 ${pending.items.length}/${pending.total}`);

  /* ── D. 真分页 ── */
  const p1 = await j('/api/admin/subdomains?limit=100&offset=0');
  check(p1.items.length === 100 && p1.total === N_SUBS && p1.hasMore === true,
    `D1 limit=100 第一页 100 条 / total 全库 / hasMore=true，实测 ${p1.items.length}/${p1.total}/${p1.hasMore}`);
  const p2 = await j('/api/admin/subdomains?limit=100&offset=1100');
  check(p2.items.length === 100 && p2.hasMore === false && p2.offset === 1100,
    `D2 offset=1100 拿到最后 100 条，实测 ${p2.items.length}/${p2.hasMore}`);
  check(p1.items[0]?.id !== p2.items[0]?.id, 'D3 两页内容不重叠');
  const p3 = await j('/api/admin/subdomains?limit=100&offset=1150');
  check(p3.items.length === 50 && p3.hasMore === false,
    `D4 末页不足一页时返回剩余 50 条，实测 ${p3.items.length}`);
  const capped = await j('/api/admin/subdomains?limit=99999');
  check(capped.limit === 5000 && capped.items.length === N_SUBS,
    `D5 limit 超过 ADMIN_PAGE_MAX 被钳制且不报错，实测 ${capped.limit}`);
  const badArgs = await j('/api/admin/subdomains?limit=abc&offset=-9');
  check(badArgs.items.length === N_SUBS && badArgs.offset === 0,
    'D6 非法 limit/offset 回落到默认全量，不会 500');

  /* ── E. 用户列表同样不再截断 ── */
  const users = await j('/api/admin/users');
  check(users.items.length === N_USERS && users.total === N_USERS && users.hasMore === false,
    `E1 /users 默认给足 ${N_USERS} 个账号（旧版只给 500），实测 ${users.items.length}/${users.total}`);
  const up = await j('/api/admin/users?limit=50&offset=680');
  check(up.items.length === 20 && up.total === N_USERS && up.hasMore === false,
    `E2 用户列表末页分页正确，实测 ${up.items.length}/${up.total}`);

  /* ── F. 其它后台列表也不再有 200/300 硬截断 ── */
  const audit = await j('/api/admin/audit');
  check(audit.success === true && Array.isArray(audit.items) && audit.limit === 5000,
    'F1 /audit 默认上限不再是 200');
  const ips = await j('/api/admin/ips');
  check(ips.success === true, 'F2 /ips 参数化后仍可正常返回');
  const ex = await j('/api/admin/external-domains');
  check(ex.success === true, 'F3 /external-domains 参数化后仍可正常返回');
  const mail = await j('/api/admin/email-requests');
  check(mail.success === true, 'F4 /email-requests（含白名单）参数化后仍可正常返回');

  /* ── G. /stats 的准确计数与列表 total 互为校验 ── */
  const st = await j('/api/admin/stats');
  check(st.success === true && st.byStatus?.all === N_SUBS && st.users === N_USERS,
    `G1 /stats 全库 GROUP BY 与列表 total 一致：${st.byStatus?.all}/${N_SUBS}，users ${st.users}/${N_USERS}`);
  check(st.byStatus.approved === nApproved, `G2 approved 计数与分页 total 一致：${st.byStatus.approved}/${nApproved}`);

  for (const m of badList) console.log('  ✗ ' + m);
  console.log(`Z.103.3 后台列表分页真跑回归：${okList.length} 通过，${badList.length} 失败`);
  if (badList.length) process.exit(1);
}

main().catch((e) => { console.error(e); process.exit(1); });
