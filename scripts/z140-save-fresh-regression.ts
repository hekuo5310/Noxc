/**
 * Z.140 · 「数据存储按保存也没保存」根因与修复
 *
 * 根因：loadStoreConfig 走 readSetting → settingsCache 的 isolate 内 5 分钟
 * 全表缓存。管理员点保存，写发生在 isolate A 并 invalidate A 的 WeakMap；
 * 紧接着的刷新 GET / 被路由到 isolate B，B 的缓存还是旧值，于是页面显示
 * 「service_role 未填 / access token 未填」，看起来像没保存。前端 save()
 * 又没有 catch，请求失败时按钮恢复、页面毫无反应，也像「没保存」。
 *
 * 修复：
 *   · loadStoreConfig(env, fresh) 用 allSettings(env, true) 强读一次 D1 全表；
 *   · 任意 /api/admin/datastore/* 端点带 ?_= 都传 fresh；
 *   · 后台保存 / 刷新 / 测连通 / 健康 / 切换 / 检查结构都带 ?_= 时间戳；
 *   · /config 返回体直接带脱敏新配置，前端 fill() 不依赖后续 GET 落到哪个 isolate；
 *   · save() 加 catch，失败弹中文错误，不再静默。
 *
 * 稳态路径仍命中缓存，零额外 D1 读。
 */
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { Hono } from 'hono';
import dataStoreRoutes from '../src/routes/dataStore.js';
import { loadStoreConfig, saveStoreConfig, maskedConfig } from '../src/lib/dataStore.js';
import { invalidateSettings } from '../src/lib/settingsCache.js';

const ok: string[] = []; const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));
const read = (p: string) => fs.readFileSync(p, 'utf8');

function wrapDb(raw: DatabaseSync) {
  return { prepare(sql: string) {
    const stmt = raw.prepare(sql);
    const w = (a: any[]) => ({
      first: async () => (stmt.get(...a) as any) ?? null,
      all: async () => ({ results: stmt.all(...a) as any[] }),
      run: async () => ({ success: true, meta: { changes: Number((stmt.run(...a) as any).changes) } }),
      bind: (...x: any[]) => w(x.map((v) => v === undefined ? null : (typeof v === 'boolean' ? (v ? 1 : 0) : v))),
    });
    return w([]);
  } };
}

const d1 = new DatabaseSync(':memory:');
d1.exec(read('schema.sql'));
const envA: any = { DB: wrapDb(d1), ROOT_DOMAIN: 'noxc.uk' };
const envB: any = { DB: wrapDb(d1), ROOT_DOMAIN: 'noxc.uk' };  /* 同一份 D1、不同 binding 对象 = 不同 isolate 的缓存桶 */

const app = new Hono();
app.use('*', async (c, next) => { c.set('user', { id: 1, role: 'admin', status: 'active' }); await next(); });
app.route('/api/admin/datastore', dataStoreRoutes);
const CTX: any = { waitUntil() {}, passThroughOnException() {} };
const call = async (env: any, method: string, path: string, body?: any) => {
  const res = await app.request('https://noxc.local' + path, {
    method, headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  }, env, CTX);
  const text = await res.text();
  let j: any = {};
  try { j = JSON.parse(text); } catch {}
  return { status: res.status, j, text };
};

