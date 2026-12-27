/**
 * Z.141 · Supabase 侧的 OAuth 数据通道 + 双源镜像写入
 *
 * 站长口径：「一边有数据汇入，另一边也要汇入数据，不然一堆数据就没了」
 *          「然后新增 supabase 的 oauth」。
 *
 * 这里解决的正是「切到 Supabase 之后 OAuth 应用 / 授权 / 令牌全没了」：
 *   · Noxc OAuth Provider 的 4 张表原本只在 D1 里由 ensureOAuthTables() 建；
 *     本文件给出**逐列对齐**的 PostgreSQL 版本，供 SQL Editor 跑一次。
 *   · 这 4 张表含 client_secret_hash / token_hash 等凭据材料，**不进 CSV**
 *     （CSV 会被下载、上传、转发，不该带哈希），只走后台直连的结构化复制。
 *   · 刻意不把 4 张表塞进 DS_TABLES：那会改动既有「四张表清单 / 建库 SQL /
 *     迁移勾选」的既定契约（站长反复强调「你不要写错」）。独立通道，互不干扰。
 *   · mirrorRows() 是通用双向补齐：两边各读一次，按主键求差集，只补缺失，
 *     不覆盖、不删除、不改写任何一行；50 行一批写，避免 Management API 429。
 */
import type { StoreConfig, Backend } from './dataStore.js';
import { createSupabaseDb } from './supabaseDb.js';

export const OAUTH_TABLES = ['oauth_apps', 'oauth_codes', 'oauth_tokens', 'oauth_consents'] as const;
export type OAuthTable = typeof OAUTH_TABLES[number];

type Col = { name: string; type: 'bigint' | 'text' };
type Def = { cols: Col[]; pk: string[]; unique: string[][]; indexes: string[][] };

const c = (name: string, type: 'bigint' | 'text' = 'text'): Col => ({ name, type });

/** 逐列对齐 src/lib/oauthProvider.ts 的 4 张运行时表（INTEGER→bigint、TEXT→text） */
export const OAUTH_TABLE_DEF: Record<OAuthTable, Def> = {
  oauth_apps: {
    cols: [c('id', 'bigint'), c('client_id'), c('client_secret_hash'), c('name'), c('homepage'),
      c('redirect_uris'), c('scopes'), c('owner_user_id', 'bigint'), c('enabled', 'bigint'),
      c('created_at', 'bigint'), c('revoked_at', 'bigint')],
    pk: ['id'], unique: [['client_id']], indexes: [['owner_user_id']],
  },
  oauth_codes: {
    cols: [c('code_hash'), c('app_id', 'bigint'), c('user_id', 'bigint'), c('redirect_uri'),
      c('scopes'), c('code_challenge'), c('code_challenge_method'), c('expires_at', 'bigint'),
      c('used_at', 'bigint'), c('created_at', 'bigint')],
    pk: ['code_hash'], unique: [], indexes: [['app_id']],
  },
  oauth_tokens: {
    cols: [c('token_hash'), c('refresh_hash'), c('app_id', 'bigint'), c('user_id', 'bigint'),
      c('scopes'), c('expires_at', 'bigint'), c('created_at', 'bigint'), c('revoked_at', 'bigint')],
    pk: ['token_hash'], unique: [], indexes: [['refresh_hash'], ['app_id', 'user_id']],
  },
  oauth_consents: {
    cols: [c('app_id', 'bigint'), c('user_id', 'bigint'), c('scopes'), c('created_at', 'bigint')],
    pk: ['app_id', 'user_id'], unique: [], indexes: [['user_id']],
  },
};

/** OAuth 表在 Supabase 里的实体名：沿用已有表前缀，但不吃「表名覆盖」 */
export function oauthPhysical(cfg: StoreConfig, t: OAuthTable): string {
  return `${cfg.tablePrefix}${t}`;
}
export function oauthQualified(cfg: StoreConfig, t: OAuthTable): string {
  return `"${cfg.sqlSchema}"."${oauthPhysical(cfg, t)}"`;
}
const ident = (s: string) => `"${s.replace(/"/g, '""')}"`;

