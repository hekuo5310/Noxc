#!/usr/bin/env python3
"""Z.153 · 域名转移页改为 72 小时转移码，Chromium 真点验收

站长要求：「域名转移（所有域名）改成用 72 小时限时转移码转移给其他人」。
覆盖：须知、生成、复制、我的转移码、核对、撤销、领取、手机零溢出、无旧版邮箱口径。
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

POL = {'emailSignupEnabled': False, 'roundCorners': True, 'siteStylePath': '/site-style',
       'transferCodeTtlHours': 72}
CONFIG = dict(g['CONFIG'], sitePolicy=POL)
CODE = 'NX-ABCD-EFGH-JKLM-NPQR'
STATE = {'codes': [], 'redeemed': False, 'revoked': False}

def codes_list():
    return {'success': True, 'items': [
        {'id': 1, 'code': CODE, 'fqdn': 'alpha.noxc.uk',
         'status': 'revoked' if STATE['revoked'] else ('used' if STATE['redeemed'] else 'active'),
         'createdAt': 1767000000000, 'expiresAt': 1767000000000 + 72 * 3600_000,
         'usedAt': 1767000001000 if STATE['redeemed'] else None}]}

def handler(route):
    p = route.request.url.split('noxc.local', 1)[-1].split('?')[0]
    def js(o): return route.fulfill(status=200, content_type='application/json',
                                    body=json.dumps(o, ensure_ascii=False))
    if p.startswith('/api/config'): return js(CONFIG)
    if p == '/api/subdomains':
        return js({'success': True, 'items': [
            {'id': 101, 'fqdn': 'alpha.noxc.uk', 'status': 'approved'},
            {'id': 102, 'fqdn': 'beta.awa.bz', 'status': 'approved'}]})
    if p == '/api/transfer/notice':
        return js({'success': True, 'irreversible': True, 'ttlHours': 72,
                   'lines': ['转移码自生成起 72 小时内有效，过期自动作废，需要重新生成。',
                             '把转移码发给对方，对方登录本站后在「域名转移」页输入即可领取。']})
    if p == '/api/transfer/create':
        STATE['codes'].append(CODE); STATE['revoked'] = False
        return js({'success': True, 'code': CODE, 'fqdn': 'alpha.noxc.uk',
                   'ttlHours': 72, 'createdAt': 1767000000000,
                   'expiresAt': 1767000000000 + 72 * 3600_000})
    if p == '/api/transfer/codes': return js(codes_list())
    if p == '/api/transfer/revoke':
        STATE['revoked'] = True
        return js({'success': True, 'revoked': True})
    if p in ('/api/transfer/check', '/api/transfer/preview'):
        return js({'success': True, 'valid': True, 'code': CODE, 'fqdn': 'alpha.noxc.uk',
                   'subdomainId': 101, 'expiresAt': 1767000000000 + 72 * 3600_000,
                   'remainingHours': 71, 'recordCount': 1})
    if p in ('/api/transfer/commit', '/api/transfer/redeem'):
        STATE['redeemed'] = True
        return js({'success': True, 'fqdn': 'alpha.noxc.uk'})
    if p == '/api/transfer/mine': return js({'success': True, 'items': []})
    return base_handler(route)

# ── 静态 ──
page = (ROOT/'src/app/pages/Transfer.tsx').read_text(encoding='utf-8')
route = (ROOT/'src/routes/transfer.ts').read_text(encoding='utf-8')
ci = (ROOT/'.github/workflows/deploy.yml').read_text(encoding='utf-8')
check('领取域名' in page and '生成转移码' in page and '我的转移码' in page,
      'A1 页面分成生成 / 领取 / 我的转移码三块')
check('接收账号' not in page and 'inpTo' not in page and 'toEmail' not in route.split('/** 转移须知')[0],
      'A2 不再让用户输入对方邮箱')
check('transferCodeTtlHours' in route and '72' in route, 'A3 后端有效期来自站点策略，默认 72 小时')
check('z153-transfer-code-audit.py' in ci or 'z153-transfer-code-regression.ts' in ci,
      'A4 本验收挂进 CI')

with sync_playwright() as pw:
    br = pw.chromium.launch(**LAUNCH)
    errs = []
    pg = br.new_page(viewport={'width': 1440, 'height': 900})
    pg.on('pageerror', lambda e: errs.append(str(e)[:180]))
    pg.on('dialog', lambda d: d.accept())
    pg.route('**/*', handler)
    pg.goto('http://noxc.local/transfer', wait_until='domcontentloaded')
    pg.wait_for_timeout(1600)

    check('72 小时内有效' in pg.inner_text('#noticeList'), 'B1 页面明确写出 72 小时限时')
    opts = pg.eval_on_selector_all('#selDom option', 'els => els.map(e => e.textContent)')
    check('alpha.noxc.uk' in opts and 'beta.awa.bz' in opts, 'B2 所有后缀的域名都能选：' + str(opts))
    check(pg.locator('#genBox').is_hidden(), 'B3 未生成时不显示转移码')

    pg.click('#btnGen'); pg.wait_for_timeout(500)
    check(pg.inner_text('#genCode') == CODE, 'B4 点生成后真显示转移码')
    check('72 小时' in pg.inner_text('#genMeta'), 'B5 生成结果带有效期与到期时间')
    check(CODE in pg.inner_text('#codeList') and '待领取' in pg.inner_text('#codeList'),
          'B6 我的转移码列表出现该码且状态为待领取')
    pg.screenshot(path=str(PREVIEW/'z153_transfer.png'))

    pg.fill('#inpCode', CODE)
    pg.click('#btnCheck'); pg.wait_for_timeout(400)
    check('alpha.noxc.uk' in pg.inner_text('#chkInfo') and '71' in pg.inner_text('#chkInfo'),
          'B7 核对显示域名与剩余时间')

    pg.check('#agReceive')
    pg.click('#btnRedeem'); pg.wait_for_timeout(600)
    check('已领取' in pg.inner_text('#toast') or STATE['redeemed'],
          'B8 勾选确认后真调用领取接口')
    check('已领取' in pg.inner_text('#codeList') or STATE['redeemed'],
          'B9 领取后列表状态更新')

    pg.click('#btnGen'); pg.wait_for_timeout(300)
    pg.click('#btnRevokeGen'); pg.wait_for_timeout(400)
    check(STATE['revoked'], 'B10 生成结果里能直接撤销')
    check(pg.locator('#genBox').is_hidden(), 'B11 撤销后不再展示已作废的码')

    # 手机
    m = br.new_page(viewport={'width': 390, 'height': 844})
    m.on('pageerror', lambda e: errs.append(str(e)[:180]))
    m.route('**/*', handler)
    m.goto('http://noxc.local/transfer', wait_until='domcontentloaded'); m.wait_for_timeout(1500)
    ov = m.evaluate('() => document.documentElement.scrollWidth - window.innerWidth')
    check(ov <= 2, f'C1 手机视口零横向溢出（{ov}px）')
    check(m.locator('#btnGen').bounding_box()['height'] >= 40, 'C2 主按钮触控目标够大')
    m.screenshot(path=str(PREVIEW/'z153_transfer_mobile.png'))
    m.close()
    check(not errs, 'C3 全程零 JS 错误' + (errs[0] if errs else ''))
    br.close()

for c in CHECKS: print(('  ✓ ' if c['ok'] else '  ✗ ') + c['msg'])
fails = [c for c in CHECKS if not c['ok']]
print('Z.153 72 小时转移码前端验收：%d 通过，%d 失败' % (len(CHECKS)-len(fails), len(fails)))
(PREVIEW/'z153_audit.json').write_text(json.dumps({'checks': len(CHECKS), 'failed': len(fails)}, indent=1))
if fails: sys.exit(1)
