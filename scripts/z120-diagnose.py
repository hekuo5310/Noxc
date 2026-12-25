#!/usr/bin/env python3
"""Z.120 诊断：① 英文模式全站残留中文 ② 手机 /domain 卡片重叠与浮动按钮"""
import json
from pathlib import Path

src = Path('scripts/z117-fullsite-audit.py').read_text(encoding='utf-8')
cut = src.find('\ndef main():')
g = {'__name__': 'dbg', '__file__': 'scripts/z117-fullsite-audit.py'}
exec(src[:cut], g)

from playwright.sync_api import sync_playwright

ROUTES = g['ROUTES']
LAUNCH = g['LAUNCH']
handler = g['handler']
PREVIEW = Path('/data/workspace/_preview')

EN_PROBE = r"""() => {
  const skip = new Set(['SCRIPT','STYLE','CODE','PRE','KBD','SVG','PATH','NOSCRIPT']);
  const vis = e => { const r=e.getBoundingClientRect(), c=getComputedStyle(e);
    return r.width>0 && r.height>0 && c.visibility!=='hidden' && c.display!=='none'; };
  const out = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    const t = (n.data || '').trim();
    if (!t || !/[\u4e00-\u9fa5]/.test(t)) continue;
    const p = n.parentElement;
    if (!p || !vis(p)) continue;
    let bad = false, q = p;
    while (q && q !== document.body) { if (skip.has(q.tagName) || q.hasAttribute('data-no-i18n')) { bad = true; break; } q = q.parentElement; }
    if (bad) continue;
    out.push({kind:'text', txt:t.slice(0,120), el:p.tagName+'.'+(p.className||'').toString().slice(0,50)});
  }
  for (const a of ['placeholder','title','aria-label','alt','value']) {
    for (const e of document.querySelectorAll('['+a+']')) {
      const v = (e.getAttribute(a)||'').trim();
      if (v && /[\u4e00-\u9fa5]/.test(v) && vis(e)) out.push({kind:'attr:'+a, txt:v.slice(0,120), el:e.tagName});
    }
  }
  return out;
}"""

GEO_PROBE = r"""() => {
  const vis = e => { const r=e.getBoundingClientRect(), c=getComputedStyle(e);
    return r.width>0 && r.height>0 && c.visibility!=='hidden' && c.display!=='none'; };
  const box = e => { if(!e) return null; const r=e.getBoundingClientRect();
    return {t:Math.round(r.top),b:Math.round(r.bottom),l:Math.round(r.left),r:Math.round(r.right),
            w:Math.round(r.width),h:Math.round(r.h||r.height)}; };
  const sels = ['.wrap','.card','.tabs','.tab','.quick-row','.quick','.stat-grid','.stats',
                '.tb-stow','.side-toggle','.topbar-in','.lang-switch','.top-search',
                '.tablewrap','#adminPager','.page-root','.main','.sidebar'];
  const out = {};
  for (const s of sels) out[s] = [...document.querySelectorAll(s)].filter(vis).slice(0,8).map(box);
  const stow = [...document.querySelectorAll('*')].filter(e => vis(e) &&
    getComputedStyle(e).position === 'fixed' && e.getBoundingClientRect().left > innerWidth*0.7 &&
    e.getBoundingClientRect().width < innerWidth*0.25 && e.getBoundingClientRect().width > 10)
    .slice(0,8).map(e => ({tag:e.tagName, cls:(e.className||'').toString().slice(0,60), box:box(e)}));
  return {boxes:out, fixedRight:stow, scrollW:document.documentElement.scrollWidth, inner:innerWidth,
          scrollH:document.documentElement.scrollHeight,
          bodyText:(document.body.innerText||'').slice(0,400)};
}"""


def main():
    report = {'en': {}, 'geo': {}}
    with sync_playwright() as pw:
        br = pw.chromium.launch(**LAUNCH)
        ctx = br.new_context(viewport={'width': 1440, 'height': 900})
        pg = ctx.new_page()
        pg.add_init_script("try{localStorage.setItem('terradata_lang','en')}catch(e){}")
        pg.route('**/*', handler)
        for path in ROUTES:
            try:
                pg.goto('http://noxc.local' + path, wait_until='domcontentloaded')
                pg.wait_for_selector('.reverie-shell > *', timeout=6000)
                pg.wait_for_timeout(350)
                report['en'][path] = pg.evaluate(EN_PROBE)
            except Exception as e:
                report['en'][path] = [{'kind': 'load', 'txt': str(e)[:120]}]
        ctx.close()

        ctx2 = br.new_context(viewport={'width': 390, 'height': 900})
        pg2 = ctx2.new_page()
        errs = []
        pg2.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg2.route('**/*', handler)
        for path in ['/domain', '/dashboard', '/admin']:
            pg2.goto('http://noxc.local' + path, wait_until='domcontentloaded')
            pg2.wait_for_selector('.reverie-shell > *', timeout=6000)
            pg2.wait_for_timeout(400)
            report['geo'][path] = pg2.evaluate(GEO_PROBE)
            pg2.screenshot(path=str(PREVIEW / ('z120_%s_phone.png' % path.strip('/').replace('/', '_'))))
        report['geo']['jsErrors'] = errs
        ctx2.close()
        br.close()
    (PREVIEW / 'z120_diagnose.json').write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding='utf-8')

    uniq = {}
    for p, items in report['en'].items():
        for it in items:
            if it['kind'] == 'load':
                continue
            uniq.setdefault(it['txt'], []).append(p)
    print('=== 英文残留中文：%d 条唯一文案，分布 %d 页' % (len(uniq), len(report['en'])))
    for t, pages in sorted(uniq.items(), key=lambda x: -len(x[1]))[:120]:
        print('  [%d页] %s' % (len(pages), t))
    print('=== 手机 /domain 关键盒')
    d = report['geo'].get('/domain', {})
    for k, v in d.get('boxes', {}).items():
        if v:
            print(' ', k, json.dumps(v[:4], ensure_ascii=False)[:400])
    print('  fixedRight', json.dumps(d.get('fixedRight', []), ensure_ascii=False)[:600])
    print('  scrollW/inner', d.get('scrollW'), d.get('inner'), 'errors', report['geo'].get('jsErrors'))


main()
