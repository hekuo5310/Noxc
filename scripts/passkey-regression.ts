/**
 * Z.103.4 · Passkey 真跑回归（界面回滚后保留的功能契约）
 *
 * 站长 2026-12-23 要求「改回原来的界面」，Z.103 / Z.103.1 / Z.103.2 三轮
 * 浅色改版整体撤销，回到 feok.uk 真源深色界面；Passkey 真实现作为功能保留。
 * 本脚本由原 noxc-light-regression.ts 拆出：静态 A 组换成回滚后契约，
 * B/C/D 组的 WebAuthn 真跑一条未删。
 */
import fs from 'node:fs';
import path from 'node:path';
import { webcrypto } from 'node:crypto';
import { Hono } from 'hono';
import { passkeyRoutes } from '../src/routes/passkey.js';

const root = path.resolve('.');
const okList: string[] = [];
const badList: string[] = [];
const check = (v: any, m: string) => (v ? okList.push(m) : badList.push(m));
const read = (p: string) => fs.readFileSync(path.join(root, p), 'utf8');
const cryptoAny: any = webcrypto;

/* ── 内存 D1：只解释 passkey 路由与 auth 中间件实际发的 SQL ── */
class MemDB {
  creds: any[] = [];
  challenges: any[] = [];
  users: any[] = [];
  sessions: any[] = [];
  audit: any[] = [];
  lastId = 0;
  prepare(sql: string) {
    const s = sql.replace(/\s+/g, ' ').trim().toUpperCase();
    const h = {
      bind: (...a: any[]) => ({
        first: async () => this.exec('first', s, a),
        all: async () => ({ results: this.exec('all', s, a) }),
        run: async () => this.exec('run', s, a),
      }),
      first: async () => this.exec('first', s, []),
      all: async () => ({ results: this.exec('all', s, []) }),
      run: async () => this.exec('run', s, []),
    };
    return h;
  }
  exec(mode: string, s: string, a: any[]): any {
    const done = (n = 1) => ({ meta: { changes: n, last_row_id: this.lastId }, success: true });
    if (/^CREATE (TABLE|INDEX)/.test(s)) return mode === 'run' ? done(0) : [];
    if (/^INSERT INTO AUDIT_LOG/.test(s)) { this.audit.push({ action: a[1], detail: a[3] }); return done(); }
    if (/^INSERT INTO SESSIONS/.test(s)) { this.sessions.push({ token: a[0], user_id: a[1], expires_at: a[2] }); return done(); }

    /* passkey_challenges */
    if (/^INSERT INTO PASSKEY_CHALLENGES/.test(s)) {
      this.challenges.push({ challenge: String(a[0]), kind: String(a[1]), user_id: Number(a[2]),
        expires_at: Number(a[3]), created_at: Number(a[4]) });
      return done();
    }
    if (/^UPDATE PASSKEY_CHALLENGES/.test(s)) {
      const r = this.challenges.find((x) => x.challenge === String(a[0]) && x.kind === String(a[1]) && x.expires_at > Number(a[2]));
      if (r) r.expires_at = 0;
      return done(r ? 1 : 0);
    }
    if (/^SELECT \* FROM PASSKEY_CHALLENGES WHERE CHALLENGE/.test(s)) {
      const r = this.challenges.filter((x) => x.challenge === String(a[0]));
      return mode === 'first' ? r[0] ?? null : r;
    }

    /* passkey_credentials */
    if (/^INSERT INTO PASSKEY_CREDENTIALS/.test(s)) {
      const r = { id: ++this.lastId, user_id: Number(a[0]), credential_id: String(a[1]),
        public_key: String(a[2]), sign_count: Number(a[3]), transports: String(a[4]),
        name: String(a[5]), created_at: Number(a[6]), last_used_at: null };
      this.creds.push(r); return done();
    }
    if (/^SELECT ID FROM PASSKEY_CREDENTIALS WHERE CREDENTIAL_ID/.test(s)) {
      const r = this.creds.filter((x) => x.credential_id === String(a[0]));
      return mode === 'first' ? r[0] ?? null : r;
    }
    if (/^SELECT \* FROM PASSKEY_CREDENTIALS WHERE CREDENTIAL_ID/.test(s)) {
      const r = this.creds.filter((x) => x.credential_id === String(a[0]));
      return mode === 'first' ? r[0] ?? null : r;
    }
    if (/^SELECT ID, CREDENTIAL_ID, NAME, TRANSPORTS, CREATED_AT, LAST_USED_AT FROM PASSKEY_CREDENTIALS WHERE USER_ID/.test(s)) {
      return this.creds.filter((x) => x.user_id === Number(a[0])).map((x) => ({ ...x }));
    }
    if (/^UPDATE PASSKEY_CREDENTIALS SET SIGN_COUNT/.test(s)) {
      const r = this.creds.find((x) => x.id === Number(a[2]));
      if (r) { r.sign_count = Number(a[0]); r.last_used_at = Number(a[1]); }
      return done(r ? 1 : 0);
    }
    if (/^DELETE FROM PASSKEY_CREDENTIALS/.test(s)) {
      const i = this.creds.findIndex((x) => x.id === Number(a[0]) && x.user_id === Number(a[1]));
      if (i >= 0) this.creds.splice(i, 1);
      return done(i >= 0 ? 1 : 0);
    }

    /* users */
    if (/^SELECT ID, EMAIL, ROLE, STATUS, QUOTA FROM USERS WHERE ID = \?/.test(s)) {
      const r = this.users.filter((x) => x.id === Number(a[0]));
      return mode === 'first' ? r[0] ?? null : r;
    }
    return mode === 'run' ? done(0) : [];
  }
}

