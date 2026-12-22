/**
 * Z.102 · Noxc OAuth Provider 真跑回归
 *
 * 站长要「Noxc 自己的 OAuth，让部分站点用 Noxc 账号登录该站点」。
 * 这里真跑 Hono 路由 + 内存 D1：登记应用 → 授权确认 → 授权码 + PKCE →
 * token → userinfo → revoke / refresh → 轮换 / 停用，外加静态守住 UI 与登录回跳。
 *
 * 与 /oauth/nodeloc、/oauth/github（本站作为客户端）无关，别混。
 */
import fs from 'node:fs';
import path from 'node:path';
import { Hono } from 'hono';
import { sha256 } from '../src/lib/crypto.js';
import {
  oauthProviderRoutes, oauthDiscoveryRoutes, oauthAdminRoutes, oauthPublicRoutes,
} from '../src/routes/oauthProvider.js';
import {
  pkceChallenge, OAUTH_SCOPES, OAUTH_REFRESH_TTL_MS,
  issueOAuthTokens, rotateOAuthRefresh, saveOAuthConsent, hasOAuthConsent,
} from '../src/lib/oauthProvider.js';

const root = path.resolve('.');
const okList: string[] = [];
const badList: string[] = [];
const check = (v: any, m: string) => (v ? okList.push(m) : badList.push(m));
const read = (p: string) => fs.readFileSync(path.join(root, p), 'utf8');

