/**
 * Z.109 · 公开只读接口的跨域中间件（从 index.ts 抽出，供回归真跑同一份源码）
 *
 * 适用：/api/config、/api/stats、/api/whois、/api/public/whois 这类
 * 无需登录、不含任何密钥或账号信息的只读端点。允许任意来源读取；
 * 其余 /api/* 接口保持同源，不受影响。
 *
 * 刻意不带 Access-Control-Allow-Credentials：跨域浏览器请求不会带上本站
 * 会话 Cookie，WHOIS 的持有人邮箱因此只会是脱敏版，不会越权泄漏。
 */
export const publicCors = async (c: any, next: any) => {
  const origin = c.req.header('Origin') || '*';
  const hdrs: Record<string, string> = {
    'Access-Control-Allow-Origin': origin,
    Vary: 'Origin',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Accept, Content-Type',
    'Access-Control-Max-Age': '600',
  };
  if (c.req.method === 'OPTIONS') return new Response(null, { status: 204, headers: hdrs });
  await next();
  try { for (const [k, v] of Object.entries(hdrs)) c.res.headers.set(k, v); } catch { /* 响应不可写时忽略 */ }
};