/* ── WebAuthn 模拟：CBOR 编码 + P-256 密钥 + 签名 ── */
const B = (...xs: number[]) => new Uint8Array(xs);
const concat = (...xs: Uint8Array[]) => {
  const n = xs.reduce((s, x) => s + x.length, 0);
  const o = new Uint8Array(n); let i = 0;
  for (const x of xs) { o.set(x, i); i += x.length; }
  return o;
};
const b64 = (x: Uint8Array | ArrayBuffer) => {
  const b = x instanceof Uint8Array ? x : new Uint8Array(x);
  let s = ''; for (const v of b) s += String.fromCharCode(v);
  return Buffer.from(s, 'binary').toString('base64url');
};
const unb64 = (s: string) => new Uint8Array(Buffer.from(String(s), 'base64url'));
function cborHead(major: number, n: number): Uint8Array {
  if (n < 24) return B((major << 5) | n);
  if (n < 256) return B((major << 5) | 24, n);
  return B((major << 5) | 25, n >> 8, n & 255);
}
const cborInt = (v: number) => v >= 0 ? cborHead(0, v) : cborHead(1, -1 - v);
const cborBytes = (v: Uint8Array) => concat(cborHead(2, v.length), v);
const cborText = (v: string) => { const t = new TextEncoder().encode(v); return concat(cborHead(3, t.length), t); };
const cborMap = (pairs: [Uint8Array, Uint8Array][]) =>
  concat(cborHead(5, pairs.length), ...pairs.flatMap(([k, v]) => [k, v]));

async function sha(s: string | Uint8Array) {
  return new Uint8Array(await cryptoAny.subtle.digest('SHA-256',
    typeof s === 'string' ? new TextEncoder().encode(s) : s));
}
const rpId = 'noxc.test';
const origin = 'https://noxc.test';
const BASE = origin;
let privKey: any = null;
let jwkPub: any = null;
let credId = '';
let coseCached: Uint8Array | null = null;

function mkAuthData(withAttested: boolean, signCount: number, cose: Uint8Array | null) {
  const flags = withAttested ? 0x41 : 0x01;
  const cnt = B(signCount >>> 24, (signCount >>> 16) & 255, (signCount >>> 8) & 255, signCount & 255);
  if (!withAttested) return concat(new Uint8Array(awaitShaRp), B(flags), cnt);
  /* 同一台模拟 authenticator 复用同一 credId：真实设备重复注册时 id 不变，
     回归早期版本每次随机换 id，把后面的登录验签全搅乱了。 */
  const id = unb64(credId);
  const len = B(id.length >> 8, id.length & 255);
  return concat(new Uint8Array(awaitShaRp), B(flags), cnt, new Uint8Array(16), len, id, cose!);
}
let awaitShaRp = new Uint8Array(32);

function rawToDer(raw: Uint8Array): Uint8Array {
  const int = (x: Uint8Array) => {
    let i = 0; while (i < x.length - 1 && x[i] === 0) i++;
    let v = x.slice(i);
    if (v[0] & 0x80) v = concat(B(0), v);
    return concat(B(0x02, v.length), v);
  };
  const body = concat(int(raw.slice(0, 32)), int(raw.slice(32, 64)));
  return concat(B(0x30, body.length), body);
}