/** 只生成不执行：粘进 Supabase SQL Editor 跑一次；可重复执行（IF NOT EXISTS）。 */
export function buildOAuthSchemaSql(cfg: StoreConfig): string {
  const lines: string[] = [
    `-- Noxc · Supabase OAuth 建库脚本（Z.141）`,
    `-- 库 ${cfg.sqlDatabase} · schema ${cfg.sqlSchema} · 表前缀 ${cfg.tablePrefix || '(无)'}`,
    `-- 逐列对齐 Noxc OAuth Provider 的 D1 运行时表；只建结构，不动任何现有数据。`,
    `-- 这 4 张表含密钥/令牌哈希，不提供 CSV 下载；数据用后台「OAuth 双向对齐」直连同步。`,
    `-- 后端用 service_role key / Management API，均绕过 RLS，故不要给 anon 建 policy。`,
    '',
    `CREATE SCHEMA IF NOT EXISTS ${ident(cfg.sqlSchema)};`,
    '',
  ];
  for (const t of OAUTH_TABLES) {
    const q = oauthQualified(cfg, t);
    const d = OAUTH_TABLE_DEF[t];
    lines.push(`CREATE TABLE IF NOT EXISTS ${q} (`);
    lines.push(d.cols.map((x) => `  ${ident(x.name)} ${x.type}${d.pk.includes(x.name) ? ' NOT NULL' : ''}`).join(',\n'));
    lines.push(`  , PRIMARY KEY (${d.pk.map(ident).join(', ')})`);
    lines.push(');');
    for (const u of d.unique) {
      lines.push(`CREATE UNIQUE INDEX IF NOT EXISTS ${ident(oauthPhysical(cfg, t) + '_' + u.join('_') + '_uq')} ON ${q} (${u.map(ident).join(', ')});`);
    }
    for (const idx of d.indexes) {
      lines.push(`CREATE INDEX IF NOT EXISTS ${ident(oauthPhysical(cfg, t) + '_' + idx.join('_') + '_idx')} ON ${q} (${idx.map(ident).join(', ')});`);
    }
    lines.push(`ALTER TABLE ${q} ENABLE ROW LEVEL SECURITY;`, '');
  }
  return lines.join('\n');
}

/** 复合主键也支持：按列顺序拼键，空值统一成 '' */
export function rowKey(row: any, pk: string[]): string {
  return pk.map((k) => row?.[k] == null ? '' : String(row[k])).join('\u0001');
}

export type MirrorResult = {
  table: string; physical: string;
  d1Rows: number; supabaseRows: number;
  toSupabase: number; toD1: number;
};

