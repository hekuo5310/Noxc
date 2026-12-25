/**
 * Z.122 · 一次性封禁 / 释放运维脚本真跑自测
 *
 * 用本地 mock Cloudflare API（D1 REST + Zones/DNS + GitHub contents 不上报）
 * 真跑 scripts/z122-ban-release.ts 三次：
 *   ① 正常执行 → 账号封禁、目标域名全释放、别人域名一根不动、DNS/session/镜像/审计齐全
 *   ② 再跑一次 → 幂等锁生效，零改动
 *   ③ 目标换成管理员 → 拒绝执行且零改动
 * 证明 CI 里那一步不会误伤、不会重复执行、不会误删。
 *
 * 运行：npx tsx scripts/z122-ban-release-regression.ts（Node ≥ 22.5）
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';

const ok: string[] = []; const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));

const raw = new DatabaseSync(':memory:');
raw.exec(fs.readFileSync(path.resolve('schema.sql'), 'utf8'));
raw.exec(`CREATE TABLE partner_domains (
  subdomain_id INTEGER PRIMARY KEY, partner_root TEXT NOT NULL, partner_name TEXT NOT NULL,
  partner_fqdn TEXT NOT NULL, partner_id TEXT NOT NULL DEFAULT '', owner_email TEXT NOT NULL DEFAULT '',
  console_url TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL)`);
raw.exec(`INSERT INTO users (id,email,password_hash,role,status,quota,created_at)
  VALUES (7,'een@muse.ai','H','user','active',5,1000),
         (8,'keep@example.com','H','user','active',5,1000)`);
raw.exec(`INSERT INTO subdomains (label,root_domain,fqdn,user_id,status,created_at,updated_at)
  VALUES ('a','noxc.uk','a.noxc.uk',7,'approved',1000,1000),
         ('blog','noxc.uk','blog.noxc.uk',7,'approved',1000,1000),
         ('mine','noxc.uk','mine.noxc.uk',8,'approved',1000,1000)`);
raw.exec(`INSERT INTO dns_records (id,subdomain_id,cf_record_id,type,host,name,content,created_at,updated_at)
  VALUES (1,1,'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa','A','@','a.noxc.uk','1.2.3.4',1000,1000),
         (2,2,'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb','TXT','@','blog.noxc.uk','v=1',1000,1000),
         (3,2,'anyns:xyz','A','@','blog.noxc.uk','5.6.7.8',1000,1000),
         (4,3,'cccccccccccccccccccccccccccccccc','A','@','mine.noxc.uk','9.9.9.9',1000,1000)`);
raw.exec(`INSERT INTO partner_domains (subdomain_id,partner_root,partner_name,partner_fqdn,owner_email,created_at)
  VALUES (2,'fj.kg','nic.fj.kg','blog.fj.kg','een@muse.ai',1000)`);
raw.exec(`INSERT INTO sessions (token,user_id,expires_at,created_at) VALUES ('t1',7,9999999999999,1000)`);

let cfDeletes = 0;
const server = http.createServer((req, res) => {
  const send = (code: number, obj: any) => {
    res.writeHead(code, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(obj));
  };
  const url = new URL(req.url || '/', 'http://127.0.0.1');
  if (req.method === 'GET' && url.pathname === '/accounts/acc/d1/database') {
    return send(200, { success: true, result: [{ name: 'subdomain-hub-db', uuid: 'db-uuid' }] });
  }
  if (req.method === 'GET' && url.pathname === '/zones') {
    return send(200, { success: true, result: [{ id: 'zone-uuid' }] });
  }
  if (req.method === 'DELETE' && /^\/zones\/zone-uuid\/dns_records\//.test(url.pathname)) {
    cfDeletes++;
    return send(200, { success: true, result: { id: url.pathname.split('/').pop() } });
  }
  if (req.method === 'POST' && url.pathname === '/accounts/acc/d1/database/db-uuid/query') {
    let body = '';
    req.on('data', (d) => body += d);
    req.on('end', () => {
      try {
        const sql = JSON.parse(body).sql as string;
        const stmt = raw.prepare(sql);
        const results = /^\s*(SELECT|PRAGMA)/i.test(sql) ? stmt.all() : (stmt.run(), []);
        send(200, { success: true, result: [{ results, success: true, meta: {} }] });
      } catch (e: any) {
        send(200, { success: false, errors: [{ message: e.message }] });
      }
    });
    return;
  }
  send(404, { success: false, errors: [{ message: 'unknown mock path ' + url.pathname }] });
});

const n = (sql: string) => Number((raw.prepare(sql).get() as any)?.n ?? 0);
const val = (sql: string) => (raw.prepare(sql).get() as any);

async function runScript(): Promise<{ code: number; out: string }> {
  const summary = path.join(os.tmpdir(), `z122-summary-${Date.now()}-${Math.random()}.md`);
  const child = spawn('npx', ['tsx', 'scripts/z122-ban-release.ts'], {
    env: {
      ...process.env,
      CLOUDFLARE_API_BASE: `http://127.0.0.1:${(server.address() as any).port}`,
      CLOUDFLARE_ACCOUNT_ID: 'acc', CLOUDFLARE_API_TOKEN: 'tok',
      D1_DATABASE_NAME: 'subdomain-hub-db', D1_DATABASE_ID: '',
      GITHUB_STEP_SUMMARY: summary,
      GITHUB_TOKEN: '', GITHUB_REPOSITORY: '',
    },
    cwd: process.cwd(),
  });
  let out = '';
  child.stdout.on('data', (d) => out += d);
  child.stderr.on('data', (d) => out += d);
  const code: number = await new Promise((resolve) => child.on('close', (c) => resolve(c ?? -1)));
  if (fs.existsSync(summary)) { out += '\n[SUMMARY]\n' + fs.readFileSync(summary, 'utf8'); fs.unlinkSync(summary); }
  return { code, out };
}

async function main() {
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));

  /* ① 正常执行 */
  let r = await runScript();
  check(r.code === 0, 'A1 运维脚本正常退出（' + r.code + '）' + (r.code ? '\n' + r.out.slice(-1500) : ''));
  check(val('SELECT status FROM users WHERE id=7')?.status === 'banned'
    && String(val('SELECT ban_reason FROM users WHERE id=7')?.ban_reason || '').includes('Z.122'),
    'A2 目标账号已封禁且写明原因');
  check(n('SELECT COUNT(*) AS n FROM subdomains WHERE user_id=7') === 0,
    'A3 目标名下 2 个域名全部释放');
  check(n('SELECT COUNT(*) AS n FROM subdomains WHERE user_id=8') === 1
    && n('SELECT COUNT(*) AS n FROM dns_records WHERE subdomain_id=3') === 1,
    'A4 别人的域名与 DNS 记录一根不动');
  check(n('SELECT COUNT(*) AS n FROM dns_records WHERE subdomain_id IN (1,2)') === 0
    && n('SELECT COUNT(*) AS n FROM partner_domains') === 0
    && n('SELECT COUNT(*) AS n FROM sessions WHERE user_id=7') === 0,
    'A5 DNS 记录 / 合作方镜像 / session 一并清理');
  check(cfDeletes === 2, 'A6 只删 2 条 Cloudflare 格式记录，非 CF 后端 id 不误调（实际 ' + cfDeletes + '）');
  check(n("SELECT COUNT(*) AS n FROM audit_log WHERE action='z122.ban_release'") === 1,
    'A7 审计日志留痕');
  check(!!val("SELECT value FROM settings WHERE key='z122_ban_release_done'"),
    'A8 幂等锁已写入');
  check(/a\.noxc\.uk/.test(r.out) && /blog\.noxc\.uk/.test(r.out)
    && /Z\.122 封禁与释放执行报告/.test(r.out),
    'A9 清单写进 stdout 与 CI Step Summary');

  /* ② 幂等：再跑一次 */
  const before = JSON.stringify(raw.prepare('SELECT * FROM users').all());
  cfDeletes = 0;
  r = await runScript();
  check(r.code === 0 && /已执行过，本次跳过/.test(r.out),
    'B1 重复部署打印「已执行过」并跳过');
  check(cfDeletes === 0 && JSON.stringify(raw.prepare('SELECT * FROM users').all()) === before,
    'B2 幂等：零远端调用、零数据改动');

  /* ③ 目标换成管理员 → 拒绝 */
  raw.exec("DELETE FROM settings WHERE key='z122_ban_release_done'");
  raw.exec("UPDATE users SET role='admin' WHERE id=7");
  r = await runScript();
  check(r.code !== 0 && /目标是管理员，拒绝封禁/.test(r.out),
    'C1 目标是管理员时拒绝执行并退出非零');
  check(n('SELECT COUNT(*) AS n FROM subdomains') === 1
    && val('SELECT status FROM users WHERE id=7')?.status === 'banned',
    'C2 拒绝时不产生任何删除（仅剩别人的域名）');
}

main().then(() => {
  server.close();
  for (const m of ok) console.log('  ✓ ' + m);
  for (const m of bad) console.error('  ✗ ' + m);
  console.log(`Z.122 封禁释放运维自测：${ok.length} 通过，${bad.length} 失败`);
  if (bad.length) process.exit(1);
}).catch((e) => { server.close(); console.error(e); process.exit(1); });
