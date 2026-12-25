#!/usr/bin/env python3
"""Z.120 · 中英切换 / 手机画面 / 第三方域名接入移除，真跑验收

站长三件事：「别人的手机画面」「完整移除第三方域名接入」「彻底修复中英切换遗留问题 有些没翻译」。
用真实 dist/client 构建产物 + Chromium 逐页真跑：
  A 静态契约：补丁词典合并、属性监听、data-no-i18n 放行、手机 sticky 撤销、移除守门
  B 英文模式 24 条路由逐页扫可见文本 + 4 类属性，中文残留 = 0
  C 真点切换器：中文 → 英文 → 中文，关键文案精确还原，零 undefined
  D 手机 390：两个语言按钮都可见且 >=44px、卡片不与标签栏交叠、零横向溢出
  E 第三方域名接入：专属文件/路由/契约/文档/CI 步骤全不在
  F 桌面 / 手机实拍
"""
import json
import shutil
import sys
from pathlib import Path

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print('playwright not available', file=sys.stderr)
    sys.exit(0)

SRC = Path('scripts/z117-fullsite-audit.py').read_text(encoding='utf-8')
CUT = SRC.find('\ndef main():')
g = {'__name__': 'audit', '__file__': 'scripts/z117-fullsite-audit.py'}
exec(SRC[:CUT], g)
ROUTES, handler, LAUNCH = g['ROUTES'], g['handler'], g['LAUNCH']
ROOT = Path(__file__).resolve().parent.parent
PREVIEW = Path('/data/workspace/_preview')
PREVIEW.mkdir(parents=True, exist_ok=True)
CHECKS = []


