/**
 * 域名转移 · 72 小时限时转移码
 *
 * 不再填对方邮箱直接转出：持有者生成一个 72 小时有效的转移码，把码交给
 * 任何人；对方登录本站后输入码领取。到期、撤销、已用即失效。
 * 所有后缀的域名走同一套口径，不区分本站 / 合作方域名。
 *
 * 有效期小时数由「站点设置 → 站点策略」的 transferCodeTtlHours 决定，
 * 默认 72，授权部署者可在后台改，不用改代码。
 */
import { Hono } from 'hono';
import { ok, fail, now, audit } from '../lib/util.js';
import { sitePolicy } from '../lib/sitePolicy.js';
import { notify } from '../lib/notify.js';

const app = new Hono();

/** 去掉易混淆字符（0/1/I/O），16 位足够抵抗在线穷举 */
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LEN = 16;
/** 同一账号同时挂着的未使用码上限，防止刷码占表 */
const MAX_ACTIVE_CODES = 20;

function compactCode(): string {
  const bytes = new Uint8Array(CODE_LEN);
  crypto.getRandomValues(bytes);
  let s = '';
  for (let i = 0; i < CODE_LEN; i++) s += ALPHABET[bytes[i] % ALPHABET.length];
  return s;
}

/** 展示成 NX-XXXX-XXXX-XXXX-XXXX，便于口头/复制传递 */
function displayCode(compact: string): string {
  const p = compact.match(/.{1,4}/g) || [];
  return 'NX-' + p.join('-');
}

/** 用户粘贴时容错：忽略连字符/空格、大小写，允许带 NX 前缀 */
function normalizeCode(raw: unknown): string {
  let s = String(raw ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (s.startsWith('NX') && s.length === CODE_LEN + 2) s = s.slice(2);
  return s;
}

async function ensureCodes(db: any): Promise<void> {
  await db.prepare(`CREATE TABLE IF NOT EXISTS transfer_codes (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    code         TEXT    NOT NULL UNIQUE,
    subdomain_id INTEGER NOT NULL,
    fqdn         TEXT    NOT NULL,
    from_user    INTEGER NOT NULL,
    status       TEXT    NOT NULL DEFAULT 'active',
    to_user      INTEGER,
    created_at   INTEGER NOT NULL,
    expires_at   INTEGER NOT NULL,
    used_at      INTEGER
  )`).run();
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_transfer_codes_from ON transfer_codes(from_user, created_at DESC)')
    .run().catch(() => null);
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_transfer_codes_sub ON transfer_codes(subdomain_id, status)')
    .run().catch(() => null);
}

/** 域名当前能否被转移：归属、开通状态、验证锁定 */
async function transferable(c: any, sid: number, uid: number): Promise<any | null> {
  const s: any = await c.env.DB.prepare('SELECT * FROM subdomains WHERE id = ?').bind(sid).first();
  if (!s) throw new Error('域名不存在');
  if (s.user_id !== uid) throw new Error('无权转移该域名');
  if (s.status !== 'approved') throw new Error('仅已开通的域名可转移');
  const locked: any = await c.env.DB.prepare(
    'SELECT COUNT(*) AS n FROM dns_records WHERE subdomain_id = ? AND verify_lock = 1'
  ).bind(sid).first();
  if (Number(locked?.n || 0) > 0) throw new Error('该域名存在验证锁定记录，请先完成验证再转移');
  return s;
}

/** 转移须知（前端展示，后端也存一份口径） */
app.get('/notice', async (c) => {
  const ttl = (await sitePolicy(c.env)).transferCodeTtlHours;
  return ok(c, {
    irreversible: true,
    ttlHours: ttl,
    lines: [
      `转移码自生成起 ${ttl} 小时内有效，过期自动作废，需要重新生成。`,
      '把转移码发给对方，对方登录本站后在「域名转移」页输入即可领取，不需要填写你的邮箱。',
      '领取成功后域名及其全部 DNS 记录归对方所有，无法撤销，本站无法协助找回。',
      '领取前可随时在「我的转移码」里撤销；每个域名同时只保留一个有效转移码。',
      '若域名存在验证锁定记录，需先完成验证再生成转移码。',
    ],
  });
});

/** 生成转移码：只认自己名下的域名，不填接收方 */
app.post('/create', async (c) => {
  const u = c.get('user');
  const body = await c.req.json().catch(() => ({}));
  const sid = Number(body.subdomainId);
  if (!sid) return fail(c, '请选择要转移的域名');
  const ttl = (await sitePolicy(c.env)).transferCodeTtlHours;
  await ensureCodes(c.env.DB);
  let s: any;
  try { s = await transferable(c, sid, u.id); }
  catch (e: any) { return fail(c, e?.message || '该域名暂不可转移', 403); }

  /* 同一域名只留一个有效码：新码生成时把旧的 active 码作废 */
  await c.env.DB.prepare(
    "UPDATE transfer_codes SET status = 'revoked' WHERE subdomain_id = ? AND status = 'active'"
  ).bind(sid).run().catch(() => null);

  const act: any = await c.env.DB.prepare(
    "SELECT COUNT(*) AS n FROM transfer_codes WHERE from_user = ? AND status = 'active' AND expires_at > ?"
  ).bind(u.id, now()).first();
  if (Number(act?.n || 0) >= MAX_ACTIVE_CODES)
    return fail(c, `同时最多持有 ${MAX_ACTIVE_CODES} 个有效转移码，请先撤销不需要的码`);

  let compact = '';
  for (let i = 0; i < 6; i++) {
    compact = compactCode();
    const dup: any = await c.env.DB.prepare('SELECT 1 AS ok FROM transfer_codes WHERE code = ?')
      .bind(compact).first();
    if (!dup) break;
    compact = '';
  }
  if (!compact) return fail(c, '转移码生成失败，请重试', 500);

  const ts = now();
  const expiresAt = ts + ttl * 3600_000;
  await c.env.DB.prepare(
    `INSERT INTO transfer_codes (code, subdomain_id, fqdn, from_user, status, created_at, expires_at)
     VALUES (?, ?, ?, ?, 'active', ?, ?)`
  ).bind(compact, sid, s.fqdn, u.id, ts, expiresAt).run();

  await audit(c, u.id, 'domain.transfer_code.create', s.fqdn, `${ttl} 小时限时转移码`);
  return ok(c, { code: displayCode(compact), fqdn: s.fqdn, expiresAt, ttlHours: ttl, createdAt: ts });
});

/** 我的转移码（含已用 / 已撤销 / 已过期） */
app.get('/codes', async (c) => {
  const u = c.get('user');
  await ensureCodes(c.env.DB);
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM transfer_codes WHERE from_user = ? ORDER BY created_at DESC LIMIT 30'
  ).bind(u.id).all();
  const ts = now();
  const items = (results || []).map((r: any) => ({
    id: r.id,
    code: displayCode(r.code),
    fqdn: r.fqdn,
    status: r.status === 'active' && Number(r.expires_at) <= ts ? 'expired' : r.status,
    createdAt: Number(r.created_at),
    expiresAt: Number(r.expires_at),
    usedAt: r.used_at ? Number(r.used_at) : null,
  }));
  return ok(c, { items });
});

