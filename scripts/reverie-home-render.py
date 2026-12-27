#!/usr/bin/env python3
"""Z.113 · reverie 时期首页回退（feok.uk 改版之前）真跑实拍

站长口径（2026-12-24）：「其实我想你的前端回退到修改成 feok.uk 甚至更前
reverie 时期 那个时期太好了」。

用真实构建产物 dist/client + Chromium 验证：
  A 首页是 Z.58/59 的 yunamo 真源 hero：星轨 SVG / 8 颗星 / 光晕 / 地球壁纸
  B reverie 顶栏 + 本站接线 id 全在，且没有 Z.61 的 feok 导航层 / .feok-stage
  C 真点查询按钮：合作后缀 fj.kg 仍按 Z.112 判定显示「可用 + 立即注册」
  D 桌面 1440 / 手机 390 零 JS 错误、零横向溢出
  E 内页（/dashboard）仍走 feok 导航 + feok-ui 真源层，回退只动首页
出图到 /data/workspace/_preview/。无 Chromium 时静默跳过。
"""
import json
import shutil
import sys
from pathlib import Path
from urllib.parse import parse_qs

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print('playwright not available', file=sys.stderr)
    sys.exit(0)

EXE = next((p for p in ['/usr/local/bin/chromium', shutil.which('google-chrome'),
                        shutil.which('chromium')] if p and Path(p).exists()), None)
LAUNCH = {'headless': True, 'args': ['--no-sandbox']}
if EXE:
    LAUNCH['executable_path'] = EXE

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / 'dist' / 'client'
PREVIEW = Path('/data/workspace/_preview')
PREVIEW.mkdir(parents=True, exist_ok=True)
ASSETS = {str(p.relative_to(DIST)): p.read_bytes() for p in DIST.rglob('*') if p.is_file()}
CHECKS, IMAGES = [], []


def check(cond, msg):
    CHECKS.append({'ok': bool(cond), 'msg': msg})


CONFIG = {
    'success': True, 'siteName': 'Noxc', 'announcement': '', 'migrationNotice': '',
    'rootDomain': 'noxc.uk', 'rootDomains': ['noxc.uk', 'fj.kg', 'awa.bz'],
    'partnerRoots': ['fj.kg', 'awa.bz'], 'partnerNlPrices': {'fj.kg': 0, 'awa.bz': 50},
    'partnerFreeRoots': ['fj.kg'], 'partnerFreeActive': True,
    'freeRegister': True, 'nlFlatPrice': 10, 'nlFlatEnabled': False,
    'pausedRoots': [], 'rootNlPrices': {'noxc.uk': 0, 'fj.kg': 0, 'awa.bz': 50},
    'publicStats': {'domains': 828, 'users': 618, 'roots': 3},
    'recordTypes': [], 'expiry': {}, 'applyPaused': False, 'applyPausedMessage': '',
    'captchaEnabled': False, 'nodelocEnabled': False, 'githubEnabled': False,
    'kvBound': True, 'avatarUpload': True, 'defaultQuota': 55,
    'rootApplyPausedFromEnv': False,
}

USER = {'id': 1, 'email': 'a@b.c', 'role': 'user', 'status': 'active', 'quota': 55}


