#!/usr/bin/env python3
"""feok.uk 前端 1:1 照抄 · 浏览器真跑与实拍（Z.60）

按 main.tsx 的生产顺序拼 5 层 CSS + 3 层注入样式，hero 用
src/html/feokFrontHtml.ts 的 buildFeokFront() 真实产物，在手机 / 桌面视口断言：

  · 零横向溢出
  · 真源结构：3 个 section / 1 个 form / 3 个 examples chip / 3 张 feature
  · 真源 CSS 生效：--bg 深色底、按钮 42px/10px、chip 34px/7px、
    手机显示 .mobile-bar、桌面显示 .desktop-sidebar
  · 本站接线：#qName / #qRoot / #results / #feokPrice / data-stat-* 都在
  · 品牌星球图已加载、零 JS 错误、HTML 良构

Z.59 的教训：静态断言（字符串存在）会假绿，必须真跑浏览器看 computed style。
CI 有 Playwright 就真跑，没有则静默跳过。
输出图片到 /data/workspace/_preview/，最后一行打印 RESULT_JSON:{...}。
"""
import json
import re
import subprocess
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
CSS_ORDER = [
    'src/app/styles/shell.css',
    'src/app/styles/captcha.css',
    'src/app/styles/oauth.css',
    'src/app/styles/design-system.css',
    'src/app/styles/nodeloc-skin.css',
]
INJECT_ORDER = [
    ('src/html/liquidGlassCss.ts', 'liquidGlassCss'),
    ('src/html/frontendMotionCss.ts', 'frontendMotionCss'),
    ('src/html/feokFrontCss.ts', 'feokScopedCss'),
]

CHECKS = []
IMAGES = []


def check(cond, msg):
    CHECKS.append({'ok': bool(cond), 'msg': msg})


def raw_const(path, name):
    src = (ROOT / path).read_text(encoding='utf-8')
    m = re.search(r'export const ' + re.escape(name) + r' = String\.raw`([\s\S]*?)`;', src)
    return m.group(1) if m else ''


def built_front():
    """用仓库自带的运行时跑真正的 buildFeokFront()，不手抄 HTML。"""
    code = "import('./src/html/feokFrontHtml.ts').then(m=>process.stdout.write(m.buildFeokFront()))"
    for cmd in (['node', '--experimental-strip-types', '-e', code],
                ['npx', 'tsx', '-e', code]):
        try:
            r = subprocess.run(cmd, cwd=str(ROOT), capture_output=True, text=True, timeout=120)
            if r.returncode == 0 and '<section' in r.stdout:
                return r.stdout
        except Exception:
            pass
    check(False, 'buildFeokFront() 可由运行时导出（实拍用的是真实接线产物）')
    return (ROOT / 'scripts/fixtures/feok-front/home.html.txt').read_text(encoding='utf-8')


def page_html(front):
    img = ROOT / 'public/brand/planet-horizon-2880x1800.jpg'
    mark = ROOT / 'public/brand/lezidomain-mark.png'
    front = front.replace('/brand/planet-horizon-2880x1800.jpg', img.as_uri())
    front = front.replace('/brand/lezidomain-mark.png', mark.as_uri())
    layers = ''.join('<style data-layer="%d">\n%s\n</style>\n' % (i, (ROOT / p).read_text(encoding='utf-8'))
                     for i, p in enumerate(CSS_ORDER))
    injected = ''.join('<style data-inject="%s">\n%s\n</style>\n' % (name, raw_const(p, name))
                       for p, name in INJECT_ORDER)
    return ('<!doctype html><html class="page-store" data-skin="doc" lang="zh-CN"><head>'
            '<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
            + layers + injected + '</head>'
            '<body class="page-home page-reverie has-cloud page-store st-page">'
            '<div class="page-root rv-page st-page">'
            '<div class="feok-stage" data-theme="dark">' + front + '</div>'
            '<div class="noxc-legacy-hooks" hidden aria-hidden="true"></div>'
            '</div></body></html>')


PROBE = r"""() => {
  const box = (s) => {
    const e = document.querySelector(s);
    if (!e) return null;
    const c = getComputedStyle(e), r = e.getBoundingClientRect();
    return {w: Math.round(r.width), h: Math.round(r.height),
            minH: c.minHeight, radius: c.borderRadius, color: c.color,
            bg: c.backgroundColor, bgImage: c.backgroundImage.slice(0, 50),
            font: c.fontSize, display: c.display, text: (e.textContent || '').trim().slice(0, 48)};
  };
  const chips = [...document.querySelectorAll('.examples button')].map((e) => {
    const c = getComputedStyle(e), r = e.getBoundingClientRect();
    return {w: Math.round(r.width), h: Math.round(r.height), radius: c.borderRadius,
            color: c.color, text: (e.textContent || '').trim(), attr: e.getAttribute('data-yn-try')};
  });
  const img = document.querySelector('.hero-visual img');
  const stage = document.querySelector('.feok-stage');
  return {scroll: document.documentElement.scrollWidth, inner: innerWidth,
          bodyScroll: document.body.scrollWidth,
          stageBg: stage && getComputedStyle(stage).backgroundColor,
          accent: stage && getComputedStyle(stage).getPropertyValue('--accent').trim(),
          hero: box('.home-hero'), submit: box('.search-frame button.button'),
          chips, chipsBox: box('.examples'), input: box('#qName'), select: box('#qRoot'),
          mobileBar: box('.mobile-bar'), sidebar: box('.desktop-sidebar'),
          capabilities: box('.capabilities'), footer: box('.site-footer'),
          preview: box('.hero-visual button'), imgOk: !!img && img.complete && img.naturalWidth > 0,
          sections: document.querySelectorAll('section').length,
          forms: document.querySelectorAll('form').length,
          features: document.querySelectorAll('.feature').length,
          buttons: document.querySelectorAll('button').length,
          ids: ['qName','qRoot','results','feokPrice','ynSampleRoot','siteStats'],
          stats: [...document.querySelectorAll('[data-stat-domains],[data-stat-users]')].length,
          divOpen: (document.body.innerHTML.match(/<div/g) || []).length,
          divClose: (document.body.innerHTML.match(/<\/div>/g) || []).length};
}"""


