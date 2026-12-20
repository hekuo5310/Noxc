/**
 * 方向 B · 乐子Domain（feok.uk）合作方 API v2 客户端 · 单一真源
 *
 * 契约来源：站长提供的《合作方 API（方向 B）接入文档》partner-api.md
 * （2026-12-20），逐字收录于 docs-src/partner-lezidomains.md。
 *
 * 方向对照（两套密钥、两套链路互不通用）：
 *   · 方向 A：本站调 nic.fj.kg 的 /api/noxc/* 上架 fj.kg / awa.bz（partnerApi.ts）
 *   · 方向 B：本站以 partnerId=lezidomains 调 feok.uk 的 /api/partner/v1/*
 *            在对方根域名下注册子域名并改 NS 委派（本文件）
 *   · 另有「合作方调本站」的服务端实现 routes/partner.ts，是协议 v2 的参考实现，
 *     与本客户端方向相反，勿混用。
 *
 * ★ 凭据安全：key 由乐子Domain 后台生成、单独提供，只能放本站服务端环境变量
 *   FEOK_PARTNER_KEY；库里不存明文、不进源码 / 提交信息 / 日志 / 浏览器 /
 *   /api/config。管理端只回掩码。本文件不含任何真实 key 字面量。
 *
 * ★ 失败统一 { success:false, message, "<标志>":true }，无 code 字段；
 *   本客户端把标志归一化成 flags[]，再映射为中文可操作提示。
 */
import { now } from './util.js';

export const PARTNER_V2_DEFAULT_BASE = 'https://feok.uk/api/partner/v1';
export const PARTNER_V2_PARTNER_ID = 'lezidomains';
export const PARTNER_V2_KEY_RE = /^nk_[0-9a-f]{64}$/;

/** 文档的六条接口；GET/POST 共用路径，method 在调用处显式给出 */
export const PARTNER_V2_ENDPOINTS = {
  roots: '/roots',
  check: '/check',
  domains: '/domains',
  nameservers: '/nameservers',
} as const;

/** 文档「错误标志」全量，按布尔标志出现在响应体里 */
export const PARTNER_V2_FLAGS = [
  'needApiKey', 'partnerKeyMismatch', 'partnerDisabled', 'rootApplyPaused',
  'reserved', 'discountInvalid', 'domainNotFound', 'notPartnerDomain',
  'domainSuspended', 'nsInvalid', 'nsUpstreamFailed',
] as const;
export type PartnerV2Flag = typeof PARTNER_V2_FLAGS[number];

/** 标志 → 中文可操作提示（不包装成一句「合作方失败」） */
export const PARTNER_V2_FLAG_MESSAGES: Record<PartnerV2Flag, string> = {
  needApiKey: '未带合作方 key（needApiKey）',
  partnerKeyMismatch: 'key 无效或已撤销（partnerKeyMismatch）',
  partnerDisabled: '对方合作方 API 总开关未开（partnerDisabled）',
  rootApplyPaused: '该后缀申请已暂停（rootApplyPaused）',
  reserved: '该名称是保留名（reserved）',
  discountInvalid: '对方不支持优惠码（discountInvalid）',
  domainNotFound: '域名不存在（domainNotFound）',
  notPartnerDomain: '不是本合作方名下域名（notPartnerDomain）',
  domainSuspended: '域名已暂停（domainSuspended）',
  nsInvalid: 'NS 参数非法，旧委派保持不变（nsInvalid）',
  nsUpstreamFailed: '上游写 NS 失败，旧委派原样保留（nsUpstreamFailed）',
};

export interface PartnerV2Cfg {
  enabled: boolean;
  baseUrl: string;
  apiKey: string;
  partnerId: string;
  timeoutMs: number;
}

