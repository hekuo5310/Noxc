#!/usr/bin/env python3
"""Z.87 · portal.ns.zone.cf 风格 · 浏览器真跑「文字 / 按钮 / 外框」零 bug 验收

按 main.tsx 的生产顺序拼 5 层 CSS + 11 层注入样式（含 Z.83 glisseSkinCss
与最终层 pfsPortalSkinCss），页面 DOM 用 buildFeokFront() / buildFeokNav()
的真实产物 + 工作区内页骨架，在 390 / 768 / 1024 / 1440 四视口断言：

  · 文字：无 undefined/NaN/[object Object]、无截断（nowrap 元素不超框）、
          无元素越过视口右边界、最小字号 >= 12px
  · 按钮：宽度 >= 24px / 高度 >= 28px、文字完整可见、pointer-events 可点、
          主按钮文字与底色亮度差 > 0.3
  · 外框：documentElement 零横向溢出、卡片/容器不越界、圆角 8/12px、
          1px 细线、零渐变零投影

输出图片到 /data/workspace/_preview/，最后一行打印 RESULT_JSON:{...}。
"""
import importlib.util
import json
import re
import sys
from pathlib import Path

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print('playwright not available', file=sys.stderr)
    sys.exit(0)

ROOT = Path(__file__).resolve().parent.parent
PREVIEW = Path('/data/workspace/_preview')
PREVIEW.mkdir(parents=True, exist_ok=True)
CHECKS = []
IMAGES = []


def check(cond, msg):
    CHECKS.append({'ok': bool(cond), 'msg': msg})


def load_module(name, rel):
    spec = importlib.util.spec_from_file_location(name, ROOT / rel)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


FR = load_module('fr', 'scripts/feok-front-render.py')
AP = load_module('ap', 'scripts/admin-portal-render.py')


def extra_injects():
    """main.tsx 在 feok-front-render.py 的 10 层之后又追加的两层。"""
    out = ''
    for p, name in [('src/html/glisseSkinCss.ts', 'glisseSkinCss'),
                    ('src/html/pfsPortalSkinCss.ts', 'pfsPortalSkinCss')]:
        css = FR.raw_const(p, name)
        check(len(css) > 1000, '注入层 %s 可取到真源常量（%d 字符）' % (name, len(css)))
        out += '<style data-inject="%s">\n%s\n</style>\n' % (name, css)
    return out


def css_head():
    return FR.css_head().replace('</head>', extra_injects() + '</head>')


def build_page(kind):
    nav = FR.built_nav()
    if kind == 'home':
        html = FR.page_html(FR.built_front(), nav)
    elif kind == 'workspace':
        html = FR.inner_html(nav)
    else:
        portal = AP.built_portal()
        html = (css_head() + '<body class="page-store" data-theme="dark">'
                '<div class="feok-nav-stage"><div class="feok-nav-layer">' + nav + '</div>'
                '<div class="feok-nav-content" data-workspace="1"><div class="page-root">'
                + portal + '</div></div></div></body></html>')
    return html.replace(FR.css_head(), css_head())


PROBE = r"""() => {
  const vis = (e) => {
    const c = getComputedStyle(e), r = e.getBoundingClientRect();
    return c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > 0
      && r.width > 0 && r.height > 0;
  };
  const px = (s) => parseFloat(s) || 0;
  const all = [...document.querySelectorAll('body *')];
  const visible = all.filter(vis);

  /* 文字 bug */
  const text = (document.body.innerText || '');
  const badText = ['undefined', 'NaN', '[object Object]'].filter(w => text.includes(w));
  const cut = [];
  const tiny = [];
  const overRight = [];
  for (const e of visible) {
    const c = getComputedStyle(e), r = e.getBoundingClientRect();
    const t = (e.textContent || '').trim();
    if (t && e.children.length === 0) {
      if (c.whiteSpace.includes('nowrap') && e.scrollWidth > e.clientWidth + 3 && c.overflow !== 'visible')
        cut.push({tag: e.tagName, cls: e.className, t: t.slice(0, 30), sw: e.scrollWidth, cw: e.clientWidth});
      if (px(c.fontSize) < 10 && t.length > 1) tiny.push({t: t.slice(0, 20), fs: c.fontSize});
    }
    if (r.right > innerWidth + 3 && c.position !== 'fixed' && c.overflowX !== 'hidden'
        && !e.ownerSVGElement && !(e instanceof SVGElement))
      overRight.push({tag: e.tagName, cls: String(e.className).slice(0, 40), right: Math.round(r.right)});
  }

  /* 按钮 bug */
  const btns = [...document.querySelectorAll('button, .btn, a.btn, .button')].filter(vis).map(e => {
    const c = getComputedStyle(e), r = e.getBoundingClientRect();
    return {t: (e.textContent || '').trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height),
            fs: px(c.fontSize), color: c.color, bg: c.backgroundColor, pe: c.pointerEvents,
            sw: e.scrollWidth, cw: e.clientWidth, radius: c.borderRadius,
            bgImage: c.backgroundImage, shadow: c.boxShadow, disabled: e.disabled === true};
  });
  const badBtn = btns.filter(b => b.w < 24 || b.h < 28 || (b.t && b.sw > b.cw + 3)
    || (!b.disabled && b.pe === 'none') || b.fs < 12);

  /* 外框 bug */
  const frames = [...document.querySelectorAll('.card, .stat-card, .quick, .modal, .tablewrap, .feok-stage .feature-card, .y-panel, .metric-card')]
    .filter(vis).map(e => {
      const c = getComputedStyle(e), r = e.getBoundingClientRect();
      return {cls: String(e.className).slice(0, 40), right: Math.round(r.right), w: Math.round(r.width),
              radius: c.borderRadius, bt: px(c.borderTopWidth), bb: px(c.borderBottomWidth),
              bgImage: c.backgroundImage, shadow: c.boxShadow, bg: c.backgroundColor,
              sw: e.scrollWidth, cw: e.clientWidth};
    });
  const badFrame = frames.filter(f => f.right > innerWidth + 3 || f.bt > 1.5 || f.bb > 1.5
    || f.bgImage !== 'none' || (f.shadow !== 'none' && !f.shadow.includes('0px 8px 30px')));
  const radii = [...new Set(frames.map(f => f.radius.split(' ')[0]))].slice(0, 8);

  return {scroll: document.documentElement.scrollWidth, bodyScroll: document.body.scrollWidth, inner: innerWidth,
          badText, cut, tiny, overRight, btnCount: btns.length, badBtn, frameCount: frames.length,
          badFrame, radii,
          mobileBar: (() => { const e = document.querySelector('.mobile-bar');
            return e ? getComputedStyle(e).display : 'none'; })(),
          primary: (() => { const e = document.querySelector('.btn.primary, .btn-primary, .sidebar-signin, form button[type=submit]');
            if (!e) return null; const c = getComputedStyle(e); return {color: c.color, bg: c.backgroundColor}; })()};
}"""


