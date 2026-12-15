// ============================================================
//  兑换码：V-XXX 域名永久化 / PE-XXXXX 配额
//  - 用户在「域名永久化 · 兑换码」页兑换
//  - 管理员派发（生成 / 列表 / 停用 / 编辑）
//  - Z.47：积分制度下线，DC 码不再生成、不再可兑；历史券仅保留记录展示
// ============================================================
import { Hono } from 'hono';
import { ok, fail, now, audit } from '../lib/util.js';
import { DC_CODE_PREFIX, DC_CODE_LEN, DC_POINTS_CAP } from '../lib/pointDefaults.js';
import { normCode } from '../lib/discountCode.js';

const app = new Hono();

const TYPE_TEXT = { permanent: '域名永久化', quota: '配额', points: '积分' };

/* 券（coupon）规则：
   一张券 = 一个码，面向所有人发放；
   每个账号限用 1 次（redeem_logs 里按 code + user_id 查重）；
   券本身有总使用量上限，默认 10000 次。 */
const COUPON_MAX_USES = 10000;
/* Z.50：V 码的 value = 一张券可永久化的域名数；PE 码的 value = 增加的配额数。
   两者都允许站长在派发与编辑时改「数量」，不再写死 1。 */
const PERMANENT_VALUE_MAX = 50;
const QUOTA_VALUE_MAX = 999;
const valueCap = (type: string) => type === 'permanent' ? PERMANENT_VALUE_MAX : QUOTA_VALUE_MAX;
const COUPON_MAX_USES_LIMIT = 1000000;

/** 随机码：去掉易混淆的 0/O/1/I/L */
function rand(n) {
  const set = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let s = '';
  const buf = new Uint8Array(n);
  crypto.getRandomValues(buf);
  for (const b of buf) s += set[b % set.length];
  return s;
}

export function makeCode(type) {
  if (type === 'permanent') return 'V-' + rand(6);
  if (type === 'points') return DC_CODE_PREFIX + rand(DC_CODE_LEN);   // DC-XXXXXX
  return 'PE-' + rand(7);
}

/* normCode 由 lib/discountCode.ts 统一提供：注册页抵扣与奖励中心兑换
   必须用同一套大小写 / 空白规范化，否则同一张券在两处会被当成两个码。 */

/* ---------------- 用户端 ---------------- */

