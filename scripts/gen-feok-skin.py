#!/usr/bin/env python3
"""Z.100 · 从站长给的 feok.uk 真源编译 CSS 生成「唯一视觉源」。

输入（站长提供的 feok.uk 线上编译产物，逐字收录进仓库，CI 自洽）：
  scripts/fixtures/feok-skin/*.css
  来源：feok.uk 的 _next/static/chunks/ 三份编译 CSS，逐字不改。
输出：
  src/html/feokSkinCss.ts

做法：
  1. 令牌块 `:root,[data-theme=dark]{--y-*}` 逐字抽出，作为全站设计令牌；
  2. 真源 `.y-*` 组件类规则逐字抽出，加 `.feok-ui` 作用域前缀，供新页面使用；
  3. 尾部接线层把本站历史 --zx-* / --md-* 令牌重映射到真源 `--y-*`，
     并用高特异性段接管旧 5 层里的 `!important` 颜色规则。

不凭感觉写颜色：所有色值来自真源 `--y-*` 的 `rgb(var(--y-*))` 组合。
回归脚本对产物做 `includes(真源片段)` 逐字比对，防止手写近似回流。
"""
from pathlib import Path
import re, sys, json

SRC = Path(__file__).resolve().parents[1] / 'scripts/fixtures/feok-skin'
DST = Path(__file__).resolve().parents[1] / 'src/html/feokSkinCss.ts'
FILES = ['0d0y8r6oiucht.css', '0y_dx6kbukziw.css', '1lozs61hmk5is.css']

def top_rules(css: str):
    """按花括号深度切出顶层规则 (selector, body)；@ 块整体跳过但递归取内部规则。"""
    out = []
    i, n = 0, len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0: break
        sel = css[i:j].strip()
        depth, k = 1, j + 1
        while k < n and depth:
            if css[k] == '{': depth += 1
            elif css[k] == '}': depth -= 1
            k += 1
        body = css[j + 1:k - 1]
        if sel.startswith('@'):
            if re.match(r'@(media|supports|layer)\b', sel):
                out += [(sel + ' {', inner[1], inner[2]) for inner in top_rules(body)]
            # @font-face 等不收
        elif sel and body:
            out.append((None, sel, body))
        i = k
    return out

def scope_sel(sel: str) -> str:
    """给选择器加 .feok-ui 作用域；:root / html / body 保持不前缀。"""
    parts = [s.strip() for s in sel.split(',')]
    out = []
    for s in parts:
        if not s: continue
        if s in (':root', 'html', 'body') or s.startswith(':root[') or s.startswith('html[') or s.startswith('body.'):
            out.append(s)
        elif s.startswith('.'):
            out.append('.feok-ui ' + s)
        else:
            out.append('.feok-ui ' + s)
    return ',\n'.join(out)

