/**
 * Z.103 · Passkey（WebAuthn）后端真实现
 *
 * 站长在「像 app.dotlo.org 那样」里点名要 Passkey 登录入口，并要求接真实 API，
 * 所以这里不是摆个按钮：完整实现注册 / 认证两条链，凭据与 challenge 都落 D1，
 * 验签走 Workers 原生 Web Crypto（ES256 / P-256），成功后复用 createSession
 * 与 setSessionCookie，与密码 / 邮箱验证码登录同一套会话口径。
 *
 * 表用运行时 CREATE TABLE IF NOT EXISTS（与 oauthProvider.ts 同口径），不动
 * schema.sql、不触发 CI 的远程 D1 初始化。
 */
import { randomToken } from './crypto.js';
import { now } from './util.js';

export const PASSKEY_CHALLENGE_TTL_MS = 5 * 60 * 1000;
export const PASSKEY_RP_NAME = 'Noxc';

const enc = new TextEncoder();
const ensured = new WeakSet<object>();

export async function ensurePasskeyTables(env: any): Promise<void> {
  const db = env?.DB;
  if (!db) return;
  if (typeof db === 'object' && ensured.has(db as object)) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS passkey_credentials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    credential_id TEXT NOT NULL UNIQUE,
    public_key TEXT NOT NULL,
    sign_count INTEGER NOT NULL DEFAULT 0,
    transports TEXT NOT NULL DEFAULT '',
    name TEXT NOT NULL DEFAULT 'Passkey',
    created_at INTEGER NOT NULL,
    last_used_at INTEGER
  )`).run();
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_passkey_user ON passkey_credentials(user_id)').run();
  await db.prepare(`CREATE TABLE IF NOT EXISTS passkey_challenges (
    challenge TEXT PRIMARY KEY,
    kind TEXT NOT NULL,
    user_id INTEGER NOT NULL DEFAULT 0,
    expires_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL
  )`).run();
  if (typeof db === 'object') ensured.add(db as object);
}

/* ── base64url ───────────────────────────────────────────────────── */

export function b64url(buf: ArrayBuffer | Uint8Array): string {
  const b = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = '';
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function unb64url(s: string): Uint8Array {
  const t = String(s || '').replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(t + '='.repeat((4 - t.length % 4) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/* ── 精简 CBOR 解码（只解 attestationObject / COSE key 需要的类型） ── */

type Cbor = number | bigint | string | Uint8Array | boolean | null | Cbor[] | Map<Cbor, Cbor>;

function cborRead(buf: Uint8Array, p: { i: number }): Cbor {
  if (p.i >= buf.length) throw new Error('CBOR 截断');
  const ib = buf[p.i++];
  const major = ib >> 5;
  const ai = ib & 31;
  let len = 0;
  if (ai < 24) len = ai;
  else if (ai === 24) len = buf[p.i++];
  else if (ai === 25) { len = (buf[p.i] << 8) | buf[p.i + 1]; p.i += 2; }
  else if (ai === 26) { len = (buf[p.i] * 2 ** 24) + (buf[p.i + 1] << 16) + (buf[p.i + 2] << 8) + buf[p.i + 3]; p.i += 4; }
  else throw new Error('不支持的 CBOR 长度');
  if (major === 0) return len;
  if (major === 1) return -1 - len;
  if (major === 2) { const v = buf.slice(p.i, p.i + len); p.i += len; return v; }
  if (major === 3) { const v = new TextDecoder().decode(buf.slice(p.i, p.i + len)); p.i += len; return v; }
  if (major === 4) { const a: Cbor[] = []; for (let k = 0; k < len; k++) a.push(cborRead(buf, p)); return a; }
  if (major === 5) {
    const m = new Map<Cbor, Cbor>();
    for (let k = 0; k < len; k++) { const key = cborRead(buf, p); m.set(key, cborRead(buf, p)); }
    return m;
  }
  if (major === 7) { if (ai === 20) return false; if (ai === 21) return true; return null; }
  throw new Error('不支持的 CBOR major type');
}

export function decodeCbor(buf: Uint8Array): Cbor { return cborRead(buf, { i: 0 }); }

/** 从 attestationObject.authData 抽出 credentialId 与 COSE 公钥 → JWK。 */
export function parseAttestation(attestationB64: string): {
  credentialId: string; publicKeyJwk: JsonWebKey; signCount: number; rpIdHash: Uint8Array;
} {
  const obj: any = decodeCbor(unb64url(attestationB64));
  if (!(obj instanceof Map)) throw new Error('attestationObject 格式错误');
  const authData = obj.get('authData');
  if (!(authData instanceof Uint8Array) || authData.length < 37) throw new Error('authData 过短');
  const rpIdHash = authData.slice(0, 32);
  const flags = authData[32];
  const signCount = ((authData[33] << 24) | (authData[34] << 16) | (authData[35] << 8) | authData[36]) >>> 0;
  if (!(flags & 0x40)) throw new Error('缺少 attestedCredentialData');
  let i = 37 + 16; // 跳过 aaguid
  if (i + 2 > authData.length) throw new Error('credentialId 长度缺失');
  const idLen = (authData[i] << 8) | authData[i + 1];
  i += 2;
  const credId = authData.slice(i, i + idLen);
  i += idLen;
  if (credId.length !== idLen) throw new Error('credentialId 截断');
  const cose: any = decodeCbor(authData.slice(i));
  if (!(cose instanceof Map)) throw new Error('COSE 公钥格式错误');
  const x = cose.get(-2), y = cose.get(-3);
  if (!(x instanceof Uint8Array) || !(y instanceof Uint8Array)) throw new Error('仅支持 ES256 (P-256) 凭据');
  return {
    credentialId: b64url(credId),
    publicKeyJwk: {
      kty: 'EC', crv: 'P-256', alg: 'ES256', ext: false,
      x: b64url(x), y: b64url(y),
    },
    signCount, rpIdHash,
  };
}

/* ── clientDataJSON 校验 ─────────────────────────────────────────── */

export async function verifyClientData(b64: string, expect: {
  type: 'webauthn.create' | 'webauthn.get'; challenge: string; origin: string;
}): Promise<boolean> {
  try {
    const d = JSON.parse(new TextDecoder().decode(unb64url(b64)));
    if (d.type !== expect.type) return false;
    if (String(d.challenge || '') !== expect.challenge) return false;
    if (String(d.origin || '') !== expect.origin) return false;
    return true;
  } catch { return false; }
}

/** ES256 验签：signature 是 DER 形式的 ECDSA 签名，Web Crypto 要 raw(r||s)。 */
export async function verifyAssertionSig(jwk: JsonWebKey, signatureB64: string,
  authData: Uint8Array, clientDataB64: string): Promise<boolean> {
  try {
    const key = await crypto.subtle.importKey('jwk', jwk,
      { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    const clientHash = await crypto.subtle.digest('SHA-256', unb64url(clientDataB64));
    const signed = new Uint8Array(authData.length + 32);
    signed.set(authData, 0);
    signed.set(new Uint8Array(clientHash), authData.length);
    const sig = derToRaw(unb64url(signatureB64));
    return await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, sig, signed);
  } catch { return false; }
}

function derToRaw(der: Uint8Array): Uint8Array {
  let i = 0;
  if (der[i++] !== 0x30) throw new Error('签名非 DER 序列');
  const seqLen = der[i++];
  void seqLen;
  const ints: Uint8Array[] = [];
  for (let k = 0; k < 2; k++) {
    if (der[i++] !== 0x02) throw new Error('签名非 DER 整数');
    const n = der[i++];
    let v = der.slice(i, i + n); i += n;
    while (v.length > 32 && v[0] === 0) v = v.slice(1);
    while (v.length < 32) v = new Uint8Array([0, ...v]);
    ints.push(v.slice(-32));
  }
  const out = new Uint8Array(64);
  out.set(ints[0], 0); out.set(ints[1], 32);
  return out;
}

/* ── challenge（一次性，5 分钟） ─────────────────────────────────── */

export async function issueChallenge(env: any, kind: 'register' | 'login', userId = 0): Promise<string> {
  await ensurePasskeyTables(env);
  const challenge = b64url(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.prepare(
    'INSERT INTO passkey_challenges (challenge, kind, user_id, expires_at, created_at) VALUES (?,?,?,?,?)'
  ).bind(challenge, kind, userId, now() + PASSKEY_CHALLENGE_TTL_MS, now()).run();
  return challenge;
}

/** 原子消费：UPDATE ... WHERE 由 meta.changes 判断是否抢到，杜绝重放。 */
export async function consumeChallenge(env: any, challenge: string, kind: 'register' | 'login') {
  await ensurePasskeyTables(env);
  const upd: any = await env.DB.prepare(
    'UPDATE passkey_challenges SET expires_at = 0 WHERE challenge = ? AND kind = ? AND expires_at > ?'
  ).bind(String(challenge || ''), kind, now()).run().catch(() => null);
  if (!upd?.meta?.changes) return null;
  const row: any = await env.DB.prepare('SELECT * FROM passkey_challenges WHERE challenge = ?')
    .bind(String(challenge || '')).first().catch(() => null);
  return row && Number(row.expires_at) === 0 ? row : null;
}

/* ── 凭据存取 ────────────────────────────────────────────────────── */

export async function listCredentials(env: any, userId: number) {
  await ensurePasskeyTables(env);
  const { results } = await env.DB.prepare(
    'SELECT id, credential_id, name, transports, created_at, last_used_at FROM passkey_credentials WHERE user_id = ? ORDER BY created_at DESC'
  ).bind(userId).all();
  return (results || []).map((r: any) => ({
    id: Number(r.id), credentialId: String(r.credential_id),
    name: String(r.name || 'Passkey'), createdAt: Number(r.created_at || 0),
    lastUsedAt: r.last_used_at ? Number(r.last_used_at) : null,
  }));
}

export async function saveCredential(env: any, userId: number, p: {
  credentialId: string; publicKeyJwk: JsonWebKey; signCount: number; transports?: string[]; name?: string;
}) {
  await ensurePasskeyTables(env);
  const exists: any = await env.DB.prepare('SELECT id FROM passkey_credentials WHERE credential_id = ?')
    .bind(p.credentialId).first().catch(() => null);
  if (exists) return { error: '该 Passkey 已注册过' };
  await env.DB.prepare(
    `INSERT INTO passkey_credentials
     (user_id, credential_id, public_key, sign_count, transports, name, created_at)
     VALUES (?,?,?,?,?,?,?)`
  ).bind(userId, p.credentialId, JSON.stringify(p.publicKeyJwk), p.signCount,
    JSON.stringify(p.transports || []), String(p.name || 'Passkey').slice(0, 60), now()).run();
  return { ok: true };
}

export async function findCredential(env: any, credentialId: string) {
  await ensurePasskeyTables(env);
  return env.DB.prepare('SELECT * FROM passkey_credentials WHERE credential_id = ?')
    .bind(String(credentialId || '')).first().catch(() => null) as Promise<any>;
}

export async function touchCredential(env: any, id: number, signCount: number) {
  await env.DB.prepare('UPDATE passkey_credentials SET sign_count = ?, last_used_at = ? WHERE id = ?')
    .bind(signCount, now(), id).run().catch(() => {});
}

export async function deleteCredential(env: any, id: number, userId: number) {
  await ensurePasskeyTables(env);
  const r: any = await env.DB.prepare('DELETE FROM passkey_credentials WHERE id = ? AND user_id = ?')
    .bind(id, userId).run();
  return !!r?.meta?.changes;
}

/** rpId 只取请求的 hostname，不接受客户端传值（防 RpID 混淆）。 */
export function rpIdOf(c: any): string {
  try { return new URL(c.req.url).hostname; } catch { return ''; }
}
export function originOf(c: any): string {
  try { return new URL(c.req.url).origin; } catch { return ''; }
}

export function b64OfUserId(id: number): string {
  return b64url(enc.encode(String(id)));
}
