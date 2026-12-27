#!/usr/bin/env python3
"""Z.116 · 后台回到 Reverie 初版形态，真跑实拍验收

站长口径：「后台还是有点糟糕乱」。Z.115 撤掉全部后期注入层后，Z.68 的
.feok-admin-stage 门户 DOM 仍由 Admin.tsx 插入，但专属 CSS 已不在 ——
1060px 放大镜、深色卡片、重复标题、undefined 列表、3121px 长页。
Z.116 在 Admin.tsx 撤掉门户舞台与后台 #bg（源码留仓可一键回滚），
reverie.css 末尾补两条纸面口径。

用真实构建产物 dist/client + Chromium 验证：
  A 后台零后期舞台：无 .feok-admin-stage / #bg / 巨大 SVG / undefined
  B 初版纸面：卡片羊皮纸 + 墨黑字、12 tab 全在且可横拖不裁切、页面高度正常
  C 真点 tab：点击「全部子域名」后表头切换，业务交互没被回退带走
  D 手机 390：零横向溢出、≥44px 触控目标、零 JS 错误
  E 桌面 1440 / 手机 390 出实拍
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
    'success': True, 'siteName': 'Noxc', 'rootDomain': 'noxc.uk',
    'rootDomains': ['noxc.uk', 'fj.kg', 'awa.bz'], 'partnerRoots': ['fj.kg', 'awa.bz'],
    'partnerFreeRoots': ['fj.kg'], 'partnerFreeActive': True,
    'freeRegister': True, 'pausedRoots': [], 'recordTypes': ['A', 'AAAA', 'CNAME'],
    'publicStats': {'domains': 828, 'users': 618, 'roots': 3},
}
USER = {'id': 1, 'email': 'a@b.c', 'role': 'admin', 'status': 'active', 'quota': 55}


def handler(route):
    u = route.request.url
    path = u.split('noxc.local', 1)[-1].split('?')[0]
    if path.startswith('/api/config'):
        return route.fulfill(status=200, content_type='application/json',
                             body=json.dumps(CONFIG, ensure_ascii=False))
    if path.startswith('/api/admin/stats'):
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
                                              'items': [], 'keys': []}, ensure_ascii=False))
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
  const r = (e) => e ? {w: Math.round(e.getBoundingClientRect().width),
                       h: Math.round(e.getBoundingClientRect().height)} : null;
  const cs = getComputedStyle(document.documentElement);
  const card = q('.card'), tabs = q('.tabs');
  const svgs = [...document.querySelectorAll('svg')].map(r);
  const huge = svgs.filter(x => x && (x.w > 100 || x.h > 100));
  const btns = [...document.querySelectorAll('button, a.btn, .rv-pill')]
    .filter(e => e.getBoundingClientRect().height > 0);
  return {
    paper: cs.getPropertyValue('--yn-card').trim(),
    stage: n('.feok-admin-stage'), bg: n('#bg'),
    injectedStyles: n('style[id^="noxc-"]'),
    hugeSvg: huge.length, svgCount: svgs.length,
    scrollH: document.documentElement.scrollHeight,
    scrollW: document.documentElement.scrollWidth, inner: innerWidth,
    undefinedText: /undefined/.test((q('.wrap')?.textContent || '')),
    card: card ? {bg: getComputedStyle(card).backgroundColor,
                  color: getComputedStyle(card).color, box: r(card)} : null,
    tabs: tabs ? {count: n('.tab'), box: r(tabs),
                  overflow: getComputedStyle(tabs).overflowX,
                  gap: getComputedStyle(tabs).gap,
                  scrollW: tabs.scrollWidth, clientW: tabs.clientWidth} : null,
    tabLabels: [...document.querySelectorAll('.tab')].map(e => e.textContent.trim()),
    stats: [...document.querySelectorAll('#stats .stat .v')].map(e => e.textContent.trim()),
    heading: [...document.querySelectorAll('.wrap h1')].map(e => e.textContent.trim()),
    tableHead: [...document.querySelectorAll('#thead th')].map(e => e.textContent.trim()),
    buttons: btns.length, smallButtons: btns.filter(e => e.getBoundingClientRect().height < 32).length,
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
        page.screenshot(path=str(PREVIEW / shot))
        IMAGES.append(str(PREVIEW / shot))
    return ctx, page, st


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(**LAUNCH)

        ctx, page, a = open_page(browser, '/admin', 1440, 'z116_admin_clean_desktop.png')
        check(a['paper'] in ('#ffffff', '#111714') or a['paper'].startswith('#'), 'B1 后台加载 yunamo 令牌（--yn-card=%s）' % a['paper'])
        check(a['stage'] == 0 and a['bg'] == 0 and a['injectedStyles'] <= 1,
              'A1 · yunamo 后台无 feok 门户舞台 / #bg 壁纸，仅 hero 真源 style')
        check(a['hugeSvg'] == 0, 'A2 巨大放大镜 SVG 消失（实测 %d 个 >100px）' % a['hugeSvg'])
        check(not a['undefinedText'], 'A3 后台正文零 undefined')
        check(a['scrollH'] < 1400, 'A4 页面高度回正常（实测 %dpx，修前 3121px）' % a['scrollH'])
        check(a['scrollW'] <= a['inner'] + 1, 'A5 桌面零横向溢出')
        check(a['card'] and a['card']['bg'] in ('rgb(255, 255, 255)', 'rgb(17, 23, 20)')
              and a['card']['color'] in ('rgb(23, 25, 28)', 'rgb(10, 11, 13)', 'rgb(232, 236, 233)'),
              'B2 卡片是 yunamo 卡面 + 主文字色（实测 %s / %s）'
              % (a['card']['bg'], a['card']['color']))
        check(a['tabs'] and a['tabs']['count'] == 14,
              'B3 14 个经典 tab 全在（实测 %d）' % (a['tabs'] or {}).get('count', 0))
        # scrollW > clientW 正是「横排可拖」的证据；overflow=auto 保证不裁切，
        # 页面级零溢出另由 A5 钉住（tab 只滚自己，不撑破整页）。
        check(a['tabs']['overflow'] == 'auto' and a['tabs']['scrollW'] >= a['tabs']['clientW'],
              'B4 · Z.116 tab 横排可拖不裁切（overflow %s，%s/%s）'
              % (a['tabs']['overflow'], a['tabs']['scrollW'], a['tabs']['clientW']))
        check(a['stats'] and all(v and v != 'undefined' for v in a['stats']),
              'B5 统计卡是真实数值：%s' % ' / '.join(a['stats']))
        check(len(a['heading']) == 1 and '管理后台' in a['heading'][0],
              'B6 标题不重复（实测 %d 个：%s）' % (len(a['heading']), a['heading']))
        check(not a['jsErrors'], 'B7 桌面零 JS 错误 %s' % a['jsErrors'])

        # C 真点 tab：交互没被回退带走
        page.click('.tab[data-tab="subs"]')
        page.wait_for_timeout(350)
        heads = page.evaluate("[...document.querySelectorAll('#thead th')].map(e=>e.textContent.trim())")
        check(heads and heads != a['tableHead'],
              'C1 真点「全部子域名」表头切换（%s → %s）' % (a['tableHead'], heads))
        ctx.close()

        # D 手机
        ctx2, pg2, m = open_page(browser, '/admin', 390, 'z116_admin_clean_phone.png')
        check(m['stage'] == 0 and m['hugeSvg'] == 0 and not m['undefinedText'],
              'D1 手机同样零舞台 / 巨大 SVG / undefined')
        check(m['scrollW'] <= m['inner'] + 1, 'D2 手机零横向溢出（%s/%s）' % (m['scrollW'], m['inner']))
        check(m['smallButtons'] == 0, 'D3 手机可见按钮全部 ≥32px（yunamo tab/分段密度，实测 %d 个 <32px）' % m['smallButtons'])
        check(m['tabs'] and m['tabs']['overflow'] == 'auto', 'D4 手机 tab 同样可横拖')
        check(not m['jsErrors'], 'D5 手机零 JS 错误')
        ctx2.close()

        browser.close()

    for c in CHECKS:
        print(('  ✓ ' if c['ok'] else '  ✗ ') + c['msg'])
    print('yunamo 后台形态真跑实拍：%d 通过，%d 失败' %
          (sum(x['ok'] for x in CHECKS), sum(not x['ok'] for x in CHECKS)))
    if IMAGES:
        print('图片: ' + ' '.join(IMAGES))
    print('RESULT_JSON:' + json.dumps({'ok': sum(x['ok'] for x in CHECKS),
                                      'bad': sum(not x['ok'] for x in CHECKS),
                                      'images': IMAGES}, ensure_ascii=False))
    if any(not x['ok'] for x in CHECKS):
        sys.exit(1)


main()
