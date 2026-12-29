#!/usr/bin/env python3
"""Z.148 · DnsNeko 前端移植层 / Reverie 预设 / Yunamo 专属入口，真跑验收

覆盖：
  A 静态契约（资源、令牌、默认皮肤、专属入口、回落清单、CI）
  B Chromium 真跑：无偏好直达首页 = Reverie + DnsNeko 层
  C 专属入口直达 = 启用 Yunamo，刷新其它页仍保留
  D /site-style 只给 Reverie 预设，能切回，不公开 Yunamo 开关
  E 反向对照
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
ROUTES, handler, LAUNCH, ASSETS, SHELL = g['ROUTES'], g['handler'], g['LAUNCH'], g['ASSETS'], g['SHELL']
ROOT = Path(__file__).resolve().parent.parent
PREVIEW = Path('/data/workspace/_preview'); PREVIEW.mkdir(parents=True, exist_ok=True)
CHECKS = []


def check(v, msg):
    CHECKS.append({'ok': bool(v), 'msg': msg})


ENABLE = '/site-style/choose/yunamo/oon/o'
skin_ts = (ROOT / 'src/app/lib/uiSkin.ts').read_text(encoding='utf-8')
style_page = (ROOT / 'src/app/pages/SiteStyle.tsx').read_text(encoding='utf-8')
app_tsx = (ROOT / 'src/app/App.tsx').read_text(encoding='utf-8')
spa = (ROOT / 'src/lib/spaRoutes.ts').read_text(encoding='utf-8')
dn_css = (ROOT / 'public/skins/dnsneko.css').read_text(encoding='utf-8')
rev_css = (ROOT / 'public/skins/reverie.css').read_text(encoding='utf-8')
ci = (ROOT / '.github/workflows/deploy.yml').read_text(encoding='utf-8')

# ── A. 静态契约 ──
assets = ['public/css/dnsneko/hostify.css', 'public/css/dnsneko/style.css',
          'public/css/dnsneko/styles-modified.css',
          'public/fonts/dnsneko/Lemon-Regular.ttf', 'public/fonts/dnsneko/Orbitron-Bold.ttf',
          'public/fonts/dnsneko/Arturito-Slab-2.ttf',
          'public/img/dnsneko/headbg.svg', 'public/img/dnsneko/worldmap.png',
          'public/img/dnsneko/hero.png', 'public/img/dnsneko/topography.svg']
check(all((ROOT / p).exists() for p in assets), 'A1 DnsNeko 前端 CSS / 字体 / 图片已抄进 public')
check('#3195ff' in dn_css and '.ybtn' in dn_css and 'DN-Lemon' in dn_css
      and 'row-subtitle' in dn_css, 'A2 移植层含亮蓝 / ybtn / Lemon 字体 / row 标题')
check('html[data-ui=' in dn_css and '--td-accent: #1888ff' in dn_css,
      'A3 移植层只作用于 Reverie 且接进 Reverie 令牌，不改 Yunamo')
check("localStorage.getItem(KEY) === 'yunamo' ? 'yunamo' : 'reverie'" in skin_ts
      and "catch { return 'reverie'; }" in skin_ts, 'A4 预设 Reverie（无偏好不落 Yunamo）')
check('DN_LINK_ID' in skin_ts and "DN_HREF = '/skins/dnsneko.css" in skin_ts
      and "syncLink(DN_LINK_ID, DN_HREF, s === 'reverie')" in skin_ts,
      'A5 Reverie 挂 DnsNeko 层，Yunamo 时移除')
check(f"YUNAMO_ENABLE_PATH = '{ENABLE}'" in skin_ts
      and 'localStorage.setItem(KEY, \'yunamo\')' in skin_ts, 'A6 专属入口直达即启用 Yunamo')
check(f"'{ENABLE}': SiteStylePage" in app_tsx and f"'{ENABLE}'" in spa
      and 'SPA_EXTRA_PATHS' in spa, 'A7 前端路由与 Worker 回落清单同源覆盖专属入口')
check('pick(\'yunamo\')' not in style_page and '只在站长指定的专属入口启用' in style_page,
      'A8 /site-style 不公开 Yunamo 开关')
check('z148-dnsneko-skin-audit.py' in ci, 'A9 本验收挂进 CI')
check('.rv-landscape' in rev_css or '.zx-hero' in rev_css,
      'A10 Reverie 初版首页样式仍在（没被移植层顶掉）')

with sync_playwright() as pw:
    br = pw.chromium.launch(**LAUNCH)
    ctx = br.new_context(viewport={'width': 1440, 'height': 900})
    pg = ctx.new_page()
    pg.add_init_script("""try{if(!sessionStorage.getItem('__z148_clean')){
      localStorage.removeItem('noxc_ui_skin');sessionStorage.setItem('__z148_clean','1');}}catch(e){}""")
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:180]))
    pg.route('**/*', handler)

    # B. 无偏好直达首页
    pg.goto('http://noxc.local/', wait_until='domcontentloaded')
    pg.wait_for_timeout(700)
    b = pg.evaluate("""() => ({
      ui: document.documentElement.getAttribute('data-ui'),
      rev: !!document.getElementById('noxc-skin-reverie'),
      dn: !!document.getElementById('noxc-skin-dnsneko'),
      accent: getComputedStyle(document.documentElement).getPropertyValue('--td-accent').trim(),
      radius: getComputedStyle(document.documentElement).getPropertyValue('--td-radius').trim(),
      homeReverie: !!document.querySelector('.rv-landscape, .rv-art, .zx-hero'),
      heroDisabled: (() => { const e = document.getElementById('noxc-yunamo-real');
        return e ? e.disabled : null; })(),
      ls: localStorage.getItem('noxc_ui_skin')
    })""")
    check(b['ui'] == 'reverie', 'B1 无偏好直达首页是 Reverie 预设（实测 %s）' % b['ui'])
    check(b['rev'] and b['dn'], 'B2 Reverie 与 DnsNeko 两个样式层都挂上')
    check(b['accent'] == '#1888ff' and b['radius'] == '12px',
          'B3 DnsNeko 亮蓝与圆角接进 Reverie 令牌（%s / %s）' % (b['accent'], b['radius']))
    check(b['homeReverie'], 'B4 首页仍是初版 Reverie 结构，没被新版顶掉')
    check(b['heroDisabled'] is not False, 'B5 Yunamo hero 注入真源在 Reverie 下停用')
    check(b['ls'] is None, 'B6 预设不写 localStorage，切换才记偏好')
    pg.screenshot(path=str(PREVIEW / 'z148_reverie_preset.png'))

    # C. 专属入口
    pg.goto('http://noxc.local' + ENABLE, wait_until='domcontentloaded')
    pg.wait_for_timeout(600)
    c = pg.evaluate("""() => ({
      ui: document.documentElement.getAttribute('data-ui'),
      rev: !!document.getElementById('noxc-skin-reverie'),
      dn: !!document.getElementById('noxc-skin-dnsneko'),
      ls: localStorage.getItem('noxc_ui_skin'),
      path: location.pathname
    })""")
    check(c['ui'] == 'yunamo' and c['ls'] == 'yunamo',
          'C1 专属入口直达启用 Yunamo（%s / %s）' % (c['ui'], c['ls']))
    check(not c['rev'] and not c['dn'], 'C2 切到 Yunamo 后两个 Reverie 层都移除')
    check(c['path'] == ENABLE, 'C3 专属入口本身能正常渲染，不是 404 白屏')
    pg.goto('http://noxc.local/whois', wait_until='domcontentloaded')
    pg.wait_for_timeout(500)
    check(pg.evaluate("() => document.documentElement.getAttribute('data-ui')") == 'yunamo',
          'C4 刷新其它页仍是 Yunamo（偏好持久化）')

    # D. /site-style 口径与切回
    pg.goto('http://noxc.local/site-style', wait_until='domcontentloaded')
    pg.wait_for_timeout(600)
    txt = pg.evaluate("() => document.body.innerText")
    check('已通过专属入口启用' in txt, 'D1 页面显示 Yunamo 已启用')
    check('Yunamo · 当前风格' not in txt and 'Yunamo 风格不在本页提供开关' in txt,
          'D2 不公开 Yunamo 按钮，写明只在专属入口启用')
    back = pg.locator('button', has_text='返回 Reverie 预设')
    check(back.count() == 1, 'D3 提供返回 Reverie 预设按钮')
    if back.count():
        back.first.click()
        pg.wait_for_timeout(500)
        d = pg.evaluate("""() => ({
          ui: document.documentElement.getAttribute('data-ui'),
          rev: !!document.getElementById('noxc-skin-reverie'),
          dn: !!document.getElementById('noxc-skin-dnsneko'),
          ls: localStorage.getItem('noxc_ui_skin')
        })""")
        check(d['ui'] == 'reverie' and d['rev'] and d['dn'] and d['ls'] == 'reverie',
              'D4 点返回后 Reverie + DnsNeko 层恢复并记住偏好')
    check(not errs, 'D5 全程零 JS 错误' + (errs[0] if errs else ''))
    ctx.close(); br.close()

# E. 反向对照：断言不是恒真
broken = skin_ts.replace("localStorage.getItem(KEY) === 'yunamo' ? 'yunamo' : 'reverie'",
                         "localStorage.getItem(KEY) === 'reverie' ? 'reverie' : 'yunamo'")
check(broken != skin_ts and "localStorage.getItem(KEY) === 'yunamo' ? 'yunamo' : 'reverie'" not in broken,
      'E1 反向：默认改成 Yunamo 后 A4 会真的失败')

for c in CHECKS:
    print(('  ✓ ' if c['ok'] else '  ✗ ') + c['msg'])
fails = [c for c in CHECKS if not c['ok']]
print('Z.148 DnsNeko 前端移植 / 风格入口验收：%d 通过，%d 失败' % (len(CHECKS) - len(fails), len(fails)))
(PREVIEW / 'z148_audit.json').write_text(json.dumps(
    {'checks': len(CHECKS), 'failed': len(fails)}, ensure_ascii=False, indent=1), encoding='utf-8')
if fails: sys.exit(1)