/** 撤销未被领取的码 */
app.post('/revoke', async (c) => {
  const u = c.get('user');
  const body = await c.req.json().catch(() => ({}));
  const code = normalizeCode(body.code);
  if (code.length !== CODE_LEN) return fail(c, '转移码格式不正确');
  await ensureCodes(c.env.DB);
  const r: any = await c.env.DB.prepare(
    "UPDATE transfer_codes SET status = 'revoked' WHERE code = ? AND from_user = ? AND status = 'active'"
  ).bind(code, u.id).run();
  if (Number(r?.meta?.changes ?? 0) === 0) return fail(c, '该转移码不存在、已被领取或已撤销', 404);
  await audit(c, u.id, 'domain.transfer_code.revoke', code, '撤销未领取的转移码');
  return ok(c, { revoked: true });
});

/** 校验转移码：只回必要信息，不泄漏生成者账号 */
async function inspect(c: any) {
  const u = c.get('user');
  const body = await c.req.json().catch(() => ({}));
  const code = normalizeCode(body.code);
  /* 兼容开放 API 旧调用（只带 fqdn 做可转移性检查） */
  if (!body.code && body.fqdn) return ok(c, { valid: false, reason: '请提供转移码' });
  if (code.length !== CODE_LEN) return fail(c, '转移码格式不正确');
  await ensureCodes(c.env.DB);
  const r: any = await c.env.DB.prepare('SELECT * FROM transfer_codes WHERE code = ?').bind(code).first();
  if (!r) return fail(c, '转移码不存在', 404);
  const ts = now();
  if (r.status === 'used') return fail(c, '该转移码已被领取');
  if (r.status === 'revoked') return fail(c, '该转移码已被撤销');
  if (Number(r.expires_at) <= ts) return fail(c, '该转移码已过期，请让对方重新生成');
  if (Number(r.from_user) === Number(u.id)) return fail(c, '不能领取自己生成的转移码');
  const s: any = await c.env.DB.prepare('SELECT id, fqdn, user_id, status FROM subdomains WHERE id = ?')
    .bind(r.subdomain_id).first();
  if (!s || s.status !== 'approved' || Number(s.user_id) !== Number(r.from_user))
    return fail(c, '该域名归属已变化，转移码已失效', 409);
  const rec: any = await c.env.DB.prepare(
    'SELECT COUNT(*) AS n FROM dns_records WHERE subdomain_id = ?'
  ).bind(r.subdomain_id).first();
  return ok(c, {
    valid: true,
    code: displayCode(r.code),
    fqdn: r.fqdn,
    subdomainId: r.subdomain_id,
    expiresAt: Number(r.expires_at),
    remainingHours: Math.max(1, Math.ceil((Number(r.expires_at) - ts) / 3600_000)),
    recordCount: Number(rec?.n || 0),
  });
}
app.post('/check', inspect);
app.post('/preview', inspect);

