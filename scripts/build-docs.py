#!/usr/bin/env python3
"""Z.100 · 弃用 VitePress，改用 feok.uk 文档站形态生成静态文档。

形态来源（站长给的源码）：
  web/src/layouts/DocsLayout.vue         顶栏 + 240px 分组侧栏 + 内容 + 底栏
  web/src/components/docs/DocsSidebar.vue  分组 / docs-side-link
  web/src/components/docs/DocsSearch.vue   搜索框
  web-next/features/locales/extra/website-docs.js  文案口径
  _mirror_full/sites/feok.uk/pages/documentation.html  线上外壳

色值不手写：`gen-feok-skin.py` 生成的 FEOK_TOKEN_BLOCK 逐字内联（真源 --y-*）。
输入 docs-src/**/*.md，输出 dist/client/docs/**.html + assets/docs.css。
零外链、零构建依赖（只用 mistune）、零 JS 框架。
"""
from pathlib import Path
import re, sys, html, json, shutil

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'docs-src'
DST = ROOT / 'dist/client/docs'
SKIN = ROOT / 'src/html/feokSkinCss.ts'

try:
    import mistune
    HAS_MISTUNE = True
except ImportError:
    HAS_MISTUNE = False

import os
FORCE_SIMPLE = os.environ.get('NOXC_DOCS_FORCE_SIMPLE') == '1'

def inline(s: str) -> str:
    """行内标记：先转义，再按 图片 → 链接 → 行内代码 → 粗体/斜体 替换。"""
    s = html.escape(s, quote=False)
    s = re.sub(r'!\[([^\]]*)\]\(([^)\s]+)\)', r'<img src="\2" alt="\1" />', s)
    s = re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', r'<a href="\2">\1</a>', s)
    s = re.sub(r'`([^`]+)`', r'<code>\1</code>', s)
    s = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', s)
    s = re.sub(r'(?<!\*)\*([^*]+)\*(?!\*)', r'<em>\1</em>', s)
    return s

def simple_md(text: str) -> str:
    """零依赖 Markdown 渲染（CI 无 mistune 时回落）。

    覆盖 docs-src 实际用到的语法子集：ATX 标题、围栏代码块、管道表格、
    有序/无序列表、引用、分隔线、段落，以及 inline() 的行内标记。
    VitePress ::: 容器按普通段落输出，与 mistune 行为一致。
    """
    lines = text.replace('\r\n', '\n').split('\n')
    out, i, n = [], 0, len(lines)
    def is_table_sep(s):
        return s.startswith('|') and bool(re.fullmatch(r'[\s|:\-]+', s)) and '-' in s
    while i < n:
        l = lines[i]
        s = l.strip()
        if not s:
            i += 1; continue
        if s.startswith('```'):
            i += 1; buf = []
            while i < n and not lines[i].strip().startswith('```'):
                buf.append(lines[i]); i += 1
            i += 1
            out.append('<pre><code>' + html.escape('\n'.join(buf), quote=False) + '</code></pre>')
            continue
        m = re.match(r'^(#{1,6})\s+(.+)$', s)
        if m:
            lv = len(m.group(1))
            out.append(f'<h{lv}>' + inline(m.group(2).strip()) + f'</h{lv}>'); i += 1; continue
        if re.fullmatch(r'-{3,}|\*{3,}|_{3,}', s):
            out.append('<hr />'); i += 1; continue
        if s.startswith('|') and i + 1 < n and is_table_sep(lines[i + 1].strip()):
            def cells(row): return [c.strip() for c in row.strip().strip('|').split('|')]
            head = cells(s); i += 2; rows = []
            while i < n and lines[i].strip().startswith('|'):
                rows.append(cells(lines[i].strip())); i += 1
            th = ''.join('<th>' + inline(c) + '</th>' for c in head)
            tb = ''.join('<tr>' + ''.join('<td>' + inline(c) + '</td>' for c in r) + '</tr>' for r in rows)
            out.append('<table><thead><tr>' + th + '</tr></thead><tbody>' + tb + '</tbody></table>')
            continue
        if re.match(r'^(?:[-*+]\s+|\d+\.\s+)', s):
            ordered = bool(re.match(r'^\d+\.\s+', s))
            tag = 'ol' if ordered else 'ul'; items = []
            pat = r'^\d+\.\s+' if ordered else r'^[-*+]\s+'
            while i < n and re.match(pat, lines[i].strip()):
                items.append('<li>' + inline(re.sub(pat, '', lines[i].strip())) + '</li>'); i += 1
            out.append(f'<{tag}>' + ''.join(items) + f'</{tag}>')
            continue
        if s.startswith('>'):
            buf = []
            while i < n and lines[i].strip().startswith('>'):
                buf.append(lines[i].strip().lstrip('>').strip()); i += 1
            out.append('<blockquote><p>' + inline(' '.join(x for x in buf if x)) + '</p></blockquote>')
            continue
        buf = []
        while i < n and lines[i].strip() and not re.match(r'^(?:#{1,6}\s|```|\||>|[-*+]\s|\d+\.\s)', lines[i].strip()):
            buf.append(lines[i].strip()); i += 1
        if buf: out.append('<p>' + inline(' '.join(buf)) + '</p>')
        else: i += 1
    return '\n'.join(out)