def main():
    css_all = ''
    for f in FILES:
        p = SRC / f
        if not p.exists():
            print('✗ 真源 CSS 缺失：' + str(p)); sys.exit(1)
        css_all += p.read_text(encoding='utf-8') + '\n'
    rules = top_rules(css_all)

    # 1) 令牌块：逐字
    token_rules = [r for r in rules if r[0] is None and r[1]
                   and (r[1].startswith(':root') or r[1].startswith('[data-theme'))
                   and re.search(r'--[\w-]+\s*:', r[2])]
    if not any('--y-bg:' in r[2] for r in token_rules):
        print('✗ 真源 --y-* 令牌块未找到'); sys.exit(1)
    # 全部真源根变量规则逐字拼接（--y-* 设计令牌 + daisyui --fallback-* / --b1 等）
    token_block = '\n'.join(r[1] + '{' + r[2] + '}' for r in token_rules)

    # 2) .y-* 组件类 + 结算/文档页会用到的原子类，逐字
    keep = re.compile(r'(^|[\s,>+~])\.(y-[\w-]+|btn|input|alert|checkbox|loading|dropdown|menu|badge|prose|space-y-[\d.]+|flex|grid|gap-[\d.]+|px-[\d.]+|py-[\d.]+|text-[\w-]+|font-[\w-]+|rounded-[\w-]+|border-[\w-]+|w-full|min-w-0|truncate|mt-[\d.]+|items-[\w-]+|justify-[\w-]+|cursor-[\w-]+|disabled:[\w-]+|sm:[\w:-]+|lg:[\w:-]+)')
    picked = []
    for at, sel, body in rules:
        if at: continue  # @media/@supports 内的原子类暂不收，避免体积与优先级失控
        if not keep.search(sel): continue
        picked.append((sel, body))
    # 去重
    seen = set(); uniq = []
    for sel, body in picked:
        key = (sel, body)
        if key in seen: continue
        seen.add(key); uniq.append((sel, body))

    scoped = '\n'.join(f'{scope_sel(sel)} {{{body}}}' for sel, body in uniq)

    # 3) 接线层：本站旧令牌 → 真源 --y-*（rgb 组合，无自造色值）
    wiring = """
/* ── Z.100 接线层：本站历史令牌重映射到 feok.uk 真源 --y-* ── */
:root{
  --zx-paper:rgb(var(--y-surface)); --zx-paper-2:rgb(var(--y-bg));
  --zx-ink:rgb(var(--y-text)); --zx-body:rgb(var(--y-muted)); --zx-muted:rgb(var(--y-faint));
  --zx-hair:rgb(var(--y-line)); --zx-hair-2:rgb(var(--y-line));
  --zx-blue:rgb(var(--y-mint)); --zx-blue-deep:rgb(var(--y-mint-deep));
  --zx-blue-soft:rgba(var(--y-mint),.12); --zx-blue-a8:rgba(var(--y-mint),.08);
  --zx-blue-a16:rgba(var(--y-mint),.16); --zx-blue-a30:rgba(var(--y-mint),.24);
  --zx-danger:rgb(var(--y-danger)); --zx-warn:rgb(var(--y-warn));
  --zx-glass:rgb(var(--y-surface)); --zx-shadow:none;
  --md-primary:rgb(var(--y-mint)); --md-on-primary:rgb(var(--y-on-mint));
  --md-surface:rgb(var(--y-surface)); --md-on-surface:rgb(var(--y-text));
  --md-surface-container:rgb(var(--y-surface-2)); --md-outline:rgb(var(--y-faint));
  --md-outline-variant:rgb(var(--y-line)); --md-on-surface-variant:rgb(var(--y-muted));
  --fur-bg:rgb(var(--y-bg)); --fur-surface:rgb(var(--y-surface));
  --fur-line:rgb(var(--y-line)); --fur-ink:rgb(var(--y-text)); --fur-accent:rgb(var(--y-mint));
  --pfs-bg:rgb(var(--y-bg)); --pfs-surface:rgb(var(--y-surface));
  --pfs-line:rgb(var(--y-line)); --pfs-ink:rgb(var(--y-text)); --pfs-accent:rgb(var(--y-mint));
  --tech-bg:rgb(var(--y-bg)); --tech-glass:rgb(var(--y-surface));
  --tech-glass-2:rgb(var(--y-surface-2)); --tech-glass-line:rgb(var(--y-line));
  color-scheme:dark;
}
html,html[data-theme=dark],html[data-theme=light]{color-scheme:dark}
html:root body,html:root[data-theme] body.page-store{
  background:rgb(var(--y-bg)) !important;background-image:
    radial-gradient(circle at 78% 6%,rgba(var(--y-mint),.10),transparent 42%),
    radial-gradient(rgba(var(--y-muted),.13) .7px,transparent .7px) !important;
  background-size:auto,26px 26px !important;
  color:rgb(var(--y-text)) !important;
  font-family:Geist,-apple-system,BlinkMacSystemFont,"PingFang SC","Noto Sans SC",sans-serif !important;
  box-shadow:none !important;backdrop-filter:none !important;
}
html:root body:not(.page-store) .card,html:root body:not(.page-store) .pane,html:root body:not(.page-store) .stat-card,
html:root body:not(.page-store) .quick,html:root body:not(.page-store) .yn-panel,html:root body:not(.page-store) .modal-card,
html:root body:not(.page-store) .tablewrap,html:root body:not(.page-store) .showcase-card,html:root body:not(.page-store) .st-card,
html:root body:not(.page-store) .site-announcement,html:root body:not(.page-store) .welcome,html:root body:not(.page-store) .reg-card{
  background:rgb(var(--y-surface)) !important;background-image:none !important;
  border:1px solid rgb(var(--y-line)) !important;border-radius:16px !important;
  box-shadow:none !important;backdrop-filter:none !important;color:rgb(var(--y-text)) !important;
}
html:root body:not(.page-store) .sidebar,html:root body:not(.page-store) .side-dock,html:root body:not(.page-store) .topbar,
html:root body:not(.page-store) .rv-head,html:root body:not(.page-store) .desktop-sidebar,html:root body:not(.page-store) .site-nav{
  background:rgb(var(--y-bg)) !important;background-image:none !important;
  border-color:rgb(var(--y-line)) !important;box-shadow:none !important;
  backdrop-filter:none !important;color:rgb(var(--y-text)) !important;
}
html:root body:not(.page-store) .btn,html:root body:not(.page-store) button,html:root body:not(.page-store) .rv-pill,
html:root body:not(.page-store) .chip,html:root body:not(.page-store) .tab,html:root body:not(.page-store) .iconbtn{
  border:1px solid rgb(var(--y-line-strong)) !important;border-radius:8px !important;
  background:rgb(var(--y-surface-2)) !important;background-image:none !important;
  color:rgb(var(--y-text)) !important;box-shadow:none !important;backdrop-filter:none !important;
  min-height:40px;
}
html:root body:not(.page-store) .btn.primary,html:root body:not(.page-store) button.primary,html:root body:not(.page-store) .btn-primary,
html:root body:not(.page-store) .rv-pill.ink,html:root body:not(.page-store) .zx-nav-cta,html:root body:not(.page-store) .zx-search-btn,
html:root body:not(.page-store) button[type=submit]{
  background:rgb(var(--y-mint)) !important;background-image:none !important;
  border-color:rgb(var(--y-mint)) !important;border-radius:8px !important;
  color:rgb(var(--y-on-mint)) !important;box-shadow:none !important;font-weight:600;
}
html:root body:not(.page-store) .btn.primary:hover,html:root body:not(.page-store) button:hover{
  background:rgb(var(--y-mint-hover)) !important;border-color:rgb(var(--y-mint-hover)) !important;
  color:rgb(var(--y-on-mint)) !important;
}
html:root body:not(.page-store) input:not([type=checkbox]):not([type=radio]),
html:root body:not(.page-store) select,html:root body:not(.page-store) textarea,html:root body:not(.page-store) #qName,html:root body:not(.page-store) #qRoot{
  background:rgb(var(--y-bg)) !important;border:1px solid rgb(var(--y-line-strong)) !important;
  border-radius:8px !important;color:rgb(var(--y-text)) !important;
  box-shadow:none !important;backdrop-filter:none !important;min-height:44px;
}
html:root body:not(.page-store) input:focus,html:root body:not(.page-store) select:focus,html:root body:not(.page-store) textarea:focus{
  border-color:rgb(var(--y-mint)) !important;box-shadow:0 0 0 3px rgba(var(--y-mint),.12) !important;
}
html:root body:not(.page-store) .side-item.on,html:root body:not(.page-store) .navlink.on,html:root body:not(.page-store) .tab.on{
  background:rgba(var(--y-mint),.16) !important;background-image:none !important;
  color:rgb(var(--y-text)) !important;box-shadow:none !important;
}
/* 语言切换器：全站只留一个胶囊（feok.uk LanguageSwitcher 形态） */
html:root body .lang-switch{display:inline-flex;align-items:center;gap:2px;
  padding:3px;border:1px solid rgb(var(--y-line)) !important;border-radius:999px;
  background:rgb(var(--y-surface)) !important;box-shadow:none !important;
  position:static !important;z-index:auto !important}
html:root body .lang-switch button{min-height:28px;padding:0 10px;border:0 !important;
  border-radius:999px !important;background:transparent !important;color:rgb(var(--y-muted)) !important;
  font-family:"Geist Mono",ui-monospace,monospace;font-size:12px}
html:root body .lang-switch button:hover{background:rgb(var(--y-surface-2)) !important;color:rgb(var(--y-text)) !important}
html:root body .lang-switch button.on{background:rgb(var(--y-mint)) !important;color:rgb(var(--y-on-mint)) !important}
html:root body .lang-switch i{display:none}
@media(max-width:720px){html:root body .btn,html:root body button{min-height:44px}
  html:root body .lang-switch button{min-height:32px;padding:0 12px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms !important;transition-duration:.01ms !important}}"""

    # 用 JSON 字符串而非 String.raw 模板：真源 CSS 里有 content:"`" 这类反引号，
    # 会提前闭合模板字面量（Z.97 踩过）。JSON 编码后逐字等价、零转义副作用。
    q = lambda s: json.dumps(s, ensure_ascii=False)
    out = ("/* Z.100 · feok.uk 真源视觉层（由 scripts/gen-feok-skin.py 确定性生成，勿手改）\n"
           "   令牌块与 .y-* 组件规则逐字来自站长提供的 feok.uk 线上编译 CSS；\n"
           "   接线层只做令牌重映射与旧 !important 收口，不发明色值。*/\n"
           "export const FEOK_TOKEN_BLOCK = " + q(token_block) + ";\n\n"
           "export const FEOK_SCOPED_RULES = " + q('\n' + scoped + '\n') + ";\n\n"
           "export const feokSkinCss = FEOK_TOKEN_BLOCK + FEOK_SCOPED_RULES + "
           + q('\n' + wiring + '\n') + ";\n")
    DST.write_text(out, encoding='utf-8')
    print(f'✓ 生成 {DST}：令牌块 {len(token_block)}B，真源作用域规则 {len(uniq)} 条 / {len(scoped)}B，总计 {len(out)}B')

if __name__ == '__main__':
    main()
