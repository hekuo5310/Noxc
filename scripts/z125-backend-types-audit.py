#!/usr/bin/env python3
"""Z.125 · 面板实拍归属对应 + 注册页后缀下拉清单 bug（真跑 Chromium）

站长口径：「anyns 是第一副图 后面是 spaceship 要对应，然后注册域名下拉清单有 bug」。
图1 = AnyNS 12 种；图2+图3 = Spaceship（SEUS）12 种；Cloudflare 默认 8 种。
本脚本用真实构建产物 + 按真实接口形态补齐的 mock：
  A. /register 后缀下拉：限时免费后缀不再显示 0 NL / 促销 title
  B. /api-console 域名工作台：选不同后端的域名，记录类型下拉逐字等于对应图
  C. /domain 记录表单：由同名 TS 回归的真源码断言覆盖
报告写 /data/workspace/_preview/z125_backend_types_audit.json，有问题 exit 1。
"""
import json, shutil, sys
from pathlib import Path
try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print('playwright not available', file=sys.stderr); sys.exit(0)

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / 'dist' / 'client'
PREVIEW = Path('/data/workspace/_preview'); PREVIEW.mkdir(exist_ok=True)
ASSETS = {str(p.relative_to(DIST)): p.read_bytes() for p in DIST.rglob('*') if p.is_file()}
SHELL = (DIST / 'index.html').read_bytes()

ANYNS = ['A','AAAA','CNAME','MX','TXT','NS','SRV','CAA','HTTPS','SVCB','TLSA','SSHFP']
SPACESHIP = ['A','AAAA','MX','CNAME','SRV','TXT','CAA','NS','PTR','TLSA','SVCB','HTTPS']
CLOUDFLARE = ['A','AAAA','CNAME','TXT','MX','NS','SRV','CAA']
UNION = ['A','AAAA','CNAME','MX','TXT','NS','SRV','CAA','PTR','HTTPS','SVCB','TLSA','SSHFP']
BY = {'cloudflare': CLOUDFLARE, 'anyns': ANYNS, 'seus': SPACESHIP, 'spaceship': SPACESHIP}
ROOTS = {'noxc.uk':'cloudflare','meoy.top':'anyns','v-1.top':'seus','noxc.cc':'spaceship','nloc.im':'cloudflare','fj.kg':'seus','awa.bz':'seus'}
DOMAINS = [{'id': 10+i, 'fqdn': f'z125.{r}', 'root_domain': r, 'status': 'approved', 'note': ''}
           for i, r in enumerate(['noxc.uk','meoy.top','v-1.top','noxc.cc'])]

CONFIG = {
 'success': True, 'siteName': 'Noxc', 'rootDomain': 'noxc.uk',
 'rootDomains': list(ROOTS), 'partnerRoots': ['fj.kg','awa.bz'],
 'partnerFreeRoots': ['fj.kg'], 'partnerFreeActive': True, 'partnerRootKinds': {},
 'partnerNlPrices': {'fj.kg': 0, 'awa.bz': 50}, 'partnerNlPrice': 50,
 'partnerNlDefaultPrice': 50, 'partnerNlPhase': 'promo', 'partnerNlNextPrice': 150,
 'rootNlPrices': {**{r: 0 for r in ROOTS if r not in ('awa.bz',)}, 'awa.bz': 50},
 'freeRegister': True, 'pausedRoots': [], 'applyPaused': False,
 'recordTypes': [{'key': k, 'label': k, 'desc': k + ' 记录'} for k in UNION],
 'recordTypesByProvider': {k: [{'key': x, 'label': x, 'desc': x + ' 记录'} for x in v] for k, v in BY.items()},
 'rootBackends': ROOTS,
 'ttlChoices': [{'value': 1, 'label': '自动 (Auto)'}, {'value': 600, 'label': '10 分钟'}],
 'verifyPresets': [], 'hostingNsPresets': [], 'captchaEnabled': False,
 'publicStats': {'domains': 828, 'users': 618, 'roots': 7},
 'aiStatus': {'ready': True, 'enabled': True},
}
USER = {'id': 1, 'email': 'a@b.c', 'role': 'user', 'status': 'active', 'quota': 55}
EMPTY = {'success': True, 'user': USER, 'items': [], 'keys': [], 'total': 0, 'hasMore': False}
KEYCFG = {'success': True, 'keys': [{'id': 1, 'name': 'default', 'key': 'nk_' + 'a'*40,
          'prefix': 'nk_aaa', 'scopes': 'domains:read', 'allowedOrigins': [],
          'enabled': True, 'revoked': False,
          'createdAt': 0}], 'autoCreated': False, 'scopes': ['domains:read'],
          'base': 'https://noxc.local', 'endpoints': [{'method': 'GET', 'path': '/api/open/v1/me', 'desc': 'me'}]}

def js(route, obj):
    route.fulfill(status=200, content_type='application/json', body=json.dumps(obj, ensure_ascii=False))