def md_html(text: str) -> str:
    return simple_md(text) if (FORCE_SIMPLE or not HAS_MISTUNE) else mistune.html(text)

def token_block() -> str:
    t = SKIN.read_text(encoding='utf-8')
    line = next((l for l in t.splitlines() if l.startswith('export const FEOK_TOKEN_BLOCK = ')), '')
    if not line: print('✗ 真源令牌块缺失，先跑 gen-feok-skin.py'); sys.exit(1)
    return json.loads(line.split(' = ', 1)[1].rstrip(';'))

def pages():
    out = []
    for p in sorted(SRC.rglob('*.md')):
        rel = p.relative_to(SRC).as_posix()
        if rel.startswith('.vitepress') or rel.startswith('en/') is False and '/' in rel: continue
        text = p.read_text(encoding='utf-8')
        m = re.search(r'^#\s+(.+)$', text, re.M)
        title = (m.group(1).strip() if m else rel.replace('.md', ''))
        # 去掉 VitePress frontmatter 与首页 hero 块（::: 语法），保留正文
        text = re.sub(r'^---\n[\s\S]*?\n---\n', '', text)
        text = re.sub(r'^hero:[\s\S]*?\n\n', '', text)
        body = md_html(text)
        # 文档图片统一走 /docs/img/，中文 ./img/ 与英文 ../img/ 都归到同一处
        body = re.sub(r'(?:\./|\.\./)?img/([\w.-]+\.(?:png|webp|jpg|svg))', r'/docs/img/\1', body)
        lang = 'en' if rel.startswith('en/') else 'zh'
        slug = rel[:-3]
        out.append({'slug': slug, 'title': title, 'body': body, 'lang': lang})
    return out

