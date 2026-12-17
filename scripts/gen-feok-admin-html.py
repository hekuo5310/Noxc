#!/usr/bin/env python3
"""Z.68 · 从 feok 后台镜像生成 src/html/feokAdminPortalHtml.ts

两份 fixture 逐字照抄：
  admin-portal.html.txt  ← feok.uk/console/admin.html 的 .portal 段（概览三卡 + 模块网格）
  admin-filters.html.txt ← feok.uk/console/admin-domains.html 的 .domain-filters 段（状态五卡）

业务接线集中在 fixtures/feok-front/admin-patch.ts（逐字抄进产物），
每条带 why；buildFeokAdminPortal() 按生产顺序拼出舞台 HTML。

运行：python3 scripts/gen-feok-admin-html.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FIX = ROOT / 'scripts/fixtures/feok-front'
PORTAL = FIX / 'admin-portal.html.txt'
FILTERS = FIX / 'admin-filters.html.txt'
PATCH = FIX / 'admin-patch.ts'

HEADER = """/**
 * feok.uk 管理后台门户结构（Z.68 · 1:1 照抄镜像）
 *
 * 来源：sites-mirror.zip → feok.uk/console/admin.html 的 .portal 段与
 * admin-domains.html 的 .domain-filters 段，逐字落在 fixtures 的
 * admin-portal.html.txt / admin-filters.html.txt，回归做 includes 比对。
 * 业务接线全部集中在 FEOK_ADMIN_PATCH（每条写明 why），真源一个字符不改。
 */
"""


def main():
    portal = PORTAL.read_text(encoding='utf-8')
    filters = FILTERS.read_text(encoding='utf-8')
    patch = PATCH.read_text(encoding='utf-8')
    for name, text in [('portal', portal), ('filters', filters), ('patch', patch)]:
        assert '`' not in text, name + ' 含反引号，不能进 String.raw'
    body = (HEADER
            + 'export const feokAdminPortalSource = String.raw`' + portal + '`;\n\n'
            + 'export const feokAdminFiltersSource = String.raw`' + filters + '`;\n\n'
            + patch + '\n\n'
            + """/** 按生产顺序拼出后台舞台：真源门户 + 真源状态筛选 + 本站接线层。 */
export function buildFeokAdminPortal(): string {
  let portal = feokAdminPortalSource;
  for (const p of FEOK_ADMIN_PATCH) portal = portal.replace(p.from, p.to);
  for (const m of ADMIN_MODULE_LINKS) {
    /* 以整块 <a class="y-link-tile">…</a> 为单位替换，避免 href 里的 ?
       被当正则量词，也不会跨到相邻瓦片。真源结构（类名 / svg / 顺序）保留。 */
    const re = new RegExp('<a class="y-link-tile[^"]*" href="' + m.from + '"[\\\\s\\\\S]*?</a>', 'g');
    portal = portal.replace(re, (block) => {
      let out = block.replace('href="' + m.from + '"',
        'href="' + m.href + '"' + (m.tab ? ' data-admin-tab="' + m.tab + '"' : ''));
      if (m.label) out = out.replace(/(<span class="block truncate text-sm font-medium text-y-text">)[^<]+/, '$1' + m.label);
      if (m.desc) out = out.replace(/(<span class="mt-0.5 block truncate text-xs text-y-muted">)[^<]+/, '$1' + m.desc);
      return out;
    });
  }
  /* 没有对应功能的瓦片整块移除，不摆死链也不编造演示页。 */
  for (const d of ADMIN_MODULE_DROPS) {
    const re = new RegExp('<a class="y-link-tile[^"]*" href="' + d.from + '"[\\\\s\\\\S]*?</a>', 'g');
    portal = portal.replace(re, '');
  }
  let state = feokAdminFiltersSource;
  for (const p of FEOK_ADMIN_PATCH) state = state.replace(p.from, p.to);
  /* 本站液态玻璃的 html body button:not(...) 会把真源状态卡压成灰渐变胶囊
     且文字变深墨色；该规则明确排除 [data-no-glass]，打上标记即可让真源
     .portal .domain-filters button 的形状与配色原样生效（Z.59 同款隔离）。 */
  state = state.replace(/<button /g, '<button data-no-glass ');
  /* 状态段来自镜像 admin-domains.html，原文在 .portal > .admin-content >
     .y-page 之内。照抄这层容器，卡片才与上方模块网格左右对齐、不贴边被裁。 */
  state = ('<div class="admin-content"><div class="y-page">'
    + '<h2 class="y-label" style="display:block;margin:26px 0 12px">域名状态</h2>'
    + state + '</div></div>');

  return '<div class="feok-admin-stage" data-theme="dark">'
    + '<nav class="feok-admin-crumb" aria-label="面包屑"><a href="/dashboard">仪表盘</a>'
    + '<span aria-hidden="true">/</span><span aria-current="page">管理后台</span></nav>'
    + portal
    + state
    + '<div class="feok-admin-classic">经典控制台 · 全部功能</div>'
    + '</div>';
}
""")
    (ROOT / 'src/html/feokAdminPortalHtml.ts').write_text(body, encoding='utf-8')
    print('generated: feokAdminPortalHtml.ts (%d bytes)' % len(body.encode()))


if __name__ == '__main__':
    main()