/** 兑换 */
app.post('/redeem', async (c) => {
  const u = c.get('user');
  const { code, subdomainId, subdomainIds } = await c.req.json().catch(() => ({}));
  const codeStr = normCode(code);
  if (!codeStr) return fail(c, '请输入兑换码');

  const row = await c.env.DB.prepare('SELECT * FROM redeem_codes WHERE code = ?').bind(codeStr).first();
  if (!row) return fail(c, '兑换码不存在', 404);
  if (row.status !== 'active') return fail(c, '该兑换码已被停用');
  if (row.expires_at && Number(row.expires_at) < Date.now()) return fail(c, '该兑换码已过期');
  // 先查本人是否用过（比「已用完」更贴切，避免本人重复提交时看到误导提示）
  const dup = await c.env.DB.prepare('SELECT id FROM redeem_logs WHERE code = ? AND user_id = ?')
    .bind(codeStr, u.id)
    .first();
  if (dup) return fail(c, '你已经使用过这个兑换码了');

  if (Number(row.used_count) >= Number(row.max_uses)) return fail(c, '该兑换码已被用完');
  /* Z.47：积分制度已下线。历史 DC 券不能再兑成余额（积分已无用途），
     明确报错且不消耗券、不加积分，引导站长换发 V / PE 码。 */
  if (row.type === 'points') return fail(c, '积分制度已取消，该 DC 码无法使用，请联系站长换发 V 码或 PE 码', 409,
    { pointsRetired: true });

  let result = {};
  /* 一条兑换记录可对应多个域名（V 码数量 > 1 时每个域名一行流水） */
  let logSubIds: (number | null)[] = [Number(subdomainId) || null];

  if (row.type === 'permanent') {
    // 域名永久化：V 码的 value = 这张券可永久化的域名数量（Z.50 起可改）
    const raw: any[] = Array.isArray(subdomainIds) ? subdomainIds
      : (subdomainId ? [subdomainId] : []);
    const ids = [...new Set(raw.map((x) => Number(x)).filter((x) => Number.isInteger(x) && x > 0))];
    const cap = Math.min(Math.max(Number(row.value) || 1, 1), PERMANENT_VALUE_MAX);
    if (!ids.length) return fail(c, '请先选择要永久化的域名');
    if (ids.length > cap) return fail(c, `这张 V 码最多可永久化 ${cap} 个域名，你选了 ${ids.length} 个`);
    /* 全部预校验通过才批量写入，避免「前两个成功、第三个是别人的」这种部分成功 */
    const subs: any[] = [];
    for (const sid of ids) {
      const sub: any = await c.env.DB.prepare('SELECT * FROM subdomains WHERE id = ?').bind(sid).first();
      if (!sub) return fail(c, '域名不存在', 404);
      if (sub.user_id !== u.id && u.role !== 'admin') return fail(c, '无权操作该域名', 403);
      if (sub.status !== 'approved') return fail(c, '只有已注册的域名可以永久化');
      if (Number(sub.perpetual) === 1) return fail(c, '该域名已经是永久有效');
      subs.push(sub);
    }
    const ts = now();
    for (const sub of subs) {
      await c.env.DB.prepare('UPDATE subdomains SET perpetual = 1, expires_at = NULL, updated_at = ? WHERE id = ?')
        .bind(ts, sub.id).run();
    }
    logSubIds = subs.map((x) => Number(x.id));
    result = { type: 'permanent', count: subs.length, fqdns: subs.map((x) => x.fqdn), fqdn: subs[0]?.fqdn };
  } else if (row.type === 'quota') {
    // 增加配额：-1 表示无限，已是无限则不再叠加
    const add = Number(row.value) || 1;
    const cur = Number(u.quota);
    let next = cur;
    if (cur >= 0 && add < 0) next = -1;                 // 升为无限
    else if (cur >= 0) next = cur + add;                // 普通累加
    await c.env.DB.prepare('UPDATE users SET quota = ? WHERE id = ?').bind(next, u.id).run();
    result = { type: 'quota', before: cur, after: next, added: add };
  } else {
    return fail(c, '未知的兑换码类型');
  }

  await c.env.DB.prepare('UPDATE redeem_codes SET used_count = used_count + 1 WHERE id = ?').bind(row.id).run();
  for (const sid of logSubIds) {
    await c.env.DB.prepare(
      'INSERT INTO redeem_logs (code, user_id, type, subdomain_id, value, created_at) VALUES (?,?,?,?,?,?)'
    ).bind(codeStr, u.id, row.type, sid, Number(row.value) || 0, now()).run();
  }

  const usedFqdns = (result as any).fqdns || ((result as any).fqdn ? [(result as any).fqdn] : []);
  await audit(c, u.id, 'redeem.use', codeStr,
    `${TYPE_TEXT[row.type] || row.type}${usedFqdns.length ? ' · ' + usedFqdns.join(', ') : ''}`);
  return ok(c, { code: codeStr, type: row.type, ...result });
});

/** 我的兑换记录 */
app.get('/mine', async (c) => {
  const u = c.get('user');
  const { results } = await c.env.DB.prepare(
    `SELECT l.*, s.fqdn
       FROM redeem_logs l LEFT JOIN subdomains s ON s.id = l.subdomain_id
      WHERE l.user_id = ? ORDER BY l.created_at DESC LIMIT 50`
  )
    .bind(u.id)
    .all();
  return ok(c, { items: results || [] });
});

