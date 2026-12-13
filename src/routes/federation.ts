/**
 * 合作站接入 · 三组路由（全部**具名导入**挂 index.ts，不进 App 契约扫描）
 *
 *  A. adminFederationRoutes  /api/admin/federation —— 管理员，独立标签页专用，
 *     绝不写进 /api/admin/settings 的站点设置表单（站长明确要求）。
 *  B. federationInboundRoutes /api/federation/v1 ——「深度接入，单独开接口」：
 *     给 Zerexa 站长用**专用 token**（不是普通用户 api key）调，
 *     只看到我方挑选上架的部分后缀，代注册落到我方给对方开的无限额账户。
 *  C. userFederationRoutes   /api/federation —— 本站登录用户，申请「我方
 *     上架的 Zerexa 后缀」：proxy 模式服务端真调对方 API；link 模式只回
 *     对方注册页地址。对方端点路径可配置（其 /openapi.json 实测 403）。
 */
import { Hono } from 'hono';
import { ok, fail, now, audit } from '../lib/util.js';
import {
  fedConfig, saveFedConfig, publicFedConfig, newFedToken, verifyFedToken,
  maskToken, normBase, normRoots, FED_DEFAULT_ENDPOINTS, FED_TOKEN_PREFIX,
  listFedRoots, addFedRoots, setFedRootEnabled, removeFedRoot,
  addFedOrder, listFedOrders, fedDailyCount, federationUser,
  partnerFetch, partnerUrl, parsePartnerRoots,
  type FedConfig,
} from '../lib/federation.js';
import { createDomainCore, checkLabelFor } from './subdomains.js';
import { effectiveRootList } from '../lib/rootStore.js';
import { reservedLabelsOf } from '../lib/reserved.js';
import { defaultRoot } from '../lib/roots.js';
import { invalidateSettings } from '../lib/settingsCache.js';
import { validateLabel } from '../lib/records.js';

/* 从 Authorization / X-Federation-Token 取专用 token。 */
function extractFedToken(c: any): string {
  const auth = String(c.req.header('authorization') || '');
  if (/^Bearer\s+/i.test(auth)) return auth.replace(/^Bearer\s+/i, '').trim();
  return String(c.req.header('x-federation-token') || '').trim();
}

/** 只公开「我方挑选上架」的后缀；未发布的绝不出现在合作接口里。 */
async function publishedRoots(env: any, cfg: FedConfig) {
  const active = (await effectiveRootList(env)).map((r: any) => r.domain);
  return cfg.publishedRoots.filter((d) => active.includes(d));
}

/* ───────────────── A. 后台独立标签页 ─────────────────────────────── */

export const adminFederationRoutes = new Hono();

adminFederationRoutes.get('/', async (c) => {
  const cfg = await fedConfig(c.env);
  const localRoots = (await effectiveRootList(c.env)).map((r: any) => r.domain);
  const partnerRoots = await listFedRoots(c.env);
  return ok(c, {
    config: publicFedConfig(cfg),
    localRoots,
    partnerRoots,
    orders: await listFedOrders(c.env, 60),
    /* 给对方站长看的接入清单：端点 + 文档，绝不含出站凭据 */
    inboundDocs: {
      base: new URL(c.req.url).origin + '/api/federation/v1',
      endpoints: [
        { method: 'GET', path: '/me', desc: '校验 token、看账号与合作信息' },
        { method: 'GET', path: '/roots', desc: '我方上架给贵站的部分后缀' },
        { method: 'GET', path: '/check?label=&root=', desc: '查询可用性与价格' },
        { method: 'GET', path: '/domains', desc: '列出贵站代注册的域名' },
        { method: 'POST', path: '/domains', desc: '在我方代注册（无限额账户）' },
      ],
    },
    defaults: FED_DEFAULT_ENDPOINTS,
  });
});