/* ── 内存 D1：只解释 oauthProvider.ts / oauthProvider 路由实际发的 SQL ── */
class MemDB {
  apps: any[] = [];
  codes: any[] = [];
  tokens: any[] = [];
  consents: any[] = [];
  users: any[] = [];
  subdomains: any[] = [];
  seq = 100;
  private lastId = 100;
  prepare(sql: string) {
    const norm = sql.replace(/\s+/g, ' ').trim().toUpperCase();
    const handler = {
      sql, norm,
      bind: (...a: any[]) => ({
        first: async () => this.exec('first', norm, a),
        all: async () => ({ results: this.exec('all', norm, a) }),
        run: async () => this.exec('run', norm, a),
      }),
      first: async () => this.exec('first', norm, []),
      all: async () => ({ results: this.exec('all', norm, []) }),
      run: async () => this.exec('run', norm, []),
    };
    return handler;
  }
  exec(mode: string, s: string, a: any[]): any {
    const done = (changes = 1) => ({ meta: { changes, last_row_id: this.lastId }, success: true });
    if (/^CREATE (TABLE|INDEX)/.test(s)) return mode === 'run' ? done(0) : [];
    if (/^INSERT INTO AUDIT_LOG/.test(s)) return mode === 'run' ? done() : [];

    /* ── oauth_apps ── */
    if (/^INSERT INTO OAUTH_APPS/.test(s)) {
      const r = { id: ++this.seq, client_id: a[0], client_secret_hash: a[1], name: a[2],
        homepage: a[3], redirect_uris: a[4], scopes: a[5], owner_user_id: a[6],
        enabled: 1, created_at: a[7], revoked_at: null };
      this.apps.push(r); this.lastId = r.id; return done();
    }
    if (/^SELECT \* FROM OAUTH_APPS WHERE CLIENT_ID = \?/.test(s)) {
      const r = this.apps.filter((x) => x.client_id === String(a[0])); return mode === 'first' ? r[0] ?? null : r;
    }
    if (/^SELECT \* FROM OAUTH_APPS WHERE ID = \?/.test(s)) {
      const r = this.apps.filter((x) => x.id === Number(a[0])); return mode === 'first' ? r[0] ?? null : r;
    }
    if (/^SELECT ID FROM OAUTH_APPS WHERE REVOKED_AT IS NULL/.test(s))
      return this.apps.filter((x) => x.revoked_at === null).map((x) => ({ id: x.id }));
    if (/^SELECT \* FROM OAUTH_APPS ORDER BY/.test(s))
      return [...this.apps].sort((x, y) => y.created_at - x.created_at || y.id - x.id);
    if (/^UPDATE OAUTH_APPS SET CLIENT_SECRET_HASH/.test(s)) {
      const r = this.apps.find((x) => x.id === Number(a[1]));
      /* 与真实 SQL 一致：只改 secret 哈希，绝不碰 enabled / revoked_at */
      if (r) r.client_secret_hash = a[0];
      return done(r ? 1 : 0);
    }
    if (/^UPDATE OAUTH_APPS SET ENABLED/.test(s)) {
      const r = this.apps.find((x) => x.id === Number(a[2]));
      if (r) { r.enabled = Number(a[0]); r.revoked_at = a[1]; }
      return done(r ? 1 : 0);
    }

    /* ── oauth_codes ── */
    if (/^INSERT INTO OAUTH_CODES/.test(s)) {
      this.codes.push({ code_hash: a[0], app_id: a[1], user_id: a[2], redirect_uri: a[3],
        scopes: a[4], code_challenge: a[5], code_challenge_method: a[6],
        expires_at: a[7], created_at: a[8], used_at: null });
      return done();
    }
    if (/^UPDATE OAUTH_CODES SET USED_AT/.test(s)) {
      const r = this.codes.find((x) => x.code_hash === String(a[1]) && !x.used_at);
      if (r) r.used_at = a[0];
      return done(r ? 1 : 0);
    }
    if (/^SELECT \* FROM OAUTH_CODES WHERE CODE_HASH/.test(s)) {
      const r = this.codes.filter((x) => x.code_hash === String(a[0]));
      return mode === 'first' ? r[0] ?? null : r;
    }

    /* ── oauth_tokens ── */
    if (/^INSERT INTO OAUTH_TOKENS/.test(s)) {
      this.tokens.push({ token_hash: a[0], refresh_hash: a[1], app_id: a[2], user_id: a[3],
        scopes: a[4], expires_at: a[5], created_at: a[6], revoked_at: null });
      return done();
    }
    if (/^SELECT \* FROM OAUTH_TOKENS WHERE TOKEN_HASH = \?/.test(s)) {
      const r = this.tokens.filter((x) => x.token_hash === String(a[0]));
      return mode === 'first' ? r[0] ?? null : r;
    }
    if (/^SELECT \* FROM OAUTH_TOKENS WHERE REFRESH_HASH = \?/.test(s)) {
      const r = this.tokens.filter((x) => x.refresh_hash === String(a[0]));
      return mode === 'first' ? r[0] ?? null : r;
    }
    if (/^UPDATE OAUTH_TOKENS SET REVOKED_AT = \? WHERE APP_ID/.test(s)) {
      let n = 0;
      this.tokens.filter((x) => x.app_id === Number(a[1]) && !x.revoked_at)
        .forEach((x) => { x.revoked_at = a[0]; n++; });
      return done(n);
    }
    if (/^UPDATE OAUTH_TOKENS SET REVOKED_AT = \? WHERE TOKEN_HASH = \?/.test(s)) {
      const r = this.tokens.find((x) => x.token_hash === String(a[1]) && !x.revoked_at);
      if (r) r.revoked_at = a[0];
      return done(r ? 1 : 0);
    }
    if (/^UPDATE OAUTH_TOKENS SET REVOKED_AT = \? WHERE \(TOKEN_HASH/.test(s)) {
      const r = this.tokens.find((x) => (x.token_hash === String(a[1]) || x.refresh_hash === String(a[2])) && !x.revoked_at);
      if (r) r.revoked_at = a[0];
      return done(r ? 1 : 0);
    }

    /* ── oauth_consents ── */
    if (/^INSERT INTO OAUTH_CONSENTS/.test(s)) {
      const hit = this.consents.find((x) => x.app_id === Number(a[0]) && x.user_id === Number(a[1]));
      if (hit) { hit.scopes = a[2]; hit.created_at = a[3]; }
      else this.consents.push({ app_id: a[0], user_id: a[1], scopes: a[2], created_at: a[3] });
      return done();
    }
    if (/^SELECT SCOPES FROM OAUTH_CONSENTS WHERE APP_ID/.test(s)) {
      const r = this.consents.filter((x) => x.app_id === Number(a[0]) && x.user_id === Number(a[1]));
      return mode === 'first' ? r[0] ?? null : r;
    }

    /* ── users / subdomains ── */
    if (/^SELECT ID, EMAIL, ROLE, STATUS, QUOTA, CREATED_AT FROM USERS WHERE ID = \?/.test(s)) {
      const r = this.users.filter((x) => x.id === Number(a[0]));
      return mode === 'first' ? r[0] ?? null : r;
    }
    if (/^SELECT FQDN, STATUS FROM SUBDOMAINS WHERE USER_ID = \?/.test(s)) {
      return this.subdomains.filter((x) => x.user_id === Number(a[0]) && x.status !== 'rejected');
    }
    return mode === 'run' ? done(0) : [];
  }
}

/* ── 环境 / 路由 ── */
const db = new MemDB();
db.users.push({ id: 1, email: 'admin@noxc.local', role: 'admin', status: 'active', quota: -1, created_at: 1 });
db.users.push({ id: 42, email: 'someone@example.com', role: 'user', status: 'active', quota: 5, created_at: 2 });
db.subdomains.push({ user_id: 42, fqdn: 'demo.noxc.uk', status: 'approved' });
const env = { DB: db } as any;
let currentUser: any = null;
const app = new Hono();
app.use('*', async (c, next) => { c.set('user', currentUser); await next(); });
app.route('/oauth', oauthProviderRoutes);
app.route('/.well-known', oauthDiscoveryRoutes);
app.route('/api/oauth', oauthPublicRoutes);
app.route('/api/admin/oauth', oauthAdminRoutes);

const BASE = 'https://noxc.example';
const CALLBACK = 'https://site.example/oauth/callback';
const req = (p: string, init: any = {}) =>
  app.request(BASE + p, init, env);
const json = async (r: Response): Promise<any> => await r.json().catch(() => ({}));
const form = (o: Record<string, any>) => {
  const b = new URLSearchParams();
  Object.entries(o).forEach(([k, v]) => b.set(k, String(v)));
  return { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: BASE }, body: b.toString() };
};
const basic = (id: string, secret: string) =>
  'Basic ' + Buffer.from(id + ':' + secret).toString('base64');
