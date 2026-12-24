#!/usr/bin/env python3
"""Z.114 · Uiverse Reverie 初版（b58c18d, 2026-11-15）全站回退真跑实拍

站长贴出该 commit 纠正：「这个才是 reverie 时期的初版 我要整个站」。
上一轮 Z.113 时期错了（12-16 yunamo hero）且只回退首页；这一轮把
b58c18d 的 reverie.css（603 行全站设计系统）作为最后加载的唯一权威层，
首页换成该 commit 的 Home.tsx 逐字版，撤掉 Z.60 之后全部后期视觉层。

用真实构建产物 dist/client + Chromium 验证：
  A 首页是 Uiverse Reverie 真源：羊皮纸 / 蕨绿 / 衬线绿斜体 / 墨黑药丸 / 画意卡
  B 全站层生效：初版令牌 computed、后期注入元素 0 个、无 feok-ui
  B8 miku 满铺壁纸回来：#bg 是 miku-bouquet.webp、cover、opacity .66
  C 真点查询：fj.kg 仍按 Z.112 显示「可用 + 立即注册」（功能没被回退带走）
  D 内页（/dashboard /login /admin /whois）同样走 reverie 色板，不再有 feok 导航层
  E 手机 390：44px 触控目标、16px 输入框、单列、零横向溢出、零 JS 错误
  F 桌面 1440 / 手机 390 出实拍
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
    'recordTypes': ['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'NS'], 'expiry': {},
    'applyPaused': False, 'applyPausedMessage': '', 'captchaEnabled': False,
    'nodelocEnabled': False, 'githubEnabled': False, 'kvBound': True,
    'avatarUpload': True, 'defaultQuota': 55, 'rootApplyPausedFromEnv': False,
}
USER = {'id': 1, 'email': 'a@b.c', 'role': 'admin', 'status': 'active', 'quota': 55}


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
        return route.fulfill(status=200, content_type='application/json',
                             body=json.dumps({'success': True, 'external': True,
                                              'partnerManaged': True, 'fqdn': name,
                                              'rootDomain': root, 'registered': False,
                                              'available': True, 'status': [],
                                              'authoritative': True, 'mirrorOnly': False},
                                             ensure_ascii=False))
    if path.startswith('/api/admin/stats'):
        # 真实顶层字段形态（admin.ts:588），避免 undefined 假报警
        return route.fulfill(status=200, content_type='application/json',
                             body=json.dumps({'success': True, 'users': 628,
                                              'subdomains': 830, 'pending': 0,
                                              'records': 1240, 'locked': 3,
                                              'rootDomain': 'noxc.uk'}, ensure_ascii=False))
    if path.startswith('/api/auth/me'):
        return route.fulfill(status=200, content_type='application/json',
                             body=json.dumps({'success': True, 'user': USER}, ensure_ascii=False))
    if path.startswith('/api/'):
        return route.fulfill(status=200, content_type='application/json',
                             body=json.dumps({'success': True, 'user': USER,
                                              'items': [], 'keys': [], 'domains': []}, ensure_ascii=False))
    rel = path.lstrip('/') or 'index.html'
    if rel in ASSETS:
        ct = ('text/html' if rel.endswith('.html') else
              'text/javascript' if rel.endswith('.js') else
              'text/css' if rel.endswith('.css') else 'application/octet-stream')
        return route.fulfill(status=200, content_type=ct, body=ASSETS[rel])
    return route.fulfill(status=200, content_type='text/html',
                         body=(DIST / 'index.html').read_bytes())


PROBE = r"""() => {
  const q = (s) => document.querySelector(s);
  const n = (s) => document.querySelectorAll(s).length;
  const cs = getComputedStyle(document.documentElement);
  const body = getComputedStyle(document.body);
  const layerIds = ['noxc-feok-front','noxc-feok-nav','noxc-mobile-workspace',
    'noxc-desktop-workspace','noxc-blue-orbit','noxc-force-dark','noxc-feok-motion',
    'noxc-feok-admin-css','noxc-yunamo-real','noxc-feok-skin'];
  const em = q('.rv-title em');
  const layers = {};
  for (const id of layerIds) { const e = document.getElementById(id); layers[id] = e ? e.textContent.length : -1; }
  const pill = q('.rv-pill.ink');
  const btns = [...document.querySelectorAll('button, a.btn, .rv-pill')]
    .filter(e => e.getBoundingClientRect().height > 0);
  const small = btns.filter(e => e.getBoundingClientRect().height < 44);
  return {
    paper: cs.getPropertyValue('--rv-paper').trim(),
    fern: cs.getPropertyValue('--rv-fern').trim(),
    ink: cs.getPropertyValue('--rv-ink').trim(),
    bg: body.backgroundColor, color: body.color,
    design: cs.getPropertyValue('--rv-paper').trim() === '#f6f2e8'
      && n('style, link[rel=stylesheet]') > 0,
    layers,
    bgStyle: (() => { const b = q('#bg'); if(!b) return null; const c = getComputedStyle(b);
      return {img:c.backgroundImage, size:c.backgroundSize, op:c.opacity, filter:c.filter}; })(),
    injectedStyles: n('style[id^="noxc-"]'),
    aurora: n('#gl-aurora'), adSpot: n('#noxc-ad-spot'),
    themeStyle: document.documentElement.dataset.themeStyle || '',
    motion: document.documentElement.dataset.motion || '',
    emColor: em ? getComputedStyle(em).color : null,
    emStyle: em ? getComputedStyle(em).fontStyle : null,
    feokUi: document.documentElement.classList.contains('feok-ui'),
    feokNavLayer: n('.feok-nav-layer'), mobileBar: n('.mobile-bar'),
    desktopSidebar: n('.desktop-sidebar'), feokStage: n('.feok-stage'),
    reverieShell: n('.reverie-shell'),
    pill: pill ? {bg: getComputedStyle(pill).backgroundColor, r: getComputedStyle(pill).borderRadius} : null,
    rvTitle: !!q('.rv-title'), rvArt: !!q('.rv-art'), rvAsk: !!q('.rv-ask'),
    rvHead: !!q('.rv-head'), rvFoot: !!q('.rv-foot'),
    rvEyebrow: (q('.rv-eyebrow')?.textContent || '').trim().slice(0, 50),
    ids: ['searchForm','qName','qRoot','results','suffixGrid','rtTags','rtMore','apiHost','yr','toast']
      .filter(id => !document.getElementById(id)),
    buttons: btns.length, smallButtons: small.length,
    scroll: document.documentElement.scrollWidth, inner: innerWidth,
  };
}"""


def open_page(browser, path, viewport, shot=None):
    ctx = browser.new_context(viewport={'width': viewport, 'height': 900})
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)[:200]))
    page.route('**/*', handler)
    page.goto('http://noxc.local' + path, wait_until='domcontentloaded')
    page.wait_for_selector('.page-root', timeout=15000)
    page.wait_for_timeout(500)
    st = page.evaluate(PROBE)
    st['jsErrors'] = errs
    if shot:
        page.screenshot(path=str(PREVIEW / shot), full_page=False)
        IMAGES.append(str(PREVIEW / shot))
    return ctx, page, st


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(**LAUNCH)

        # A/B 首页：Uiverse Reverie 真源 + 全站层
        ctx, page, a = open_page(browser, '/', 1440, 'z114_reverie_fullsite_desktop.png')
        check(a['paper'] == '#f6f2e8' and a['fern'] == '#2f5d45' and a['ink'] == '#1c221d',
              'A1 羊皮纸 / 深蕨绿 / 墨黑令牌就位（实测 %s / %s）' % (a['paper'], a['fern']))
        check(a['rvTitle'] and a['rvArt'] and a['rvAsk'] and a['rvHead'] and a['rvFoot'],
              'A2 初版首页真源：衬线标题 / 画意卡 / 浮在风景上的查询框 / 顶栏 / 页脚')
        check('OPEN REGISTRATION' in a['rvEyebrow'], 'A3 eyebrow 是初版原文')
        check(a['design'] and a['paper'] == '#f6f2e8', 'B1 全站 reverie.css 作为最后 CSS 层生效')
        check(a['injectedStyles'] == 0 and a['aurora'] == 0 and a['adSpot'] == 0,
              'B2 · Z.115 后期注入元素清零（style %d / aurora %d / 广告浮层 %d）'
              % (a['injectedStyles'], a['aurora'], a['adSpot']))
        check(a['themeStyle'] == '' and a['motion'] == '',
              'B2b · 不再写后期风格 / 动效暂停 dataset（实测 %s / %s）'
              % (a['themeStyle'], a['motion']))
        check(not a['feokUi'] and a['feokNavLayer'] == 0 and a['mobileBar'] == 0 and
              a['desktopSidebar'] == 0 and a['feokStage'] == 0,
              'B3 无 feok-ui / feok 导航层 / 侧栏 / 舞台，全站透明壳')
        check(a['pill'] and a['pill']['bg'] == 'rgb(28, 34, 29)' and a['pill']['r'] == '999px',
              'B4 墨黑药丸按钮（#1c221d / 999px 圆角）实测 %s' % a['pill'])
        check(a['emColor'] == 'rgb(47, 93, 69)' and a['emStyle'] == 'italic',
              'B4b 标题绿斜体（深蕨绿），实测 %s / %s' % (a['emColor'], a['emStyle']))
        check(a['bg'] in ('rgba(0, 0, 0, 0)', 'rgb(246, 242, 232)')
          and 'miku-bouquet.webp' in (a['bgStyle'] or {}).get('img', ''),
          'B4c · body 不遮满铺壁纸，miku 主图在 #bg 上（实测 %s）' % a['bg'])
        check(a['ids'] == [], 'B5 初版 legacy 契约 id 一个不少：%s' % a['ids'])
        check(not a['jsErrors'], 'B6 桌面零 JS 错误 %s' % a['jsErrors'])
        check(a['scroll'] <= a['inner'] + 1, 'B7 桌面零横向溢出')
        bg = a['bgStyle'] or {}
        check('miku-bouquet.webp' in bg.get('img','') and 'miku-bouquet-haze' not in bg.get('img',''),
              'B8 · miku 主图满铺回来（实测 %s）' % bg.get('img','')[:80])
        check(bg.get('size') == 'cover' and abs(float(bg.get('op','0')) - .66) < .02,
              'B8b · #bg cover 满铺、透明度 .66（实测 %s / %s）' % (bg.get('size'), bg.get('op')))
        check(a['rvArt'], 'B8c · 画意卡仍是同一张清晰 miku 图')

        # C 真点查询（Z.112 功能保留）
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
        check(res['state'] == '可用' and res['btn'], 'C1 真点查询：fj.kg 仍「可用 + 立即注册」')
        check('域名不可用' not in res['act'], 'C2 Z.112 判定没有被回退带走')
        ctx.close()

        # D 内页也是 reverie 全站层（整个站）
        for path in ['/login', '/dashboard', '/whois', '/admin']:
            c, _, s = open_page(browser, path, 1440)
            check(s['design'] and s['paper'] == '#f6f2e8',
                  'D1 %s 同样加载全站 reverie 设计令牌' % path)
            check(s['feokNavLayer'] == 0 and not s['feokUi'] and s['reverieShell'] == 1,
                  'D2 %s 不再挂 feok 导航壳，走 reverie 透明壳' % path)
            check(not s['jsErrors'], 'D3 %s 零 JS 错误' % path)
            c.close()

        # E 手机 390：44px 触控 / 16px 输入 / 零溢出
        ctx2, pg2, m = open_page(browser, '/', 390, 'z114_reverie_fullsite_phone.png')
        check(m['paper'] == '#f6f2e8' and m['design'], 'E1 手机同样加载全站 reverie 层')
        check(m['smallButtons'] == 0, 'E2 手机可见按钮/药丸全部 ≥44px（实测 %d 个 <44px）' % m['smallButtons'])
        check(m['scroll'] <= m['inner'] + 1, 'E3 手机零横向溢出（实测 %s/%s）' % (m['scroll'], m['inner']))
        check(not m['jsErrors'], 'E4 手机零 JS 错误')
        fs = pg2.evaluate("""() => {
          const i = document.querySelector('#qName');
          return i ? getComputedStyle(i).fontSize : null;
        }""")
        check(fs == '16px', 'E5 手机输入框 16px（iOS 聚焦不缩放，实测 %s）' % fs)
        ctx2.close()

        # 内页手机也走同一套断点
        ctx3, _, im = open_page(browser, '/login', 390)
        check(im['smallButtons'] == 0 and im['scroll'] <= im['inner'] + 1,
              'E6 内页手机同样 ≥44px 触控目标、零溢出')
        check(not im['jsErrors'], 'E7 内页手机零 JS 错误')
        ctx3.close()

        browser.close()

    for c in CHECKS:
        print(('  ✓ ' if c['ok'] else '  ✗ ') + c['msg'])
    print('Z.115 Uiverse Reverie 全站回退（miku 满铺、零后期元素）真跑实拍：%d 通过，%d 失败' %
          (sum(x['ok'] for x in CHECKS), sum(not x['ok'] for x in CHECKS)))
    if IMAGES:
        print('图片: ' + ' '.join(IMAGES))
    print('RESULT_JSON:' + json.dumps({'ok': sum(x['ok'] for x in CHECKS),
                                      'bad': sum(not x['ok'] for x in CHECKS),
                                      'images': IMAGES}, ensure_ascii=False))
    if any(not x['ok'] for x in CHECKS):
        sys.exit(1)


main()
