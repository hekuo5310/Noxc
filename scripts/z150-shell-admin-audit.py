#!/usr/bin/env python3
"""Z.150 · 新页外壳 + 管理员免签到，真跑验收

站长反馈：「新页面变成这样了 而且还不止 修一下 管理员不用签到」。
根因：/checkin 与 /site-style 是纯 React 新页，自己画了 #topbar/#sidebar
却从没调 mountShell，Reverie 下顶栏只剩语言切换器、侧栏是空块、内容压在壁纸上。

覆盖：
  A 静态：两页都挂外壳；服务端管理员豁免；CI 挂载
  B Chromium：两页真有 topbar-in / side-brand / main-in，卡片不再压空白壳
  C 管理员：显示「管理员无需签到」、按钮禁用、门槛全开
  D 反向：普通账号仍显示签到次数与今日签到按钮
  E 手机视口零溢出、零 JS 错误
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

POL = {'emailSignupEnabled': False, 'roundCorners': True, 'checkinPartnerRequired': 10,
       'checkinFjkgDays': 30, 'siteStylePath': '/site-style'}
CONFIG = dict(g['CONFIG'], sitePolicy=POL)
MODE = {'admin': False}
def status(exempt):
    return {'success': True, 'today': '2026-12-29', 'checkedIn': False,   # 普通账号今天还没签；管理员态由 exempt 直接禁用按钮
            'canCheckIn': False if exempt else True, 'total': 3, 'monthCount': 1,
            'month': '2026-12', 'dayAllowed': True, 'isAdmin': exempt, 'exempt': exempt,
            'gates': {'local': True, 'partner': exempt or False, 'fjkg': exempt or False,
                      'partnerNeed': 10, 'fjkgNeed': 30}}
def handler(route):
    p = route.request.url.split('noxc.local', 1)[-1].split('?')[0]
    def js(o): return route.fulfill(status=200, content_type='application/json',
                                    body=json.dumps(o, ensure_ascii=False))
    if p.startswith('/api/config'): return js(CONFIG)
    if p.startswith('/api/checkin/'): return js(status(MODE['admin']))
    if p.startswith('/api/auth/me'):
        u = dict(g['USER'], role='admin' if MODE['admin'] else 'user')
        return js({'success': True, 'user': u})
    return base_handler(route)

# ── A 静态 ──
ck = (ROOT/'src/app/pages/Checkin.tsx').read_text(encoding='utf-8')
ss = (ROOT/'src/app/pages/SiteStyle.tsx').read_text(encoding='utf-8')
lib = (ROOT/'src/lib/checkin.ts').read_text(encoding='utf-8')
rt = (ROOT/'src/routes/checkin.ts').read_text(encoding='utf-8')
ci = (ROOT/'.github/workflows/deploy.yml').read_text(encoding='utf-8')
check("await mountShell('checkin')" in ck, 'A1 /checkin 挂外壳（不再空顶栏/空侧栏）')
check("await mountShell('site-style'" in ss, 'A2 /site-style 同样挂外壳（不止签到页）')
check('exempt: isAdmin' in lib and 'canCheckIn: !isAdmin' in lib, 'A3 服务端管理员全开且不写签到记录')
check("String(u.role) === 'admin'" in rt, 'A4 HTTP 层管理员免签到')
check('管理员无需签到' in ck, 'A5 前端显示管理员无需签到')
check('z150-shell-admin-audit.py' in ci, 'A6 本验收挂进 CI')

with sync_playwright() as pw:
    br = pw.chromium.launch(**LAUNCH)
    ctx = br.new_context(viewport={'width': 2048, 'height': 1418})
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:180]))
    pg.route('**/*', handler)

    # B 两页外壳
    for path, name in [('/checkin', 'checkin'), ('/site-style', 'sitestyle')]:
        pg.goto('http://noxc.local' + path, wait_until='domcontentloaded'); pg.wait_for_timeout(1600)
        b = pg.evaluate("""() => {
          const bar=document.querySelector('#topbar .topbar-in'), side=document.querySelector('#sidebar .side-brand');
          const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0;};
          return {bar:!!bar&&vis(bar), side:!!side&&vis(side),
            mainin:!!document.querySelector('.main .main-in'),
            card:!!document.querySelector('.card'), body:document.body.className};}""")
        check(b['bar'] and b['side'] and b['mainin'] and b['card'],
              f'B-{name} 顶栏/侧栏/主区/卡片齐全，不再空壳：{b}')
        pg.screenshot(path=str(PREVIEW/f'z150_{name}.png'))

    # C 管理员
    MODE['admin'] = True
    ctx2 = br.new_context(viewport={'width': 1440, 'height': 900})
    pg2 = ctx2.new_page(); pg2.on('pageerror', lambda e: errs.append(str(e)[:180])); pg2.route('**/*', handler)
    pg2.goto('http://noxc.local/checkin', wait_until='domcontentloaded'); pg2.wait_for_timeout(1600)
    txt = pg2.evaluate('() => document.body.innerText')
    btn = pg2.evaluate("""() => {const b=[...document.querySelectorAll('button')].find(x=>/签到/.test(x.textContent));
      return b?{text:b.textContent.trim(),disabled:!!b.disabled}:null;}""")
    check('管理员无需签到' in txt and '不受签到门槛限制' in txt, 'C1 管理员页明说无需签到')
    check(btn and btn['disabled'] and '管理员无需签到' in btn['text'], f'C2 签到按钮禁用：{btn}')
    check('全部域名可直接兑换' in txt, 'C3 管理员门槛全开')
    pg2.screenshot(path=str(PREVIEW/'z150_admin_checkin.png'))

    # D 反向：普通账号
    MODE['admin'] = False
    ctx3 = br.new_context(viewport={'width': 1440, 'height': 900})
    pg3 = ctx3.new_page(); pg3.route('**/*', handler)
    pg3.goto('http://noxc.local/checkin', wait_until='domcontentloaded'); pg3.wait_for_timeout(1600)
    d = pg3.evaluate("""() => {const b=[...document.querySelectorAll('button')].find(x=>/签到/.test(x.textContent));
      return {text:document.body.innerText.slice(-500), btn:b?b.textContent.trim():null,
        disabled:b?!!b.disabled:null};}""")
    check('累计签到' in d['text'] and '兑换门槛' in d['text'], 'D1 普通账号仍显示次数与门槛')
    check(d['btn'] and not d['disabled'], f'D2 普通账号按钮仍可用：{d["btn"]}')

    # E 手机
    ctx4 = br.new_context(viewport={'width': 390, 'height': 844})
    pg4 = ctx4.new_page(); pg4.on('pageerror', lambda e: errs.append(str(e)[:180])); pg4.route('**/*', handler)
    pg4.goto('http://noxc.local/checkin', wait_until='domcontentloaded'); pg4.wait_for_timeout(1500)
    ov = pg4.evaluate('() => document.documentElement.scrollWidth - window.innerWidth')
    check(ov <= 2, f'E1 手机视口零横向溢出（{ov}px）')
    check(not errs, 'E2 全程零 JS 错误' + (errs[0] if errs else ''))
    for c in [ctx4, ctx3, ctx2, ctx]: c.close()
    br.close()

for c in CHECKS: print(('  ✓ ' if c['ok'] else '  ✗ ') + c['msg'])
fails = [c for c in CHECKS if not c['ok']]
print('Z.150 新页外壳 / 管理员免签到验收：%d 通过，%d 失败' % (len(CHECKS)-len(fails), len(fails)))
(PREVIEW/'z150_audit.json').write_text(json.dumps({'checks': len(CHECKS), 'failed': len(fails)}, indent=1))
if fails: sys.exit(1)