/** 保存配置：凭据留空 = 保留旧值；publishedRoots 必须是本站生效后缀的子集。 */
adminFederationRoutes.post('/config', async (c) => {
  const u = c.get('user');
  const b: any = await c.req.json().catch(() => ({}));
  const old = await fedConfig(c.env);
  const active = (await effectiveRootList(c.env)).map((r: any) => r.domain);

  const baseUrl = b.baseUrl === undefined ? old.baseUrl : normBase(b.baseUrl);
  if (!baseUrl) return fail(c, '合作站 API 地址必须是 https:// 开头的合法地址', 400);
  const docsUrl = b.docsUrl === undefined ? old.docsUrl : normBase(b.docsUrl);
  if (b.docsUrl !== undefined && !docsUrl) return fail(c, '文档地址必须是 https:// 开头的合法地址', 400);

  const pub = b.publishedRoots === undefined ? old.publishedRoots : normRoots(b.publishedRoots);
  const bad = pub.filter((d: string) => !active.includes(d));
  if (bad.length) return fail(c, `这些后缀不是本站生效根域名：${bad.join('、')}`, 400);

  const endpoints = { ...old.endpoints };
  for (const k of Object.keys(FED_DEFAULT_ENDPOINTS) as (keyof typeof FED_DEFAULT_ENDPOINTS)[]) {
    const v = String(b?.endpoints?.[k] ?? '').trim();
    if (!v) continue;
    if (!/^\/[A-Za-z0-9_\-/.{}=?&]*$/.test(v)) return fail(c, `端点 ${k} 必须以 / 开头且只含常规路径字符`, 400);
    endpoints[k] = v.slice(0, 120);
  }

  const next: FedConfig = {
    ...old,
    enabled: b.enabled === undefined ? old.enabled : !!b.enabled,
    partnerName: b.partnerName === undefined ? old.partnerName : String(b.partnerName || '').trim().slice(0, 60) || old.partnerName,
    baseUrl, docsUrl, endpoints, publishedRoots: pub,
    mode: b.mode === 'link' ? 'link' : b.mode === 'proxy' ? 'proxy' : old.mode,
    dailyLimit: b.dailyLimit === undefined ? old.dailyLimit
      : Math.min(100, Math.max(1, Number(b.dailyLimit) || 5)),
  };
  /* 只有显式提交新值才覆盖；留空保留旧值（与站点设置的密钥口径一致） */
  if (String(b.outboundToken || '').trim()) next.outboundToken = String(b.outboundToken).trim().slice(0, 500);
  if (b.clearOutboundToken === true) next.outboundToken = '';
  await saveFedConfig(c.env, next);
  invalidateSettings();
  await audit(c, u.id, 'admin.federation.config', 'site',
    `合作站 ${next.partnerName} · ${next.enabled ? '启用' : '停用'} · 上架 ${pub.length} 个后缀 · ${next.mode} 模式`);
  return ok(c, { config: publicFedConfig(next), publishedRoots: pub });
});

/** 生成 / 轮换专用接口 token：明文回给站长复制给对方（可反复取回）。 */
adminFederationRoutes.post('/token', async (c) => {
  const u = c.get('user');
  const cfg = await fedConfig(c.env);
  cfg.inboundToken = newFedToken();
  await saveFedConfig(c.env, cfg);
  invalidateSettings();
  await audit(c, u.id, 'admin.federation.token', 'site', '轮换合作站专用接口 token');
  return ok(c, { token: cfg.inboundToken, prefix: FED_TOKEN_PREFIX, reusable: true });
});

/** 手填对方后缀（对方 /openapi.json 拿不到时也能用）。 */
adminFederationRoutes.post('/roots', async (c) => {
  const u = c.get('user');
  const b: any = await c.req.json().catch(() => ({}));
  const domains = normRoots(b.domains);
  if (!domains.length) return fail(c, '请填至少一个合法根域名，如 zerexa.example', 400);
  if (domains.some((d) => d === defaultRoot(c.env))) return fail(c, '不能把本站默认后缀登记为合作站后缀', 400);
  const cfg = await fedConfig(c.env);
  const r = await addFedRoots(c.env, domains, cfg.partnerName, 'manual');
  await audit(c, u.id, 'admin.federation.roots.add', 'site', `手填合作后缀 ${domains.join('、')}`);
  return ok(c, { ...r, items: await listFedRoots(c.env) });
});