/** 只从 Worker 环境变量读；没配就是关闭，绝不回落到任何源码常量 */
export function loadPartnerV2Config(env: any): PartnerV2Cfg {
  const rawBase = String(env?.FEOK_PARTNER_BASE || '').trim().replace(/\/+$/, '');
  const rawKey = String(env?.FEOK_PARTNER_KEY || '').trim();
  const enabled = String(env?.FEOK_PARTNER_ENABLED || '') === '1' && PARTNER_V2_KEY_RE.test(rawKey);
  return {
    enabled,
    baseUrl: rawBase || PARTNER_V2_DEFAULT_BASE,
    apiKey: PARTNER_V2_KEY_RE.test(rawKey) ? rawKey : '',
    partnerId: String(env?.FEOK_PARTNER_ID || PARTNER_V2_PARTNER_ID).trim() || PARTNER_V2_PARTNER_ID,
    timeoutMs: 12000,
  };
}

export function validatePartnerV2Base(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:') return '方向 B 接口地址必须是 HTTPS';
    if (!u.hostname.includes('.')) return '方向 B 接口地址不合法';
    return null;
  } catch { return '方向 B 接口地址不合法'; }
}

/** 管理端可见状态：永不回明文 key */
export function partnerV2Status(cfg: PartnerV2Cfg) {
  const hasBase = !validatePartnerV2Base(cfg.baseUrl);
  const ready = cfg.enabled && hasBase && !!cfg.apiKey;
  return {
    ready,
    enabled: cfg.enabled,
    hasBase,
    hasKey: !!cfg.apiKey,
    keyMasked: cfg.apiKey ? cfg.apiKey.slice(0, 3) + '••••••••' + cfg.apiKey.slice(-4) : '',
    baseUrl: cfg.baseUrl,
    partnerId: cfg.partnerId,
    endpoints: [
      'GET  /roots', 'GET  /check?label=&root=', 'POST /domains', 'GET  /domains',
      'GET  /nameservers?fqdn=', 'POST /nameservers',
    ],
    missing: [
      !cfg.enabled && '总开关未开（FEOK_PARTNER_ENABLED=1 且 key 格式需为 nk_ + 64 位十六进制）',
      !hasBase && '接口地址未配或不合法',
      !cfg.apiKey && 'FEOK_PARTNER_KEY 未配或格式不对',
    ].filter(Boolean) as string[],
  };
}

export interface PartnerV2Result {
  ok: boolean;
  status: number;
  data: any;
  flags: PartnerV2Flag[];
  message: string;
}

function qs(params: Record<string, string | undefined>): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) q.set(k, v);
  const s = q.toString();
  return s ? '?' + s : '';
}