async function main() {
  invalidateSettings();
  /* ── A 复现：B 先读过配置（缓存落到旧值） ── */
  {
    const c0 = await loadStoreConfig(envB);
    check(c0.serviceKey === '' && c0.accessToken === '', 'A1 起始状态两个密钥都未填');
    const get0 = await call(envB, 'GET', '/api/admin/datastore');
    check(get0.j.config?.serviceKeyConfigured === false, 'A2 B isolate 的缓存已建立（未配置）');
  }

  /* ── B 模拟「另一个 isolate 已保存」，本 isolate 缓存没失效 ── */
  const writeSecret = (env: any, k: string, v: string) =>
    env.DB.prepare('INSERT INTO settings(key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value')
      .bind(k, v).run();
  await writeSecret(envA, 'ds_supabase_service_key', 'SERVICE_ROLE_REAL');
  await writeSecret(envA, 'ds_supabase_access_token', 'sbp_real_token');
  {
    const stale = await loadStoreConfig(envB);
    check(stale.serviceKey === '' && stale.accessToken === '',
      'B1 反向对照：不带 fresh 确实读到 5 分钟旧缓存（这就是「没保存」的根因）');
    const g = await call(envB, 'GET', '/api/admin/datastore');
    check(g.status === 200 && g.j.config?.serviceKeyConfigured === false
      && g.j.config?.accessTokenConfigured === false,
      'B2 不带 ?_= 的 GET 仍回旧值，站长看到「未填」');
    const fresh = await loadStoreConfig(envB, true);
    check(fresh.serviceKey === 'SERVICE_ROLE_REAL' && fresh.accessToken === 'sbp_real_token',
      'B3 fresh=true 强读 D1 拿到真实密钥');
    const gf = await call(envB, 'GET', '/api/admin/datastore?_=1700000000000');
    check(gf.status === 200 && gf.j.config?.serviceKeyConfigured === true
      && gf.j.config?.accessTokenConfigured === true,
      'B4 带 ?_= 的 GET 立刻回「已配置」，跨 isolate 不滞后');
    check(!JSON.stringify(gf.j).includes('SERVICE_ROLE_REAL') && !JSON.stringify(gf.j).includes('sbp_real_token'),
      'B5 fresh 只读不泄密：响应仍脱敏');
  }

  /* ── C 真走保存端点：写进 D1 + 返回新配置，且让 B 的缓存保持旧 ── */
  {
    const before = await loadStoreConfig(envA, true);
    const r = await saveStoreConfig(envA, {
      supabaseUrl: 'https://demo.supabase.co', projectRef: 'abcdefghijklmnopqrst',
      sqlDatabase: 'postgres', sqlSchema: 'public',
      tableNames: { combined: 'noxc' },
    }, before);
    check(!r.error && r.cfg.tableNames.combined === 'noxc', 'C1 保存端点写库并返回新配置');
    check(maskedConfig(r.cfg).serviceKeyConfigured === true, 'C2 返回体已是 D1 真值（前端不必再赌 GET 落哪个 isolate）');

    const post = await call(envA, 'POST', '/api/admin/datastore/config?_=1700000000001',
      { sqlDatabase: 'postgres', tableNames: { combined: 'noxc' } });
    check(post.status === 200 && post.j.config?.tableNames?.combined === 'noxc',
      'C3 POST /config 带 ?_= 返回脱敏新配置');
    check(post.j.config?.serviceKeyConfigured === true && post.j.config?.accessTokenConfigured === true,
      'C4 已填密钥不会被「保存配置」误清空（留空保持原值）');

    const gf = await call(envB, 'GET', '/api/admin/datastore?_=1700000000002');
    check(gf.j.config?.tableNames?.combined === 'noxc', 'C5 另一 isolate 带 ?_= 立刻看到新表名覆盖');
    const inval = await loadStoreConfig(envB);
    check(inval.tableNames.combined === 'noxc',
      'C6 invalidateSettings 后稳态缓存也已更新（写路径统一失效没被破坏）');
  }

  /* ── D /test /health /inspect 也支持 fresh，不误伤稳态与鉴权 ── */
  {
    const noAdmin = new Hono();
    noAdmin.route('/api/admin/datastore', dataStoreRoutes);
    const res = await noAdmin.request('https://noxc.local/api/admin/datastore?_=1', {}, envA, CTX);
    check(res.status === 403, 'D1 ?_= 不绕过 requireAdmin 鉴权');
    const src = read('src/routes/dataStore.ts');
    check((src.match(/loadStoreConfig\(c\.env, !!c\.req\.query\('_'\)\)/g) || []).length === 13,
      'D2 13 处配置读取全部接上 ?_= fresh 判定（含 Z.141 三个新端点）');
    check((src.match(/loadStoreConfig\(c\.env\)/g) || []).length === 0,
      'D3 没有漏网的裸读（否则某个端点仍会滞后）');
  }

  /* ── E 前端契约：强制 fresh + 失败可见 ── */
  {
    const a = read('src/app/legacy/admin.ts');
    check(/const freshUrl = \(p: string\) => `\$\{p\}\?_=\$\{Date\.now\(\)\}`/.test(a),
      'E1 前端有时间戳 freshUrl');
    check(/api\.post\(freshUrl\('\/api\/admin\/datastore\/config'\), body\)/.test(a)
      && /if \(j\?\.config\) fill\(\{ config: j\.config \}\); else await refresh\(\)/.test(a),
      'E2 保存直接 fill 返回的新配置，不等后续 GET');
    check(/api\.get\(freshUrl\('\/api\/admin\/datastore'\)\)/.test(a), 'E3 刷新带 ?_=');
    check(/freshUrl\('\/api\/admin\/datastore\/test'\)/.test(a)
      && /freshUrl\('\/api\/admin\/datastore\/health'\)/.test(a)
      && /freshUrl\('\/api\/admin\/datastore\/inspect'\)/.test(a),
      'E4 测连通 / 健康 / 检查结构都带 ?_=（保存后立刻用新密钥）');
    check(/catch \(e: any\) \{[\s\S]{0,300}保存失败：/.test(a),
      'E5 保存失败弹中文错误，不再静默「按了没反应」');
    check(/\.catch\(\(\) => \{\}\);/.test(a), 'E6 busy 的 rejection 被收口，不产生未处理 Promise');
    check(/if \(j\?\.config\) fill\(\{ config: j\.config \}\)/.test(a),
      'E7 fill() 收的是响应对象，不能把 j.config 直接喂进去造成双重解包（浏览器验收实测过）');
  }

  /* ── F 反向对照：原三张表 / CSV 契约 / 脱敏口径不变 ── */
  {
    const gf = await call(envA, 'GET', '/api/admin/datastore?_=9');
    check(gf.j.tables?.join(',') === 'users,subdomains,settings,combined', 'F1 四张表清单不变');
    check(gf.j.kinds?.join(',') === 'users,subdomains', 'F2 原两张 CSV 类型不变');
    check(gf.j.csvContract?.dialectNeutral === true, 'F3 CSV 契约不变');
    check(gf.j.note?.includes('不从环境变量读取'), 'F4 配置仍只存后台 settings，不进环境变量');
    check(!JSON.stringify(gf.j).includes('SERVICE_ROLE_REAL'), 'F5 GET 配置始终脱敏');
  }
}

main().then(() => {
  for (const m of bad) console.log('  ✗ ' + m);
  console.log(`Z.140 数据存储保存即时生效回归：${ok.length} 通过，${bad.length} 失败`);
  if (bad.length) process.exit(1);
});