/** 领取：先原子占码，再改归属；失败回退，避免并发重复领取 */
async function redeem(c: any) {
  const u = c.get('user');
  const body = await c.req.json().catch(() => ({}));
  const code = normalizeCode(body.code);
  if (!body.agreed) return fail(c, '请先确认知悉领取后不可撤销');
  if (code.length !== CODE_LEN) return fail(c, '转移码格式不正确');
  await ensureCodes(c.env.DB);
  const ts = now();
  const r: any = await c.env.DB.prepare('SELECT * FROM transfer_codes WHERE code = ?').bind(code).first();
  if (!r) return fail(c, '转移码不存在', 404);
  if (r.status === 'used') return fail(c, '该转移码已被领取');
  if (r.status === 'revoked') return fail(c, '该转移码已被撤销');
  if (Number(r.expires_at) <= ts) return fail(c, '该转移码已过期，请让对方重新生成');
  if (Number(r.from_user) === Number(u.id)) return fail(c, '不能领取自己生成的转移码');

  const s: any = await c.env.DB.prepare('SELECT * FROM subdomains WHERE id = ?')
    .bind(r.subdomain_id).first();
  if (!s) return fail(c, '域名不存在', 404);
  if (Number(s.user_id) !== Number(r.from_user) || s.status !== 'approved')
    return fail(c, '该域名归属已变化，转移码已失效', 409);
  const locked: any = await c.env.DB.prepare(
    'SELECT COUNT(*) AS n FROM dns_records WHERE subdomain_id = ? AND verify_lock = 1'
  ).bind(r.subdomain_id).first();
  if (Number(locked?.n || 0) > 0) return fail(c, '该域名存在验证锁定记录，暂不可领取');

  const claim: any = await c.env.DB.prepare(
    "UPDATE transfer_codes SET status = 'used', to_user = ?, used_at = ? WHERE code = ? AND status = 'active' AND expires_at > ?"
  ).bind(u.id, ts, code, ts).run();
  if (Number(claim?.meta?.changes ?? 0) === 0) return fail(c, '转移码状态刚变化，请刷新后重试', 409);

  const moved: any = await c.env.DB.prepare(
    'UPDATE subdomains SET user_id = ? WHERE id = ? AND user_id = ?'
  ).bind(u.id, r.subdomain_id, r.from_user).run();
  if (Number(moved?.meta?.changes ?? 0) === 0) {
    /* 归属已被别的操作改掉：把码退回可用，不吞掉用户的领取机会 */
    await c.env.DB.prepare(
      "UPDATE transfer_codes SET status = 'active', to_user = NULL, used_at = NULL WHERE code = ?"
    ).bind(code).run().catch(() => null);
    return fail(c, '域名归属刚变化，请刷新后再试', 409);
  }

  await c.env.DB.prepare(
    'INSERT INTO transfers (subdomain_id, fqdn, from_user, to_user, to_email, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).bind(r.subdomain_id, r.fqdn, r.from_user, u.id, u.email, ts).run();

  await audit(c, u.id, 'domain.transfer_code.redeem', r.fqdn, `凭 72 小时限时转移码领取，原持有者 #${r.from_user}`);
  await notify(c.env, u.id, 'system', '域名领取成功',
    `你已凭转移码领取域名 ${r.fqdn}，该域名及全部 DNS 记录现归你管理。`, '/dashboard').catch(() => null);
  await notify(c.env, Number(r.from_user), 'system', '域名已被领取',
    `你生成的 ${r.fqdn} 转移码已被使用，域名已转出，无法撤销。`, '/transfer').catch(() => null);
  return ok(c, { fqdn: r.fqdn, expiresAt: Number(r.expires_at) });
}
app.post('/commit', redeem);
app.post('/redeem', redeem);

/** 我的转移记录（留痕，不变） */
app.get('/mine', async (c) => {
  const u = c.get('user');
  const { results } = await c.env.DB.prepare(
    `SELECT t.*, uf.email AS from_email
     FROM transfers t
     JOIN users uf ON uf.id = t.from_user
     WHERE t.from_user = ? OR t.to_user = ?
     ORDER BY t.created_at DESC LIMIT 30`
  ).bind(u.id, u.id).all();
  return ok(c, { items: results });
});

export default app;