/** 兑换前预览：这个码是什么类型（不消耗） */
app.get('/preview', async (c) => {
  const codeStr = normCode(c.req.query('code'));
  if (!codeStr) return fail(c, '请输入兑换码');
  const row = await c.env.DB.prepare('SELECT code, type, value, status, expires_at, used_count, max_uses FROM redeem_codes WHERE code = ?')
    .bind(codeStr)
    .first();
  if (!row) return fail(c, '兑换码不存在', 404);
  const expired = row.expires_at && Number(row.expires_at) < Date.now();
  const exhausted = Number(row.used_count) >= Number(row.max_uses);
  return ok(c, {
    code: row.code,
    type: row.type,
    typeText: TYPE_TEXT[row.type] || row.type,
    value: row.value,
    usable: row.status === 'active' && !expired && !exhausted && row.type !== 'points',
    reason: row.type === 'points' ? '积分制度已取消，请联系站长换发 V / PE 码'
      : row.status !== 'active' ? '已停用' : expired ? '已过期' : exhausted ? '已被用完' : '',
  });
});

/* ---------------- 管理员端 ---------------- */

function requireAdmin(c) {
  const u = c.get('user');
  if (!u || u.role !== 'admin') return fail(c, '需要管理员权限', 403);
  return null;
}

/** 批量生成 */
app.post('/admin/generate', async (c) => {
  const bad = requireAdmin(c);
  if (bad) return bad;
  const u = c.get('user');
  const b = await c.req.json().catch(() => ({}));
  const type = String(b.type || '').trim();
  if (type === 'points') return fail(c, '积分制度已取消，不再派发 DC 码；请生成 V 码（域名永久化）或 PE 码（配额）', 400,
    { pointsRetired: true });
  if (!['permanent', 'quota'].includes(type)) return fail(c, '类型必须是 permanent 或 quota');
  const count = Math.min(Math.max(Number(b.count) || 1, 1), 200);
  /* Z.50：V 码 = 可永久化域名数（上限 50）；PE 码 = 增加配额数（上限 999），
     派发时都能改数量，不再写死 1。 */
  const value = Math.min(Math.max(Number(b.value) || 1, 1), valueCap(type));
  // 券的总使用量：留空/0 即用默认 10000
  const maxUses = Math.min(
    Math.max(Number(b.maxUses) || COUPON_MAX_USES, 1),
    COUPON_MAX_USES_LIMIT
  );
  const note = String(b.note || '').slice(0, 200);
  const days = Number(b.days) || 0;
  const expiresAt = days > 0 ? Date.now() + days * 86400000 : null;

  const codes = [];
  for (let i = 0; i < count; i++) {
    let code;
    let tries = 0;
    do {
      code = makeCode(type);
      const ex = await c.env.DB.prepare('SELECT id FROM redeem_codes WHERE code = ?').bind(code).first();
      if (!ex) break;
      tries++;
    } while (tries < 10);

    try {
      await c.env.DB.prepare(
        `INSERT INTO redeem_codes (code, type, value, max_uses, used_count, status, note, expires_at, created_by, created_at)
         VALUES (?,?,?,?,0,'active',?,?,?,?)`
      )
        .bind(code, type, value, maxUses, note || null, expiresAt, u.id, now())
        .run();
      codes.push(code);
    } catch { /* 极罕见的撞码，跳过 */ }
  }

  await audit(c, u.id, 'redeem.generate', `${codes.length} 张`, `${TYPE_TEXT[type]} · ${note || '无备注'}`);
  return ok(c, { codes, count: codes.length, type, value });
});

/** 列表 */
app.get('/admin/list', async (c) => {
  const bad = requireAdmin(c);
  if (bad) return bad;
  const { results } = await c.env.DB.prepare(
    `SELECT r.*, u.email AS creator
       FROM redeem_codes r LEFT JOIN users u ON u.id = r.created_by
      ORDER BY r.created_at DESC LIMIT 300`
  ).all();
  return ok(c, { items: results || [] });
});

