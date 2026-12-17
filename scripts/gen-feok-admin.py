#!/usr/bin/env python3
"""Z.68 · 从 feok.uk 后台镜像的 _next CSS 生成 src/html/feokAdminCss.ts

站长给的 sites-mirror.zip 里 feok.uk/console/ 有 23 个后台页面，样式都在
feok.uk/_next/static/chunks/0y_dx6kbukziw.css（含 admin-metrics / metric-card /
admin-grid / view-heading / domain-filters / y-link-tile / y-table 等后台组件）。

Tailwind 原子类在 0d0y8r6oiucht.css（166K 全量原子集）。只抽出 23 个后台页
实际用到的 302 个类对应规则，落成 admin-atoms.css（73K），避免把整套原子集
灌进 HTML 拖慢首屏；抽取脚本见 scripts/crawl-feok-admin-atoms.py。

与 gen-feok-front.py 完全同款做法：fixture 逐字落在
scripts/fixtures/feok-front/admin.css，feokAdminSourceCss 是它的逐字副本，
feokAdminScopedCss 由确定性 scope_rule 加 `.feok-admin-stage` 前缀后注入，
真源一个字符不改。作用域独立，不会污染首页舞台 / 导航层 / 旧皮肤。

运行：python3 scripts/gen-feok-admin.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FIX = ROOT / 'scripts/fixtures/feok-front'
SRC = FIX / 'admin.css'
ATOMS = FIX / 'admin-atoms.css'
WIRING = FIX / 'admin-wiring.css'


def parse(css):
    """按花括号深度切出顶层规则（含 @media / @supports 整块）。"""
    rules, buf, depth = [], '', 0
    for ch in css:
        buf += ch
        if ch == '{':
            depth += 1
        elif ch == '}':
            depth -= 1
            if depth == 0:
                rules.append(buf.strip())
                buf = ''
    return rules


def scope_selector(sel, stage='.feok-admin-stage'):
    s = sel.strip()
    if s.startswith('@keyframes') or s.startswith('@font-face'):
        return None
    if s == ':root':
        return stage
    if s.startswith(':root['):
        return stage + s[len(':root'):]
    if s in ('html', 'body'):
        return stage
    if s == '*':
        return stage + ' *'
    if s in ('*::before', '*::after'):
        return stage + ' ' + s
    if s.startswith('::view-transition'):
        return s
    return stage + ' ' + s


def scope_rule(rule, stage='.feok-admin-stage'):
    i = rule.find('{')
    sel = re.sub(r'/\*[\s\S]*?\*/', '', rule[:i]).strip()
    body = rule[i + 1:rule.rfind('}')]
    if sel.startswith('@'):
        if sel.startswith('@keyframes') or sel.startswith('@font-face'):
            return rule
        inner = ''.join(scope_rule(x, stage) for x in parse(body))
        return sel + '{' + inner + '}'
    parts = []
    for p in sel.split(','):
        q = scope_selector(p, stage)
        if q:
            parts.append(q)
    return ', '.join(parts) + '{' + body + '}' if parts else ''


def main():
    comp = SRC.read_text(encoding='utf-8')
    atoms = ATOMS.read_text(encoding='utf-8')
    source = comp + '\n\n' + atoms
    scoped = '\n'.join(scope_rule(r) for r in parse(source))
    wiring = WIRING.read_text(encoding='utf-8')
    assert '`' not in source and '`' not in scoped and '`' not in wiring
    header = """/**
 * feok.uk 管理后台真源样式（Z.68 · 1:1 照抄镜像，不凭感觉重写）
 *
 * 来源：站长提供的 sites-mirror.zip → feok.uk/_next/static/chunks/
 * 0y_dx6kbukziw.css，逐字落在 scripts/fixtures/feok-front/admin.css。
 * feokAdminSourceCss 是原文逐字副本（回归做 includes 比对）；
 * feokAdminScopedCss 由 gen-feok-admin.py 确定性加 `.feok-admin-stage`
 * 作用域前缀，再接上 admin-wiring.css 的本站接线层。
 *
 * 作用域与首页 .feok-stage / 导航 .feok-nav-layer 完全隔离，
 * 删掉 main.tsx 的 noxc-feok-admin-css 注入段即可整体回滚。
 */
"""
    out = (header
           + 'export const feokAdminSourceCss = String.raw`' + source + '`;\n\n'
           + 'export const feokAdminScopedCss = String.raw`' + scoped + '\n\n' + wiring + '`;\n')
    (ROOT / 'src/html/feokAdminCss.ts').write_text(out, encoding='utf-8')
    print('generated: feokAdminCss.ts (%d bytes)' % len(out.encode()))


if __name__ == '__main__':
    main()
