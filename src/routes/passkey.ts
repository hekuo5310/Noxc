/**
 * Z.103 · Passkey 路由（挂 /api/auth/passkey）
 *
 * 注册两条需登录（把 Passkey 绑到已有账号），登录两条公开。
 * challenge 一次性、5 分钟；rpId / origin 由请求 URL 推导，绝不信任客户端传值；
 * 登录成功后复用 createSession + setSessionCookie，与密码登录同一会话口径。
 */
import { Hono } from 'hono';
import { ok, fail, audit, now } from '../lib/util.js';
import { createSession, setSessionCookie } from '../middleware/auth.js';
import {
  ensurePasskeyTables, PASSKEY_RP_NAME, parseAttestation, verifyClientData,
  verifyAssertionSig, issueChallenge, consumeChallenge,
  listCredentials, saveCredential, findCredential, touchCredential, deleteCredential,
  rpIdOf, originOf, b64OfUserId, unb64url, b64url,
} from '../lib/passkey.js';

export const passkeyRoutes = new Hono();

const body = (c: any) => c.req.json().catch(() => ({}));
const needUser = (c: any) => {
  const u = c.get('user');
  return u && u.id ? u : null;
};

/** ① 注册选项：需登录；excludeCredentials 防止同一设备重复注册。 */
passkeyRoutes.post('/register/options', async (c) => {
  const u = needUser(c);
  if (!u) return fail(c, '请先登录后再绑定 Passkey', 401);
  await ensurePasskeyTables(c.env);
  const existing = await listCredentials(c.env, Number(u.id));
  const challenge = await issueChallenge(c.env, 'register', Number(u.id));
  return ok(c, {
    challenge,
    rp: { id: rpIdOf(c), name: PASSKEY_RP_NAME },
    user: { id: b64OfUserId(Number(u.id)), name: String(u.email || ''), displayName: String(u.email || '').split('@')[0] },
    pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
    authenticatorSelection: { residentKey: 'preferred', userVerification: 'preferred' },
    attestation: 'none',
    timeout: 60000,
    excludeCredentials: existing.map((e) => ({ type: 'public-key', id: e.credentialId })),
  });
});

/** ② 注册校验：解 attestationObject → COSE 公钥 → 落库。 */
passkeyRoutes.post('/register/verify', async (c) => {
  const u = needUser(c);
  if (!u) return fail(c, '请先登录后再绑定 Passkey', 401);
  const b: any = await body(c);
  const ch = await consumeChallenge(c.env, String(b.challenge || ''), 'register');
  if (!ch || Number(ch.user_id) !== Number(u.id)) return fail(c, 'challenge 无效或已过期，请重试');
  if (!(await verifyClientData(String(b.clientDataJSON || ''), {
    type: 'webauthn.create', challenge: String(b.challenge || ''), origin: originOf(c),
  }))) return fail(c, '客户端数据校验失败（origin / challenge 不符）');
  let parsed;
  try { parsed = parseAttestation(String(b.attestationObject || '')); }
  catch (e: any) { return fail(c, e?.message || 'attestation 解析失败'); }
  /* rpIdHash 必须等于 SHA-256(rpId)：钳住跨站注册 */
  const rpHash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rpIdOf(c))));
  if (b64url(rpHash) !== b64url(parsed.rpIdHash)) return fail(c, 'rpIdHash 与本站点不符');
  const out: any = await saveCredential(c.env, Number(u.id), {
    credentialId: parsed.credentialId, publicKeyJwk: parsed.publicKeyJwk,
    signCount: parsed.signCount, transports: Array.isArray(b.transports) ? b.transports.map(String) : [],
    name: String(b.name || 'Passkey').slice(0, 60),
  });
  if (out.error) return fail(c, out.error);
  await audit(c, Number(u.id), 'passkey.register', parsed.credentialId.slice(0, 24), '绑定 Passkey');
  return ok(c, { registered: true });
});

