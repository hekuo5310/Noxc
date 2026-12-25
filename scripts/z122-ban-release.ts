/**
 * Z.122 · 一次性运维：封禁指定账号 + 释放其全部域名（2026-12-25）
 *
 * 站长口径：「封禁 een@muse.ai 然后释放他的所有域名」。
 * 释放不可恢复：DNS 记录、合作方镜像、sessions、域名行全部真删。
 *
 * 安全护栏（每条都不可绕过）：
 *   1. 目标邮箱写死在 TARGET_EMAIL，不接受命令行传参，避免误伤别的账号；
 *   2. 精确按 email 查到唯一用户，找不到 / 是管理员 → 直接退出，不做任何写；
 *   3. 所有 DELETE 都限定在该 user_id 的域名集合内，绝不碰别人的数据；
 *   4. settings.z122_ban_release_done 做幂等锁，重复部署只会打印「已执行过」；
 *   5. 先打印完整清单再动手；审计日志 + GITHUB_STEP_SUMMARY + 仓库报告三处留痕。
 *
 * 运行（CI 里由 deploy.yml 一次性步骤调用）：
 *   CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... npx tsx scripts/z122-ban-release.ts
 * 本地自测可用 CLOUDFLARE_API_BASE 指向 mock（见 z122-single-char-regression.ts）。
 */
import fs from 'node:fs';

const TARGET_EMAIL = 'een@muse.ai';
const BAN_REASON = '站长指令：封禁并释放全部域名（Z.122）';
const MARKER_KEY = 'z122_ban_release_done';
const BASE = process.env.CLOUDFLARE_API_BASE || 'https://api.cloudflare.com/client/v4';
const ACCOUNT = process.env.CLOUDFLARE_ACCOUNT_ID || '';
const TOKEN = process.env.CLOUDFLARE_API_TOKEN || process.env.CF_AUTH_TOKEN || '';
const DB_NAME = process.env.D1_DATABASE_NAME || 'subdomain-hub-db';

const nowMs = () => Date.now();
const stamp = () => new Date(nowMs() + 8 * 3600_000).toISOString().replace('T', ' ').slice(0, 19) + ' CST';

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

let DB_ID = String(process.env.D1_DATABASE_ID || '').trim();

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

/** 尽力删除 Cloudflare 侧 DNS 记录；失败只记 warning，不阻断本地释放。 */
async function purgeCfRecords(rows: any[]): Promise<string[]> {
  const warnings: string[] = [];
  const cache = new Map<string, string>();
  for (const r of rows) {
    const rid = String(r.cf_record_id || '').trim();
    if (!/^[a-f0-9]{32}$/i.test(rid)) continue;   // 非 CF 后端（anyns/seus/spaceship）只删本地
    const root = String(r.root || '').trim().toLowerCase();
    if (!root) { warnings.push(`无根域名，跳过远端清理 ${r.name}`); continue; }
    try {
      if (!cache.has(root)) {
        const zones = await cf(`/zones?name=${encodeURIComponent(root)}&per_page=1`);
        cache.set(root, zones?.[0]?.id || '');
      }
      const zone = cache.get(root) || '';
      if (!zone) { warnings.push(`找不到 ${root} 的 Zone，仅删本地 ${r.name}`); continue; }
      try {
        await cf(`/zones/${zone}/dns_records/${rid}`, 'DELETE');
      } catch (e: any) {
        if (!/404|81044|not found/i.test(String(e?.message))) warnings.push(`${r.name}: ${e.message}`);
      }
    } catch (e: any) { warnings.push(`${r.name} → ${e.message}`); }
  }
  return warnings;
}

