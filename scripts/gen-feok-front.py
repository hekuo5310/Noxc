#!/usr/bin/env python3
"""从 feok.uk 源码 fixtures 生成 src/html/feokFrontCss.ts / feokFrontHtml.ts

站长给了 feok-sub-main.zip 源码，要求「抄抄前端就行了」。这份脚本只做两件
确定性的事，绝不改写真源一个字符：

  1. 把 web-next 的 7 份 CSS 逐字拼成 feokSourceCss（回归做 includes 比对），
     再生成一份加 `.feok-stage` 作用域前缀的 feokScopedCss 供注入；
  2. 把按 home.tsx / site-shell.tsx 结构精确转写的静态 HTML fixture 包成
     feokFrontHtml 常量，接线改动集中在 YUNAMO/ FEOK_HERO_PATCH。

运行：python3 scripts/gen-feok-front.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FIX = ROOT / 'scripts/fixtures/feok-front'
CSS_FILES = [
    ('features/system.css', 'system.css'),
    ('features/details.css', 'details.css'),
    ('app/globals.css', 'globals.css'),
    ('app/navigation.css', 'navigation.css'),
    ('app/choice-select.css', 'choice-select.css'),
    ('app/domain-dialog.css', 'domain-dialog.css'),
    ('app/motion.css', 'motion.css'),
]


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


def scope_selector(sel):
    s = sel.strip()
    if s.startswith('@keyframes') or s.startswith('@font-face'):
        return None
    if s == ':root':
        return '.feok-stage'
    if s.startswith(':root['):
        return '.feok-stage' + s[len(':root'):]
    if s == 'html' or s == 'body':
        return '.feok-stage'
    if s == '*':
        return '.feok-stage *'
    if s in ('*::before', '*::after'):
        return '.feok-stage ' + s
    # 文档级 view-transition 伪元素不能加后代前缀（加了就不匹配）
    if s.startswith('::view-transition'):
        return s
    return '.feok-stage ' + s


def scope_rule(rule):
    i = rule.find('{')
    # 去掉选择器里的前导注释，避免把注释拼进 scoped 选择器
    sel = re.sub(r'/\*[\s\S]*?\*/', '', rule[:i]).strip()
    body = rule[i + 1:rule.rfind('}')]
    if sel.startswith('@'):
        if sel.startswith('@keyframes') or sel.startswith('@font-face'):
            return rule
        # @media / @supports / @starting-style：递归处理内部规则
        inner = ''.join(scope_rule(x) for x in parse(body))
        return sel + '{' + inner + '}'
    parts = []
    for p in sel.split(','):
        q = scope_selector(p)
        if q:
            parts.append(q)
    return ', '.join(parts) + '{' + body + '}' if parts else ''


def main():
    chunks = []
    for src, name in CSS_FILES:
        text = (FIX / name).read_text(encoding='utf-8')
        chunks.append(text)
    source = '\n\n'.join(chunks)
    scoped = '\n'.join(scope_rule(r) for r in parse(source))

    wiring = (ROOT / 'scripts/fixtures/feok-front/wiring.css').read_text(encoding='utf-8')

    css_header = """/**
 * feok.uk 前端真源样式（Z.60 · 1:1 照抄源码，不凭感觉重写）
 *
 * 来源：站长提供的 feok-sub-main.zip → web-next/ 的 7 份 CSS，逐字落在
 * scripts/fixtures/feok-front/。feokSourceCss 是这 7 份原文的逐字拼接，
 * 回归直接做 includes(fixture) 比对；feokScopedCss 由 gen-feok-front.py
 * 确定性加 `.feok-stage` 作用域前缀，再接上 wiring.css 的本站接线层。
 *
 * 真源 CSS 本体一字未改；前缀、字体 @font-face、本站全局控件规则隔离都在
 * 生成脚本与 wiring.css 里显式可查。删掉 main.tsx 的注入段即可整体回滚。
 */
"""
    assert '`' not in source and '`' not in scoped and '`' not in wiring
    css_out = (css_header
               + 'export const feokSourceCss = String.raw`' + source + '`;\n\n'
               + 'export const feokScopedCss = String.raw`' + scoped + '\n\n' + wiring + '`;\n')
    (ROOT / 'src/html/feokFrontCss.ts').write_text(css_out, encoding='utf-8')

    hero = (FIX / 'home.html.txt').read_text(encoding='utf-8')
    html_header = """/**
 * feok.uk 落地页前端结构（Z.60 · 按 web-next/components/home.tsx +
 * site-shell.tsx 的 JSX 逐段精确转写成静态 HTML，类名 / 顺序 / 文案 / 图标位
 * 与源码一一对应）。原文落在 scripts/fixtures/feok-front/home.html.txt，
 * 回归逐字比对；所有本站业务接线集中在 FEOK_FRONT_PATCH，每条写明 why。
 */
"""
    patch = (ROOT / 'scripts/fixtures/feok-front/patch.ts').read_text(encoding='utf-8')
    assert '`' not in hero
    html_out = (html_header + 'export const feokFrontHtml = String.raw`' + hero + '`;\n\n' + patch)
    (ROOT / 'src/html/feokFrontHtml.ts').write_text(html_out, encoding='utf-8')
    print('generated: feokFrontCss.ts (%d bytes), feokFrontHtml.ts (%d bytes)'
          % (len(css_out.encode()), len(html_out.encode())))


if __name__ == '__main__':
    main()
