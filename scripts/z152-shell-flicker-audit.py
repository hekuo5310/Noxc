#!/usr/bin/env python3
"""Z.152 · 顶栏 / 侧栏闪烁修复验收

站长反馈（iPad，nic.299282.xyz，注册页与管理后台）：「侧边栏和顶栏什么事吗 他在闪诶」。
根因：.topbar 的 dropIn 入场动画每次 SPA 切页重建 DOM 就重播；液态玻璃
backdrop-filter 的 saturate() 叠在动画壁纸上逐帧重采样。

覆盖：
  A 静态：dropIn 从根上关掉、玻璃稳定层、CI 挂载
  B Chromium：两页采样 3 秒，顶栏/侧栏 opacity/transform/animation 全程恒定
  C 切页：点侧栏导航后不重播 dropIn、外壳仍齐全
  D 玻璃观感保留、收起顶栏/侧栏的 transform 状态不受稳定层覆盖
  E 手机零横向溢出、零 JS 错误
"""
import json, sys
from pathlib import Path

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print('playwright not available', file=sys.stderr); sys.exit(0)
src = Path('scripts/z117-fullsite-audit.py').read_text(encoding='utf-8')
g = {'__name__': 'z117_base', '__file__': 'scripts/z117-fullsite-audit.py'}
exec(src[:src.find('\ndef main():')], g)
LAUNCH, base_handler = g['LAUNCH'], g['handler']
ROOT = Path(__file__).resolve().parent.parent
PREVIEW = Path('/data/workspace/_preview'); PREVIEW.mkdir(parents=True, exist_ok=True)
CHECKS = []
def check(v, msg): CHECKS.append({'ok': bool(v), 'msg': msg})

POL = {'emailSignupEnabled': False, 'roundCorners': True, 'siteStylePath': '/site-style'}
CONFIG = dict(g['CONFIG'], sitePolicy=POL)
def handler(route):
    p = route.request.url.split('noxc.local', 1)[-1].split('?')[0]
    def js(o): return route.fulfill(status=200, content_type='application/json',
                                    body=json.dumps(o, ensure_ascii=False))
    if p.startswith('/api/config'): return js(CONFIG)
    return base_handler(route)

# ── A 静态 ──
sh = (ROOT/'src/app/styles/shell.css').read_text(encoding='utf-8')
co = (ROOT/'src/app/styles/components.css').read_text(encoding='utf-8')
rv = (ROOT/'public/skins/reverie.css').read_text(encoding='utf-8')
ci = (ROOT/'.github/workflows/deploy.yml').read_text(encoding='utf-8')
check('animation: none;' in sh and 'animation: none;' in co,
      'A1 两处 .topbar 的 dropIn 入场动画从根上关掉（切页不再重播）')
check('.topbar' in sh and 'dropIn .5s' not in sh.split('.topbar {', 1)[1].split('}', 1)[0],
      'A2 shell.css 顶栏规则内不再有 dropIn')
check('Z.152 · 外壳稳定层' in rv and 'backdrop-filter: blur(18px) !important' in rv,
      'A3 Reverie 玻璃模糊半径固定、去掉 saturate 动态重采样')
check('animation: none !important' in rv and 'body:not(.page-home)' in rv,
      'A4 控制台页壁纸装饰动画停用')
check('刻意不写 transform' in rv, 'A5 稳定层不覆盖顶栏隐藏/侧栏抽屉的 transform')
check('z152-shell-flicker-audit.py' in ci, 'A6 本验收挂进 CI')

PROBE = """() => {
  const out = {};
  for (const s of ['.topbar', '.sidebar']) {
    const e = document.querySelector(s);
    if (!e) { out[s] = null; continue; }
    const c = getComputedStyle(e);
    out[s] = { op: c.opacity, tr: c.transform, an: c.animationName,
               bf: c.backdropFilter || c.webkitBackdropFilter, vis: c.visibility };
  }
  return out;
}"""
INIT = """() => {
  window.__fl = { anim: [], err: [] };
  document.addEventListener('animationstart', e => {
    window.__fl.anim.push({ n: e.animationName, tag: String(e.target.className || '') });
  }, true);
}"""

