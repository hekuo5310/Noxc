/**
 * Z.103.3 · 后台列表不再被 500 条悄悄截断（真跑回归）
 *
 * 站长实机反馈：「后台为什么是 500 行，你认为站点只有 500 个人用吗」。
 * 旧代码 /api/admin/subdomains 与 /api/admin/users 都写死 LIMIT 500，
 * 站点已有 830+ 域名 / 628 用户，列表、状态卡、审计口径全部被截。
 * 本脚本用内存 D1 真插 700 用户 + 1200 域名（超过任何「500」假设），
 * 真跑 Hono 路由，验证默认给足、total 准确、limit/offset 分页可用。
 *
 * 注意：不用 node:sqlite —— CI 跑 Node 20，该内置模块要 22.5+ 才有。
 * 这里沿用项目惯例用纯 JS MemDB 解释路由实际发出的 SQL，跨 Node 版本一致。
 *
 * 运行：npx tsx scripts/admin-list-pagination-regression.ts
 */
import fs from 'node:fs';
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
check((src.match(/LIMIT \? OFFSET \?/g) || []).length === 8,
  'A3 八处后台列表全部改成 LIMIT ? OFFSET ? 参数化（Z.119 新增 /locks）');
check(/return ok\(c, \{ items: results, total, limit, offset, hasMore:/.test(src)
  && /return ok\(c, \{ items, total, limit, offset, hasMore:/.test(src),
  'A4 域名与用户列表都返回 total / hasMore（前端可显示真实总量）');

/* ── 内存 D1：只解释 admin 列表路由实际发出的 SQL ── */
const N_USERS = 700;
const N_SUBS = 1200;
const users: any[] = [];
const subs: any[] = [];
for (let i = 1; i <= N_USERS; i++) {
  users.push({ id: i, email: `u${i}@example.com`, password_hash: 'H',
    role: i === 1 ? 'admin' : 'user', status: 'active', quota: 20,
    created_at: 1000 + i, last_login_at: null, ban_reason: null });
}
for (let i = 1; i <= N_SUBS; i++) {
  // 830 approved + 7 rejected + 3 pending + 360 approved
  const status = i <= 830 ? 'approved' : (i <= 837 ? 'rejected' : (i <= 840 ? 'pending' : 'approved'));
  subs.push({ id: i, label: `s${i}`, fqdn: `s${i}.noxc.uk`, user_id: (i % N_USERS) + 1,
    status, created_at: 1000 + i, updated_at: 1000 + i });
}
const nApproved = 830 + (N_SUBS - 840);
const statusCounts: Record<string, number> = {};
for (const s of subs) statusCounts[s.status] = (statusCounts[s.status] || 0) + 1;

const subRow = (s: any) => ({
  ...s,
  owner_email: users.find((u) => u.id === s.user_id)?.email || '',
  record_count: 0,
});
const userRow = (u: any) => ({
  ...u,
  sub_count: subs.filter((s) => s.user_id === u.id && s.status !== 'rejected').length,
  rejected_count: subs.filter((s) => s.user_id === u.id && s.status === 'rejected').length,
  points: null, short_points: null,
});

class MemDB {
  prepare(sql: string) {
    const s = sql.replace(/\s+/g, ' ').trim().toUpperCase();
    const h = {
      bind: (...a: any[]) => ({
        first: async () => this.exec('first', s, a),
        all: async () => ({ results: this.exec('all', s, a) }),
        run: async () => this.exec('run', s, a),
      }),
      first: async () => this.exec('first', s, []),
      all: async () => ({ results: this.exec('all', s, []) }),
      run: async () => this.exec('run', s, []),
    };
    return h;
  }
  exec(mode: string, s: string, a: any[]): any {
    const done = (n = 1) => ({ meta: { changes: n, last_row_id: 1 }, success: true });
    const first = (v: any) => mode === 'first' ? (v ?? null) : (Array.isArray(v) ? v : [v]);
    const rows = (v: any[]) => mode === 'first' ? (v[0] ?? null) : v;
    if (/^CREATE |^ALTER TABLE|^UPDATE |^INSERT INTO /.test(s)) return done(0);
    if (/^PRAGMA TABLE_INFO/.test(s)) {
      const t = s.includes('SUBDOMAINS') ? ['id', 'label', 'fqdn', 'user_id', 'status', 'expires_at', 'renewed_at', 'perpetual', 'created_at', 'updated_at', 'apply_pool']
        : ['id', 'pool'];
      return rows(t.map((name) => ({ name })));
    }
    if (/^SELECT COUNT\(\*\) AS N FROM USERS/.test(s)) return first({ n: users.length });
    if (/^SELECT COUNT\(\*\) AS N FROM SUBDOMAINS WHERE STATUS/.test(s)) {
      return first({ n: subs.filter((x) => x.status === String(a[0])).length });
    }
    if (/^SELECT COUNT\(\*\) AS N FROM DNS_RECORDS/.test(s)) return first({ n: 0 });
    if (/^SELECT STATUS, COUNT\(\*\) AS N FROM SUBDOMAINS GROUP BY STATUS/.test(s)) {
      return rows(Object.entries(statusCounts).map(([status, n]) => ({ status, n })));
    }
    if (/^SELECT COUNT\(\*\) AS N FROM SUBDOMAINS S JOIN USERS U/.test(s)) {
      const status = s.includes('WHERE S.STATUS = ?') ? String(a[0]) : '';
      return first({ n: status ? subs.filter((x) => x.status === status).length : subs.length });
    }
    if (/^SELECT S\.\*, U\.EMAIL AS OWNER_EMAIL/.test(s)) {
      const status = s.includes('WHERE S.STATUS = ?') ? String(a.shift()) : '';
      const [limit, offset] = a.map(Number);
      const list = subs.filter((x) => !status || x.status === status)
        .sort((x, y) => y.created_at - x.created_at)
        .slice(offset, offset + limit).map(subRow);
      return rows(list);
    }
    if (/^SELECT U\.ID, U\.EMAIL, U\.ROLE/.test(s)) {
      const [limit, offset] = a.map(Number);
      return rows(users.slice().sort((x, y) => y.created_at - x.created_at)
        .slice(offset, offset + limit).map(userRow));
    }
    if (/^SELECT APPLIED_AT FROM MIGRATIONS/.test(s)) return first(null);
    if (/^SELECT VALUE FROM SETTINGS/.test(s)) return first(null);
    if (/^SELECT IP, REASON FROM IP_BANS/.test(s)) return rows([]);
    /* 其余空列表：audit / ips 聚合 / external-domains / email-requests / allowlist */
    if (/^SELECT /.test(s)) return rows([]);
    return done(0);
  }
}
const db = new MemDB();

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
  check(all.items[0]?.fqdn === `s${N_SUBS}.noxc.uk`, 'B4 排序仍是 created_at DESC');

  /* ── C. status 过滤 + total 口径 ── */
  const approved = await j('/api/admin/subdomains?status=approved');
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
  const us = await j('/api/admin/users');
  check(us.items.length === N_USERS && us.total === N_USERS && us.hasMore === false,
    `E1 /users 默认给足 ${N_USERS} 个账号（旧版只给 500），实测 ${us.items.length}/${us.total}`);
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