/** 把执行报告写回仓库，便于事后核对（[skip ci] 不触发再次部署）。 */
async function pushReport(report: any): Promise<void> {
  const gh = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPOSITORY;
  if (!gh || !repo) return;
  const path = 'ops/z122-ban-release-report.json';
  const api = (p: string, method = 'GET', body?: any) => fetch(
    `https://api.github.com/repos/${repo}/contents/${p}` + (method === 'GET' ? `?_=${Date.now()}` : ''),
    { method, headers: { Authorization: `Bearer ${gh}`, Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json', 'User-Agent': 'noxc-z122' },
      body: body === undefined ? undefined : JSON.stringify(body) },
  );
  try {
    const text = JSON.stringify(report, null, 2) + '\n';
    const cur = await api(path);
    let sha: string | undefined;
    if (cur.status === 200) {
      const d = await cur.json();
      sha = d.sha;
      const old = Buffer.from(String(d.content || '').replace(/\s/g, ''), 'base64').toString('utf8');
      if (old === text) { console.log('· 报告已存在且内容一致，跳过写入'); return; }
    }
    const put = await api(path, 'PUT', {
      message: `ops: Z.122 封禁与释放执行报告 [skip ci]`,
      content: Buffer.from(text).toString('base64'),
      ...(sha ? { sha } : {}),
    });
    if (put.status === 200 || put.status === 201) console.log('✔ 报告已写入仓库 ops/');
    else console.log(`· 报告写入返回 ${put.status}：` + (await put.text()).slice(0, 300));
  } catch (e: any) { console.log('· 报告写入失败（不影响执行）：' + e.message); }
}

async function main(): Promise<void> {
  await resolveDb();
  console.log(`Z.122 目标 ${TARGET_EMAIL} · D1 ${DB_NAME} (${DB_ID}) · ${stamp()}`);

  /* 幂等锁：一旦执行过，任何后续部署都不再重复写 */
  const marker = await query(`SELECT value FROM settings WHERE key='${MARKER_KEY}'`);
  if (marker.length) {
    console.log('✔ 已执行过，本次跳过：' + String(marker[0].value || '').slice(0, 300));
    /* 首次执行时若写报告的权限不足，后续部署带权限后在这里补写，
       绝不重复执行封禁 / 删除。 */
    let past: any = null;
    try { past = JSON.parse(String(marker[0].value || '')); } catch { /* 旧 marker 被截断 */ }
    if (!past || past.target !== TARGET_EMAIL) {
      /* 早期 marker 存过截断的 JSON：从审计日志重建一份含域名清单的报告，
         仍然只读，不重复任何封禁 / 删除动作。 */
      const logs = await query(`SELECT target, detail, created_at FROM audit_log`
        + ` WHERE action='z122.ban_release' ORDER BY id DESC LIMIT 1`);
      if (logs.length) past = {
        at: stamp(), target: logs[0].target, banned: true, banReason: BAN_REASON,
        released: [], auditDetail: String(logs[0].detail || ''),
        restoredFromAudit: true, db: DB_NAME, dbId: DB_ID,
      };
    }
    if (past) await pushReport(past);
    return;
  }

  const users = await query(
    `SELECT id, email, role, status FROM users WHERE lower(email)=lower('${TARGET_EMAIL}')`);
  if (users.length !== 1) throw new Error(`目标账号不唯一或不存在（匹配 ${users.length} 条），拒绝执行`);
  const u = users[0];
  const uid = Number(u.id);
  if (!Number.isInteger(uid) || uid <= 0) throw new Error('用户 id 异常');
  if (String(u.role) === 'admin') throw new Error('目标是管理员，拒绝封禁');

  const domains = await query(
    `SELECT id, fqdn, status, root_domain FROM subdomains WHERE user_id=${uid} ORDER BY id`);
  const recs = await query(
    `SELECT r.id, r.cf_record_id, r.name, r.type, s.root_domain AS root
     FROM dns_records r JOIN subdomains s ON s.id=r.subdomain_id WHERE s.user_id=${uid}`);
  const mirrors = await query(
    `SELECT p.subdomain_id, p.partner_fqdn, p.partner_name, p.owner_email
     FROM partner_domains p JOIN subdomains s ON s.id=p.subdomain_id WHERE s.user_id=${uid}`)
    .catch(() => [] as any[]);   // 老库可能没有该表
  const sessions = await query(`SELECT COUNT(*) AS n FROM sessions WHERE user_id=${uid}`);

  console.log(`\n── 待处理清单 ──\n账号 #${uid} ${u.email}（${u.status}/${u.role}）`);
  console.log(`域名 ${domains.length} 个：` + (domains.map((d: any) => d.fqdn).join('、') || '（无）'));
  console.log(`DNS 记录 ${recs.length} 条 · 合作方镜像 ${mirrors.length} 条 · session ${Number(sessions[0]?.n || 0)} 个`);
  if (mirrors.length) console.log('合作方镜像（本地将删除；对方站点需按各自后台同步）：'
    + mirrors.map((m: any) => m.partner_fqdn).join('、'));

  const warnings = await purgeCfRecords(recs);

  /* 删除严格限定在该 user_id 名下，顺序：记录 → 镜像 → 域名 → 会话 → 封禁 */
  await query(`DELETE FROM dns_records WHERE subdomain_id IN (SELECT id FROM subdomains WHERE user_id=${uid})`);
  try {
    await query(`DELETE FROM partner_domains WHERE subdomain_id IN (SELECT id FROM subdomains WHERE user_id=${uid})`);
  } catch { /* 表不存在：老库没有合作方镜像 */ }
  await query(`DELETE FROM subdomains WHERE user_id=${uid}`);
  await query(`DELETE FROM sessions WHERE user_id=${uid}`);
  await query(`UPDATE users SET status='banned', ban_reason='${BAN_REASON}' WHERE id=${uid}`);

  const detail = `封禁 ${TARGET_EMAIL}（#${uid}）并释放 ${domains.length} 个域名：`
    + domains.map((d: any) => d.fqdn).join('、').slice(0, 800)
    + ` · DNS ${recs.length} 条 · 合作方镜像 ${mirrors.length} 条`;
  await query(`INSERT INTO audit_log (user_id, action, target, detail, created_at)`
    + ` VALUES (NULL,'z122.ban_release','${TARGET_EMAIL}','${detail.replace(/'/g, "''")}',${nowMs()})`);

  const report = {
    at: stamp(), target: TARGET_EMAIL, userId: uid,
    banned: true, banReason: BAN_REASON,
    released: domains.map((d: any) => ({ id: Number(d.id), fqdn: d.fqdn, status: d.status })),
    dnsRecordsRemoved: recs.length, partnerMirrorsRemoved: mirrors.length,
    sessionsRemoved: Number(sessions[0]?.n || 0),
    warnings, db: DB_NAME, dbId: DB_ID,
  };
  /* 完整报告写进 marker：以后任何一次部署都能补写 / 复核，不截断。 */
  await query(`INSERT INTO settings (key,value) VALUES('${MARKER_KEY}','${JSON.stringify(report).replace(/'/g, "''")}')`
    + ` ON CONFLICT(key) DO UPDATE SET value=excluded.value`);

  console.log('\n── 执行结果 ──');
  console.log(`✔ 账号已封禁、${domains.length} 个域名已释放（不可恢复）`);
  if (warnings.length) console.log('· 远端清理告警：\n  ' + warnings.join('\n  '));
  const summary = [
    '### Z.122 封禁与释放执行报告', '',
    `- 账号：\`${TARGET_EMAIL}\`（#${uid}）→ banned`,
    `- 释放域名（${domains.length}）：${domains.map((d: any) => d.fqdn).join('、') || '无'}`,
    `- DNS 记录清理 ${recs.length} 条 · 合作方镜像 ${mirrors.length} 条 · session ${Number(sessions[0]?.n || 0)} 个`,
    warnings.length ? `- 告警：${warnings.join('；')}` : '- 远端 DNS 清理无告警',
    '', '> 释放不可恢复；合作方镜像的对方站点记录需另行核对。',
  ].join('\n');
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n');
  await pushReport(report);
}

main().catch((e) => { console.error('✘ Z.122 执行失败：' + (e?.message || e)); process.exit(1); });
