/**
 * Z.146 · Netloc（nlocdomain）互联通道
 *
 * 站长口径：「数据库连上 noxc 的 supabase（透过 api 连上 noxc 的数据库 d1 和
 * supabase 那些），不用去新增 supabase 的环境变量，全部用 noxc 的；透过 noxc
 * api 新增域名，数据储存在 d1/supabase（透过 noxc api），一切透过 noxc 的 api，
 * 但是 nloc.im 一定要在 nlocdomain 注册，品牌就叫 Netloc」。
 *
 * 于是 nlocdomain 是纯前端壳 + 薄代理：零数据库、零环境变量，所有读写都打到
 * 这里。数据落在本站 D1 / Supabase 双源（按「数据存储」已迁移表选择读路径，
 * 写后 reconcileSimple 补另一边），不另建一套库、不复制一份状态。
 *
 * 配置全部在本站 settings 里（后台「站点设置 → Netloc 互联」或 Netloc 后台
 * 用管理员 OAuth token 调 /api/netloc/admin/settings 写入），不在环境变量里。
 * client_secret 由本站保管：Netloc 只拿 code + PKCE verifier 来换 token，
 * 永远不经手密钥，也不用配 NOXC_CLIENT_SECRET 环境变量。
 */
import { Hono } from 'hono';
import { ok, fail, audit } from '../lib/util.js';
import { readSetting, allSettings, invalidateSettings } from '../lib/settingsCache.js';
import { loadStoreConfig, qualifiedTable } from '../lib/dataStore.js';
import { dbForTable } from '../lib/supabaseDb.js';
import { SUBDOMAINS_COLS } from '../lib/backupFormat.js';
import { reconcileSimple } from '../lib/supabaseOAuth.js';
import {
  verifyOAuthClient, findOAuthToken, redeemOAuthCode, pkceVerified, issueOAuthTokens,
  ensureOAuthTables, findOAuthApp,
} from '../lib/oauthProvider.js';
import { sha256 } from '../lib/crypto.js';
import { createDomainCore, deleteDomainCore, checkLabelFor } from '../routes/subdomains.js';
import { RECORD_TYPES, TTL_CHOICES } from '../lib/records.js';

const maskHolder = (e: string) => {
  const [n, d] = String(e || '').split('@');
  return !n ? '' : (n.length <= 2 ? n[0] + '*' : n[0] + '***' + n.slice(-1)) + (d ? '@' + d : '');
};

export const netlocRoutes = new Hono();

const SUFFIX = 'nloc.im';
const DEFAULTS: Record<string, string> = {
  netloc_brand: 'Netloc',
  netloc_enabled: '1',
  netloc_site: 'https://nic.nloc.im',
  netloc_client_id: 'netloc',
  netloc_client_secret: '',
  netloc_redirect_uris: 'https://nic.nloc.im/auth/noxc/callback',
};
const SETTING_KEYS = Object.keys(DEFAULTS);

async function setting(env: any, key: string): Promise<string> {
  const v = await readSetting(env, key);
  return v === undefined || v === null ? DEFAULTS[key] : String(v);
}
async function netlocConfig(env: any) {
  const s: Record<string, string> = {};
  for (const k of SETTING_KEYS) s[k] = await setting(env, k);
  return s;
}
function redirects(cfg: Record<string, string>): string[] {
  return cfg.netloc_redirect_uris.split(/[,\n]/).map((x) => x.trim()).filter(Boolean);
}

/* ── 后台改 OAuth 凭据 → 自动登记/同步互联应用 ─────────────────────
   站长在 Netloc 后台（或本站「Netloc 互联」卡）填 client_id / client_secret /
   回调后，oauth_apps 里必须有同 client_id 的启用记录，/oauth/authorize 才不会
   报 unauthorized_client。settings 是唯一真源：缺则登记、不符则同步（含密钥
   hash、回调、scopes、启用状态），密钥值本身不写死在代码里。 */
