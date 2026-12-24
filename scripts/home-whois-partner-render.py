#!/usr/bin/env python3
"""Z.112 · 首页 WHOIS 对合作后缀（fj.kg 等）「实际可用却显示域名不可用」真跑实拍

站长实机截图：首页查 `wweuxwxwudw.fj.kg`，结果卡显示「域名不可用」，实际可注册。

根因在 src/app/legacy/home.ts 的结果渲染：它只读 `data.state / data.status`
标量，而合作方 WHOIS（/api/whois → partnerWhois）根本没有注册状态标量 ——
「可注册」是 registered:false + available:true，status 反而是 WHOIS 状态数组
（如 ['active']）。于是 free 永远 false，所有合作后缀都落到「域名不可用」。

本脚本用**真实构建产物** dist/client + Chromium，mock /api/config 与
/api/whois，真点「查询域名」按钮，逐场景断言结果卡文案 / 按钮 / 链接：
  A 合作方可注册 registered:false+available:true+status 数组 → 可用 + 立即注册
  B 合作方已注册 registered:true+available:false → 已注册，无立即注册
  C 合作方查询暂不可用 registered:null+error → 状态暂不可用 + 到注册页查名
  D 本站自有后缀 status:'available' 不受影响
  E 本站自有后缀 status:'approved' 显示已注册
  F 桌面 1440 / 手机 390：零 JS 错误、零横向溢出、卡片不越框
出图到 /data/workspace/_preview/。无 Chromium 时静默跳过。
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
    'success': True,
    'siteName': 'Noxc', 'announcement': '', 'migrationNotice': '',
    'rootDomain': 'noxc.uk',
    'rootDomains': ['noxc.uk', 'fj.kg', 'awa.bz'],
    'partnerRoots': ['fj.kg', 'awa.bz'],
    'partnerNlPrices': {'fj.kg': 0, 'awa.bz': 50},
    'partnerFreeRoots': ['fj.kg'], 'partnerFreeActive': True,
    'freeRegister': True, 'nlFlatPrice': 10,
    'pausedRoots': [], 'rootNlPrices': {'noxc.uk': 0, 'fj.kg': 0, 'awa.bz': 50},
    'publicStats': {'domains': 828, 'users': 618, 'roots': 3},
    'recordTypes': [], 'expiry': {},
    'applyPaused': False, 'applyPausedMessage': '', 'captchaEnabled': False,
    'nodelocEnabled': False, 'githubEnabled': False,
    'kvBound': True, 'avatarUpload': True,
    'defaultQuota': 55, 'rootApplyPausedFromEnv': False,
}


def whois_body(scenario, label, root):
    """严格按服务端 partnerWhois / whoisHandler 的真实响应形状构造。"""
    if scenario == 'partner-free':
        return {'success': True, 'external': True, 'partnerManaged': True,
                'source': 'zerexa-openapi-whois', 'query': label + '.' + root,
                'fqdn': label + '.' + root, 'domain': label + '.' + root,
                'rootDomain': root, 'registered': False, 'available': True,
                'authoritative': True, 'mirrorOnly': False,
                'status': [], 'nameservers': [], 'label': label}
    if scenario == 'partner-taken':
        return {'success': True, 'external': True, 'partnerManaged': True,
                'source': 'zerexa-openapi-whois', 'fqdn': label + '.' + root,
                'rootDomain': root, 'registered': True, 'available': False,
                'authoritative': True, 'mirrorOnly': False,
                'status': ['active', 'clientTransferProhibited'],
                'nameservers': ['a.ns.test', 'b.ns.test'], 'createdAt': '2026-01-01T00:00:00.000Z'}
    if scenario == 'partner-unknown':
        return {'success': True, 'external': True, 'partnerManaged': True,
                'source': 'zerexa-openapi-whois', 'fqdn': label + '.' + root,
                'rootDomain': root, 'registered': None,
                'authoritative': False, 'partnerCode': 'PARTNER_UNREACHABLE',
                'error': '公开 WHOIS 暂不可用（合作方 WHOIS 连接失败）'}
    if scenario == 'local-free':
        return {'success': True, 'query': label, 'label': label,
                'fqdn': label + '.' + root, 'found': False, 'exists': False,
                'available': True, 'status': 'available', 'statusText': '可注册',
                'rootDomain': root, 'needLogin': True}
    if scenario == 'local-taken':
        return {'success': True, 'query': label, 'label': label,
                'fqdn': label + '.' + root, 'found': True, 'exists': True,
                'available': False, 'status': 'approved', 'statusText': '已注册',
                'rootDomain': root}
    raise ValueError(scenario)


def handler(route, scenario):
    u = route.request.url
    path = u.split('noxc.local', 1)[-1].split('?')[0]
    qs = u.split('?', 1)[1] if '?' in u else ''
    if path.startswith('/api/config'):
        return route.fulfill(status=200, content_type='application/json',
                             body=json.dumps(CONFIG, ensure_ascii=False))
    if path.startswith('/api/whois'):
        from urllib.parse import parse_qs
        name = parse_qs(qs).get('name', [''])[0].lower()
        label, _, root = name.rpartition('.')
        body = whois_body(scenario, label, root)
        return route.fulfill(status=200, content_type='application/json',
                             body=json.dumps(body, ensure_ascii=False))
    if path.startswith('/api/'):
        return route.fulfill(status=200, content_type='application/json',
                             body=json.dumps({'success': True}, ensure_ascii=False))
    rel = path.lstrip('/') or 'index.html'
    if rel in ASSETS:
        ct = ('text/html' if rel.endswith('.html') else
              'text/javascript' if rel.endswith('.js') else
              'text/css' if rel.endswith('.css') else 'application/octet-stream')
        return route.fulfill(status=200, content_type=ct, body=ASSETS[rel])
    return route.fulfill(status=200, content_type='text/html',
                         body=(DIST / 'index.html').read_bytes())


def result_state(page):
    return page.evaluate("""() => {
      const c = document.querySelector('#results .nk-res');
      if (!c) return {missing: true, html: (document.querySelector('#results')||{}).innerHTML};
      const a = c.querySelector('a');
      const r = c.getBoundingClientRect();
      return {
        cls: c.className,
        state: (c.querySelector('.nk-res-state')||{}).textContent?.trim() || '',
        act: (c.querySelector('.nk-res-act')||{}).textContent?.trim() || '',
        href: a ? a.getAttribute('href') : null,
        btn: !!c.querySelector('a.btn.sm.primary'),
        name: (c.querySelector('.nk-res-name')||{}).textContent?.trim() || '',
        w: Math.round(r.width), scroll: document.documentElement.scrollWidth,
        inner: innerWidth,
      };
    }""")


def run_case(browser, scenario, label, root, viewport, shot=None):
    ctx = browser.new_context(viewport={'width': viewport, 'height': 900})
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)[:200]))
    page.route('**/*', lambda r: handler(r, scenario))
    page.goto('http://noxc.local/', wait_until='domcontentloaded')
    page.wait_for_selector('#qRoot option[value="%s"]' % root, state='attached', timeout=15000)
    page.select_option('#qRoot', root)
    page.fill('#qName', label)
    page.click('#searchForm button[type="submit"], #searchForm button')
    page.wait_for_function("document.querySelector('#results .nk-res') !== null", timeout=15000)
    st = result_state(page)
    st['jsErrors'] = errs
    if shot:
        page.screenshot(path=str(PREVIEW / shot), full_page=False)
        IMAGES.append(str(PREVIEW / shot))
    ctx.close()
    return st


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(**LAUNCH)
        # A 核心回归：合作方「实际可注册」必须显示可用 + 立即注册
        a = run_case(browser, 'partner-free', 'wweuxwxwudw', 'fj.kg', 1440,
                     'z112_home_partner_free_desktop.png')
        check('域名不可用' not in a.get('act', ''), 'A1 合作后缀不再显示「域名不可用」')
        check(a.get('state') == '可用', 'A2 显示「可用」（实测 %s）' % a.get('state'))
        check(a.get('btn') and '立即注册' in a.get('act', ''), 'A3 给出「立即注册」主按钮')
        check('/register?label=wweuxwxwudw&root=fj.kg' in (a.get('href') or ''),
              'A4 注册链接带上 label 与 root=fj.kg')
        check('ok' in a.get('cls', '').split(), 'A5 结果卡是 ok 态')
        check('WW...FJ.KG' not in a.get('name', '') and 'FJ.KG' in a.get('name', ''),
              'A6 卡片显示完整大写域名')
        check(not a.get('jsErrors'), 'A7 桌面零 JS 错误 %s' % a.get('jsErrors'))
        check(a.get('scroll', 0) <= a.get('inner', 0) + 1, 'A8 桌面零横向溢出')

        ap = run_case(browser, 'partner-free', 'wweuxwxwudw', 'fj.kg', 390,
                      'z112_home_partner_free_phone.png')
        check(ap.get('state') == '可用' and ap.get('btn'), 'A9 手机 390 同样可用 + 立即注册')
        check(ap.get('scroll', 0) <= ap.get('inner', 0) + 1, 'A10 手机零横向溢出')
        check(not ap.get('jsErrors'), 'A11 手机零 JS 错误')

        # B 已注册：不能被误判成可注册，且 status 数组不进文案
        b = run_case(browser, 'partner-taken', 'takenone', 'fj.kg', 1440)
        check(b.get('state') == '已注册', 'B1 合作方已注册显示「已注册」（实测 %s）' % b.get('state'))
        check(not b.get('btn'), 'B2 已注册不给「立即注册」')
        check('active' not in b.get('state', '') and 'clientTransfer' not in b.get('state', ''),
              'B3 WHOIS status 数组不再被当成注册状态文案')

        # C 查询暂不可用：不冒充已注册、不判死、给查名活路
        c = run_case(browser, 'partner-unknown', 'unknownone', 'fj.kg', 1440)
        check(c.get('state') == '状态暂不可用', 'C1 显示「状态暂不可用」而非「域名不可用」')
        check('域名不可用' not in c.get('act', ''), 'C2 不把对方抖动误判成域名被占')
        check('到注册页查名' in c.get('act', '') and '/register?' in (c.get('href') or ''),
              'C3 提供到注册页查名的链接（/check 是另一条链路）')

        # D/E 本站自有后缀不回退
        d = run_case(browser, 'local-free', 'localfree', 'noxc.uk', 1440)
        check(d.get('state') == '可用' and d.get('btn'), 'D1 本站 status:available 仍显示可用 + 立即注册')
        e = run_case(browser, 'local-taken', 'localtaken', 'noxc.uk', 1440)
        check(e.get('state') == '已注册' and not e.get('btn'), 'E1 本站 approved 显示已注册')

        # F 另一条合作后缀同样认可用
        f = run_case(browser, 'partner-free', 'awaone', 'awa.bz', 1440)
        check(f.get('state') == '可用' and f.get('btn'), 'F1 awa.bz 同样走可用判定')

        browser.close()

    for c in CHECKS:
        print(('  ✓ ' if c['ok'] else '  ✗ ') + c['msg'])
    print('Z.112 首页合作方 WHOIS 真跑实拍：%d 通过，%d 失败' %
          (sum(x['ok'] for x in CHECKS), sum(not x['ok'] for x in CHECKS)))
    if IMAGES:
        print('图片: ' + ' '.join(IMAGES))
    print('RESULT_JSON:' + json.dumps({'ok': sum(x['ok'] for x in CHECKS),
                                      'bad': sum(not x['ok'] for x in CHECKS),
                                      'images': IMAGES}, ensure_ascii=False))
    if any(not x['ok'] for x in CHECKS):
        sys.exit(1)


main()