/**
 * 编辑已生成的券：面值 / 总使用量 / 已用量（管理员修正）/ 到期时间 / 备注。
 *
 * 之前 `/admin/generate` 写死这些字段后只能「停用 / 删除」，管理员想调
 * 「券总使用量」「面值」「有效期」都改不了，只能删了重发（用户已经领过的
 * 兑换记录还会留在旧码上）。这里按「部分更新」实现：只认请求里出现的字段，
 * 券码 / 类型 / 创建人永远不可改。
 *
 * 并发兜底：改总量时带 `AND used_count <= 新总量`，防止编辑期间又有人兑换
 * 导致总量小于真实已用量；显式修正已用量时用 `AND used_count = 读取值`
 * 做乐观锁，期间被用过就要求刷新重试，不静默覆盖。
 */
app.put('/admin/:id', async (c) => {
  const bad = requireAdmin(c);
  if (bad) return bad;
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id) || id <= 0) return fail(c, '兑换码 ID 无效');
  const row: any = await c.env.DB.prepare('SELECT * FROM redeem_codes WHERE id = ?').bind(id).first();
  if (!row) return fail(c, '兑换码不存在', 404);

  const b: any = await c.req.json().catch(() => ({}));
  const has = (k: string) => Object.prototype.hasOwnProperty.call(b, k);
  const sets: string[] = [];
  const args: any[] = [];
  const changes: string[] = [];

  /* 数量 / 面值：V 码 = 可永久化域名数（上限 50）、PE 码 = 增加配额数（上限 999），
     两类券都能在编辑里改（Z.50）；历史 DC 券仅保留记录展示，不再派发。 */
  if (has('value')) {
    const v = Number(b.value);
    if (!Number.isInteger(v) || v < 1) return fail(c, '数量必须是正整数');
    const cap = row.type === 'points' ? DC_POINTS_CAP : valueCap(row.type);
    const nv = Math.min(v, cap);
    if (nv !== Number(row.value)) {
      sets.push('value = ?'); args.push(nv);
      changes.push(`面值 ${row.value}→${nv}`);
    }
  }

  /* 已用量：默认只在兑换时自增；这里允许管理员修正对账偏差（会写审计） */
  let targetUsed = Number(row.used_count);
  if (has('usedCount')) {
    const v = Number(b.usedCount);
    if (!Number.isInteger(v) || v < 0) return fail(c, '已用量必须是非负整数');
    targetUsed = v;
    if (v !== Number(row.used_count)) {
      sets.push('used_count = ?'); args.push(v);
      changes.push(`已用量 ${row.used_count}→${v}`);
    }
  }

  /* 总使用量 */
  let targetMax = Number(row.max_uses);
  if (has('maxUses')) {
    const v = Number(b.maxUses);
    if (!Number.isInteger(v) || v < 1) return fail(c, '总使用量必须是正整数');
    targetMax = Math.min(v, COUPON_MAX_USES_LIMIT);
    if (targetMax !== Number(row.max_uses)) {
      sets.push('max_uses = ?'); args.push(targetMax);
      changes.push(`总量 ${row.max_uses}→${targetMax}`);
    }
  }
  if (targetUsed > targetMax) {
    return fail(c, `已用量（${targetUsed}）不能超过总使用量（${targetMax}）`);
  }

  /* 到期时间：毫秒时间戳；null / 空字符串 = 长期有效 */
  if (has('expiresAt')) {
    const raw = b.expiresAt;
    let v: number | null = null;
    if (raw !== null && raw !== '' && raw !== undefined) {
      const n = Number(raw);
      if (!Number.isFinite(n) || n <= 0) return fail(c, '到期时间无效');
      v = Math.floor(n);
    }
    const old = row.expires_at == null ? null : Number(row.expires_at);
    if (v !== old) {
      sets.push('expires_at = ?'); args.push(v);
      changes.push(v === null ? '改为长期有效' : `到期 ${new Date(v).toISOString().slice(0, 10)}`);
    }
  }

  /* 备注 */
  if (has('note')) {
    const v = String(b.note ?? '').trim().slice(0, 200) || null;
    if (v !== (row.note ?? null)) {
      sets.push('note = ?'); args.push(v);
      changes.push('备注已更新');
    }
  }

  if (!sets.length) return ok(c, { item: row, unchanged: true });

  const lockUsedCount = has('usedCount');
  const guardSql = lockUsedCount ? 'AND used_count = ?' : 'AND used_count <= ?';
  const guardArg = lockUsedCount ? Number(row.used_count) : targetMax;
  const res: any = await c.env.DB.prepare(
    `UPDATE redeem_codes SET ${sets.join(', ')} WHERE id = ? ${guardSql}`
  ).bind(...args, id, guardArg).run();
  if (!res?.meta?.changes) {
    return fail(c, '券刚被使用过，请刷新列表后重试', 409);
  }
  const item = await c.env.DB.prepare('SELECT * FROM redeem_codes WHERE id = ?').bind(id).first();
  await audit(c, c.get('user').id, 'redeem.edit', row.code, changes.join('；'));
  return ok(c, { item, changes });
});