/** 唯一出网点：Bearer 只在这里拼，key 不出 Worker */
export async function partnerV2Call(
  cfg: PartnerV2Cfg,
  method: 'GET' | 'POST',
  path: string,
  opts: { query?: Record<string, string | undefined>; body?: any } = {},
): Promise<PartnerV2Result> {
  if (!cfg.enabled) {
    return { ok: false, status: 0, data: null, flags: [], message: '方向 B 合作接入未启用' };
  }
  const url = cfg.baseUrl.replace(/\/+$/, '') + (path.startsWith('/') ? path : '/' + path) + qs(opts.query || {});
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), cfg.timeoutMs);
  try {
    const res = await fetch(url, {
      method,
      headers: {
        'Authorization': `Bearer ${cfg.apiKey}`,
        'Accept': 'application/json',
        ...(opts.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(opts.body !== undefined ? { body: JSON.stringify(opts.body) } : {}),
      signal: controller.signal,
    });
    let data: any = null;
    try { data = await res.json(); } catch { data = null; }
    const flags = PARTNER_V2_FLAGS.filter((f) => data?.[f] === true);
    const message = String(data?.message || (res.ok ? '' : `HTTP ${res.status}`)).slice(0, 200);
    return { ok: res.ok && data?.success !== false, status: res.status, data, flags, message };
  } catch (e: any) {
    /* 文档：超时后先 GET /domains 对账再重试，绝不盲目重发注册 */
    return {
      ok: false, status: 0, data: null, flags: [],
      message: `合作方接口连接失败或超时：${String(e?.message || e).slice(0, 120)}；请先 GET /domains 对账再重试`,
    };
  } finally {
    clearTimeout(timer);
  }
}

/** 失败文案：优先文档标志，再 HTTP 状态与 409 同名重复口径 */
export function partnerV2ErrorMessage(r: PartnerV2Result): string {
  if (r.ok) return '';
  if (r.flags.length) return r.flags.map((f) => PARTNER_V2_FLAG_MESSAGES[f]).join('；');
  if (r.status === 409) return '同名域名已存在（409）：不会重复占用配额，请先 GET /domains 对账';
  if (r.status === 401) return '未带或无效 key（401）';
  if (r.status === 403) return 'key 无效 / 已撤销 / 总开关未开（403）';
  if (r.status === 502) return '上游失败（502）：旧委派原样保留';
  return r.message || '方向 B 合作方接口失败';
}

/** NS 整体替换语义：本地先按文档 2–10 台校验，非法不发出请求 */
export function cleanPartnerV2Nameservers(raw: unknown): string[] {
  const arr = Array.isArray(raw) ? raw : [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const x of arr) {
    const n = String(x || '').trim().toLowerCase().replace(/\.$/, '');
    if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(n)) continue;
    if (/^\d+(?:\.\d+){3}$/.test(n)) continue; /* 纯 IPv4 不是 NS 主机名 */
    if (seen.has(n)) continue;
    seen.add(n);
    out.push(n);
    if (out.length >= 10) break;
  }
  return out;
}

/* ── 六条接口的具名封装（文档口径，不新增端点） ───────────────────────── */
export const partnerV2Api = {
  roots: (cfg: PartnerV2Cfg) => partnerV2Call(cfg, 'GET', PARTNER_V2_ENDPOINTS.roots),
  check: (cfg: PartnerV2Cfg, label: string, root: string) =>
    partnerV2Call(cfg, 'GET', PARTNER_V2_ENDPOINTS.check, { query: { label, root } }),
  listDomains: (cfg: PartnerV2Cfg) => partnerV2Call(cfg, 'GET', PARTNER_V2_ENDPOINTS.domains),
  createDomain: (cfg: PartnerV2Cfg, body: { label: string; root?: string; note?: string }) =>
    partnerV2Call(cfg, 'POST', PARTNER_V2_ENDPOINTS.domains, { body }),
  getNameservers: (cfg: PartnerV2Cfg, fqdn: string) =>
    partnerV2Call(cfg, 'GET', PARTNER_V2_ENDPOINTS.nameservers, { query: { fqdn } }),
  setNameservers: (cfg: PartnerV2Cfg, fqdn: string, nameservers: string[]) =>
    partnerV2Call(cfg, 'POST', PARTNER_V2_ENDPOINTS.nameservers, { body: { fqdn, nameservers } }),
};

/** 联调：只发只读 GET /roots，不建号、不扣款；结果不写库、不缓存 */
export async function partnerV2Test(cfg: PartnerV2Cfg) {
  if (!cfg.enabled) return { ok: false, message: '请先启用方向 B 总开关并配置 FEOK_PARTNER_KEY' };
  const err = validatePartnerV2Base(cfg.baseUrl);
  if (err) return { ok: false, message: err };
  const r = await partnerV2Api.roots(cfg);
  const at = now();
  return {
    ok: r.ok,
    at,
    message: r.ok
      ? `连通成功：${cfg.baseUrl} · Bearer 有效 · partnerId=${cfg.partnerId} · 可注册后缀 ${String(r.data?.roots?.length ?? 0)} 个（只读，未建号）`
      : `联调失败：${partnerV2ErrorMessage(r)}`,
    roots: r.ok ? (r.data?.roots || []) : [],
    defaultRoot: r.ok ? (r.data?.default || '') : '',
  };
}