/** ③ 登录选项：公开；不列 allowCredentials，让浏览器自己选已发现的 Passkey。 */
passkeyRoutes.post('/login/options', async (c) => {
  const challenge = await issueChallenge(c.env, 'login');
  return ok(c, {
    challenge, rpId: rpIdOf(c), timeout: 60000,
    userVerification: 'preferred', allowCredentials: [],
  });
});

/** ④ 登录校验：验签 → 查凭据 → 建会话。 */
passkeyRoutes.post('/login/verify', async (c) => {
  const b: any = await body(c);
  const challenge = String(b.challenge || '');
  const ch = await consumeChallenge(c.env, challenge, 'login');
  if (!ch) return fail(c, 'challenge 无效或已过期，请重试', 401);
  if (!(await verifyClientData(String(b.clientDataJSON || ''), {
    type: 'webauthn.get', challenge, origin: originOf(c),
  }))) return fail(c, '客户端数据校验失败', 401);
  const credId = String(b.credentialId || b.rawId || '');
  const row: any = await findCredential(c.env, credId);
  if (!row) return fail(c, '该 Passkey 未在本站注册', 401);
  let authData: Uint8Array;
  try { authData = unb64url(String(b.authenticatorData || '')); } catch { return fail(c, 'authenticatorData 格式错误', 401); }
  if (authData.length < 37) return fail(c, 'authenticatorData 过短', 401);
  const rpHash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rpIdOf(c))));
  if (b64url(authData.slice(0, 32)) !== b64url(rpHash)) return fail(c, 'rpIdHash 与本站点不符', 401);
  const flags = authData[32];
  if (!(flags & 0x01)) return fail(c, '未检测到用户在场（UP 标志缺失）', 401);
  let jwk: JsonWebKey;
  try { jwk = JSON.parse(String(row.public_key || '{}')); } catch { return fail(c, '凭据公钥损坏', 401); }
  const good = await verifyAssertionSig(jwk, String(b.signature || ''), authData, String(b.clientDataJSON || ''));
  if (!good) return fail(c, 'Passkey 签名校验失败', 401);
  const signCount = ((authData[33] << 24) | (authData[34] << 16) | (authData[35] << 8) | authData[36]) >>> 0;
  if (signCount > 0 && signCount <= Number(row.sign_count || 0))
    return fail(c, '计数器异常，疑似凭据克隆', 401);
  const user: any = await c.env.DB.prepare(
    'SELECT id, email, role, status, quota FROM users WHERE id = ?'
  ).bind(Number(row.user_id)).first().catch(() => null);
  if (!user || String(user.status) === 'banned') return fail(c, '账号不可用', 401);
  await touchCredential(c.env, Number(row.id), signCount);
  const s = await createSession(c, Number(user.id), true);
  setSessionCookie(c, s.token, s.maxAge);
  await audit(c, Number(user.id), 'passkey.login', String(row.id), 'Passkey 登录');
  return ok(c, { user: { id: user.id, email: user.email, role: user.role } });
});

/** ⑤ 凭据管理（供账户设置页接真实 API） */
passkeyRoutes.get('/credentials', async (c) => {
  const u = needUser(c);
  if (!u) return fail(c, '请先登录', 401);
  return ok(c, { items: await listCredentials(c.env, Number(u.id)) });
});

passkeyRoutes.delete('/credentials/:id', async (c) => {
  const u = needUser(c);
  if (!u) return fail(c, '请先登录', 401);
  const id = Number(c.req.param('id'));
  if (!id) return fail(c, '参数错误');
  const gone = await deleteCredential(c.env, id, Number(u.id));
  if (!gone) return fail(c, '凭据不存在或不属于你', 404);
  await audit(c, Number(u.id), 'passkey.delete', String(id), '删除 Passkey');
  return ok(c, { deleted: true });
});

/** 可用性探针（前端决定是否显示入口；不发 D1） */
passkeyRoutes.get('/status', async (c) => ok(c, { rpId: rpIdOf(c), now: now() }));