/** 停用 / 启用 */
app.post('/admin/:id/toggle', async (c) => {
  const bad = requireAdmin(c);
  if (bad) return bad;
  const id = Number(c.req.param('id'));
  const row = await c.env.DB.prepare('SELECT * FROM redeem_codes WHERE id = ?').bind(id).first();
  if (!row) return fail(c, '兑换码不存在', 404);
  const next = row.status === 'active' ? 'disabled' : 'active';
  await c.env.DB.prepare('UPDATE redeem_codes SET status = ? WHERE id = ?').bind(next, id).run();
  await audit(c, c.get('user').id, 'redeem.toggle', row.code, next === 'active' ? '启用' : '停用');
  return ok(c, { status: next });
});

/** 清空全部券（可选连同兑换记录一起清） */
app.delete('/admin/all', async (c) => {
  const bad = requireAdmin(c);
  if (bad) return bad;
  const u = c.get('user');

  // 安全闸门：必须显式确认，防止误触
  const body = await c.req.json().catch(() => ({}));
  const confirm = String(c.req.query('confirm') || body.confirm || '');
  if (confirm !== '1' && confirm !== 'true') {
    const cnt = await c.env.DB.prepare('SELECT COUNT(*) AS n FROM redeem_codes').first();
    return fail(c, `此操作会删除全部 ${cnt?.n || 0} 张券，且不可恢复。请带上确认参数重试。`);
  }

  const keepLogs = body.keepLogs !== false;   // 默认保留兑换记录（便于追溯谁用过）
  const before = await c.env.DB.prepare('SELECT COUNT(*) AS n FROM redeem_codes').first();
  await c.env.DB.prepare('DELETE FROM redeem_codes').run();
  let logCleared = 0;
  if (!keepLogs) {
    const lb = await c.env.DB.prepare('SELECT COUNT(*) AS n FROM redeem_logs').first();
    logCleared = lb?.n || 0;
    await c.env.DB.prepare('DELETE FROM redeem_logs').run();
  }

  await audit(c, u.id, 'redeem.purge', '全部券', `删除 ${before?.n || 0} 张${keepLogs ? '（保留兑换记录）' : `，并清空 ${logCleared} 条记录`}`);
  return ok(c, { deleted: before?.n || 0, logCleared });
});

/** 删除 */
app.delete('/admin/:id', async (c) => {
  const bad = requireAdmin(c);
  if (bad) return bad;
  const id = Number(c.req.param('id'));
  const row = await c.env.DB.prepare('SELECT code FROM redeem_codes WHERE id = ?').bind(id).first();
  if (!row) return fail(c, '兑换码不存在', 404);
  await c.env.DB.prepare('DELETE FROM redeem_codes WHERE id = ?').bind(id).run();
  await audit(c, c.get('user').id, 'redeem.delete', row.code, '');
  return ok(c, {});
});

export default app;