export async function ensureNetlocOAuthApp(env: any, cfg: Record<string, string>): Promise<boolean> {
  const clientId = String(cfg.netloc_client_id || '').trim();
  const secret = String(cfg.netloc_client_secret || '');
  const uris = redirects(cfg);
  if (!clientId || !secret || !uris.length || /^(0|false|off)$/i.test(cfg.netloc_enabled)) return false;
  try {
    await ensureOAuthTables(env);
    const app: any = await findOAuthApp(env, clientId);
    const hash = await sha256(secret);
    const urisJson = JSON.stringify(uris);
    const scopes = 'user:read domains:read';
    if (!app) {
      await env.DB.prepare(
        `INSERT INTO oauth_apps
         (client_id, client_secret_hash, name, homepage, redirect_uris, scopes, owner_user_id, enabled, created_at)
         VALUES (?,?,?,?,?,?,0,1,?)`
      ).bind(clientId, hash, cfg.netloc_brand || 'Netloc', cfg.netloc_site,
        urisJson, scopes, Date.now()).run();
    } else if (String(app.client_secret_hash) !== hash || Number(app.enabled) !== 1 ||
               app.revoked_at || String(app.redirect_uris) !== urisJson || String(app.scopes) !== scopes) {
      await env.DB.prepare(
        `UPDATE oauth_apps SET client_secret_hash = ?, redirect_uris = ?, scopes = ?,
         enabled = 1, revoked_at = NULL, homepage = ? WHERE id = ?`
      ).bind(hash, urisJson, scopes, cfg.netloc_site, Number(app.id)).run();
    }
    return true;
  } catch { return false; }
}

function originOf(c: any): string {
  try { return new URL(c.req.url).origin; } catch { return 'https://noxc.uk'; }
}

/* ── A. 公开：能力与品牌配置（Netloc 启动只读这一份） ───────────── */
netlocRoutes.get('/config', async (c) => {
  const cfg = await netlocConfig(c.env);
  const rootCfg = await loadStoreConfig(c.env);
  const appReady = await ensureNetlocOAuthApp(c.env, cfg);
  return ok(c, {
    brand: cfg.netloc_brand,
    suffix: SUFFIX,
    site: cfg.netloc_site,
    noxcOrigin: originOf(c),
    clientId: cfg.netloc_client_id,
    redirectUris: redirects(cfg),
    enabled: !/^(0|false|off)$/i.test(cfg.netloc_enabled),
    ready: !!(cfg.netloc_client_secret && cfg.netloc_client_id) && appReady,
    oauthAppRegistered: appReady,
    oauthScopes: ['user:read', 'domains:read'],
    recordTypes: Object.keys(RECORD_TYPES),
    ttlChoices: TTL_CHOICES.map((x) => x.value),
    storage: { d1: true, supabase: !!rootCfg.supabaseUrl, migratedTables: rootCfg.migratedTables,
      mirrorWrites: rootCfg.mirrorWrites, sqlDatabase: rootCfg.sqlDatabase },
    docs: 'https://docs.noxc.uk',
    note: 'nloc.im 只在 Netloc 注册；所有数据经本站 API 落在 D1 / Supabase 双源。',
  });
});

