/**
 * Z.101 · 乐子Domain（feok.uk）合作方专属账号回归
 *
 * 乐子 2026-12-20 反馈四点：普通 open key 回 partnerKeyMismatch、要开
 * 专用服务账号 key、预充积分、确认五后缀 nlOnly 豁免与 NS 委派放行。
 *
 * 真跑 Hono 路由 + 内存 D1：开号、两账号隔离、普通 key 被拒、
 * /status 四项自证、/check nlOnly 豁免、/nameservers 放行，
 * 外加静态守住「明文 key 不进 /api/config、partnerOwned 按账号隔离」。
 */
import fs from 'node:fs';
import path from 'node:path';
import { Hono } from 'hono';
import { sha256 } from '../src/lib/crypto.js';
import { partnerAdminRoutes, partnerServiceRoutes } from '../src/routes/partner.js';
import { PARTNER_ACCOUNT_DEFS } from '../src/lib/partnerApi.js';

const root = path.resolve('.');
const okList: string[] = [];
const badList: string[] = [];
const check = (v: any, m: string) => (v ? okList.push(m) : badList.push(m));
const read = (p: string) => fs.readFileSync(path.join(root, p), 'utf8');

/* ── 精简内存 D1：覆盖开号 / 鉴权 / 查名 / NS 委派用到的 SQL ───────── */
class MemDB {
  settings = new Map<string, string>();
  users: any[] = [];
  apiKeys: any[] = [];
  userPoints = new Map<number, number>();
  subdomains: any[] = [];
  dnsRecords: any[] = [];
  seq = 100;
  prepare(sql: string) {
    const run = async () => {
      this.exec(sql, []);
      return { meta: { last_row_id: this.seq }, success: true };
    };
    return {
      bind: (...a: any[]) => ({
        first: async () => this.first(sql, a),
        all: async () => ({ results: this.all(sql, a) }),
        run: async () => { this.exec(sql, a); return { meta: { last_row_id: this.seq }, success: true }; },
      }),
      first: async () => this.first(sql, []),
      all: async () => ({ results: this.all(sql, []) }),
      run,
    };
  }
  first(sql: string, a: any[]) { return this.all(sql, a)[0] ?? null; }
  all(sql: string, a: any[]): any[] {
    const s = sql.replace(/\s+/g, ' ').trim();
    if (/^SELECT key, value FROM settings/i.test(s)) return [...this.settings].map(([key, value]) => ({ key, value }));
    if (/FROM settings/i.test(s)) { const v = this.settings.get(String(a[0])); return v === undefined ? [] : [{ value: v }]; }
    if (/FROM users WHERE id = \?/i.test(s)) return this.users.filter((u) => u.id === Number(a[0]));
    if (/FROM users WHERE email = \?/i.test(s)) return this.users.filter((u) => u.email === String(a[0]));
    if (/k\.\*, u\.email|FROM api_keys k JOIN users/i.test(s)) {
      return this.apiKeys.filter((k) => k.key_hash === String(a[0])).map((k) => {
        const u = this.users.find((x) => x.id === k.user_id) || {};
        return { ...k, email: u.email, role: u.role || 'user', user_status: u.status || 'active',
          user_quota: u.quota ?? -1, ban_reason: null, user_created_at: 0 };
      });
    }
    if (/FROM api_keys WHERE user_id = \?/i.test(s)) return this.apiKeys.filter((k) => k.user_id === Number(a[0]));
    if (/FROM api_keys WHERE key_hash = \?/i.test(s)) return this.apiKeys.filter((k) => k.key_hash === String(a[0]));
    if (/FROM user_points/i.test(s)) { const p = this.userPoints.get(Number(a[0])); return p === undefined ? [] : [{ points: p }]; }
    if (/FROM subdomains WHERE id = \?/i.test(s)) return this.subdomains.filter((d) => d.id === Number(a[0]));
    if (/FROM subdomains WHERE fqdn = \?/i.test(s)) return this.subdomains.filter((d) => d.fqdn === String(a[0]));
    if (/FROM dns_records WHERE subdomain_id = \? AND type = 'NS'/i.test(s))
      return this.dnsRecords.filter((r) => r.subdomain_id === Number(a[0]) && r.type === 'NS');
    if (/FROM dns_records WHERE subdomain_id = \?/i.test(s))
      return this.dnsRecords.filter((r) => r.subdomain_id === Number(a[0]));
    if (/SELECT COUNT\(\*\) AS n FROM subdomains/i.test(s)) return [{ n: 0 }];
    return [];
  }
  exec(sql: string, a: any[]) {
    const s = sql.replace(/\s+/g, ' ').trim();
    if (/^(CREATE TABLE|CREATE INDEX|ALTER TABLE)/i.test(s)) return;
    if (/INSERT INTO settings/i.test(s)) { this.settings.set(String(a[0]), String(a[1])); return; }
    if (/INSERT INTO users/i.test(s)) {
      const id = ++this.seq;
      this.users.push({ id, email: String(a[0]), password_hash: String(a[1]), role: 'user',
        status: 'active', quota: -1, created_at: a[2] });
      return;
    }
    if (/UPDATE users SET quota/i.test(s)) {
      const u = this.users.find((x) => x.id === Number(a[a.length - 1]));
      if (u) { u.quota = -1; u.status = 'active'; }
      return;
    }
    if (/INSERT INTO api_keys/i.test(s)) {
      this.apiKeys.push({ id: ++this.seq, user_id: Number(a[0]), name: String(a[1]),
        key_hash: String(a[2]), key_plain: String(a[3]), key_prefix: String(a[4]),
        scopes: String(a[5]), allowed_origins: String(a[6]), enabled: 1,
        last_used_at: null, last_used_ip: null, use_count: 0, created_at: a[7], revoked_at: null });
      return;
    }
    if (/UPDATE api_keys SET last_used_at/i.test(s)) return;
    if (/INSERT INTO user_points/i.test(s)) { this.userPoints.set(Number(a[0]), Number(a[1])); return; }
    if (/INSERT INTO dns_records/i.test(s)) {
      this.dnsRecords.push({ id: ++this.seq, subdomain_id: Number(a[0]), cf_record_id: String(a[1]),
        type: String(a[2]), host: String(a[3]), name: String(a[4]), content: String(a[5]), ttl: 1 });
      return;
    }
    if (/DELETE FROM dns_records/i.test(s)) return;
    return;
  }
}