def handler(route):
    u = route.request.url
    path = u.split('noxc.local', 1)[-1].split('?')[0]
    qs = u.split('?', 1)[1] if '?' in u else ''
    if path.startswith('/api/config'):
        return route.fulfill(status=200, content_type='application/json',
                             body=json.dumps(CONFIG, ensure_ascii=False))
    if path.startswith('/api/whois'):
        name = parse_qs(qs).get('name', [''])[0].lower()
        label, _, root = name.rpartition('.')
        # 严格按 partnerWhois 的真实响应形状：registered:false + available:true
        return route.fulfill(status=200, content_type='application/json',
                             body=json.dumps({'success': True, 'external': True,
                                              'partnerManaged': True, 'fqdn': name,
                                              'rootDomain': root, 'registered': False,
                                              'available': True, 'status': [],
                                              'authoritative': True, 'mirrorOnly': False},
                                             ensure_ascii=False))
    if path.startswith('/api/auth/me'):
        return route.fulfill(status=200, content_type='application/json',
                             body=json.dumps({'success': True, 'user': USER}, ensure_ascii=False))
    if path.startswith('/api/'):
        return route.fulfill(status=200, content_type='application/json',
                             body=json.dumps({'success': True, 'user': USER,
                                              'items': [], 'keys': []}, ensure_ascii=False))
    rel = path.lstrip('/') or 'index.html'
    if rel in ASSETS:
        ct = ('text/html' if rel.endswith('.html') else
              'text/javascript' if rel.endswith('.js') else
              'text/css' if rel.endswith('.css') else 'application/octet-stream')
        return route.fulfill(status=200, content_type=ct, body=ASSETS[rel])
    return route.fulfill(status=200, content_type='text/html',
                         body=(DIST / 'index.html').read_bytes())


def probe(page):
    return page.evaluate("""() => {
      const q = (s) => document.querySelector(s);
      const n = (s) => document.querySelectorAll(s).length;
      const planet = q('.hero-planet');
      return {
        yunamo: !!q('.noxc-yunamo .home-hero'),
        heroTheme: q('.home-hero')?.getAttribute('data-theme') || '',
        orbitSvg: !!q('.home-orbit svg'),
        signals: n('.orbit-signal'), stars: n('.orbit-star'),
        halo: n('.horizon-halo'),
        planetOk: !!planet && planet.complete && planet.naturalWidth > 0,
        headline: (q('.y-headline')?.textContent || '').trim().slice(0, 60),
        preview: !!q('.domain-preview'), chips: n('.example-chips button'),
        rvHead: !!q('.rv-head.st-nav'), actions: !!q('.st-head-actions'),
        stLang: !!q('.st-lang'), motion: !!q('.motion-toggle'),
        feokNavLayer: n('.feok-nav-layer'), mobileBar: n('.mobile-bar'),
        sidebar: n('.desktop-sidebar'), feokStage: n('.feok-stage'),
        feokUi: document.documentElement.classList.contains('feok-ui'),
        reverieCss: !!document.getElementById('noxc-yunamo-real'),
        ids: ['searchForm','qName','qRoot','results','ynSampleRoot','feokPrice','stLang','bg']
          .filter((id) => !document.getElementById(id)),
        price: (q('#feokPrice')?.textContent || '').trim(),
        logoOk: (() => { const i = q('.rv-brand img'); return !!i && i.complete && i.naturalWidth > 0; })(),
        scroll: document.documentElement.scrollWidth, inner: innerWidth,
      };
    }""")