/* ── B. 公开：用授权码换本机 OAuth token（密钥不出本站） ────────── */
netlocRoutes.post('/token', async (c) => {
  const cfg = await netlocConfig(c.env);
  if (/^(0|false|off)$/i.test(cfg.netloc_enabled)) return fail(c, 'Netloc 互联未启用', 403);
  const b: any = await c.req.json().catch(() => ({}));
  await ensureNetlocOAuthApp(c.env, cfg);
  const app = await verifyOAuthClient(c.env, cfg.netloc_client_id, cfg.netloc_client_secret);
  if (!app) return fail(c, 'Noxc 侧尚未登记 Netloc 应用凭据，请到站点设置填写', 503);
  const code = String(b.code || '');
  const verifier = String(b.code_verifier || '');
  const redirectUri = String(b.redirect_uri || '');
  if (!redirects(cfg).includes(redirectUri)) return fail(c, '回调地址与登记值不一致', 400);
  const row: any = await redeemOAuthCode(c.env, code);
  if (!row || Number(row.app_id) !== Number(app.id)) return fail(c, '授权码无效或已使用', 400);
  if (String(row.redirect_uri) !== redirectUri) return fail(c, '授权码回调地址不匹配', 400);
  if (!(await pkceVerified(verifier, String(row.code_challenge), String(row.code_challenge_method))))
    return fail(c, 'PKCE 校验失败', 400);
  const scopes = String(row.scopes || '').split(' ').filter(Boolean);
  const t = await issueOAuthTokens(c.env, { app, userId: Number(row.user_id), scopes });
  return ok(c, { access_token: t.accessToken, refresh_token: t.refreshToken,
    token_type: 'Bearer', expires_in: t.expiresIn, scope: scopes.join(' ') });
});

/* ── C. Bearer 鉴权：只认本站 Noxc OAuth 签发的 nxat_ token ─────── */
netlocRoutes.use('/*', async (c, next) => {
  if (c.req.path.endsWith('/config') || c.req.path.endsWith('/token') || c.req.path.endsWith('/whois')) return next();
  const a = String(c.req.header('authorization') || '');
  const token = /^Bearer\s+/i.test(a) ? a.replace(/^Bearer\s+/i, '').trim() : '';
  if (!token.startsWith('nxat_')) return fail(c, '请先使用 Noxc 账号登录 Netloc', 401);
  const t = await findOAuthToken(c.env, token);
  if (!t) return fail(c, '登录已过期，请重新使用 Noxc 账号登录', 401);
  if (!t.scopes.includes('user:read')) return fail(c, '缺少 user:read 授权', 403);
  const u: any = await c.env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(t.row.user_id).first().catch(() => null);
  if (!u || String(u.status) === 'banned') return fail(c, '账号不可再用', 401);
  c.set('user', u);
  c.set('netlocScopes', t.scopes);
  await next();
});

async function storeEnv(c: any) {
  const cfg = await loadStoreConfig(c.env);
  return { cfg, db: dbForTable(c.env, cfg, 'subdomains') };
}
/** 写完一边后把差集补到另一边；失败只记审计，不影响主写成功 */
async function mirrorSubdomains(c: any): Promise<{ ok: boolean; toSupabase: number; toD1: number; error?: string }> {
  try {
    const cfg = await loadStoreConfig(c.env);
    const r = await reconcileSimple(c.env, cfg, {
      table: 'subdomains', sbTable: qualifiedTable(cfg, 'subdomains'),
      cols: SUBDOMAINS_COLS.filter((x) => x !== 'owner_email'), pk: ['id'],
    });
    return { ok: true, toSupabase: r.toSupabase, toD1: r.toD1 };
  } catch (e: any) {
    return { ok: false, toSupabase: 0, toD1: 0, error: String(e?.message || e).slice(0, 180) };
  }
}
/** 转移状态：一张 D1 小表，与 oauth_* 同层。不进按表迁移清单，
 *  因为 /domains 与 /transfer 都在本进程里读同一份集合，跨库 JOIN 反而会出错。 */