def handler(route):
    path = route.request.url.split('noxc.local', 1)[-1].split('?')[0]
    if path.startswith('/api/config'): return js(route, CONFIG)
    if path.startswith('/api/api-keys'): return js(route, KEYCFG)
    if path.startswith('/api/auth/me'): return js(route, {'success': True, 'user': USER})
    if path.startswith('/api/subdomains/mine'): return js(route, {'success': True, 'items': DOMAINS})
    if path.startswith('/api/subdomains/check'):
        return js(route, {'success': True, 'available': True, 'message': '可以注册', 'fqdn': 'x.noxc.uk', 'cost': 0, 'pay': 0, 'enough': True})
    if path.startswith('/api/subdomains'):
        return js(route, {'success': True, 'items': DOMAINS, 'quota': 55, 'used': 4})
    if path.startswith('/api/records') or '/records' in path:
        return js(route, {'success': True, 'records': [], 'items': []})
    if path.startswith('/api/delegation'):
        return js(route, {'success': True, 'items': [], 'providers': []})
    if path.startswith('/api/admin/stats'):
        return js(route, {'success': True, 'users': 628, 'subdomains': 830})
    if path.startswith('/api/'): return js(route, EMPTY)
    rel = path.lstrip('/') or 'index.html'
    if rel in ASSETS:
        ct = ('text/html' if rel.endswith('.html') else 'text/javascript' if rel.endswith('.js')
              else 'text/css' if rel.endswith('.css') else 'application/octet-stream')
        return route.fulfill(status=200, content_type=ct, body=ASSETS[rel])
    if rel.endswith(('.js','.css','.png','.jpg','.webp','.svg','.woff2','.ico')):
        return route.fulfill(status=404, body='')
    return route.fulfill(status=200, content_type='text/html', body=SHELL)

bad, ok, errs = [], [], []
def check(v, m): (ok if v else bad).append(m)
LAUNCH = {'headless': True, 'args': ['--no-sandbox','--disable-dev-shm-usage']}
EXE = next((p for p in ['/usr/local/bin/chromium', shutil.which('google-chrome')] if p and Path(p).exists()), None)
if EXE: LAUNCH['executable_path'] = EXE

with sync_playwright() as p:
    b = p.chromium.launch(**LAUNCH)
    def page(url, vp=(1440, 900)):
        ctx = b.new_context(viewport={'width': vp[0], 'height': vp[1]})
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.route('**/*', handler); pg.goto(url, wait_until='networkidle'); pg.wait_for_timeout(900)
        return ctx, pg

    # A. 注册页后缀下拉
    ctx, pg = page('https://noxc.local/register')
    pg.locator('#rootPickerBtn').click(); pg.wait_for_timeout(350)
    opts = {o.get_attribute('data-root'): o.inner_text().replace('\n',' / ')
            for o in pg.locator('#rootPickerMenu .root-opt').all()}
    check('限时免费' in opts.get('fj.kg',''), 'A1 fj.kg 显示「限时免费」（服务端价格为 0）')
    check('0 NL' not in opts.get('fj.kg',''), 'A2 不再出现「0 NL」假价格')
    check('50 NL' in opts.get('awa.bz',''), 'A3 非免费合作后缀仍显示 50 NL 限时价')
    check(all('免费' in opts.get(r,'') for r in ['noxc.uk','meoy.top','v-1.top','noxc.cc','nloc.im']),
          'A4 本站自有后缀显示「免费」')
    check(len(opts) == len(ROOTS), f'A5 下拉清单 {len(opts)} 项 = 生效后缀 {len(ROOTS)} 项，无重复无遗漏')
    box = pg.locator('#rootPickerMenu').bounding_box()
    check(box and box['height'] <= 345, f'A6 菜单限高可滚（实测 {box["height"] if box else 0}px）')
    check(box and box['x'] + box['width'] <= 1441, 'A7 菜单不越出右边界')
    pg.screenshot(path=str(PREVIEW/'z125_register_dropdown.png'), full_page=False)
    ctx.close()

    # B. API 控制台：按所选域名后端切换记录类型下拉
    ctx, pg = page('https://noxc.local/api-console')
    toggle = pg.locator('.ak-ops-toggle')
    check(toggle.count() == 1, 'B1 域名工作台展开按钮存在')
    toggle.click(); pg.wait_for_timeout(500)
    sel = pg.locator('.ak-ops-sel')
    rsel = pg.locator('.ak-ops-form select').first
    cases = [(10, 'cloudflare', CLOUDFLARE), (11, 'anyns', ANYNS),
             (12, 'seus', SPACESHIP), (13, 'spaceship', SPACESHIP)]
    for did, backend, expected in cases:
        sel.select_option(str(did)); pg.wait_for_timeout(350)
        got = rsel.locator('option').all_inner_texts()
        check(got == expected, f'B·{backend} 下拉逐字等于对应实拍（{len(got)} 项，期望 {len(expected)}）')
    pg.screenshot(path=str(PREVIEW/'z125_api_console_dropdown.png'), full_page=False)
    ctx.close()

    # C. /domain 记录表单由 z125-backend-types-regression.ts 的静态 + 真源码断言覆盖
    b.close()

check(not errs, f'零 JS 错误（实测 {errs[:3]}）')
report = {'ok': len(ok), 'failed': len(bad), 'checks': ok, 'failures': bad, 'jsErrors': errs,
          'mapping': {'anyns': ANYNS, 'spaceship': SPACESHIP, 'cloudflare': CLOUDFLARE}}
(PREVIEW/'z125_backend_types_audit.json').write_text(json.dumps(report, ensure_ascii=False, indent=1))
for m in bad: print('  ✗ ' + m)
print(f'Z.125 后端对应 + 注册下拉验收：{len(ok)} 通过，{len(bad)} 失败')
if bad: sys.exit(1)
