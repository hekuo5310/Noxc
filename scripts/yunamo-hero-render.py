#!/usr/bin/env python3
"""yunamo 真源 Hero · 浏览器真跑与实拍（Z.59）

按 main.tsx 的生产顺序拼 5 层 CSS + 3 层注入样式，hero 用
src/html/yunamoHeroHtml.ts 的 buildYunamoHero() 真实产物（npx tsx 导出），
在手机 / 桌面视口断言：

  · 零横向溢出（documentElement.scrollWidth <= innerWidth）
  · 三个示例 chip 的文本真的可见、横排、32px 高、5px 圆角
  · 提交按钮 52px 高、10px 圆角、文字与底色有足够亮度差
  · 输入框 52px、暂停按钮与品牌星球图可见
  · HTML 良构：没有属性吞标签 / 幽灵元素 / JS 错误

这一轮之前的两层「静态断言」都只核对字符串存在，没渲染过页面，
结果 chips patch 少一个引号、本站全局 button 规则污染真源都没拦住。
本脚本是这类问题的兜底：CI 有 Playwright 就真跑，没有则静默跳过。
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
    ('src/html/yunamoRealCss.ts', 'yunamoRealCss'),
]

CHECKS = []
IMAGES = []


def check(cond, msg):
    CHECKS.append({'ok': bool(cond), 'msg': msg})


def raw_const(path, name):
    src = (ROOT / path).read_text(encoding='utf-8')
    m = re.search(r'export const ' + re.escape(name) + r' = String\.raw`([\s\S]*?)`;', src)
    return m.group(1) if m else ''


def built_hero():
    """用仓库自带的 tsx 跑真正的 buildYunamoHero()，不手抄 HTML。"""
    code = "import('./src/html/yunamoHeroHtml.ts').then(m=>process.stdout.write(m.buildYunamoHero()))"
    # CI 用 tsx（Node 20），本地 Node 24 可直接 strip-types；沙盒里 tsx 的
    # esbuild 服务偶发 EPIPE，故两条都试。
    for cmd in (['node', '--experimental-strip-types', '-e', code],
                ['npx', 'tsx', '-e', code]):
        try:
            r = subprocess.run(cmd, cwd=str(ROOT), capture_output=True, text=True, timeout=120)
            if r.returncode == 0 and '<section' in r.stdout:
                return r.stdout
        except Exception:
            pass
    # 退化到 fixture 原文：仍能验 CSS 层叠，但明确记一条失败
    check(False, 'buildYunamoHero() 可由 npx tsx 导出（实拍用的是真实接线产物）')
    return (ROOT / 'scripts/fixtures/yunamo-hero-segment.html.txt').read_text(encoding='utf-8')


def page_html(hero):
    # 真实产物用 /img/... 绝对路径；file:// 实拍下改指仓库 public 资源。
    img = ROOT / 'public/img/planet-horizon-2880x1800.jpg'
    hero = hero.replace('/img/planet-horizon-2880x1800.jpg', img.as_uri())
    layers = ''.join('<style data-layer="%d">\n%s\n</style>\n' % (i, (ROOT / p).read_text(encoding='utf-8'))
                     for i, p in enumerate(CSS_ORDER))
    injected = ''.join('<style data-inject="%s">\n%s\n</style>\n' % (name, raw_const(p, name))
                       for p, name in INJECT_ORDER)
    return ('<!doctype html><html class="page-store" data-skin="doc" lang="zh"><head>'
            '<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
            + layers + injected + '</head>'
            '<body class="page-home page-reverie has-cloud page-store st-page">'
            '<header class="rv-head"><div class="rv-head-in"><nav class="rv-nav st-nav">'
            '<a href="/">Home</a><a href="/register">Domains</a></nav>'
            '<button id="ynMotion" class="yn-motion yn-motion-float">暂停动效</button>'
            '<button class="st-lang" id="stLang">EN / ZH</button></div></header>'
            '<main class="rv-main st-main">'
            '<div class="noxc-yunamo home-page motion-enabled motion-running orbit-active">'
            + hero + '</div></main></body></html>')


PROBE = r"""() => {
  const box = (s) => {
    const e = document.querySelector(s);
    if (!e) return null;
    const c = getComputedStyle(e), r = e.getBoundingClientRect();
    return {w: Math.round(r.width), h: Math.round(r.height),
            minH: c.minHeight, radius: c.borderRadius, color: c.color,
            bg: c.backgroundColor, bgImage: c.backgroundImage.slice(0, 50),
            font: c.fontSize, family: c.fontFamily.slice(0, 28),
            display: c.display, text: (e.textContent || '').trim().slice(0, 40)};
  };
  const chips = [...document.querySelectorAll('.example-chips button')].map((e) => {
    const c = getComputedStyle(e), r = e.getBoundingClientRect();
    return {w: Math.round(r.width), h: Math.round(r.height),
            radius: c.borderRadius, color: c.color, text: (e.textContent || '').trim(),
            attr: e.getAttribute('data-yn-try')};
  });
  const img = document.querySelector('.hero-planet');
  return {scroll: document.documentElement.scrollWidth, inner: innerWidth,
          bodyScroll: document.body.scrollWidth,
          hero: box('.home-hero'), panel: box('.search-panel'),
          submit: box('.search-submit'), chips, chipsBox: box('.example-chips'),
          input: box('#qName'), select: box('#qRoot'), toggle: box('.motion-toggle'),
          preview: box('.preview-domain'),
          imgOk: !!img && img.complete && img.naturalWidth > 0,
          sections: document.querySelectorAll('section').length,
          buttons: document.querySelectorAll('button').length};
}"""


def lum(rgb):
    m = re.findall(r'[\d.]+', rgb or '')
    if len(m) < 3:
        return -1
    return (0.2126 * float(m[0]) + 0.7152 * float(m[1]) + 0.0722 * float(m[2])) / 255


def main():
    html = page_html(built_hero())
    doc = PREVIEW / 'yunamo_hero_fixture.html'
    doc.write_text(html, encoding='utf-8')
    viewports = [('mobile', 390, 844), ('desktop', 1440, 900)]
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
            pg = browser.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1)
            errors = []
            pg.on('pageerror', lambda e: errors.append(str(e)))
            pg.goto(doc.as_uri())
            pg.wait_for_timeout(400)
            d = pg.evaluate(PROBE)
            tag = '[' + label + '] '

            check(d['scroll'] <= d['inner'] + 1 and d['bodyScroll'] <= d['inner'] + 1,
                  tag + '零横向溢出（scrollWidth=%d / body=%d / inner=%d）' % (d['scroll'], d['bodyScroll'], d['inner']))
            check(len(d['chips']) == 3,
                  tag + '示例 chips 恰好 3 个（实际 %d）' % len(d['chips']))
            for i, (c, name) in enumerate(zip(d['chips'], ['hello-world', 'my-app', 'portfolio'])):
                check(c['text'] == name and c['attr'] == name,
                      tag + 'chip %d 文本 / data-yn-try 都是 %s（实际 %r / %r）' % (i + 1, name, c['text'], c['attr']))
                check(c['w'] >= 45 and 28 <= c['h'] <= 36 and c['radius'].startswith('5px'),
                      tag + 'chip %d 形状是真源小 chip：%dx%d / %s' % (i + 1, c['w'], c['h'], c['radius']))
            check(d['submit'] and 48 <= d['submit']['h'] <= 56
                  and d['submit']['radius'].startswith('10px'),
                  tag + '提交按钮是真源方角按钮 52px / 10px（实际 %s / %s）' % ((d['submit'] or {}).get('h'), (d['submit'] or {}).get('radius')))
            if d['submit']:
                diff = abs(lum(d['submit']['color']) - lum(d['submit']['bg']))
                check(diff > 0.5, tag + '提交按钮文字与底色亮度差 %.2f > 0.5（字读得清）' % diff)
            check(d['input'] and d['input']['h'] == 52,
                  tag + '输入框 52px 高（实际 %s）' % ((d['input'] or {}).get('h')))
            check(d['toggle'] and d['toggle']['w'] > 60,
                  tag + '真源 .motion-toggle 暂停按钮可见')
            check(d['preview'] and d['preview']['display'] == 'flex',
                  tag + '域名预览按钮保持真源 display:flex 左对齐')
            check(d['imgOk'], tag + '品牌星球图已加载（不是纯 CSS 假弧光）')
            check(d['sections'] == 1 and d['buttons'] >= 6,
                  tag + 'HTML 良构：恰好 1 个 hero section、%d 个按钮' % d['buttons'])
            check(not errors, tag + '零 JS 错误' + (('：' + errors[0][:100]) if errors else ''))

            out = PREVIEW / ('yunamo_hero_%s.png' % label)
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
