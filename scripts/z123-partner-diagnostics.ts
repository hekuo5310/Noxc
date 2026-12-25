/**
 * Z.123 · 线上合作方通道一次性诊断（只读，不写任何业务数据）
 *
 * 站长反馈 feok 支付回调报 "registration provider request failed"，需要确认
 * 我们这边接口状态。通过 Cloudflare D1 REST 只读查询：
 *   - partner_api_config 的 enabled / 账号数 / 可见后缀（不回 token、key）
 *   - 最近 30 条 partner 注册相关审计（detail 脱敏）
 *   - 单字符禁令与免费注册开关
 * 报告写 stdout、CI Step Summary 与 ops/z123-partner-diagnostics.json（[skip ci]）。
 *
 * 纯读 + 报告覆盖写，每次部署可重复执行，幂等。
 */
import fs from 'node:fs';

const BASE = process.env.CLOUDFLARE_API_BASE || 'https://api.cloudflare.com/client/v4';
const ACCOUNT = process.env.CLOUDFLARE_ACCOUNT_ID || '';
const TOKEN = process.env.CLOUDFLARE_API_TOKEN || process.env.CF_AUTH_TOKEN || '';
const DB_NAME = process.env.D1_DATABASE_NAME || 'subdomain-hub-db';
let DB_ID = String(process.env.D1_DATABASE_ID || '').trim();
const stamp = () => new Date(Date.now() + 8 * 3600_000).toISOString().replace('T', ' ').slice(0, 19) + ' CST';