adminFederationRoutes.post('/roots/toggle', async (c) => {
  const u = c.get('user');
  const b: any = await c.req.json().catch(() => ({}));
  const domain = normRoots([b.domain])[0];
  if (!domain) return fail(c, '域名不合法', 400);
  const on = !!b.enabled;
  await setFedRootEnabled(c.env, domain, on);
  await audit(c, u.id, 'admin.federation.roots.toggle', domain, on ? '上架到本站注册页' : '从本站注册页下架');
  return ok(c, { domain, enabled: on });
});

adminFederationRoutes.post('/roots/remove', async (c) => {
  const u = c.get('user');
  const b: any = await c.req.json().catch(() => ({}));
  const domain = normRoots([b.domain])[0];
  if (!domain) return fail(c, '域名不合法', 400);
  await removeFedRoot(c.env, domain);
  await audit(c, u.id, 'admin.federation.roots.remove', domain, '移除合作后缀');
  return ok(c, { removed: true });
});

/** 从对方接口拉后缀：真发请求，失败如实回 HTTP 状态，不编造。 */
adminFederationRoutes.post('/sync', async (c) => {
  const u = c.get('user');
  const cfg = await fedConfig(c.env);
  const res = await partnerFetch(cfg, 'roots');
  const roots = parsePartnerRoots(res.json);
  if (!res.ok || !roots.length) {
    return ok(c, {
      synced: 0, httpStatus: res.httpStatus, url: res.url,
      error: res.error || '', text: res.text,
      message: res.ok
        ? '对方接口返回了 JSON，但没解析出后缀列表；可在下方手填，或校正「后缀列表端点」'
        : `对方接口返回 HTTP ${res.httpStatus || '连接失败'}，未同步（按「测试连接」看详情）`,
    });
  }
  const r = await addFedRoots(c.env, roots, cfg.partnerName, 'sync');
  await audit(c, u.id, 'admin.federation.roots.sync', 'site', `同步 ${r.added} 个合作后缀 · HTTP ${res.httpStatus}`);
  return ok(c, { synced: r.added, httpStatus: res.httpStatus, url: res.url,
    items: await listFedRoots(c.env) });
});

/** 连通性测试：真调对方 openapi 端点，如实回状态码 / 错误。 */
adminFederationRoutes.post('/test', async (c) => {
  const cfg = await fedConfig(c.env);
  const res = await partnerFetch(cfg, 'openapi');
  return ok(c, {
    reachable: res.ok, httpStatus: res.httpStatus, url: res.url,
    jsonKeys: res.json && typeof res.json === 'object' ? Object.keys(res.json).slice(0, 12) : [],
    text: res.text, error: res.error || '',
    message: res.ok
      ? '对方接口可达；若返回的是策略拒绝页仍需按 /openapi.json 校正端点'
      : `不可达：HTTP ${res.httpStatus || 0}${res.error ? ' · ' + res.error : ''}。对方 WAF 可能只放行其合作服务器 IP，本站端点路径仍可在下方手填`,
  });
});

adminFederationRoutes.get('/orders', async (c) => ok(c, { items: await listFedOrders(c.env, 200) }));

/* ───────────────── B. 单独开的深度接入接口 ───────────────────────── */

export const federationInboundRoutes = new Hono();

federationInboundRoutes.use('*', async (c, next) => {
  if (!(await verifyFedToken(c.env, extractFedToken(c)))) {
    return fail(c, '合作站接口 token 无效或未启用', 401, { needFederationToken: true });
  }
  await next();
});

federationInboundRoutes.get('/me', async (c) => {
  const cfg = await fedConfig(c.env);
  return ok(c, {
    site: cfg.partnerName ? new URL(c.req.url).host : '',
    partnerName: cfg.partnerName,
    docsUrl: cfg.docsUrl,
    mode: cfg.mode,
    publishedRoots: await publishedRoots(c.env, cfg),
    unlimitedAccount: true,
    apiVersion: 'noxc-federation/v1',
  });
});