CSS = """
/* 真源令牌下方由 build-docs.py 内联注入 */
:root{color-scheme:dark}
*,*::before,*::after{box-sizing:border-box}
html{color-scheme:dark}
body{margin:0;background:rgb(var(--y-bg));color:rgb(var(--y-text));
  font-family:Geist,-apple-system,BlinkMacSystemFont,"PingFang SC","Noto Sans SC",sans-serif;
  font-size:14px;line-height:1.7;-webkit-font-smoothing:antialiased;
  background-image:radial-gradient(circle at 78% 6%,rgba(var(--y-mint),.10),transparent 42%),
    radial-gradient(rgba(var(--y-muted),.13) .7px,transparent .7px);
  background-size:auto,26px 26px;background-attachment:fixed}
a{color:inherit;text-decoration:none}
button,input{font:inherit;color:inherit}
.doc-top{position:sticky;top:0;z-index:40;border-bottom:1px solid rgb(var(--y-line));
  background:rgba(var(--y-bg),.95);backdrop-filter:blur(12px)}
.doc-top-in{max-width:1360px;margin:0 auto;padding:12px 24px;display:flex;align-items:center;gap:20px;flex-wrap:wrap}
.doc-brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:16px}
.doc-brand img{width:28px;height:28px;border-radius:7px}
.doc-badge{font-family:"Geist Mono",ui-monospace,monospace;font-size:10px;letter-spacing:.1em;
  text-transform:uppercase;color:rgb(var(--y-mint-text));border:1px solid rgb(var(--y-line));
  border-radius:999px;padding:3px 9px}
.doc-search{flex:1;max-width:420px;position:relative}
.doc-search input{width:100%;height:38px;padding:0 14px;background:rgb(var(--y-surface));
  border:1px solid rgb(var(--y-line-strong));border-radius:8px;outline:none;font-size:13px}
.doc-search input:focus{border-color:rgb(var(--y-mint));box-shadow:0 0 0 3px rgba(var(--y-mint),.12)}
.doc-search-results{position:absolute;top:44px;left:0;right:0;background:rgb(var(--y-surface));
  border:1px solid rgb(var(--y-line));border-radius:10px;padding:6px;max-height:320px;overflow:auto;display:none}
.doc-search-results a{display:block;padding:8px 10px;border-radius:6px;font-size:13px}
.doc-search-results a:hover{background:rgb(var(--y-surface-2))}
.doc-top-links{display:flex;align-items:center;gap:16px;font-size:13px;color:rgb(var(--y-muted))}
.doc-top-links a:hover{color:rgb(var(--y-text))}
.doc-lang{display:inline-flex;gap:2px;padding:3px;border:1px solid rgb(var(--y-line));
  border-radius:999px;background:rgb(var(--y-surface))}
.doc-lang button{border:0;background:transparent;border-radius:999px;min-height:26px;padding:0 10px;
  font-family:"Geist Mono",ui-monospace,monospace;font-size:12px;color:rgb(var(--y-muted));cursor:pointer}
.doc-lang button.on{background:rgb(var(--y-mint));color:rgb(var(--y-on-mint))}
.doc-cta{background:rgb(var(--y-mint));color:rgb(var(--y-on-mint));border-radius:8px;
  padding:8px 14px;font-weight:600;font-size:13px}
.doc-wrap{max-width:1360px;margin:0 auto;padding:0 24px;display:flex;gap:48px;align-items:stretch}
.doc-side{width:240px;flex:0 0 240px;padding:32px 0 60px;position:sticky;top:64px;
  max-height:calc(100vh - 64px);overflow-y:auto}
.doc-group{margin-bottom:26px}
.doc-group-t{font-family:"Geist Mono",ui-monospace,monospace;font-size:11px;letter-spacing:.1em;
  text-transform:uppercase;color:rgb(var(--y-faint));padding:0 12px 8px;margin:0}
.doc-side-link{display:block;padding:7px 12px;border-radius:8px;font-size:13.5px;
  color:rgb(var(--y-muted))}
.doc-side-link:hover{background:rgb(var(--y-surface-2));color:rgb(var(--y-text))}
.doc-side-link.is-active{background:rgba(var(--y-mint),.16);color:rgb(var(--y-text))}
.doc-main{flex:1;min-width:0;padding:36px 0 90px}
.doc-main h1{font-size:clamp(28px,3.4vw,38px);font-weight:800;letter-spacing:-.03em;
  line-height:1.2;margin:0 0 18px;color:rgb(var(--y-text))}
.doc-main h2{font-size:22px;font-weight:700;margin:38px 0 14px;padding-bottom:10px;
  border-bottom:1px solid rgb(var(--y-line))}
.doc-main h3{font-size:17px;font-weight:650;margin:26px 0 10px}
.doc-main p{color:rgb(var(--y-muted));margin:0 0 14px}
.doc-main a{color:rgb(var(--y-mint-text));text-decoration:underline;text-underline-offset:3px}
.doc-main ul,.doc-main ol{color:rgb(var(--y-muted));padding-left:22px;margin:0 0 16px}
.doc-main li{margin:5px 0}
.doc-main code{font-family:"Geist Mono",ui-monospace,monospace;font-size:12.5px;
  background:rgb(var(--y-surface-2));border:1px solid rgb(var(--y-line));border-radius:5px;padding:2px 6px}
.doc-main pre{background:rgb(var(--y-surface));border:1px solid rgb(var(--y-line));
  border-radius:12px;padding:16px;overflow-x:auto;margin:0 0 18px}
.doc-main pre code{background:transparent;border:0;padding:0;font-size:12.5px;line-height:1.7}
.doc-main blockquote{margin:0 0 18px;padding:12px 16px;border-left:3px solid rgb(var(--y-mint));
  background:rgb(var(--y-surface));border-radius:0 8px 8px 0;color:rgb(var(--y-muted))}
.doc-main table{width:100%;border-collapse:collapse;margin:0 0 18px;font-size:13px}
.doc-main th,.doc-main td{border-bottom:1px solid rgb(var(--y-line));padding:10px 12px;text-align:left}
.doc-main th{color:rgb(var(--y-text));font-weight:600}
.doc-main td{color:rgb(var(--y-muted))}
.doc-main hr{border:0;border-top:1px solid rgb(var(--y-line));margin:28px 0}
.doc-foot{border-top:1px solid rgb(var(--y-line));padding:26px 24px;color:rgb(var(--y-faint));
  font-size:12.5px;text-align:center}
.doc-mobile{display:none}
@media(max-width:960px){
  .doc-wrap{gap:0;padding:0 16px}
  .doc-side{display:none;position:static;max-height:none;width:auto;flex:none}
  .doc-side.open{display:block;width:100%;padding:16px 0 24px}
  .doc-mobile{display:flex;align-items:center;gap:8px;padding:10px 16px;border-top:1px solid rgb(var(--y-line));
    font-size:13px;color:rgb(var(--y-muted));background:rgba(var(--y-bg),.95);cursor:pointer}
  .doc-top-links{display:none}
  .doc-search{max-width:none;order:3;width:100%}
  .doc-main{padding:24px 0 60px}
}
@media(prefers-reduced-motion:reduce){*{animation-duration:.01ms !important;transition-duration:.01ms !important}}
"""