async function ensureTransferTable(env: any): Promise<void> {
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS netloc_transfers (
    fqdn TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    transferred_at INTEGER NOT NULL
  )`).run();
}
async function transferredSet(env: any, userId: number): Promise<Set<string>> {
  await ensureTransferTable(env);
  const { results } = await env.DB.prepare(
    'SELECT fqdn FROM netloc_transfers WHERE user_id = ?'
  ).bind(userId).all().catch(() => ({ results: [] as any[] }));
  return new Set((results || []).map((r: any) => String(r.fqdn)));
}
/** 当前 Noxc 账号名下全部 .nloc.im 域名；读路径按「数据存储」已迁移表选。 */
async function ownedNlocDomains(c: any, u: any): Promise<any[]> {
  const { cfg, db } = await storeEnv(c);
  const table = db.backend === 'supabase' ? qualifiedTable(cfg, 'subdomains') : 'subdomains';
  const { results } = await db.db.prepare(
    "SELECT id, fqdn, status, created_at FROM " + table +
    " WHERE user_id = ? AND (root_domain = ? OR fqdn LIKE ?) AND status <> 'rejected' ORDER BY created_at DESC LIMIT 200"
  ).bind(u.id, SUFFIX, '%.' + SUFFIX).all().catch(() => ({ results: [] as any[] }));
  return results || [];
}

const isSuffix = (f: string) => String(f || '').toLowerCase().replace(/\.$/, '').endsWith('.' + SUFFIX);
const labelOf = (f: string) => String(f).toLowerCase().replace(/\.$/, '').slice(0, -(SUFFIX.length + 1));

/* ── D. 身份 ────────────────────────────────────────────────────── */
netlocRoutes.get('/me', async (c) => {
  const u = c.get('user');
  const { cfg, db } = await storeEnv(c);
  const table = db.backend === 'supabase' ? qualifiedTable(cfg, 'subdomains') : 'subdomains';
  const used: any = await db.db.prepare(
    "SELECT COUNT(*) AS n FROM " + table + " WHERE user_id = ? AND status <> 'rejected'"
  ).bind(u.id).first().catch(() => ({ n: 0 }));
  return ok(c, { user: { id: u.id, email: u.email, role: u.role,
    quota: u.quota, used: Number(used?.n || 0) }, scopes: c.get('netlocScopes') });
});

/* ── E. 域名：注册只认 nloc.im，落库走本站 D1 / Supabase ────────── */
netlocRoutes.get('/domains', async (c) => {
  const u = c.get('user');
  const { cfg, db } = await storeEnv(c);
  const table = db.backend === 'supabase' ? qualifiedTable(cfg, 'subdomains') : 'subdomains';
  const { results } = await db.db.prepare(
    `SELECT id, fqdn, label, root_domain, status, note, created_at, expires_at
     FROM ${table} WHERE user_id = ? AND (root_domain = ? OR fqdn LIKE ?)
     ORDER BY created_at DESC LIMIT 200`
  ).bind(u.id, SUFFIX, '%.' + SUFFIX).all().catch(() => ({ results: [] }));
  const moved = await transferredSet(c.env, u.id);
  const items = (results || []).map((r: any) => ({ ...r, source: moved.has(String(r.fqdn)) ? 'noxc' : 'netloc' }));
  return ok(c, { items, storage: db.backend });
});
netlocRoutes.get('/check', async (c) => {
  const u = c.get('user');
  const label = String(c.req.query('label') || '');
  const d = await checkLabelFor(c, u, label, SUFFIX, undefined);
  return ok(c, { ...d, root: SUFFIX, via: 'netloc' });
});
netlocRoutes.post('/domains', async (c) => {
  const u = c.get('user');
  const cfg = await netlocConfig(c.env);
  if (/^(0|false|off)$/i.test(cfg.netloc_enabled)) return fail(c, 'Netloc 互联未启用', 403);
  const b: any = await c.req.json().catch(() => ({}));
  /* 强制后缀：Netloc 只能注册 nloc.im，且不能借这条通道改注册别家后缀 */
  const body = { ...b, root: SUFFIX };
  const res: any = await createDomainCore(c, u, body, { source: 'netloc', skipCaptcha: true });
  /* createDomainCore 返回 Response；只在成功时做双源补齐 */
  try {
    const clone = res.clone ? res.clone() : res;
    const j: any = await clone.json?.().catch(() => null);
    if (j && j.success !== false) {
      const m = await mirrorSubdomains(c);
      await audit(c, u.id, 'netloc.domain.create', String(body.label || ''),
        `双源补齐 → Supabase ${m.toSupabase} / D1 ${m.toD1}${m.error ? ' · ' + m.error : ''}`);
    }
  } catch { /* 响应非 JSON 时不补齐，不影响主流程 */ }
  return res;
});
netlocRoutes.delete('/domains/:fqdn', async (c) => {
  const u = c.get('user');
  const fqdn = decodeURIComponent(c.req.param('fqdn')).toLowerCase();
  if (!isSuffix(fqdn)) return fail(c, '仅支持释放 .' + SUFFIX + ' 域名');
  const row: any = await c.env.DB.prepare('SELECT * FROM subdomains WHERE fqdn = ?').bind(fqdn).first().catch(() => null);
  if (!row) return fail(c, '域名不存在', 404);
  if (Number(row.user_id) !== Number(u.id)) return fail(c, '无权操作该域名', 403);
  const res: any = await deleteDomainCore(c, u, Number(row.id));
  const m = await mirrorSubdomains(c);
  await audit(c, u.id, 'netloc.domain.release', fqdn, `双源对齐 ${m.ok ? '完成' : m.error}`);
  return res;
});

/* ── F. DNS 记录：按 fqdn 适配到网页端同一张 dns_records 表 ───────
   不挂 recordsRoutes 子应用：Hono 的 route('/', sub) 会把后面所有
   /domains/:fqdn/records 整条吞成 404。这里按 fqdn 换成 subdomain_id
   后直接写同一张表，字段与网页端 / 开放 API 逐字一致，不另写旁路。 */
/** Netloc 前端只知道域名：核验归属 + 按当前主源取 domain 行。 */
async function ownedDomain(c: any, fqdn: string): Promise<any | null> {
  const u = c.get('user');
  const { cfg, db } = await storeEnv(c);
  const table = db.backend === 'supabase' ? qualifiedTable(cfg, 'subdomains') : 'subdomains';
  const d: any = await db.db.prepare('SELECT * FROM ' + table + ' WHERE fqdn = ?')
    .bind(fqdn).first().catch(() => null);
  if (!d || Number(d.user_id) !== Number(u.id)) return null;
  /* dns_records 是否迁到 Supabase 由「数据存储」按表决定，不能沿用 subdomains
     的后端；否则迁移后记录会写进错的库，列表却从另一库读，表现为「加不进」。 */
  const rdb = dbForTable(c.env, cfg, 'dns_records');
  const recTable = rdb.backend === 'supabase' ? qualifiedTable(cfg, 'dns_records') : 'dns_records';
  return { d, cfg, db, table, rdb, recTable };
}

/** 按 fqdn 的记录适配：Netloc 前端只知道域名，这里换成 domain_id 后
 *  仍落到同一张 dns_records 表，字段与网页端逐字一致。 */
netlocRoutes.get('/domains/:fqdn/records', async (c) => {
  const fqdn = decodeURIComponent(c.req.param('fqdn')).toLowerCase();
  if (!isSuffix(fqdn)) return fail(c, '仅支持 .' + SUFFIX + ' 域名');
  const o = await ownedDomain(c, fqdn);
  if (!o) return fail(c, '域名不存在或无权查看', 404);
  const { results } = await o.rdb.db.prepare(
    'SELECT id, type, host, name, content, ttl, priority FROM ' + o.recTable + ' WHERE subdomain_id = ? ORDER BY id'
  ).bind(o.d.id).all().catch(() => ({ results: [] }));
  return ok(c, { records: results || [], storage: o.rdb.backend, dnsApplied: false,
    dnsNote: '记录保存在 Noxc 的 dns_records 表；nloc.im 权威 DNS 由 Spaceship 托管，尚未接入写入通道。' });
});
netlocRoutes.post('/domains/:fqdn/records', async (c) => {
  const fqdn = decodeURIComponent(c.req.param('fqdn')).toLowerCase();
  if (!isSuffix(fqdn)) return fail(c, '仅支持 .' + SUFFIX + ' 域名');
  const o = await ownedDomain(c, fqdn);
  if (!o) return fail(c, '域名不存在或无权操作', 404);
  const b: any = await c.req.json().catch(() => ({}));
  const type = String(b.type || '').toUpperCase();
  const value = String(b.value ?? b.content ?? '').trim();
  const ttl = Number(b.ttl || 3600);
  if (!Object.keys(RECORD_TYPES).includes(type)) return fail(c, '不支持的记录类型');
  if (!value || value.length > 1000) return fail(c, '记录值不能为空或过长');
  if (!TTL_CHOICES.some((x) => x.value === ttl)) return fail(c, 'TTL 取值不合法');
  const host = String(b.name || '@');
  const name = host === '@' ? fqdn : host + '.' + fqdn;
  const ts = Date.now();
  await o.rdb.db.prepare(
    `INSERT INTO ` + o.recTable + `
     (subdomain_id, cf_record_id, type, host, name, content, ttl, proxied, priority,
      verify_lock, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`
  ).bind(o.d.id, '', type, host, name, value, ttl, 0,
    b.priority == null ? null : Number(b.priority), 0, ts, ts).run();
  await audit(c, c.get('user').id, 'netloc.record.add', fqdn, type);
  /* 如实回告：目前只写站内 dns_records 镜像，没有推到 Spaceship 权威 DNS。
     前端据此显示提示，不把「存进表」冒充成「解析已生效」。 */
  return ok(c, { added: type, storage: o.rdb.backend, dnsApplied: false,
    dnsNote: '记录已保存，但 nloc.im 权威 DNS 由 Spaceship 托管，尚未接入写入通道，公网解析暂不生效。' });
});
netlocRoutes.delete('/domains/:fqdn/records/:id', async (c) => {
  const fqdn = decodeURIComponent(c.req.param('fqdn')).toLowerCase();
  if (!isSuffix(fqdn)) return fail(c, '仅支持 .' + SUFFIX + ' 域名');
  const o = await ownedDomain(c, fqdn);
  if (!o) return fail(c, '域名不存在或无权操作', 404);
  await o.db.db.prepare('DELETE FROM dns_records WHERE id = ? AND subdomain_id = ?')
    .bind(Number(c.req.param('id')), o.d.id).run();
  return ok(c, { deleted: true });
});

/* ── G. 公共 WHOIS（只读，脱敏） ────────────────────────────────── */
netlocRoutes.get('/whois', async (c) => {
  const fqdn = String(c.req.query('domain') || '').toLowerCase().replace(/\.$/, '');
  if (!isSuffix(fqdn)) return fail(c, '仅支持查询 .' + SUFFIX + ' 域名');
  const { cfg, db } = await storeEnv(c);
  const table = db.backend === 'supabase' ? qualifiedTable(cfg, 'subdomains') : 'subdomains';
  const d: any = await db.db.prepare(
    'SELECT d.fqdn, d.status, d.created_at, u.email FROM ' + table +
    ' d LEFT JOIN users u ON u.id = d.user_id WHERE d.fqdn = ?'
  ).bind(fqdn).first().catch(() => null);
  if (!d) return ok(c, { domain: fqdn, available: true, registered: false });
  return ok(c, { domain: fqdn, available: false, registered: true,
    status: String(d.status), holder: maskHolder(String(d.email || '')), created_at: Number(d.created_at) });
});

/* ── H. 转移：用 Noxc 账号登录 Netloc 后，直接把名下域名交给 Netloc ──
    站长口径：「在 noxc 登录 netloc 就可以把 noxc 的域名转移到 netloc」。
    所以不再要求手填 fqdn 走预览三步：登录后先列全部可转移域名，勾选即转移；
    从 Noxc 域名详情页带 fqdn 跳来时，登录完自动执行该域名。 */
netlocRoutes.get('/transfer/preview', async (c) => {
  const u = c.get('user');
  const fqdn = String(c.req.query('fqdn') || '').toLowerCase().replace(/\.$/, '');
  if (!isSuffix(fqdn)) return ok(c, { eligible: false, reason: '仅支持转移 .' + SUFFIX + ' 域名' });
  const owned = (await ownedNlocDomains(c, u)).find((d: any) => String(d.fqdn) === fqdn);
  if (!owned) return ok(c, { eligible: false, reason: '当前 Noxc 账号下查不到该域名' });
  const moved = await transferredSet(c.env, u.id);
  return ok(c, { eligible: true, fqdn, transferred: moved.has(fqdn),
    noxcAccount: String(u.email || ''),
    note: '数据仍存于本站 D1 / Supabase，转移是把管理权交给 Netloc，不搬库、不需要释放原域名' });
});
/** 登录后自动列出可转移清单：不用手输域名，也不信任前端报上来的列表。 */
netlocRoutes.get('/transfer/candidates', async (c) => {
  const u = c.get('user');
  const moved = await transferredSet(c.env, u.id);
  const items = (await ownedNlocDomains(c, u)).map((d: any) => ({
    fqdn: String(d.fqdn), status: String(d.status), created_at: Number(d.created_at),
    transferred: moved.has(String(d.fqdn)),
  }));
  return ok(c, { items, account: String(u.email || ''),
    note: '用 Noxc 账号登录后即可转移；数据不搬库，转移后由 Netloc 管理。' });
});
netlocRoutes.post('/transfer', async (c) => {
  const u = c.get('user');
  const b: any = await c.req.json().catch(() => ({}));
  /* 兼容单个 fqdn 与批量 fqdns；从 Noxc 跳来时前端只带一个。 */
  const raw: string[] = Array.isArray(b.fqdns) ? b.fqdns.map((x: any) => String(x))
    : [String(b.fqdn || '')];
  const wanted = [...new Set(raw.map((x) => x.toLowerCase().replace(/\.$/, '')).filter(Boolean))].slice(0, 50);
  if (!wanted.length) return fail(c, '请选择要转移的域名');
  if (wanted.some((f) => !isSuffix(f))) return fail(c, '仅支持转移 .' + SUFFIX + ' 域名');
  /* 每次执行都重新从库里核验归属，绝不信任前端预览结论或传来的列表 */
  const owned = await ownedNlocDomains(c, u);
  const byFqdn = new Map(owned.map((d: any) => [String(d.fqdn), d]));
  const accepted: string[] = [], skipped: string[] = [];
  for (const f of wanted) byFqdn.has(f) ? accepted.push(f) : skipped.push(f);
  if (!accepted.length) return fail(c, '当前 Noxc 账号下查不到这些域名，无法转移');
  await ensureTransferTable(c.env);
  const ts = Date.now();
  for (const f of accepted) {
    await c.env.DB.prepare(
      'INSERT INTO netloc_transfers(fqdn, user_id, transferred_at) VALUES(?,?,?) ON CONFLICT(fqdn) DO NOTHING'
    ).bind(f, u.id, ts).run();
  }
  await audit(c, u.id, 'netloc.transfer', accepted.join(','),
    `管理权移交 Netloc（${accepted.length} 个）；数据仍在 D1 / Supabase 双源`);
  return ok(c, { transferred: accepted, skipped, storage: 'noxc d1 + supabase',
    note: '已在 Netloc 控制台可见并由 Netloc 管理；数据不搬库，不需要回 Noxc 释放原域名' });
});

/* ── I. 后台配置：全部写本站 settings，不碰环境变量 ─────────────── */
netlocRoutes.get('/admin/settings', async (c) => {
  const u = c.get('user');
  if (u.role !== 'admin') return fail(c, '需要管理员权限', 403);
  const cfg = await netlocConfig(c.env);
  return ok(c, { settings: {
    netloc_brand: cfg.netloc_brand, netloc_enabled: cfg.netloc_enabled,
    netloc_site: cfg.netloc_site, netloc_client_id: cfg.netloc_client_id,
    netloc_client_secret: cfg.netloc_client_secret ? '已配置' : '',
    netloc_redirect_uris: cfg.netloc_redirect_uris,
  } });
});
netlocRoutes.post('/admin/settings', async (c) => {
  const u = c.get('user');
  if (u.role !== 'admin') return fail(c, '需要管理员权限', 403);
  const b: any = await c.req.json().catch(() => ({}));
  const allowed: Record<string, (v: string) => boolean> = {
    netloc_brand: (v) => v.length <= 40,
    netloc_enabled: (v) => ['0','1','true','false','on','off'].includes(v.toLowerCase()),
    netloc_site: (v) => /^https:\/\/[a-z0-9.-]+$/i.test(v),
    netloc_client_id: (v) => v.length <= 120,
    netloc_client_secret: (v) => v.length <= 200,
    netloc_redirect_uris: (v) => v.split(/[,\n]/).every((x) => /^https:\/\/[a-z0-9.-]+(\/.*)?$/i.test(x.trim())),
  };
  for (const [k, check] of Object.entries(allowed)) {
    if (b[k] === undefined || b[k] === '已配置') continue;
    const v = String(b[k]).trim();
    if (v === 'clear') { await c.env.DB.prepare('DELETE FROM settings WHERE key = ?').bind(k).run(); continue; }
    if (!check(v)) return fail(c, k + ' 格式不正确');
    await c.env.DB.prepare(
      'INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value'
    ).bind(k, v).run();
  }
  invalidateSettings();
  const appReady = await ensureNetlocOAuthApp(c.env, await netlocConfig(c.env));
  await audit(c, u.id, 'netloc.settings', 'settings', '在后台更新 Netloc 互联配置（未使用环境变量）');
  return ok(c, { saved: true, oauthAppRegistered: appReady, note: '配置已写入本站 settings，Netloc 无需任何环境变量' });
});

/* ── J. 网页管理员入口：站点设置里的「Netloc 互联」卡 ─────────────
   与 I 段共用 netlocConfig / SETTING_KEYS / 校验，只把鉴权换成
   /api/admin/* 的 requireAdmin（session cookie），避免管理员为了填
   配置先去 Netloc 走一遍 OAuth。 */
export const netlocAdminRoutes = new Hono();

netlocAdminRoutes.get('/settings', async (c) => {
  const cfg = await netlocConfig(c.env);
  return ok(c, { settings: {
    netloc_brand: cfg.netloc_brand, netloc_enabled: cfg.netloc_enabled,
    netloc_site: cfg.netloc_site, netloc_client_id: cfg.netloc_client_id,
    netloc_client_secret: cfg.netloc_client_secret ? '已配置' : '',
    netloc_redirect_uris: cfg.netloc_redirect_uris,
  }, defaults: DEFAULTS });
});

netlocAdminRoutes.post('/settings', async (c) => {
  const b: any = await c.req.json().catch(() => ({}));
  const allowed: Record<string, (v: string) => boolean> = {
    netloc_brand: (v) => v.length <= 40,
    netloc_enabled: (v) => ['0','1','true','false','on','off'].includes(v.toLowerCase()),
    netloc_site: (v) => /^https:\/\/[a-z0-9.-]+$/i.test(v),
    netloc_client_id: (v) => v.length <= 120,
    netloc_client_secret: (v) => v.length <= 200,
    netloc_redirect_uris: (v) => v.split(/[,\n]/).every((x) => /^https:\/\/[a-z0-9.-]+(\/.*)?$/i.test(x.trim())),
  };
  for (const [k, check] of Object.entries(allowed)) {
    if (b[k] === undefined || b[k] === '已配置') continue;
    const v = String(b[k]).trim();
    if (v === 'clear') { await c.env.DB.prepare('DELETE FROM settings WHERE key = ?').bind(k).run(); continue; }
    if (!check(v)) return fail(c, k + ' 格式不正确');
    await c.env.DB.prepare(
      'INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value'
    ).bind(k, v).run();
  }
  invalidateSettings();
  const appReady = await ensureNetlocOAuthApp(c.env, await netlocConfig(c.env));
  return ok(c, { saved: true, oauthAppRegistered: appReady, note: '配置已写入本站 settings，Netloc 无需任何环境变量' });
});