const authorizeQuery = (o: Record<string, any>) => '/oauth/authorize?' + new URLSearchParams(
  Object.entries(o).map(([k, v]) => [k, String(v)]) as any).toString();

async function main() {
  /* ── A. 公开能力面 / 自动发现 ── */
  const pub = await req('/api/oauth/provider');
  const pj: any = await json(pub);
  check(pub.status === 200 && pj.provider === 'Noxc OAuth' && pj.scopes.length === 2
    && pj.endpoints.authorize === '/oauth/authorize', 'A1 公开能力面给出端点 / scope');
  check(!/nxcs_[0-9a-f]|nxc_[0-9a-f]{40}/.test(JSON.stringify(pj)) && /站点设置/.test(pj.note || ''),
    'A2 公开能力面不含任何应用凭据字面量');
  const disc = await req('/.well-known/oauth-authorization-server');
  const dj: any = await json(disc);
  check(disc.status === 200 && dj.issuer === BASE && dj.code_challenge_methods_supported[0] === 'S256',
    'A3 自动发现：issuer / PKCE S256');

  /* ── B. 管理端登记应用（仅一次明文 secret） ── */
  currentUser = { id: 1, role: 'admin', email: 'admin@noxc.local' };
  const badApp = await req('/api/admin/oauth/apps', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Bad', redirectUris: 'http://evil.example/cb', scopes: ['user:read'] }),
  });
  check(badApp.status === 400 && (await json(badApp)).success === false,
    'B1 外部 http 回调被拒（只允许 https / localhost）');
  const xssApp = await req('/api/admin/oauth/apps', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'XSS', homepage: 'javascript:alert(1)',
      redirectUris: CALLBACK, scopes: ['user:read'] }),
  });
  check(xssApp.status === 400 && (await json(xssApp)).success === false,
    'B1b javascript: 主页被登记校验拒绝');
  const longApp = await req('/api/admin/oauth/apps', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Long', redirectUris: 'https://site.example/' + 'a'.repeat(2100),
      scopes: ['user:read'] }),
  });
  check(longApp.status === 400, 'B1c 超 2000 字符回调地址被拒（与授权侧上限一致）');
  const created = await req('/api/admin/oauth/apps', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'My Site', homepage: 'https://site.example',
      redirectUris: CALLBACK, scopes: ['user:read', 'domains:read'] }),
  });
  const cj: any = await json(created);
  const clientId = cj.app?.clientId || '';
  const secret = cj.clientSecret || '';
  check(created.status === 200 && /^nxc_[0-9a-f]{40}$/.test(clientId) && /^nxcs_[0-9a-f]{64}$/.test(secret),
    'B2 登记应用回 client_id / 一次明文 secret');
  check((await sha256(secret)) === db.apps[0]?.client_secret_hash,
    'B3 库里只存 secret 哈希');
  const list = await json(await req('/api/admin/oauth/apps'));
  check(list.apps.length === 1 && list.apps[0].scopes.length === 2
    && !JSON.stringify(list).includes(secret), 'B4 列表不含明文 secret');
  check(list.pkce === 'S256 强制' && list.endpoints.token === '/oauth/token',
    'B5 管理端给出端点与 PKCE 口径');
  check(list.apps[0].clientHint && !('secretHint' in list.apps[0]),
    'B6 列表字段不含误导性的 secretHint');

  /* ── C. /oauth/authorize 参数与登录态 ── */
  const verifier = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-._~';
  const challenge = await pkceChallenge(verifier);
  const baseQ: any = { response_type: 'code', client_id: clientId,
    redirect_uri: CALLBACK, scope: 'user:read domains:read', state: 'random-state-123',
    code_challenge: challenge, code_challenge_method: 'S256' };
  currentUser = null;
  const noLogin = await req(authorizeQuery(baseQ));
  check(noLogin.status === 302 && decodeURIComponent(noLogin.headers.get('location') || '')
    .includes('/oauth/authorize?'), 'C1 未登录跳 /login?next= 回授权页');
  const spoof = await req(authorizeQuery({ ...baseQ, redirect_uri: 'https://evil.example/cb' }));
  const sj: any = await json(spoof);
  check(spoof.status === 400 && sj.error === 'invalid_request'
    && (spoof.headers.get('location') || '') === '', 'C2 未登记 redirect_uri 不回跳，直接 400 JSON');
  const badScope = await req(authorizeQuery({ ...baseQ, scope: 'user:read admin' }));
  const bsLoc = badScope.headers.get('location') || '';
  check(badScope.status === 302 && bsLoc.includes('error=invalid_scope'),
    'C3b 非法 scope 不再静默降权，明确回 invalid_scope');
  const noRespType = await req(authorizeQuery({ ...baseQ, response_type: '' }));
  check((noRespType.headers.get('location') || '').includes('error=invalid_request'),
    'C3c 缺 response_type 按标准回 invalid_request');
  const noPkce = await req(authorizeQuery({ ...baseQ, code_challenge: '' }));
  check(noPkce.status === 302 && (noPkce.headers.get('location') || '').includes('error=invalid_request')
    && (noPkce.headers.get('location') || '').includes('state=random-state-123'),
    'C3 缺 PKCE 按 RFC 回跳 error（带原 state）');
  currentUser = { id: 42, role: 'user', email: 'someone@example.com', quota: 5 };
  const consent = await req(authorizeQuery(baseQ));
  const html = await consent.text();
  check(consent.status === 200 && html.includes('My Site') && html.includes('someone@example.com')
    && html.includes('user:read') && html.includes('不是 NodeLoc / GitHub'),
    'C4 确认页展示应用 / 账号 / scope 并说明是 Noxc 自己的 OAuth');
  check(html.includes('name="code_challenge"') && html.includes('name="state"')
    && html.includes('decision'), 'C5 确认表单带齐隐藏参数与同意/拒绝');
  check((consent.headers.get('cache-control') || '').includes('no-store'),
    'C6 确认页带 Cache-Control: no-store（不缓存登录态信息）');
  /* 老库脏数据：homepage 不是 http(s) 时不能渲染成链接 */
  db.apps[0].homepage = 'javascript:alert(1)';
  db.consents.length = 0;
  const dirty = await req(authorizeQuery(baseQ));
  const dirtyHtml = await dirty.text();
  check(!dirtyHtml.includes('href="javascript:') && dirtyHtml.includes('javascript:alert(1)'),
    'C7 脏 homepage 不生成 javascript: 链接（确认页二次防护）');
  db.apps[0].homepage = 'https://site.example';

  /* ── D. 决策：拒绝 / 同意 ── */
  const noOrigin = await req('/oauth/authorize/decision', {
    ...form({ ...baseQ, decision: 'allow' }),
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
  check(noOrigin.status === 403 && (await json(noOrigin)).error === 'invalid_request',
    'D0 缺 Origin 的授权提交被拒（不再有空档）');
  const denied = await req('/oauth/authorize/decision', form({ ...baseQ, decision: 'deny' }));
  check(denied.status === 302 && (denied.headers.get('location') || '').includes('error=access_denied'),
    'D1 拒绝授权回跳 access_denied');
  const cross = await req('/oauth/authorize/decision', {
    ...form({ ...baseQ, decision: 'allow' }),
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: 'https://evil.example' },
  });
  check(cross.status === 403 && (await json(cross)).error === 'invalid_request',
    'D2 跨站 Origin 提交被拒');
  const allowed = await req('/oauth/authorize/decision', form({ ...baseQ, decision: 'allow' }));
  const loc = allowed.headers.get('location') || '';
  const code = new URL(loc).searchParams.get('code') || '';
  check(allowed.status === 302 && /^nxcode_[0-9a-f]{64}$/.test(code)
    && new URL(loc).searchParams.get('state') === 'random-state-123'
    && (allowed.headers.get('cache-control') || '').includes('no-store'),
    'D3 同意后回跳带 code + 原 state，且 302 不缓存');
  check(db.consents.length === 1 && db.codes.length === 1,
    'D4 授权记忆与一次性授权码落库');

  /* 已同意过：直接回跳新 code，不再弹确认 */
  const again = await req(authorizeQuery(baseQ));
  const code2 = new URL(again.headers.get('location') || '').searchParams.get('code') || '';
  check(again.status === 302 && code2 && code2 !== code, 'D5 已同意的应用直接发码');

  /* ── E. /oauth/token：错误分支 ── */
  const badSecret = await req('/oauth/token', {
    ...form({ grant_type: 'authorization_code', code: code2, redirect_uri: CALLBACK, code_verifier: verifier }),
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: basic(clientId, 'wrong') },
  });
  check(badSecret.status === 401 && (await json(badSecret)).error === 'invalid_client'
    && (badSecret.headers.get('www-authenticate') || '').includes('Basic'),
    'E1 错误 client_secret 回 401 invalid_client + WWW-Authenticate');
  const badVerifier = await req('/oauth/token', {
    ...form({ grant_type: 'authorization_code', code: code2, redirect_uri: CALLBACK, code_verifier: 'wrong-verifier' }),
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: basic(clientId, secret) },
  });
  check((await json(badVerifier)).error === 'invalid_grant', 'E2 错误 PKCE verifier 回 invalid_grant');
  const reuse = await req('/oauth/token', {
    ...form({ grant_type: 'authorization_code', code: code2, redirect_uri: CALLBACK, code_verifier: verifier }),
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: basic(clientId, secret) },
  });
  check((await json(reuse)).error === 'invalid_grant', 'E3 授权码一次性，不可复用');
  const badRedirect = await req('/oauth/token', {
    ...form({ grant_type: 'authorization_code', code, redirect_uri: CALLBACK + '/extra', code_verifier: verifier }),
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: basic(clientId, secret) },
  });
  check((await json(badRedirect)).error === 'invalid_grant',
    'E4 redirect_uri 与授权时不一致被拒');

  /* 正确兑换（用第一次的 code，E4 已把它 redeem 掉 —— 重新授权拿新码） */
  const fresh = await req(authorizeQuery(baseQ));
  const freshCode = new URL(fresh.headers.get('location') || '').searchParams.get('code') || '';
  const tok = await req('/oauth/token', {
    ...form({ grant_type: 'authorization_code', code: freshCode, redirect_uri: CALLBACK, code_verifier: verifier }),
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: basic(clientId, secret) },
  });
  const tj: any = await json(tok);
  check(tok.status === 200 && tj.token_type === 'Bearer' && /^nxat_/.test(tj.access_token || '')
    && tj.refresh_token && tj.scope.includes('user:read') && !('success' in tj),
    'E5 正确 PKCE 换到标准 OAuth token（无 success 外壳）');
  check((await sha256(tj.access_token)) === db.tokens[db.tokens.length - 1].token_hash,
    'E6 access_token 只存哈希');
  check((tok.headers.get('cache-control') || '').includes('no-store')
    && (tok.headers.get('pragma') || '') === 'no-cache',
    'E7 token 响应带 no-store / Pragma（RFC 6749 §5.1）');

  /* ── F. /oauth/userinfo ── */
  const ui = await req('/oauth/userinfo', { headers: { Authorization: 'Bearer ' + tj.access_token } });
  const uj: any = await json(ui);
  check(ui.status === 200 && uj.sub === '42' && uj.email === 'someone@example.com'
    && uj.iss === 'noxc' && !('success' in uj), 'F1 userinfo 回标准 sub / email / iss');
  check(Array.isArray(uj.domains) && uj.domains[0]?.fqdn === 'demo.noxc.uk',
    'F2 domains:read 只回名下域名，只读');
  const postUi = await req('/oauth/userinfo', {
    ...form({ access_token: tj.access_token }),
  });
  const puj: any = await json(postUi);
  check(postUi.status === 200 && puj.sub === '42',
    'F3b POST userinfo 支持标准表单体 access_token');
  const noTok = await req('/oauth/userinfo');
  check(noTok.status === 401 && (noTok.headers.get('www-authenticate') || '').includes('Bearer'),
    'F3 无 token 回 401 + WWW-Authenticate');
  check((ui.headers.get('cache-control') || '').includes('no-store'),
    'F4 userinfo 响应带 no-store');

  /* ── G. refresh / revoke / 轮换 / 停用 ── */
  const rf = await req('/oauth/token', {
    ...form({ grant_type: 'refresh_token', refresh_token: tj.refresh_token }),
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: basic(clientId, secret) },
  });
  const rj: any = await json(rf);
  check(rf.status === 200 && rj.access_token && rj.refresh_token !== tj.refresh_token,
    'G1 refresh 轮换出新的一对 token');
  const rfAgain = await req('/oauth/token', {
    ...form({ grant_type: 'refresh_token', refresh_token: tj.refresh_token }),
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: basic(clientId, secret) },
  });
  check((await json(rfAgain)).error === 'invalid_grant', 'G2 旧 refresh 一次性');
  const oldAccess = await req('/oauth/userinfo', { headers: { Authorization: 'Bearer ' + tj.access_token } });
  check(oldAccess.status === 401, 'G3 refresh 后旧 access 作废');

  const rv = await req('/oauth/revoke', form({ token: rj.access_token }));
  check(rv.status === 200 && (rv.headers.get('cache-control') || '').includes('no-store'),
    'G4 revoke 恒 200（RFC 7009）且不缓存');
  const afterRv = await req('/oauth/userinfo', { headers: { Authorization: 'Bearer ' + rj.access_token } });
  check(afterRv.status === 401, 'G5 撤销后 userinfo 401');

  /* 轮换前先发一对有效 token，用来验证「轮换后已发 token 一并作废」 */
  currentUser = { id: 42, role: 'user', email: 'someone@example.com', quota: 5 };
  const preAuth = await req(authorizeQuery(baseQ));
  const preCode = new URL(preAuth.headers.get('location') || '').searchParams.get('code') || '';
  const preTok: any = await json(await req('/oauth/token', {
    ...form({ grant_type: 'authorization_code', code: preCode, redirect_uri: CALLBACK, code_verifier: verifier }),
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: basic(clientId, secret) },
  }));
  currentUser = { id: 1, role: 'admin', email: 'admin@noxc.local' };
  const rot = await json(await req('/api/admin/oauth/apps/' + db.apps[0].id + '/rotate', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}',
  }));
  check(rot.clientSecret && rot.clientSecret !== secret, 'G6 轮换 secret 回新明文一次');
  const preDead = await req('/oauth/userinfo', { headers: { Authorization: 'Bearer ' + preTok.access_token } });
  check(preDead.status === 401, 'G6b 轮换后此前已发 token 立即作废（泄露可止血）');
  const oldSecretTok = await req('/oauth/token', {
    ...form({ grant_type: 'refresh_token', refresh_token: rj.refresh_token }),
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: basic(clientId, secret) },
  });
  check(oldSecretTok.status === 401, 'G7 轮换后旧 secret 立即失效');

  /* 停用时该应用已发 token 一并作废 */
  const last: any = await json(await req('/api/admin/oauth/apps'));
  const appId = last.apps[0].id;
  /* 已授权的是 #42，切回该登录态才会直接发码（#1 是管理员，会看到确认页） */
  currentUser = { id: 42, role: 'user', email: 'someone@example.com', quota: 5 };
  const live = await req(authorizeQuery(baseQ));
  const liveLoc = live.headers.get('location') || '';
  const liveCode = liveLoc ? new URL(liveLoc).searchParams.get('code') || '' : '';
  const liveTok: any = await json(await req('/oauth/token', {
    ...form({ grant_type: 'authorization_code', code: liveCode, redirect_uri: CALLBACK, code_verifier: verifier }),
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: basic(clientId, rot.clientSecret) },
  }));
  check(/^nxat_/.test(liveTok.access_token || ''), 'G8 新 secret 可正常换 token');
  await req('/api/admin/oauth/apps/' + appId + '/toggle', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ enabled: false }),
  });
  const stopped = await req('/oauth/userinfo', { headers: { Authorization: 'Bearer ' + liveTok.access_token } });
  check(stopped.status === 401, 'G9 停用应用后已发 token 一并作废');
  const stoppedAuth = await req(authorizeQuery(baseQ));
  check((await json(stoppedAuth)).error === 'unauthorized_client',
    'G10 停用后 authorize 回 unauthorized_client');
  /* 轮换不能把已停用的应用重新启用 */
  await req('/api/admin/oauth/apps/' + appId + '/rotate', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}',
  });
  const still = await json(await req('/api/admin/oauth/apps'));
  check(still.apps[0].enabled === false, 'G11 轮换 secret 不会重新启用已停用应用');

  /* refresh 90 天上限（直接测数据层，避免路由层其它闸门掩盖）
     与同意记录 scope 合并一并验证。 */
  await req('/api/admin/oauth/apps/' + appId + '/toggle', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ enabled: true }),
  });
  const expPair = await issueOAuthTokens(env, { app: db.apps[0], userId: 42, scopes: ['user:read'] });
  const expHash = await sha256(expPair.refreshToken);
  const expRow: any = db.tokens.find((x) => x.refresh_hash === expHash);
  if (expRow) expRow.created_at = expRow.created_at - OAUTH_REFRESH_TTL_MS - 1000;
  check(await rotateOAuthRefresh(env, expPair.refreshToken) === null,
    'G12 refresh_token 超 90 天后不可再轮换');
  await saveOAuthConsent(env, db.apps[0].id, 77, ['user:read']);
  await saveOAuthConsent(env, db.apps[0].id, 77, ['domains:read']);
  check(await hasOAuthConsent(env, db.apps[0].id, 77, ['user:read', 'domains:read']),
    'G13 授权记忆合并 scope，不被后一次同意覆盖');

  /* ── H. 静态守住 UI / 登录回跳 / 文档 ── */
  const adminUi = read('src/app/legacy/admin.ts');
  const consoleUi = read('src/app/pages/ApiConsole.tsx');
  const idx = read('src/index.ts');
  const shell = read('src/html/spa.ts');
  const login = read('src/app/legacy/index.ts');
  check(/OAUTH_CARD_HTML/.test(adminUi) && /\/api\/admin\/oauth\/apps/.test(adminUi)
    && /oauthCard/.test(adminUi), 'H1 站点设置里有 OAuth 应用登记卡片');
  check(/NOXC OAUTH|Noxc OAuth/.test(consoleUi) && /\/api\/oauth\/provider/.test(consoleUi)
    && /oauth\/authorize/.test(consoleUi), 'H2 API 控制台里有 OAuth 接入面板');
  check(/app\.route\('\/oauth', oauthProviderRoutes\)/.test(idx)
    && /app\.route\('\/api\/admin\/oauth', oauthAdminRoutes\)/.test(idx),
    'H3 路由挂载到 Worker 主入口');
  check(/\^\\\/oauth\\\/\(token\|revoke\|authorize\\\/decision\)/.test(idx)
    && /\^\\\/oauth\\\/\(nodeloc\|github\)\\\//.test(idx),
    'H3b OAuth 端点不触发无关的配置/登录态缓存失效与统计快照失效（省流）');
  check(/nextAfterLogin/.test(login) && shell.includes("get('next')")
    && shell.includes('location.replace(/^'),
    'H4 登录页与 head 脚本支持站内 next 回跳');
  check(fs.existsSync(path.join(root, 'docs-src/oauth-provider.md'))
    && fs.existsSync(path.join(root, 'docs-src/en/oauth-provider.md'))
    && /Noxc 自己/.test(read('docs-src/oauth-provider.md'))
    && /Noxc's own/.test(read('docs-src/en/oauth-provider.md')),
    'H5 中英接入文档齐全且写明方向');
  check(OAUTH_SCOPES.join(',') === 'user:read,domains:read', 'H6 scope 只有两个只读项');
}

main().then(() => {
  for (const m of badList) console.log('  ✗ ' + m);
  console.log(`Noxc OAuth Provider 真跑回归：${okList.length} 通过，${badList.length} 失败`);
  if (badList.length) process.exit(1);
}).catch((e) => { console.error(e); process.exit(1); });