def open_page(browser, path, viewport, shot=None):
    ctx = browser.new_context(viewport={'width': viewport, 'height': 900})
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)[:200]))
    page.route('**/*', handler)
    page.goto('http://noxc.local' + path, wait_until='domcontentloaded')
    page.wait_for_selector('.page-root', timeout=15000)
    page.wait_for_timeout(500)
    st = probe(page)
    st['jsErrors'] = errs
    if shot:
        page.screenshot(path=str(PREVIEW / shot), full_page=False)
        IMAGES.append(str(PREVIEW / shot))
    return ctx, page, st


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(**LAUNCH)

        # A/B 桌面首页：真源结构 + reverie 顶栏 + 无 feok 层
        ctx, page, a = open_page(browser, '/', 1440, 'z113_reverie_home_desktop.png')
        check(a['yunamo'] and a['heroTheme'] == 'yunamo', 'A1 首页是 Z.58 yunamo 真源 hero')
        check(a['orbitSvg'] and a['signals'] == 3 and a['stars'] == 8 and a['halo'] == 1,
              'A2 星轨 3 条信号 / 8 颗星 / 光晕都在（实测 %d/%d/%d）' % (a['signals'], a['stars'], a['halo']))
        check(a['planetOk'], 'A3 地球壁纸真加载成功')
        check('专属域名' in a['headline'] and a['preview'] and a['chips'] == 3,
              'A4 双栏标题 / 域名预览 / 3 个示例 chip 都在')
        check(a['rvHead'] and a['actions'] and a['stLang'] and a['motion'],
              'B1 yunamo 顶栏 + 语言 + 动效开关都在')
        check(a['feokNavLayer'] == 0 and a['mobileBar'] == 0 and a['sidebar'] == 0 and a['feokStage'] == 0,
              'B2 首页不再叠 Z.61 feok 导航层 / 侧栏 / feok 舞台')
        check(not a['feokUi'] and a['reverieCss'], 'B3 首页摘掉 feok-ui，注入 reverie 真源 CSS')
        check(a['ids'] == [], 'B4 legacy 接线 id 一个不少：%s' % a['ids'])
        check(a['price'] == '免费', 'B5 价格行跟 Z.106 免费开关走（实测 %s）' % a['price'])
        check(a['logoOk'], 'B6 品牌 logo 正常')
        check(not a['jsErrors'], 'B7 桌面零 JS 错误 %s' % a['jsErrors'])
        check(a['scroll'] <= a['inner'] + 1, 'B8 桌面零横向溢出')

        # C 真点查询：Z.112 判定在 reverie 首页仍生效
        page.select_option('#qRoot', 'fj.kg')
        page.fill('#qName', 'wweuxwxwudw')
        page.click('#searchForm button[type="submit"]')
        page.wait_for_function("document.querySelector('#results .nk-res') !== null", timeout=15000)
        res = page.evaluate("""() => {
          const c = document.querySelector('#results .nk-res');
          return {state:(c.querySelector('.nk-res-state')||{}).textContent?.trim(),
                  act:(c.querySelector('.nk-res-act')||{}).textContent?.trim(),
                  btn:!!c.querySelector('a.btn.sm.primary')};
        }""")
        check(res['state'] == '可用' and res['btn'], 'C1 真点查询：fj.kg 仍显示可用 + 立即注册')
        check('域名不可用' not in res['act'], 'C2 没有 Z.112 的「域名不可用」回归')
        ctx.close()

        # D 手机 390
        ctx2, _, m = open_page(browser, '/', 390, 'z113_reverie_home_phone.png')
        check(m['yunamo'] and m['feokNavLayer'] == 0, 'D1 手机同样是 reverie 首页、无 feok 导航层')
        check(m['scroll'] <= m['inner'] + 1, 'D2 手机零横向溢出（实测 %s/%s）' % (m['scroll'], m['inner']))
        check(not m['jsErrors'], 'D3 手机零 JS 错误')
        ctx2.close()

        # E 内页没被回退带走：仍走 feok 导航 + feok-ui
        ctx3, _, i = open_page(browser, '/dashboard', 1440)
        check(i['feokNavLayer'] == 0, 'E1 /dashboard 走 yunamo 壳，无 feok 导航层')
        check(not i['feokUi'] and i['reverieCss'], 'E2 内页无 feok-ui，yunamo hero 真源 style 在位')
        check(not i['yunamo'], 'E3 内页不套 reverie hero')
        check(not i['jsErrors'], 'E4 内页零 JS 错误')
        ctx3.close()

        browser.close()

    for c in CHECKS:
        print(('  ✓ ' if c['ok'] else '  ✗ ') + c['msg'])
    print('yunamo 首页真跑实拍：%d 通过，%d 失败' %
          (sum(x['ok'] for x in CHECKS), sum(not x['ok'] for x in CHECKS)))
    if IMAGES:
        print('图片: ' + ' '.join(IMAGES))
    print('RESULT_JSON:' + json.dumps({'ok': sum(x['ok'] for x in CHECKS),
                                      'bad': sum(not x['ok'] for x in CHECKS),
                                      'images': IMAGES}, ensure_ascii=False))
    if any(not x['ok'] for x in CHECKS):
        sys.exit(1)


main()