SEARCH_JS = """
(function(){
  var input=document.getElementById('docSearch'), box=document.getElementById('docSearchResults');
  var btn=document.getElementById('docMobile');
  if(btn) btn.addEventListener('click',function(){document.getElementById('docSide').classList.toggle('open')});
  if(!input||!box) return;
  var links=[].slice.call(document.querySelectorAll('.doc-side-link'));
  input.addEventListener('input',function(){
    var q=input.value.trim().toLowerCase();
    if(!q){box.style.display='none';links.forEach(function(a){a.style.display=''});return}
    var hit=links.filter(function(a){return (a.textContent||'').toLowerCase().indexOf(q)>=0});
    box.innerHTML=hit.length?hit.slice(0,12).map(function(a){
      return '<a href="'+a.getAttribute('href')+'">'+a.textContent+'</a>'}).join(''):
      '<a href="#" style="color:rgb(var(--y-faint))">无匹配</a>';
    box.style.display='block';
  });
  input.addEventListener('blur',function(){setTimeout(function(){box.style.display='none'},150)});
})();
"""

def esc(s): return html.escape(str(s), quote=True)

def shell(p, group_items, tokens, title='服务文档 · Noxc'):
    active = p['slug'] + '.html'
    def side(items, label):
        return ('<div class="doc-group"><p class="doc-group-t">' + esc(label) + '</p>' +
                ''.join('<a class="doc-side-link' + (' is-active' if it['slug'] + '.html' == active else '') +
                        '" href="/docs/' + it['slug'] + '.html">' + esc(it['title']) + '</a>' for it in items) + '</div>')
    zh = [x for x in group_items if x['lang'] == 'zh']
    en = [x for x in group_items if x['lang'] == 'en']
    nav = side(zh, '服务文档') + (side(en, 'Documentation') if en else '')
    return f'''<!doctype html>
<html lang="{p['lang']}" data-theme="dark">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#060912"><title>{esc(p['title'])} · Noxc</title>
<meta name="description" content="Noxc 服务文档：{esc(p['title'])}">
<link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="/docs/assets/docs.css">
<style>{tokens}</style></head>
<body>
<header class="doc-top"><div class="doc-top-in">
  <a class="doc-brand" href="/"><img src="/img/logo-light.png" alt=""><span>Noxc</span><span class="doc-badge">DOCS</span></a>
  <div class="doc-search"><input id="docSearch" type="search" placeholder="搜索文档…" aria-label="搜索文档" autocomplete="off">
    <div class="doc-search-results" id="docSearchResults"></div></div>
  <nav class="doc-top-links"><a href="/">返回首页</a><a href="/announcements">公告</a><a href="/showcase">用户案例</a></nav>
  <div class="doc-lang"><button type="button" class="{'on' if p['lang']=='zh' else ''}" data-doc-lang="zh">中</button>
    <button type="button" class="{'on' if p['lang']=='en' else ''}" data-doc-lang="en">EN</button></div>
  <a class="doc-cta" href="/dashboard">控制台</a>
</div><div class="doc-mobile" id="docMobile">☰ 目录 · {esc(p['title'])}</div></header>
<div class="doc-wrap"><aside class="doc-side" id="docSide">{nav}</aside>
<main class="doc-main">{p['body']}</main></div>
<footer class="doc-foot">Noxc · 二级域名分发与 DNS 管理 · 文档按 feok.uk 形态生成，零外链</footer>
<script>{SEARCH_JS}</script>
<script>
document.querySelectorAll('[data-doc-lang]').forEach(function(b){{b.addEventListener('click',function(){{
  var to=b.getAttribute('data-doc-lang'), cur=document.documentElement.lang;
  if(to===cur) return;
  var slug=location.pathname.replace('/docs/','').replace('.html','');
  if(to==='en'&&slug.indexOf('en/')!==0) slug='en/'+slug;
  if(to==='zh'&&slug.indexOf('en/')===0) slug=slug.slice(3);
  location.href='/docs/'+slug+'.html';
}})}});
</script>
</body></html>'''

def main():
    tokens = token_block()
    items = pages()
    if not items:
        print('✗ docs-src 下没有 markdown'); sys.exit(1)
    if DST.exists(): shutil.rmtree(DST)
    (DST / 'assets').mkdir(parents=True, exist_ok=True)
    (DST / 'assets/docs.css').write_text(CSS, encoding='utf-8')
    imgs = SRC / 'img'
    if imgs.exists():
        (DST / 'img').mkdir(parents=True, exist_ok=True)
        for f in imgs.iterdir():
            if f.is_file(): (DST / 'img' / f.name).write_bytes(f.read_bytes())
    for p in items:
        out = DST / (p['slug'] + '.html')
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(shell(p, items, tokens, p['title']), encoding='utf-8')
    # 首页 = index.md 的同款，404 回落到首页
    idx = next((x for x in items if x['slug'] == 'index'), items[0])
    (DST / 'index.html').write_text(shell(idx, items, tokens), encoding='utf-8')
    (DST / '404.html').write_text(shell(idx, items, tokens), encoding='utf-8')
    print(f'✓ feok.uk 形态文档站：{len(items)} 篇 → {DST}（含 index.html / 404.html / assets/docs.css）')

if __name__ == '__main__':
    main()