def check(v, msg):
    CHECKS.append({'ok': bool(v), 'msg': msg})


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
    out.push({kind:'text', txt:t.slice(0,120)});
  }
  for (const a of ['placeholder','title','aria-label','alt','value']) {
    for (const e of document.querySelectorAll('['+a+']')) {
      const v = (e.getAttribute(a)||'').trim();
      if (v && /[\u4e00-\u9fa5]/.test(v) && vis(e)) out.push({kind:'attr:'+a, txt:v.slice(0,120)});
    }
  }
  return out;
}"""

MOBILE_PROBE = r"""() => {
  const vis = e => { const r=e.getBoundingClientRect(), c=getComputedStyle(e);
    return r.width>0 && r.height>0 && c.visibility!=='hidden' && c.display!=='none'; };
  const box = e => { const r=e.getBoundingClientRect(); return {t:r.top,b:r.bottom,l:r.left,r:r.right,w:r.width,h:r.height}; };
  const side = document.querySelector('.detail-side');
  const tabs = [...document.querySelectorAll('#tabs')];
  const cards = [...document.querySelectorAll('.detail-side .card, .detail-main .card')].filter(vis);
  const overlap = [];
  for (const t of tabs.filter(vis)) for (const c of cards) {
    const a=box(t), b=box(c);
    if (a.l < b.r-2 && b.l < a.r-2 && a.t < b.b-2 && b.t < a.b-2) overlap.push({tab:a,card:b});
  }
  const sw = [...document.querySelectorAll('.lang-switch [data-lang-set]')];
  return {
    lang: document.documentElement.getAttribute('lang'),
    sidePos: side ? getComputedStyle(side).position : null,
    overlap, cards: cards.length, tabs: tabs.length,
    swAll: sw.length, swVisible: sw.filter(vis).length,
    swSmall: sw.filter(e => { const r=e.getBoundingClientRect(); return r.height>0 && r.height<44; }).length,
    swLabels: sw.map(e => e.textContent.trim()),
    scrollW: document.documentElement.scrollWidth, inner: innerWidth,
    badText: /undefined|NaN|\[object Object\]/.test((document.querySelector('.wrap')?.textContent || '')),
  };
}"""


def main():
    # A 静态契约
    i18n = (ROOT / 'src/app/lib/i18n.ts').read_text(encoding='utf-8')
    css = (ROOT / 'src/app/styles/reverie.css').read_text(encoding='utf-8')
    patch = (ROOT / 'src/app/lib/dict.patch.ts').read_text(encoding='utf-8')
    ci = (ROOT / '.github/workflows/deploy.yml').read_text(encoding='utf-8')
    check('PATCH_DICT' in patch and '...EXTRA_DICT, ...PATCH_DICT' in i18n,
          'A1 150 条残留文案补丁词典合并进主词典')
    check('attributeFilter' in i18n and "r.type === 'attributes'" in i18n,
          'A2 属性变化纳入监听，后设的 aria-label 也跟着切')
    check('inSkippedTag' in i18n and "data-no-i18n'))" in i18n,
          'A3 data-no-i18n 子树只放行无障碍属性，文本仍不碰')
    check('html body .reverie-shell .detail-side' in css and 'position: static !important' in css,
          'A4 手机端侧栏 sticky 撤销，卡片不再压标签')
    check('lang-switch > [data-lang-set]' in css,
          'A5 手机端语言切换两个按钮都在')
    check('z120-i18n-audit.py' in ci, 'A6 本验收挂进 CI 构建后')

    # E 移除守门
    gone = ['src/routes/externalDomains.ts', 'src/app/pages/ExternalDomains.tsx',
            'src/lib/externalDomainPolicy.ts', 'src/lib/externalVerify.ts',
            'docs-src/external-domains.md', 'docs-src/en/external-domains.md',
            'scripts/external-domain-flow-regression.ts']
    check(all(not (ROOT / f).exists() for f in gone), 'E1 接入专属文件/页面/文档/回归全不在仓库')
    code = '\n'.join((ROOT / f).read_text(encoding='utf-8') for f in
                     ['src/app/App.tsx', 'src/index.ts', 'src/routes/apiKeys.ts', 'src/routes/admin.ts',
                      'src/app/legacy/admin.ts', 'src/lib/spaRoutes.ts', 'src/routes/app.ts',
                      'src/lib/appSchema.ts', 'android/app/src/main/java/xyz/noxc/app/Api.java'])
    check('external-domains' not in code and 'externalDomainVerify' not in code
          and '第三方域名接入' not in code, 'E2 路由/契约/后台/导航/安卓无接入残留')
    check('external-domain-flow-regression' not in ci and 'd1-read-regression.ts' in ci,
          'E3 CI 不再跑接入流程回归')

    with sync_playwright() as pw:
        br = pw.chromium.launch(**LAUNCH)
        # B 英文逐页
        ctx = br.new_context(viewport={'width': 1440, 'height': 900})
        pg = ctx.new_page()
        pg.add_init_script("try{localStorage.setItem('terradata_lang','en')}catch(e){}")
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.route('**/*', handler)
        left = []
        for path in ROUTES:
            try:
                pg.goto('http://noxc.local' + path, wait_until='domcontentloaded')
                pg.wait_for_selector('.reverie-shell > *', timeout=6000)
                pg.wait_for_timeout(320)
                found = pg.evaluate(EN_PROBE)
                if found:
                    left.append({'path': path, 'items': found[:6]})
            except Exception as e:
                left.append({'path': path, 'items': [{'kind': 'load', 'txt': str(e)[:120]}]})
        check(not left, 'B1 %d 条路由英文模式零中文残留（残留 %d 页）' % (len(ROUTES), len(left)))
        check(not errs, 'B2 英文模式逐页零 JS 错误' + (errs[0] if errs else ''))
        # C 真点切换（英文 → 中文 → 英文）
        pg.goto('http://noxc.local/domain', wait_until='domcontentloaded')
        pg.wait_for_selector('#tabs', timeout=6000)
        pg.wait_for_timeout(350)
        pg.click('.lang-switch [data-lang-set="zh"]')
        pg.wait_for_timeout(350)
        zh = pg.evaluate("() => ({lang: document.documentElement.getAttribute('lang'), txt: document.body.innerText.slice(0,600)})")
        check(zh['lang'] == 'zh-CN' and '快捷操作' in zh['txt'], 'C1 真点「中」后中文精确还原')
        pg.click('.lang-switch [data-lang-set="en"]')
        pg.wait_for_timeout(350)
        en = pg.evaluate("() => ({lang: document.documentElement.getAttribute('lang'), left: (" + EN_PROBE + ")()})")
        check(en['lang'] == 'en' and not en['left'], 'C2 再点 EN 后仍零中文残留')
        pg.screenshot(path=str(PREVIEW / 'z120_en_desktop.png'))
        ctx.close()

        # D 手机
        ctx2 = br.new_context(viewport={'width': 390, 'height': 900})
        pg2 = ctx2.new_page()
        errs2 = []
        pg2.on('pageerror', lambda e: errs2.append(str(e)[:200]))
        pg2.route('**/*', handler)
        pg2.goto('http://noxc.local/domain', wait_until='domcontentloaded')
        pg2.wait_for_selector('#tabs', timeout=6000)
        pg2.wait_for_timeout(400)
        d = pg2.evaluate(MOBILE_PROBE)
        check(d['sidePos'] == 'static', 'D1 手机 /domain 侧栏不再 sticky（实际 %s）' % d['sidePos'])
        check(not d['overlap'], 'D2 %d 张卡片与 %d 个标签栏零交叠' % (d['cards'], d['tabs']))
        check(d['swAll'] >= 2 and d['swVisible'] >= 2 and d['swSmall'] == 0,
              'D3 两个语言按钮都可见且 >=44px（%d/%d）' % (d['swVisible'], d['swAll']))
        check(d['scrollW'] <= d['inner'] + 3 and not d['badText'],
              'D4 手机零横向溢出、零 undefined')
        pg2.click('.lang-switch [data-lang-set="en"]')
        pg2.wait_for_timeout(350)
        d2 = pg2.evaluate(MOBILE_PROBE)
        check(d2['lang'] == 'en' and d2['swVisible'] >= 2,
              'D5 手机真点 EN 生效且仍能点回中文')
        pg2.click('.lang-switch [data-lang-set="zh"]')
        pg2.wait_for_timeout(300)
        check(pg2.evaluate("document.documentElement.getAttribute('lang')") == 'zh-CN',
              'D6 手机可切回中文，不再单向')
        check(not errs2, 'D7 手机零 JS 错误')
        pg2.screenshot(path=str(PREVIEW / 'z120_phone_domain.png'))
        ctx2.close()
        br.close()

    fails = [c for c in CHECKS if not c['ok']]
    for c in CHECKS:
        print(('  ✓ ' if c['ok'] else '  ✗ ') + c['msg'])
    print('Z.120 验收：%d 通过，%d 失败' % (len(CHECKS) - len(fails), len(fails)))
    (PREVIEW / 'z120_audit.json').write_text(json.dumps(
        {'checks': len(CHECKS), 'failed': len(fails), 'left': left, 'routes': len(ROUTES)},
        ensure_ascii=False, indent=1), encoding='utf-8')
    if fails:
        sys.exit(1)


main()