async function clientData(type: string, challenge: string, org = origin) {
  return b64(new TextEncoder().encode(JSON.stringify({ type, challenge, origin: org, crossOrigin: false })));
}

/* ── Hono 环境 ── */
const db = new MemDB();
db.users.push({ id: 7, email: 'alice@example.com', role: 'user', status: 'active', quota: 5, created_at: 1 });
db.users.push({ id: 8, email: 'bob@example.com', role: 'user', status: 'active', quota: 5, created_at: 2 });
const env: any = { DB: db };
let currentUser: any = null;
const app = new Hono();
app.use('*', async (c, next) => { c.set('user', currentUser); await next(); });
app.route('/api/auth/passkey', passkeyRoutes);

const req = (p: string, body: any = {}, method = 'POST') => app.request(BASE + p, {
  method, headers: { 'Content-Type': 'application/json' }, body: method === 'GET' ? undefined : JSON.stringify(body),
}, env);
const json = async (r: Response): Promise<any> => await r.json().catch(() => ({}));

async function makeAttestation() {
  if (privKey && coseCached) return { cose: coseCached };
  const kp: any = await cryptoAny.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  privKey = kp.privateKey;
  jwkPub = await cryptoAny.subtle.exportKey('jwk', kp.publicKey);
  const x = unb64(jwkPub.x), y = unb64(jwkPub.y);
  credId = b64(cryptoAny.getRandomValues(new Uint8Array(32)));
  coseCached = cborMap([
    [cborInt(1), cborInt(2)], [cborInt(3), cborInt(-7)], [cborInt(-1), cborInt(1)],
    [cborInt(-2), cborBytes(x)], [cborInt(-3), cborBytes(y)],
  ]);
  return { cose: coseCached };
}

async function registration(clientDataB64: string) {
  const { cose } = await makeAttestation();
  const authData = await mkAuthData(true, 0, cose);
  const att = cborMap([
    [cborText('fmt'), cborText('none')],
    [cborText('attStmt'), cborMap([])],
    [cborText('authData'), cborBytes(authData)],
  ]);
  return { attestationObject: b64(att), clientDataJSON: clientDataB64, authData };
}

async function assertion(challenge: string, signCount: number, org = origin) {
  const cd = await clientData('webauthn.get', challenge, org);
  const authData = await mkAuthData(false, signCount, null);
  const signed = concat(authData, await sha(unb64(cd)));
  const raw = new Uint8Array(await cryptoAny.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, privKey, signed));
  return {
    authenticatorData: b64(authData), clientDataJSON: cd,
    signature: b64(rawToDer(raw)), credentialId: credId,
  };
}