federationInboundRoutes.get('/roots', async (c) => {
  const cfg = await fedConfig(c.env);
  if (!cfg.enabled) return fail(c, '合作接入未启用', 403);
  return ok(c, { default: defaultRoot(c.env), roots: await publishedRoots(c.env, cfg) });
});

federationInboundRoutes.get('/check', async (c) => {
  const cfg = await fedConfig(c.env);
  if (!cfg.enabled) return fail(c, '合作接入未启用', 403);
  const root = String(c.req.query('root') || defaultRoot(c.env)).toLowerCase().replace(/\.+$/, '');
  if (!(await publishedRoots(c.env, cfg)).includes(root))
    return fail(c, `根域名 ${root} 未上架给合作站`, 403, { root });
  const u = await federationUser(c.env);
  const data = await checkLabelFor(c, u, c.req.query('label'), root, '');
  return ok(c, { ...data, via: 'federation' });
});

federationInboundRoutes.get('/domains', async (c) => {
  const cfg = await fedConfig(c.env);
  if (!cfg.enabled) return fail(c, '合作接入未启用', 403);
  const u = await federationUser(c.env);
  const { results } = await c.env.DB.prepare(
    `SELECT id, fqdn, label, root_domain, status, note, created_at
     FROM subdomains WHERE user_id = ? ORDER BY created_at DESC LIMIT 200`
  ).bind(u.id).all();
  return ok(c, { items: results || [] });
});

federationInboundRoutes.post('/domains', async (c) => {
  const cfg = await fedConfig(c.env);
  if (!cfg.enabled) return fail(c, '合作接入未启用', 403);
  const b: any = await c.req.json().catch(() => ({}));
  const root = String(b.root || defaultRoot(c.env)).toLowerCase().replace(/\.+$/, '');
  if (!(await publishedRoots(c.env, cfg)).includes(root))
    return fail(c, `根域名 ${root} 未上架给合作站`, 403, { root });
  const v = validateLabel(b.label);
  if (!v.ok) return fail(c, v.error);
  /* 合作通道不代抢系统保留名：与网页普通用户同一份名单 */
  if ((await reservedLabelsOf(c.env)).has(v.label))
    return fail(c, `名称 ${v.label} 为系统保留，不能通过合作接口注册`, 409, { reserved: true });
  const u = await federationUser(c.env);
  const r = await createDomainCore(c, u, {
    label: b.label, root, note: String(b.note || '').slice(0, 200),
  }, { source: 'federation', skipCaptcha: true });
  const data: any = await r.json().catch(() => ({}));
  if (!data.success) return r;
  await addFedOrder(c.env, {
    direction: 'inbound', fqdn: data.fqdn, label: v.label, root,
    userId: u.id, status: 'ok', remoteRef: String(b.remoteRef || '').slice(0, 200),
    message: '合作站代注册',
  });
  return ok(c, { ...data, via: 'federation' });
});

/* ───────────────── C. 本站用户申请「上架的 Zerexa 后缀」 ───────────── */

export const userFederationRoutes = new Hono();

userFederationRoutes.get('/mine', async (c) => {
  const u = c.get('user');
  const all = await listFedOrders(c.env, 200);
  return ok(c, { items: all.filter((o) => o.direction === 'outbound' && o.userId === u.id) });
});

/** 只把合作后缀挂到 /api/config，普通 rootDomains 一个都不动。 */
export async function federationPublicConfig(env: any) {
  try {
    const cfg = await fedConfig(env);
    if (!cfg.enabled) return { federationRoots: [], federationName: '', federationDocs: '', federationMode: 'proxy' };
    const roots = await listFedRoots(env, true);
    return {
      federationRoots: roots.map((r) => r.domain),
      federationName: cfg.partnerName,
      federationDocs: cfg.docsUrl,
      federationMode: cfg.mode,
    };
  } catch {
    return { federationRoots: [], federationName: '', federationDocs: '', federationMode: 'proxy' };
  }
}