with sync_playwright() as pw:
    br = pw.chromium.launch(**LAUNCH)
    errs = []
    def newctx(w=1440, h=900):
        c = br.new_context(viewport={'width': w, 'height': h})
        p = c.new_page(); p.on('pageerror', lambda e: errs.append(str(e)[:180])); p.route('**/*', handler)
        return c, p

    # B 采样稳定性
    for path, name in [('/register', 'register'), ('/admin', 'admin')]:
        c, pg = newctx()
        pg.goto('http://noxc.local' + path, wait_until='domcontentloaded')
        pg.evaluate(INIT)
        pg.wait_for_timeout(900)   # 等外壳异步挂完再开始采样
        base = pg.evaluate(PROBE)
        samples = []
        for _ in range(25):
            pg.wait_for_timeout(120)
            samples.append(pg.evaluate(PROBE))
        stable = all(json.dumps(s, sort_keys=True) == json.dumps(base, sort_keys=True) for s in samples)
        check(stable, f'B-{name} 3 秒内顶栏/侧栏 opacity/transform/动画全程恒定（不再闪）')
        check(base['.topbar'] and base['.topbar']['an'] in ('none', ''),
              f'B-{name} 顶栏无运行中动画：{base[".topbar"] and base[".topbar"]["an"]}')
        check(base['.sidebar'] and 'blur' in str(base['.sidebar']['bf']),
              f'B-{name} 液态玻璃观感仍在：{base[".sidebar"] and base[".sidebar"]["bf"]}')
        anims = pg.evaluate('() => window.__fl.anim')
        check(not any(a['n'] == 'dropIn' for a in anims),
              f'B-{name} 全程无 dropIn 动画启动（共 {len(anims)} 个动画）')
        pg.screenshot(path=str(PREVIEW/f'z152_{name}.png'))
        c.close()

    # C SPA 切页不重播
    c3, pg3 = newctx()
    pg3.goto('http://noxc.local/dashboard', wait_until='domcontentloaded')
    pg3.evaluate(INIT); pg3.wait_for_timeout(1400)
    before = len(pg3.evaluate('() => window.__fl.anim'))
    for href in ['/register', '/admin', '/dashboard']:
        a = pg3.locator(f'.sidebar a[href="{href}"]').first
        if a.count():
            a.click(); pg3.wait_for_timeout(1300)
    anims = pg3.evaluate('() => window.__fl.anim')[before:]
    drops = [a['n'] for a in anims if a['n'] == 'dropIn']
    check(not drops, f'C1 连切 3 页没有一次 dropIn 重播（新增动画 {len(anims)} 个）')
    shell = pg3.evaluate("""() => ({bar:!!document.querySelector('#topbar .topbar-in'),
      side:!!document.querySelector('#sidebar .side-brand')})""")
    check(shell['bar'] and shell['side'], f'C2 切页后外壳仍齐全：{shell}')
    c3.close()

    # D 收起状态不被稳定层覆盖
    c4, pg4 = newctx()
    pg4.goto('http://noxc.local/dashboard', wait_until='domcontentloaded'); pg4.wait_for_timeout(1300)
    d = pg4.evaluate("""() => {
      const trans = getComputedStyle(document.querySelector('.topbar')).transition;
      document.body.classList.add('topbar-hidden');
      return trans;
    }""")
    # top/opacity 有 .42s/.28s 过渡，等动画走完再读终值（立即读会读到起始值）
    pg4.wait_for_timeout(700)
    hidden = pg4.evaluate("""() => {const e=document.querySelector('.topbar');
      return {top:getComputedStyle(e).top, op:getComputedStyle(e).opacity};}""")
    pg4.evaluate("() => document.body.classList.remove('topbar-hidden')")
    check('top ' in d and float(hidden['op'] or 1) == 0 and hidden['top'].startswith('-'),
          f"D1 收起顶栏平滑过渡后隐藏态仍生效，稳定层没盖掉：{hidden}")
    c4.close()

    # E 手机
    c5, pg5 = newctx(390, 844)
    pg5.goto('http://noxc.local/register', wait_until='domcontentloaded'); pg5.wait_for_timeout(1400)
    ov = pg5.evaluate('() => document.documentElement.scrollWidth - window.innerWidth')
    check(ov <= 2, f'E1 手机视口零横向溢出（{ov}px）')
    c5.close()
    check(not errs, 'E2 全程零 JS 错误' + (errs[0] if errs else ''))
    br.close()

for c in CHECKS: print(('  ✓ ' if c['ok'] else '  ✗ ') + c['msg'])
fails = [c for c in CHECKS if not c['ok']]
print('Z.152 顶栏/侧栏闪烁修复验收：%d 通过，%d 失败' % (len(CHECKS)-len(fails), len(fails)))
(PREVIEW/'z152_audit.json').write_text(json.dumps({'checks': len(CHECKS), 'failed': len(fails)}, indent=1))
if fails: sys.exit(1)
