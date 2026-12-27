/**
 * Z.138 · 后台「用户 + 子域名合并表」的表格数据源（仅管理员）
 *
 * 与既有 /api/admin/backup/export/combined **同一套行模型**：
 * 用户行 + 子域名行装在一张表里，row_kind 区分归属，不丢没有域名的用户。
 * 这里只提供分页 JSON 给后台表格看；下载 CSV 直接复用备份端点，
 * 不复制第二份导出逻辑，保证「页面上看到的」和「下载到的」逐行一致。
 *
 * 挂在 /api/admin/* 的 requireAuth + requireAdmin 之后。
 */
import { Hono } from 'hono';
import { ok } from '../lib/util.js';
import {
  USERS_COLS, SUBDOMAINS_COLS,
  COMBINED_USER_ROW, COMBINED_SUB_ROW,
} from '../lib/backupFormat.js';

const app = new Hono();

const SUB_SEL = SUBDOMAINS_COLS.filter((k) => k !== 'owner_email')
  .map((k) => `s.${k} AS ${k}`).join(',');

function clamp(v: any, d: number, max: number): number {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.min(Math.floor(n), max) : d;
}

app.get('/combined', async (c: any) => {
  const limit = clamp(c.req.query('limit'), 50, 200);
  const offset = clamp(c.req.query('offset'), 0, 10_000_000);
  const uc: any = await c.env.DB.prepare('SELECT COUNT(*) AS n FROM users').first();
  const sc: any = await c.env.DB.prepare('SELECT COUNT(*) AS n FROM subdomains').first();
  const userCount = Number(uc?.n || 0);
  const subCount = Number(sc?.n || 0);
  const total = userCount + subCount;

  const items: any[] = [];
  /* 行序：先全部用户（id ASC），再全部子域名（id ASC），与 exportCombined 一致。
     分段用 SQL LIMIT/OFFSET，避免把两张表整表读进内存再切。 */
  if (offset < userCount) {
    const { results } = await c.env.DB.prepare(
      `SELECT ${USERS_COLS.join(',')} FROM users ORDER BY id ASC LIMIT ? OFFSET ?`)
      .bind(Math.min(limit, userCount - offset), offset).all();
    for (const r of (results || []) as any[]) {
      items.push({
        row_kind: COMBINED_USER_ROW, id: r.id, email: r.email,
        role: r.role, status: r.status, quota: r.quota,
        created_at: r.created_at, last_login_at: r.last_login_at,
      });
    }
  }
  if (items.length < limit && offset + limit > userCount) {
    const sOffset = Math.max(0, offset + items.length - userCount);
    const sLimit = limit - items.length;
    const { results } = await c.env.DB.prepare(
      `SELECT ${SUB_SEL}, u.email AS owner_email
       FROM subdomains s LEFT JOIN users u ON u.id = s.user_id
       ORDER BY s.id ASC LIMIT ? OFFSET ?`).bind(sLimit, sOffset).all();
    for (const r of (results || []) as any[]) {
      items.push({ row_kind: COMBINED_SUB_ROW, ...r });
    }
  }
  return ok(c, { items, total, hasMore: offset + items.length < total,
    userCount, subdomainCount: subCount, limit, offset });
});

export default app;
