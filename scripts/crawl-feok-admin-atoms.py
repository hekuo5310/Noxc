#!/usr/bin/env python3
"""Z.68 · 从 feok 后台镜像抽取实际用到的 Tailwind 原子规则

镜像 feok.uk/console/ 23 个页面共 438 个不同 class，其中 302 个是 Tailwind
原子类，规则在 feok.uk/_next/static/chunks/0d0y8r6oiucht.css（166K 全量集）。
全量灌进 HTML 太重，这里按 class 精确抽规则（含 @media 内），产出
scripts/fixtures/feok-front/admin-atoms.css（73K），再由 gen-feok-admin.py
加 `.feok-admin-stage` 作用域。

用法：将 sites-mirror.zip 解压到 _mirror_full/sites 后运行本脚本。
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MIRROR = ROOT.parent / '_mirror_full' / 'sites'
PAGES = MIRROR / 'feok.uk' / 'console'
TAILWIND = MIRROR / 'feok.uk' / '_next' / 'static' / 'chunks' / '0d0y8r6oiucht.css'
OUT = ROOT / 'scripts/fixtures/feok-front/admin-atoms.css'


def esc(c):
    return ''.join(('\\' + ch if ch in ':\\/[].,%#()!+>~*&@\'"`^$=' else ch) for ch in c)


def parse(s):
    rules, buf, depth = [], '', 0
    for ch in s:
        buf += ch
        if ch == '{':
            depth += 1
        elif ch == '}':
            depth -= 1
            if depth == 0:
                rules.append(buf.strip())
                buf = ''
    return rules


def main():
    cls = set()
    for p in sorted(PAGES.glob('*.html')):
        s = p.read_text(encoding='utf-8', errors='replace')
        for m in re.finditer(r'class="([^"]+)"', s):
            cls.update(m.group(1).split())
    targets = [esc(c) for c in cls]
    css = TAILWIND.read_text(encoding='utf-8', errors='replace')

    def filt(rule):
        i = rule.find('{')
        sel = re.sub(r'/\*[\s\S]*?\*/', '', rule[:i]).strip()
        body = rule[i + 1:rule.rfind('}')]
        if sel.startswith('@'):
            if sel.startswith('@keyframes') or sel.startswith('@font-face'):
                return rule if any(t in sel for t in targets) else ''
            inner = ''.join(filt(x) for x in parse(body))
            return sel + '{' + inner + '}' if inner.strip() else ''
        return rule if any(t in sel for t in targets) else ''

    out = '\n'.join(x for x in (filt(r) for r in parse(css)) if x)
    assert '`' not in out
    OUT.write_text(out, encoding='utf-8')
    print('%d classes -> admin-atoms.css (%d bytes)' % (len(cls), len(out.encode())))


if __name__ == '__main__':
    main()