def lum(rgb):
    m = re.findall(r'[\d.]+', rgb or '')
    if len(m) < 3:
        return -1
    return (0.2126 * float(m[0]) + 0.7152 * float(m[1]) + 0.0722 * float(m[2])) / 255


def main():
    html = page_html(built_front())
    doc = PREVIEW / 'feok_front_fixture.html'
    doc.write_text(html, encoding='utf-8')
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
        for label, w, h in [('mobile', 390, 844), ('desktop', 1440, 900)]:
            pg = browser.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1)
            errors = []
            pg.on('pageerror', lambda e: errors.append(str(e)))
            pg.goto(doc.as_uri())
            pg.wait_for_timeout(500)
            d = pg.evaluate(PROBE)
            tag = '[' + label + '] '

            check(d['scroll'] <= d['inner'] + 1 and d['bodyScroll'] <= d['inner'] + 1,
                  tag + '零横向溢出（scrollWidth=%d / body=%d / inner=%d）' % (d['scroll'], d['bodyScroll'], d['inner']))
            check(d['sections'] == 3 and d['forms'] == 1 and d['features'] == 3,
                  tag + '真源结构：3 个 section / 1 个 form / 3 张 feature（%d/%d/%d）'
                  % (d['sections'], d['forms'], d['features']))
            check(d['divOpen'] == d['divClose'],
                  tag + 'HTML 良构：div 标签配对（%d/%d）' % (d['divOpen'], d['divClose']))
            check(len(d['chips']) == 3, tag + '示例 chips 恰好 3 个（实际 %d）' % len(d['chips']))
            for i, (c, name) in enumerate(zip(d['chips'], ['hello-world', 'my-app', 'portfolio'])):
                check(c['text'] == name and c['attr'] == name,
                      tag + 'chip %d 文本 / data-yn-try 都是 %s（实际 %r / %r）' % (i + 1, name, c['text'], c['attr']))
                check(c['w'] >= 45 and 28 <= c['h'] <= 38 and c['radius'].startswith('7px'),
                      tag + 'chip %d 形状按真源：%dx%d / %s' % (i + 1, c['w'], c['h'], c['radius']))
            check(d['submit'] and 38 <= d['submit']['h'] <= 50
                  and d['submit']['radius'].startswith('10px'),
                  tag + '查询按钮按真源 42px / 10px（实际 %s / %s）'
                  % ((d['submit'] or {}).get('h'), (d['submit'] or {}).get('radius')))
            if d['submit']:
                diff = abs(lum(d['submit']['color']) - lum(d['submit']['bg']))
                check(diff > 0.3, tag + '查询按钮文字与底色亮度差 %.2f > 0.3（字读得清）' % diff)
            check(d['input'] and d['input']['w'] > 30,
                  tag + '#qName 输入框可见（%s）' % ((d['input'] or {}).get('w')))
            check(d['select'] and d['select']['w'] > 40,
                  tag + '#qRoot 后缀选择可见（%s）' % ((d['select'] or {}).get('w')))
            check(d['stageBg'] == 'rgb(8, 11, 20)' and d['accent'] == '#83b5ff',
                  tag + '真源令牌生效：--bg #080b14 / --accent #83b5ff（%s / %s）' % (d['stageBg'], d['accent']))
            check(d['imgOk'], tag + '品牌星球图已加载')
            check(d['capabilities'] and d['footer'] and d['stats'] == 2,
                  tag + 'capabilities / footer / 本站统计接线都在')
            for key in d['ids']:
                check(pg.evaluate('(id)=>!!document.getElementById(id)', key),
                      tag + '本站接线 id #' + key + ' 存在')
            if label == 'mobile':
                check(d['mobileBar'] and d['mobileBar']['display'] != 'none',
                      tag + '真源 .mobile-bar 手机顶栏可见')
                check(d['sidebar'] and d['sidebar']['display'] == 'none',
                      tag + '真源 .desktop-sidebar 手机隐藏')
            else:
                check(d['sidebar'] and d['sidebar']['display'] == 'flex' and d['sidebar']['w'] >= 200,
                      tag + '真源 .desktop-sidebar 桌面侧栏可见（%s）' % ((d['sidebar'] or {}).get('w')))
                check(d['mobileBar'] and d['mobileBar']['display'] == 'none',
                      tag + '真源 .mobile-bar 桌面隐藏')
            check(not errors, tag + '零 JS 错误' + (('：' + errors[0][:100]) if errors else ''))

            out = PREVIEW / ('feok_front_%s.png' % label)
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