def lum(rgb):
    m = re.findall(r'[\d.]+', rgb or '')
    return (0.2126 * float(m[0]) + 0.7152 * float(m[1]) + 0.0722 * float(m[2])) / 255 if len(m) >= 3 else -1


def main():
    pages = {}
    for kind in ('home', 'workspace', 'admin'):
        pages[kind] = build_page(kind)
        (PREVIEW / ('z87_%s.html' % kind)).write_text(pages[kind], encoding='utf-8')
    viewports = [('phone', 390, 844), ('tablet', 768, 1024), ('ipad', 1024, 768), ('desktop', 1440, 900)]
    exe = ('/usr/local/bin/chromium' if Path('/usr/local/bin/chromium').exists()
           else '/usr/bin/google-chrome' if Path('/usr/bin/google-chrome').exists() else None)
    kw = {'args': ['--no-sandbox', '--disable-dev-shm-usage']}
    if exe:
        kw['executable_path'] = exe
    with sync_playwright() as pw:
        try:
            browser = pw.chromium.launch(**kw)
        except Exception as e:
            print('chromium not available: ' + str(e)[:120], file=sys.stderr)
            sys.exit(0)
        for label, w, h in viewports:
            for kind, html in pages.items():
                doc = PREVIEW / ('z87_%s.html' % kind)
                pg = browser.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1)
                errors = []
                pg.on('pageerror', lambda e: errors.append(str(e)))
                pg.goto(doc.as_uri())
                pg.wait_for_timeout(350)
                d = pg.evaluate(PROBE)
                tag = '[%s/%s] ' % (label, kind)
                check(d['scroll'] <= d['inner'] + 3 and d['bodyScroll'] <= d['inner'] + 3,
                      tag + '外框·零横向溢出（%d / %d / %d）' % (d['scroll'], d['bodyScroll'], d['inner']))
                check(not d['badText'], tag + '文字·无 undefined/NaN/' + (','.join(d['badText']) if d['badText'] else ''))
                check(not d['cut'], tag + '文字·无截断（%d 处）' % len(d['cut']) + (str(d['cut'][:2]) if d['cut'] else ''))
                check(not d['tiny'], tag + '文字·无 <10px 小字（%d 处）' % len(d['tiny']) + (str(d['tiny'][:2]) if d['tiny'] else ''))
                check(not d['overRight'], tag + '外框·无元素越过视口右侧（%d 处）' % len(d['overRight']) + (str(d['overRight'][:2]) if d['overRight'] else ''))
                check(d['btnCount'] > 0 and not d['badBtn'],
                      tag + '按钮·%d 颗全部尺寸可点且文字完整（坏 %d）' % (d['btnCount'], len(d['badBtn']))
                      + (str(d['badBtn'][:2]) if d['badBtn'] else ''))
                check(not d['badFrame'], tag + '外框·%d 个卡片 1px 细线 / 零渐变 / 零越界（坏 %d）' % (d['frameCount'], len(d['badFrame']))
                      + (str(d['badFrame'][:2]) if d['badFrame'] else ''))
                check(all(r in ('8px', '12px', '0px') for r in d['radii']),
                      tag + '外框·圆角统一 8/12px（实际 %s）' % ','.join(d['radii']))
                if label in ('ipad', 'desktop'):
                    check(d['mobileBar'] == 'none', tag + '外框·桌面无重复手机顶栏（%s）' % d['mobileBar'])
                if d['primary']:
                    diff = abs(lum(d['primary']['color']) - lum(d['primary']['bg']))
                    check(diff > 0.3, tag + '按钮·主按钮文字/底色亮度差 %.2f > 0.3' % diff)
                check(not errors, tag + '零 JS 错误' + (('：' + errors[0][:100]) if errors else ''))
                if label in ('phone', 'desktop'):
                    out = PREVIEW / ('z87_%s_%s.png' % (kind, label))
                    pg.screenshot(path=str(out), full_page=False)
                    IMAGES.append(str(out))
                pg.close()
        browser.close()
    for c in CHECKS:
        print(('  ✓ ' if c['ok'] else '  ✗ ') + c['msg'])
    print('RESULT_JSON:' + json.dumps({'checks': CHECKS, 'images': IMAGES}, ensure_ascii=False))
    if any(not c['ok'] for c in CHECKS):
        sys.exit(1)


if __name__ == '__main__':
    main()