async function cf(path: string, method = 'GET', body?: any): Promise<any> {
  const r = await fetch(BASE + path, {
    method,
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await r.text();
  let json: any = {};
  try { json = JSON.parse(text); } catch { /* 非 JSON */ }
  if (!r.ok || json.success === false) {
    const msg = (json.errors || []).map((e: any) => e.message || e.code).join('; ') || `HTTP ${r.status}`;
    throw new Error(`${method} ${path} → ${msg}`);
  }
  return json.result;
}

async function query(sql: string): Promise<any[]> {
  const r = await cf(`/accounts/${ACCOUNT}/d1/database/${DB_ID}/query`, 'POST', { sql });
  return r?.[0]?.results ?? [];
}

async function resolveDb(): Promise<void> {
  if (!ACCOUNT || !TOKEN) throw new Error('缺少 CLOUDFLARE_ACCOUNT_ID 或 CLOUDFLARE_API_TOKEN');
  if (DB_ID) return;
  for (let page = 1; page <= 20; page++) {
    const list = await cf(`/accounts/${ACCOUNT}/d1/database?page=${page}&per_page=50`);
    const hit = (list || []).find((d: any) => d.name === DB_NAME);
    if (hit) { DB_ID = hit.uuid; return; }
    if (!list || list.length < 50) break;
  }
  throw new Error(`找不到 D1 数据库 ${DB_NAME}`);
}

/** 审计 detail 可能带 API key 前缀，脱敏后再输出 */
function scrub(s: unknown): string {
  return String(s ?? '').replace(/(nk_[A-Za-z0-9_\-]{0,12})[A-Za-z0-9_\-]*/g, '$1…').slice(0, 400);
}

async function pushReport(report: any): Promise<void> {
  const gh = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPOSITORY;
  if (!gh || !repo) return;
  const path = 'ops/z123-partner-diagnostics.json';
  const api = (method = 'GET', body?: any) => fetch(
    `https://api.github.com/repos/${repo}/contents/${path}` + (method === 'GET' ? `?_=${Date.now()}` : ''),
    { method, headers: { Authorization: `Bearer ${gh}`, Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json', 'User-Agent': 'noxc-z123' },
      body: body === undefined ? undefined : JSON.stringify(body) },
  );
  try {
    const cur = await api();
    const sha = cur.status === 200 ? (await cur.json()).sha : undefined;
    const put = await api('PUT', {
      message: `ops: Z.123 合作方通道诊断报告 [skip ci]`,
      content: Buffer.from(JSON.stringify(report, null, 2) + '\n').toString('base64'),
      ...(sha ? { sha } : {}),
    });
    console.log(put.status === 200 || put.status === 201 ? '✔ 诊断报告已写入 ops/' : `· 报告写入返回 ${put.status}`);
  } catch (e: any) { console.log('· 报告写入失败（不影响诊断）：' + e.message); }
}

async function main(): Promise<void> {
  await resolveDb();
  console.log(`Z.123 合作方通道诊断 · ${stamp()} · D1 ${DB_NAME} (${DB_ID})`);

  const rows = await query(`SELECT key, value FROM settings WHERE key IN
    ('partner_api_config','single_char_reg_allowed','free_register_enabled','ai_review_enabled','require_approval')`);
  const m: Record<string, string> = Object.fromEntries(rows.map((r: any) => [String(r.key), String(r.value ?? '')]));
  let cfg: any = {};
  try { cfg = JSON.parse(m.partner_api_config || '{}'); } catch { cfg = {}; }
  const accounts = Array.isArray(cfg.accounts) ? cfg.accounts : [];
  const svc = accounts.filter((a: any) => Number(a?.serviceUserId) > 0);

  const audit = await query(`SELECT action, target, detail, created_at FROM audit_log
    WHERE action IN ('subdomain.create','partner.nameservers','admin.partner.service-account','z122.ban_release')
    ORDER BY id DESC LIMIT 30`);
  const recent = audit.map((r: any) => ({
    action: String(r.action), target: String(r.target || '').slice(0, 120),
    detail: scrub(r.detail), at: Number(r.created_at || 0),
  }));
  const creates = recent.filter((r: any) => r.action === 'subdomain.create');
  const partnerCreates = creates.filter((r: any) => /合作方专用接口|API key/.test(r.detail));
  const degraded = creates.filter((r: any) => /free-ai-unavailable|AI 自动审核未生效/.test(r.detail));

  const report = {
    at: stamp(), db: DB_NAME, dbId: DB_ID,
    partnerEnabled: !!cfg.enabled,
    partnerProtocol: String(cfg.protocol || ''),
    serviceAccounts: svc.length,
    servicePartnerIds: svc.map((a: any) => String(a.partnerId || '')),
    visibleRootsConfigured: Array.isArray(cfg.roots) ? cfg.roots.length : 0,
    displayRoots: !!cfg.displayRoots,
    lastTestOk: !!cfg.lastTestOk,
    singleCharRegAllowed: m.single_char_reg_allowed === '1',
    freeRegisterEnabled: m.free_register_enabled !== '0',
    aiReviewEnabled: m.ai_review_enabled !== '0',
    aiBudgetMs: { openApi: 8000, partnerApi: 6000 },
    clientTimeoutHint: 'feok pkg/noxc/client.go HTTP timeout = 20s',
    counts: { auditSampled: recent.length, domainCreates: creates.length,
      partnerOrApiCreates: partnerCreates.length, aiDegraded: degraded.length },
    recent,
    note: '只读诊断：不含 token / API key 明文；审计 detail 的 key 前缀已脱敏。',
  };

  console.log('\n── 线上状态 ──');
  console.log(`partner.enabled=${report.partnerEnabled} · 服务账号 ${svc.length} 个（${report.servicePartnerIds.join('、')}）`);
  console.log(`单字符注册允许=${report.singleCharRegAllowed} · 免费注册=${report.freeRegisterEnabled} · AI 审核=${report.aiReviewEnabled}`);
  console.log(`AI 预算：开放 API 8s / 合作方 6s（对方超时 20s）`);
  console.log(`最近审计 ${recent.length} 条：注册 ${creates.length} · 合作/API 来源 ${partnerCreates.length} · AI 降级 ${degraded.length}`);
  for (const r of recent.slice(0, 8)) console.log(`  ${r.action} ${r.target} · ${r.detail.slice(0, 140)}`);

  const summary = [
    '### Z.123 合作方通道诊断', '',
    `- partner.enabled=\`${report.partnerEnabled}\` · 服务账号 ${svc.length} 个 · 配置后缀 ${report.visibleRootsConfigured} 个`,
    `- 单字符注册允许=\`${report.singleCharRegAllowed}\` · 免费注册=\`${report.freeRegisterEnabled}\` · AI 审核=\`${report.aiReviewEnabled}\``,
    `- AI 预算：开放 API 8s / 合作方 6s（feok 客户端 20s）`,
    `- 最近 ${recent.length} 条审计：注册 ${creates.length} · 合作/API 来源 ${partnerCreates.length} · AI 降级 ${degraded.length}`,
    '', '> 只读诊断，不含任何凭据；完整报告见 `ops/z123-partner-diagnostics.json`。',
  ].join('\n');
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n');
  await pushReport(report);
}

main().catch((e) => { console.error('✘ Z.123 诊断失败：' + (e?.message || e)); process.exit(1); });