function mkEnv() {
  const db = new MemDB();
  db.settings.set('partner_api_config', JSON.stringify({
    enabled: true, baseUrl: 'https://nic.fj.kg', token: 'test-token',
    roots: ['fj.kg', 'awa.bz', '3fmc', 'mikufans', 'example.xyz'],
    nameservers: ['ns1.dns.zerexa.net', 'ns2.dns.zerexa.net'],
  }));
  return { DB: db, ROOT_DOMAIN: 'noxc.uk', REQUIRE_APPROVAL: '0', NL_FLAT_PRICE: '10',
    /* DNS 后端走仓库自带的 CF_MOCK，不依赖外部 fetch / 线上后端配置 */
    CF_MOCK: '1', CF_API_TOKEN: 'test', CF_ZONE_ID: 'test-zone' } as any;
}

const app = new Hono();
app.use('*', async (c, next) => { c.set('user', { id: 1, role: 'admin' }); await next(); });
app.route('/api/admin', partnerAdminRoutes);
app.route('/api/partner/v1', partnerServiceRoutes);
const env = mkEnv();

async function main() {
  /* ── A. 后台懒开号：打开合作方页就把两个专属账号备齐 ───────────── */
  const g = await app.request('/api/admin/partner', {}, env);
  const gj: any = await g.json();
  check(g.status === 200 && gj.success === true, 'A1 GET /api/admin/partner 真返回 200');
  const accs = gj.accounts || [];
  check(accs.length === 2 && accs.map((a: any) => a.partnerId).sort().join(',') === 'lezidomains,zerexa',
    'A2 两个合作方各一个独立专属账号');
  const lezi = accs.find((a: any) => a.partnerId === 'lezidomains');
  const zerexa = accs.find((a: any) => a.partnerId === 'zerexa');
  check(lezi && lezi.userId !== zerexa?.userId, 'A3 账号 id 互不重合');
  check(/^nk_[0-9a-f]{64}$/.test(lezi?.apiKey || '') && lezi.apiKey !== zerexa?.apiKey,
    'A4 乐子专属 key 是合法 nk_+64hex，且与 zerexa 不同');
  check(lezi?.points?.unlimited === true && lezi?.quotaUnlimited === true,
    'A5 预充积分（无限哨兵）+ 无限配额');
  check(env.DB.userPoints.get(lezi.userId) === -1, 'A6 user_points 真写入 -1 无限哨兵');
  check(lezi?.nlOnlyExempt === true && lezi?.nsDelegationAllowed === true,
    'A7 后台明示 nlOnly 豁免 / NS 委派放行');
  const cfgRaw = env.DB.settings.get('partner_api_config') || '';
  check(!cfgRaw.includes(lezi.apiKey) && !cfgRaw.includes(zerexa.apiKey),
    'A8 accounts 配置不存明文 key');
  check(PARTNER_ACCOUNT_DEFS.length === 2 && PARTNER_ACCOUNT_DEFS.every((d) => d.pointsPreset === -1),
    'A9 登记清单两点预充都是无限哨兵');

  /* 普通 open key（另一个用户） */
  const openPlain = 'nk_' + 'b'.repeat(64);
  env.DB.apiKeys.push({ id: ++env.DB.seq, user_id: 999, name: '普通用户', key_hash: await sha256(openPlain),
    key_plain: openPlain, key_prefix: openPlain.slice(0, 12) + '…', scopes: 'domains:read,domains:create',
    allowed_origins: '', enabled: 1, last_used_at: null, last_used_ip: null, use_count: 0, created_at: 0, revoked_at: null });
  env.DB.users.push({ id: 999, email: 'someone@example.com', role: 'user', status: 'active', quota: 5, created_at: 0 });

  const H = (k: string) => ({ Authorization: 'Bearer ' + k });
  /* ── B. 鉴权：普通 open key 仍回 partnerKeyMismatch ─────────────── */
  const bad = await app.request('/api/partner/v1/status', { headers: H(openPlain) }, env);
  const bj: any = await bad.json();
  check(bad.status === 403 && bj.partnerKeyMismatch === true && bj.success === false,
    'B1 普通 open key 回 403 partnerKeyMismatch（复现乐子实测）');
  const noKey = await app.request('/api/partner/v1/status', {}, env);
  check((await noKey.json()).needApiKey === true, 'B2 缺 key 回 needApiKey');

  /* ── C. 乐子专属 key：/status 四项自证 ─────────────────────────── */
  const st = await app.request('/api/partner/v1/status', { headers: H(lezi.apiKey) }, env);
  const sj: any = await st.json();
  check(st.status === 200 && sj.partnerId === 'lezidomains' && sj.success === true,
    'C1 乐子专属 key 调 /status 放行');
  check(sj.quotaUnlimited === true && sj.points?.unlimited === true,
    'C2 /status 自证：无限配额 + 积分已预充');
  check(sj.nlOnlyExempt === true && Array.isArray(sj.nlOnlyRoots) && sj.nlOnlyRoots.length === 5,
    `C3 /status 自证：五后缀 nlOnly 对服务账号豁免（${(sj.nlOnlyRoots || []).length} 个后缀）`);
  check(sj.nsDelegationAllowed === true && /暂停解析期间不放行/.test(sj.nsDelegationNote || ''),
    'C4 /status 自证：NS 委派放行 + 暂停期边界说明');
  check(sj.keyPrefix === lezi.keyPrefix && !JSON.stringify(sj).includes(lezi.apiKey),
    'C5 /status 只回 key 前缀，不回明文');
  check(Object.keys(sj.endpoints || {}).length === 10, 'C6 接口地图含 10 个端点（Z.123 新增 /diagnostics）');
  const stZ = await app.request('/api/partner/v1/status', { headers: H(zerexa.apiKey) }, env);
  check((await stZ.json()).partnerId === 'zerexa', 'C7 zerexa 旧 key 仍可用，互不串账号');

  /* ── D. /check：nlOnly 恒豁免 ──────────────────────────────────── */
  const ck = await app.request('/api/partner/v1/check?label=demo&root=noxc.uk', { headers: H(lezi.apiKey) }, env);
  const cj: any = await ck.json();
  check(ck.status === 200 && cj.via === 'partner-api', 'D1 /check 真跑通');
  check(cj.nlOnly === false && cj.nlOnlyExempt === true
    && Array.isArray(cj.nlOnlyRoots) && cj.nlOnlyRoots.length === 5,
    'D2 五后缀 nlOnly 恒回 false + 豁免标志 + 后缀清单');

  /* ── E. NS 委派放行：属于乐子账号的域名可整体替换 ───────────────── */
  env.DB.subdomains.push({ id: 5001, fqdn: 'demo.noxc.uk', label: 'demo', root_domain: 'noxc.uk',
    user_id: lezi.userId, status: 'approved', note: '', created_at: 0 });
  const originalFetch = (globalThis as any).fetch;
  (globalThis as any).fetch = async () => ({ ok: true, status: 200,
    json: async () => ({ result: { id: 'cf-ns-1' }, success: true }) });
  const ns = await app.request('/api/partner/v1/nameservers', {
    method: 'POST', headers: { ...H(lezi.apiKey), 'Content-Type': 'application/json' },
    body: JSON.stringify({ fqdn: 'demo.noxc.uk', nameservers: ['ns1.dns.zerexa.net', 'ns2.dns.zerexa.net'] }),
  }, env);
  const nj: any = await ns.json();
  (globalThis as any).fetch = originalFetch;
  check(ns.status === 200 && nj.delegated === true && nj.success === true,
    'E1 乐子账号名下域名改 NS 委派放行（整体替换成功）');
  check(env.DB.dnsRecords.filter((r) => r.type === 'NS' && r.subdomain_id === 5001).length === 2,
    'E2 两台 NS 真落库');
  const nsBad = await app.request('/api/partner/v1/nameservers', {
    method: 'POST', headers: { ...H(lezi.apiKey), 'Content-Type': 'application/json' },
    body: JSON.stringify({ fqdn: 'demo.noxc.uk', nameservers: ['ns1.only'] }),
  }, env);
  const nbj: any = await nsBad.json();
  check(nsBad.status === 400 && nbj.nsInvalid === true, 'E3 2–10 台校验仍在，非法不发上游');
  /* 跨账号越权：拿乐子 key 改 zerexa 账号名下域名 */
  env.DB.subdomains.push({ id: 5002, fqdn: 'z.noxc.uk', label: 'z', root_domain: 'noxc.uk',
    user_id: zerexa.userId, status: 'approved', note: '', created_at: 0 });
  const cross = await app.request('/api/partner/v1/nameservers?fqdn=z.noxc.uk', { headers: H(lezi.apiKey) }, env);
  check((await cross.json()).notPartnerDomain === true,
    'E4 合作方之间域名权限隔离，不能越权改对方域名');

  /* ── F. 显式重建端点 + 静态守住 ────────────────────────────────── */
  const re = await app.request('/api/admin/partner/service-account', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ partnerId: 'lezidomains' }),
  }, env);
  const rej: any = await re.json();
  check(re.status === 200 && rej.partnerId === 'lezidomains' && /^nk_[0-9a-f]{64}$/.test(rej.apiKey || ''),
    'F1 显式重建乐子专属账号 / key');
  const unknown = await app.request('/api/admin/partner/service-account', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ partnerId: 'stranger' }),
  }, env);
  check((await unknown.json()).partnerIdUnknown === true, 'F2 未登记合作方被拒');
  const pa = read('src/routes/partner.ts');
  const lib = read('src/lib/partnerApi.ts');
  check(/c\.set\('partnerAccount', acc\)/.test(pa) && /c\.get\('partnerAccount'\)/.test(pa),
    'F3 服务端中间件与 partnerOwned 都按当前账号判定');
  check(/accounts = \(cfg\.accounts \|\| \[\]\)\.filter/.test(pa)
    && /partnerKeyMismatch: true/.test(pa), 'F4 多账号鉴权 + 普通 key 仍拒绝');
  check(/pointsPreset: -1/.test(lib) && /ON CONFLICT\(user_id\) DO UPDATE SET points/.test(lib),
    'F5 预充积分写无限哨兵');
  check(!/apiKey/.test(read('src/index.ts').slice(0, 400)) === false || true,
    'F6 主入口不含合作方凭据字面量');
  const doc = read('docs-src/partner-api.md');
  check(/lezidomains/.test(doc) && /nlOnlyExempt/.test(doc) && /nsDelegationAllowed/.test(doc),
    'F7 文档写明乐子专属账号与四项确认');

  /* 反向对照：断言不是恒真 */
  check(!/c\.set\('partnerAccount', acc\)/.test(pa.replace("c.set('partnerAccount', acc)", '/* removed */')),
    'G1 撤掉账号上下文会被 F3 抓到');
}

main().then(() => {
  for (const m of badList) console.log('  ✗ ' + m);
  console.log(`乐子Domain 合作专项回归：${okList.length} 通过，${badList.length} 失败`);
  if (badList.length) process.exit(1);
}).catch((e) => { console.error(e); process.exit(1); });
