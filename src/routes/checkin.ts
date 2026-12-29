/** Z.147 · 签到 HTTP 层：薄封装，口径全在 lib/checkin.ts */
import { Hono } from 'hono';
import { ok, fail, audit } from '../lib/util.js';
import { checkinStatus, doCheckin, partnerRootsOf } from '../lib/checkin.js';
import { sitePolicy } from '../lib/sitePolicy.js';

const app = new Hono();
/* 路由回调显式 any：本仓库 ok/fail 的 Context 泛型与 Hono 默认 BlankEnv 不一致，
   其它路由也用同样的宽松写法；业务逻辑全在 lib 层带类型。 */

app.get('/me', async (c: any) => {
  const u: any = c.get('user');
  if (!u) return fail(c, '请先登录', 401);
  const roots = await partnerRootsOf(c.env);
  const p = await sitePolicy(c.env);
  return ok(c, await checkinStatus(c.env, Number(u.id), roots, p, String(u.role) === 'admin'));
});

app.post('/', async (c: any) => {
  const u: any = c.get('user');
  if (!u) return fail(c, '请先登录', 401);
  /* Z.150 · 管理员不用签到：不写记录、不记审计，直接回全开状态 */
  if (String(u.role) === 'admin') {
    const roots = await partnerRootsOf(c.env);
    const p = await sitePolicy(c.env);
    return ok(c, await checkinStatus(c.env, Number(u.id), roots, p, true));
  }
  const r = await doCheckin(c.env, Number(u.id));
  if (!r.ok) return fail(c, r.reason || '签到失败', 400, r.status as any);
  await audit(c, Number(u.id), 'checkin.sign', r.status.today,
    `累计 ${r.status.total} 次，本月 ${r.status.monthCount} 天`);
  return ok(c, r.status);
});

export default app;