userFederationRoutes.post('/apply', async (c) => {
  const u = c.get('user');
  const b: any = await c.req.json().catch(() => ({}));
  const cfg = await fedConfig(c.env);
  if (!cfg.enabled) return fail(c, '合作站接入尚未启用', 403);
  const root = String(b.root || '').toLowerCase().replace(/\.+$/, '');
  const enabledRoots = (await listFedRoots(c.env, true)).map((r) => r.domain);
  if (!enabledRoots.includes(root)) return fail(c, `合作后缀 ${root} 未上架`, 403, { root });
  const v = validateLabel(b.label);
  if (!v.ok) return fail(c, v.error);
  const fqdn = `${v.label}.${root}`;

  const dup: any = await c.env.DB.prepare(
    `SELECT id FROM federation_orders WHERE fqdn = ? AND direction = 'outbound' AND status <> 'failed' LIMIT 1`
  ).bind(fqdn).first().catch(() => null);
  if (dup) return fail(c, `${fqdn} 已经通过合作通道登记过了`, 409, { duplicate: true });
  if ((await fedDailyCount(c.env, u.id)) >= cfg.dailyLimit)
    return fail(c, `每天最多通过合作站申请 ${cfg.dailyLimit} 个域名，明天再来`, 429, { dailyLimited: true });

  if (cfg.mode === 'link') {
    const url = partnerUrl(cfg, 'registerPage', { label: v.label, root });
    await addFedOrder(c.env, { direction: 'outbound', fqdn, label: v.label, root,
      userId: u.id, status: 'redirect', message: '跳转对方注册页' });
    await audit(c, u.id, 'federation.apply', fqdn, `跳转 ${cfg.partnerName} 注册页`);
    return ok(c, { fqdn, status: 'redirect', redirectUrl: url, via: 'federation' });
  }

  /* proxy：服务端拿「对方给我方开的无限额账户」真调对方注册接口。
     只认 HTTP + 业务码双通过；失败不写成功、不假装已开通。 */
  const res = await partnerFetch(cfg, 'register', {
    method: 'POST',
    body: JSON.stringify({ label: v.label, root, note: String(b.note || '').slice(0, 200),
      fqdn, source: 'federation', site: new URL(c.req.url).origin }),
  }, { label: v.label, root });
  if (!res.ok || !res.bizOk) {
    await addFedOrder(c.env, { direction: 'outbound', fqdn, label: v.label, root,
      userId: u.id, status: 'failed', message: `HTTP ${res.httpStatus} ${res.text.slice(0, 200)}` });
    return fail(c, res.ok
      ? `合作站返回业务失败：${String(res.json?.error || res.json?.message || res.text).slice(0, 160)}`
      : `合作站注册接口不可达（HTTP ${res.httpStatus || 0}${res.error ? ' · ' + res.error : ''}）；未在本站登记域名，可稍后重试或让站长改用跳转模式`,
      502, { partnerHttpStatus: res.httpStatus, partnerUrl: res.url });
  }
  const remoteRef = String(res.json?.id ?? res.json?.data?.id ?? res.json?.orderId ?? '').slice(0, 200);
  await addFedOrder(c.env, { direction: 'outbound', fqdn, label: v.label, root,
    userId: u.id, status: 'ok', remoteRef, message: `${cfg.partnerName} 注册成功` });
  await audit(c, u.id, 'federation.apply', fqdn,
    `${cfg.partnerName} 代注册成功 · HTTP ${res.httpStatus}${remoteRef ? ' · 对方单号 ' + remoteRef : ''}`);
  /* 域名实际由对方站托管，不写进本站 subdomains / DNS，避免指向错误 Zone。 */
  return ok(c, {
    fqdn, status: 'approved', approvalSource: 'federation', aiReviewed: false,
    aiReason: '', aiModel: '', aiElapsedMs: 0, aiSkipText: '', aiQueued: false,
    aiAttempts: [], cost: 0, pay: 0, points: 0,
    federation: true, partnerName: cfg.partnerName, docsUrl: cfg.docsUrl,
    remoteRef, partnerHttpStatus: res.httpStatus,
    message: `${fqdn} 已在 ${cfg.partnerName} 注册，解析由对方站管理`,
  });
});