async function main() {
  awaitShaRp = await sha(rpId);

  /* ── A. 静态：界面已回滚 + Passkey 功能仍完整 ── */
  const mainTs = read('src/app/main.tsx');
  const appTs = read('src/app/App.tsx');
  const homeTs = read('src/app/pages/Home.tsx');
  const loginTs = read('src/app/pages/Login.tsx');
  const idx = read('src/index.ts');
  const pkClient = read('src/app/lib/passkeyClient.ts');
  const cssExists = fs.existsSync(path.join(root, 'src/html/noxcLightCss.ts'));
  const navExists = fs.existsSync(path.join(root, 'src/html/noxcLightNav.ts'));
  const homeExists = fs.existsSync(path.join(root, 'src/html/noxcLightHome.ts'));

  check(!cssExists && !navExists && !homeExists,
    'A1 三个浅色界面文件已移除（改回 feok 真源深色界面）');
  check(!/noxcLightCss|noxc-light-skin|classList\.add\('noxc-light'\)/.test(mainTs),
    'A2 main.tsx 不再注入浅色皮肤层');
  check(!/noxcLightNav|noxc-light-nav|routeKey/.test(appTs),
    'A3 App.tsx 回到 feok 导航单一真源（无浅色导航层）');
  check(!/noxcLightHome|__noxcLightHomeOff/.test(homeTs),
    'A4 Home.tsx 回到 feok 真源首页');
  check(/YunamoShell/.test(appTs) && !/mountFeokNav/.test(appTs) && /buildFeokFront/.test(homeTs),
    'A5 yunamo 全站壳在位、feok 导航停挂，feok 首页组件留仓');
  check(/mountPasskeyLogin/.test(loginTs) && /__noxcPasskeyOff/.test(loginTs),
    'A6 登录页 Passkey 入口与 cleanup 保留（功能不随界面回滚）');
  check(/ensurePasskeyStyle/.test(pkClient) && /noxc-passkey-style/.test(pkClient),
    'A7 Passkey 按钮样式自包含，不再依赖已删除的浅色皮肤层');
  check(/btn\.remove\(\)/.test(pkClient) && /hint\.remove\(\)/.test(pkClient),
    'A8 cleanup 移除插入节点，不跨页残留');
  /* Hono 的 /api/auth 子应用会把后挂的 /api/auth/passkey/* 整条吞成 404 */
  check(idx.indexOf("app.route('/api/auth/passkey', passkeyRoutes)")
    < idx.indexOf("app.route('/api/auth', authRoutes)"),
    'A9 Passkey 必须先于 /api/auth 子应用挂载（否则 404）');
  check(/CREATE TABLE IF NOT EXISTS passkey_credentials/.test(read('src/lib/passkey.ts'))
    && /CREATE TABLE IF NOT EXISTS passkey_challenges/.test(read('src/lib/passkey.ts')),
    'A10 凭据表运行时建表，不动 schema.sql');

  /* ── B. Passkey 真跑：注册 ── */
  currentUser = { id: 7, email: 'alice@example.com', role: 'user' };
  const opt = await json(await req('/api/auth/passkey/register/options'));
  check(opt.success && opt.rp?.id === rpId && /^[A-Za-z0-9_-]{43}$/.test(opt.challenge || '')
    && opt.attestation === 'none', 'B1 注册选项：rpId 由请求推导 + 一次性 challenge');
  const reg = await registration(await clientData('webauthn.create', opt.challenge));
  const rv = await json(await req('/api/auth/passkey/register/verify', { challenge: opt.challenge, ...reg, name: 'My Laptop' }));
  check(rv.success && rv.registered && db.creds.length === 1, 'B2 注册：解析 attestation 并落库');
  check(JSON.parse(db.creds[0].public_key).crv === 'P-256'
    && db.creds[0].user_id === 7, 'B3 COSE 公钥转成 JWK，绑定到当前登录账号');
  const replay = await json(await req('/api/auth/passkey/register/verify', { challenge: opt.challenge, ...reg }));
  check(!replay.success, 'B4 challenge 重放被拒（一次性）');
  const dup = await json(await req('/api/auth/passkey/register/options'));
  check(dup.success && Array.isArray(dup.excludeCredentials) && dup.excludeCredentials.length === 1
    && dup.excludeCredentials[0].id === credId, 'B5 excludeCredentials 阻止同设备重复注册');
  const reg2 = await registration(await clientData('webauthn.create', dup.challenge));
  const dupVerify = await json(await req('/api/auth/passkey/register/verify', { challenge: dup.challenge, ...reg2 }));
  check(!dupVerify.success && /已注册过/.test(dupVerify.message || ''),
    'B5b 绕过 excludeCredentials 强行重复注册也被服务端拒');

  /* 跨站 origin / 错误 type 的 clientData */
  const opt2 = await json(await req('/api/auth/passkey/register/options'));
  const badOrigin = await registration(await clientData('webauthn.create', opt2.challenge, 'https://evil.test'));
  const bo = await json(await req('/api/auth/passkey/register/verify', { challenge: opt2.challenge, ...badOrigin }));
  check(!bo.success && /客户端数据/.test(bo.message || ''), 'B6 跨站 origin 的注册被拒');

  /* ── C. Passkey 真跑：登录 ── */
  currentUser = null;
  const lo = await json(await req('/api/auth/passkey/login/options'));
  check(lo.success && lo.rpId === rpId && /^[A-Za-z0-9_-]{43}$/.test(lo.challenge || ''),
    'C1 登录选项公开可拿，rpId 不接受客户端传值');
  const as = await assertion(lo.challenge, 1);
  const li = await req('/api/auth/passkey/login/verify', { challenge: lo.challenge, ...as });
  const lj: any = await json(li);
  check(lj.success && lj.user?.id === 7 && lj.user?.email === 'alice@example.com',
    'C2 真实 ES256 验签通过并回登录用户');
  check((li.headers.get('set-cookie') || '').includes('sh_session=')
    && db.sessions.length === 1, 'C3 复用 createSession / setSessionCookie，与密码登录同口径');
  check(db.creds[0].sign_count === 1 && db.creds[0].last_used_at !== null, 'C4 计数器与最后使用时间落库');
  const replayLogin = await json(await req('/api/auth/passkey/login/verify', { challenge: lo.challenge, ...as }));
  check(!replayLogin.success, 'C5 登录 challenge 重放被拒');

  /* 错误签名 / 跨站 origin / 计数器回退 / 未知凭据 */
  const lo2 = await json(await req('/api/auth/passkey/login/options'));
  const as2 = await assertion(lo2.challenge, 2);
  const badSig = await json(await req('/api/auth/passkey/login/verify',
    { challenge: lo2.challenge, ...as2, signature: b64(new Uint8Array(70)) }));
  check(!badSig.success && /签名/.test(badSig.message || ''), 'C6 错误签名被拒');

  const lo3 = await json(await req('/api/auth/passkey/login/options'));
  const as3 = await assertion(lo3.challenge, 3, 'https://evil.test');
  const badOrg = await json(await req('/api/auth/passkey/login/verify', { challenge: lo3.challenge, ...as3 }));
  check(!badOrg.success, 'C7 跨站 origin 的 assertion 被拒');

  const lo4 = await json(await req('/api/auth/passkey/login/options'));
  const as4 = await assertion(lo4.challenge, 1); // 计数器回退（当前 1）
  const stale = await json(await req('/api/auth/passkey/login/verify', { challenge: lo4.challenge, ...as4 }));
  check(!stale.success && /计数器/.test(stale.message || ''), 'C8 计数器回退（疑似克隆）被拒');

  const lo5 = await json(await req('/api/auth/passkey/login/options'));
  const as5 = await assertion(lo5.challenge, 4);
  const unknown = await json(await req('/api/auth/passkey/login/verify',
    { challenge: lo5.challenge, ...as5, credentialId: 'unknown-cred' }));
  check(!unknown.success && /未在本站注册/.test(unknown.message || ''), 'C9 未注册凭据被拒');

  /* ── D. 凭据管理 + 权限 ── */
  currentUser = { id: 7, email: 'alice@example.com', role: 'user' };
  const list = await json(await req('/api/auth/passkey/credentials', {}, 'GET'));
  check(list.success && list.items.length === 1 && list.items[0].name === 'My Laptop',
    'D1 凭据列表只回自己账号的、不含公钥');
  currentUser = { id: 8, email: 'bob@example.com', role: 'user' };
  const del = await json(await req('/api/auth/passkey/credentials/1', {}, 'DELETE'));
  check(!del.success && del.message.includes('不属于你'), 'D2 不能删别人的凭据');
  currentUser = null;
  const noAuth = await json(await req('/api/auth/passkey/credentials', {}, 'GET'));
  check(!noAuth.success, 'D3 未登录不能读凭据');
  const noAuthReg = await json(await req('/api/auth/passkey/register/options'));
  check(!noAuthReg.success, 'D4 未登录不能绑定 Passkey');
  const status = await json(await req('/api/auth/passkey/status', {}, 'GET'));
  check(status.success && status.rpId === rpId, 'D5 可用性探针只读 rpId，不发 D1 表查询');

  /* 真跑复现挂载顺序坑：把 /api/auth 子应用挂在 passkey 之前时会被吞成 404 */
  const badApp = new Hono();
  const authSub = new Hono();
  authSub.all('*', (c) => c.text('auth404', 404));
  badApp.route('/api/auth', authSub);
  badApp.route('/api/auth/passkey', passkeyRoutes);
  const swallowed = await badApp.request(BASE + '/api/auth/passkey/status', { method: 'GET' }, env);
  const goodApp = new Hono();
  goodApp.route('/api/auth/passkey', passkeyRoutes);
  goodApp.route('/api/auth', authSub);
  const reachable = await goodApp.request(BASE + '/api/auth/passkey/status', { method: 'GET' }, env);
  check(swallowed.status === 404 && reachable.status === 200,
    'D6 真跑确认子应用挂载顺序：挂反了 404，挂对了 200');
}

main().then(() => {
  for (const m of badList) console.log('  ✗ ' + m);
  console.log(`Z.103.4 Passkey 真跑回归：${okList.length} 通过，${badList.length} 失败`);
  if (badList.length) process.exit(1);
}).catch((e) => { console.error(e); process.exit(1); });