/** 读写都走 D1-like 适配器：D1 binding 或 createSupabaseDb(cfg)。 */
export async function mirrorRows(
  env: any, cfg: StoreConfig, table: OAuthTable, dryRun = false,
): Promise<MirrorResult> {
  const d = OAUTH_TABLE_DEF[table];
  const cols = d.cols.map((x) => x.name);
  const d1db = env.DB;
  const sbdb = createSupabaseDb(cfg);
  const d1Table = table;                       /* D1 里没有 schema / 前缀 */
  const sbTable = oauthQualified(cfg, table);
  const sel = (names: string[]) => names.map((x) => ident(x)).join(', ');
  /* D1 不用双引号也合法，但统一加引号在 SQLite 同样合法（标识符引用） */

  const readAll = async (db: any, t: string) =>
    ((await db.prepare(`SELECT ${sel(cols)} FROM ${t}`).all())?.results || []) as any[];
  const [a, b] = await Promise.all([readAll(d1db, ident(d1Table)), readAll(sbdb, sbTable)]);
  const haveA = new Set(a.map((r) => rowKey(r, d.pk)));
  const haveB = new Set(b.map((r) => rowKey(r, d.pk)));

  const writeBatch = async (db: any, t: string, rows: any[]) => {
    if (dryRun || !rows.length) return;
    const holders = `(${cols.map(() => '?').join(',')})`;
    for (let i = 0; i < rows.length; i += 50) {
      const batch = rows.slice(i, i + 50);
      /* INSERT OR IGNORE 由 supabaseDb.translateSql 等价转成 ON CONFLICT DO NOTHING */
      await db.prepare(
        `INSERT OR IGNORE INTO ${t} (${sel(cols)}) VALUES ${batch.map(() => holders).join(',')}`
      ).bind(...batch.flatMap((r) => cols.map((k) => r[k] ?? null))).run();
    }
  };
  const missingB = a.filter((r) => !haveB.has(rowKey(r, d.pk)));
  const missingA = b.filter((r) => !haveA.has(rowKey(r, d.pk)));
  /* 先补 Supabase 再补 D1；任一边失败由调用方转成中文提示，不影响另一边已完成的补齐 */
  await writeBatch(sbdb, sbTable, missingB);
  await writeBatch(d1db, ident(d1Table), missingA);
  return { table, physical: oauthPhysical(cfg, table), d1Rows: a.length, supabaseRows: b.length,
    toSupabase: missingB.length, toD1: missingA.length };
}

/** 标准表（users / subdomains / settings）双向补齐；与 mirrorRows 同口径。
 *  两边各读一次全量，按主键求差集，只 INSERT OR IGNORE 缺失行，50 行一批。
 *  不覆盖、不删除、不改写任何已有行 —— 「慢慢迁移」期间的安全网。 */
export async function reconcileSimple(
  env: any, cfg: StoreConfig,
  spec: { table: string; sbTable: string; cols: string[]; pk: string[] },
  dryRun = false,
): Promise<MirrorResult> {
  const d1db = env.DB;
  const sbdb = createSupabaseDb(cfg);
  const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const sel = spec.cols.map(q).join(', ');
  const [a, b] = await Promise.all([
    ((await d1db.prepare(`SELECT ${sel} FROM ${q(spec.table)}`).all())?.results || []) as any[],
    ((await sbdb.prepare(`SELECT ${sel} FROM ${spec.sbTable}`).all())?.results || []) as any[],
  ]);
  const haveA = new Set(a.map((r) => rowKey(r, spec.pk)));
  const haveB = new Set(b.map((r) => rowKey(r, spec.pk)));
  const writeBatch = async (db: any, t: string, rows: any[]) => {
    if (dryRun || !rows.length) return;
    const holders = `(${spec.cols.map(() => '?').join(',')})`;
    for (let i = 0; i < rows.length; i += 50) {
      const batch = rows.slice(i, i + 50);
      await db.prepare(
        `INSERT OR IGNORE INTO ${t} (${sel}) VALUES ${batch.map(() => holders).join(',')}`
      ).bind(...batch.flatMap((r) => spec.cols.map((k) => r[k] ?? null))).run();
    }
  };
  const missingB = a.filter((r) => !haveB.has(rowKey(r, spec.pk)));
  const missingA = b.filter((r) => !haveA.has(rowKey(r, spec.pk)));
  await writeBatch(sbdb, spec.sbTable, missingB);
  await writeBatch(d1db, q(spec.table), missingA);
  return { table: spec.table, physical: spec.sbTable, d1Rows: a.length, supabaseRows: b.length,
    toSupabase: missingB.length, toD1: missingA.length };
}

export const OAUTH_CSV_NOTE =
  'OAuth 应用 / 授权 / 令牌含密钥与令牌哈希，不进 CSV 下载；' +
  '用后台「Supabase OAuth → OAuth 双向对齐」在两源之间结构化复制（只补缺失，不覆盖不删除）。';

/** 供回归与前端说明：哪一边在写 */
export function otherBackend(b: Backend): Backend { return b === 'd1' ? 'supabase' : 'd1'; }
