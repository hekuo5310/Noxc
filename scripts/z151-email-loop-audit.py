#!/usr/bin/env python3
"""Z.151 · 邮箱宽限期弹窗死循环修复验收

NodeLoc 社区反馈：「163邮箱都不支持」「一直点按钮一直卡这里 无限循环」。
根因：不可关闭的全屏遮罩在 /profile 上也弹，而它的唯一按钮正是跳 /profile，
用户永远点不到「更换邮箱」；且换邮箱接口允许换成另一个非白名单邮箱，
改完弹窗依旧，形成第二重循环。

覆盖：
  A 静态：资料页不遮挡、横幅、自动打开弹窗、允许清单校验、CI 挂载
  B 非资料页：弹窗出现、按钮带 ?changeEmail=1、宽限期内「稍后再说」可关
  C /profile：无全屏遮罩、有横幅、点「更换邮箱」真打开换邮箱弹窗
  D /profile?changeEmail=1：自动打开
  E 邮件服务未配置：弹窗给出「联系站长配置」退路
  F 手机零横向溢出、零 JS 错误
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

POL = {'emailSignupEnabled': False, 'oauthEmailDomains': ['gmail.com','qq.com','hotmail.com','outlook.com','foxmail.com'],
       'oauthEmailChangeDays': 14, 'checkinPartnerRequired': 10, 'checkinFjkgDays': 30,
       'siteStylePath': '/site-style', 'roundCorners': True}
MODE = {'required': True, 'mailOk': True, 'expired': False}

def config():
    return dict(g['CONFIG'], mailOk=MODE['mailOk'], sitePolicy=POL)
def me():
    return {'success': True, 'user': g['USER'],
            'emailChange': {'required': MODE['required'], 'expired': MODE['expired'],
                            'deadline': 0, 'daysLeft': 14,
                            'allowedDomains': POL['oauthEmailDomains']}}
def handler(route):
    p = route.request.url.split('noxc.local', 1)[-1].split('?')[0]
    def js(o): return route.fulfill(status=200, content_type='application/json',
                                    body=json.dumps(o, ensure_ascii=False))
    if p.startswith('/api/config'): return js(config())
    if p.startswith('/api/auth/me'): return js(me())
    if p.startswith('/api/profile'):
        return js({'success': True, 'email': 'someone@163.com', 'role': 'user',
                   'domains': 0, 'records': 0, 'avatars': [],
                   'profile': {'uid': 'VXABCDEFG', 'avatar': '', 'nickname': '', 'bio': ''}})
    return base_handler(route)

# ── A 静态 ──
sp = (ROOT/'src/app/lib/sitePolicyClient.ts').read_text(encoding='utf-8')
rt = (ROOT/'src/app/lib/runtime.ts').read_text(encoding='utf-8')
lg = (ROOT/'src/app/legacy/profile.ts').read_text(encoding='utf-8')
pr = (ROOT/'src/routes/profile.ts').read_text(encoding='utf-8')
ci = (ROOT/'.github/workflows/deploy.yml').read_text(encoding='utf-8')
check('onProfilePage' in sp and 'showBanner' in sp, 'A1 个人资料页改用不遮挡横幅，不再盖全屏遮罩')
check('/profile?changeEmail=1' in sp, 'A2 遮罩按钮跳资料页并带自动打开参数')
check("get('changeEmail') === '1'" in lg, 'A3 资料页识别参数自动打开换邮箱弹窗')
check('ecLater' in sp and 'snooze' in sp, 'A4 宽限期内提供「稍后再说」，不再强制卡死')
check('checkNewEmailAllowed' in pr and 'oauthEmailAllowed' in pr,
      'A5 换邮箱校验落到站长可调的允许清单，不再换成另一个 163 又弹窗')
check('explicitlyAllowed(c.env, mail)' in pr and 'clearEmailChangeRequired' in pr,
      'A6 换完清除宽限期标记与判定同源')
check('mailOk: !!d.mailOk' in rt and 'mailNotConfigured' in sp,
      'A7 邮件服务未配置时给出联系站长的退路')
check('z151-email-loop-audit.py' in ci, 'A8 本验收挂进 CI')

def probe(pg):
    return pg.evaluate("""() => ({
      overlay: !!document.querySelector('#emailChangeOverlay'),
      banner: !!document.querySelector('#emailChangeBanner'),
      go: (document.querySelector('#emailChangeOverlay a')||{}).getAttribute?.('href')||'',
      later: !!document.querySelector('#ecLater'),
      modal: !!document.querySelector('#chgMail'),
      warn: (document.querySelector('#emailChangeOverlay .ec-warn')||{}).textContent||'',
      ov: document.documentElement.scrollWidth - window.innerWidth,
    })""")

with sync_playwright() as pw:
    br = pw.chromium.launch(**LAUNCH)
    errs = []
    def newctx(w=1440, h=900):
        c = br.new_context(viewport={'width': w, 'height': h})
        p = c.new_page(); p.on('pageerror', lambda e: errs.append(str(e)[:180])); p.route('**/*', handler)
        return c, p

    # B 非资料页
    c1, pg = newctx()
    pg.goto('http://noxc.local/dashboard', wait_until='domcontentloaded'); pg.wait_for_timeout(1600)
    b = probe(pg)
    check(b['overlay'] and not b['banner'], 'B1 其它页仍是强制弹窗（规则没有被整个关掉）')
    check(b['go'] == '/profile?changeEmail=1', 'B2 按钮指向资料页且带自动打开：'+b['go'])
    check(b['later'], 'B3 宽限期内有「稍后再说」')
    pg.click('#ecLater'); pg.wait_for_timeout(250)
    check(not probe(pg)['overlay'], 'B4 点「稍后再说」弹窗真的能关（不再无限循环）')
    pg.screenshot(path=str(PREVIEW/'z151_overlay.png'))

    # C /profile
    c2, pg2 = newctx()
    pg2.goto('http://noxc.local/profile', wait_until='domcontentloaded'); pg2.wait_for_timeout(1700)
    c = probe(pg2)
    check(not c['overlay'] and c['banner'], f'C1 资料页无全屏遮罩、有横幅：{c}')
    pg2.click('#ecBannerGo'); pg2.wait_for_timeout(400)
    check(probe(pg2)['modal'], 'C2 点横幅「更换邮箱」真打开换邮箱弹窗（按钮不再白点）')
    pg2.screenshot(path=str(PREVIEW/'z151_profile_modal.png'))
    c2.close()

    # D 自动打开
    c3, pg3 = newctx()
    pg3.goto('http://noxc.local/profile?changeEmail=1', wait_until='domcontentloaded'); pg3.wait_for_timeout(1800)
    d = probe(pg3)
    check(d['modal'] and not d['overlay'], f'D1 从遮罩按钮跳来自动打开弹窗：{d}')
    c3.close()

    # E 邮件未配置
    MODE['mailOk'] = False
    c4, pg4 = newctx()
    pg4.goto('http://noxc.local/dashboard', wait_until='domcontentloaded'); pg4.wait_for_timeout(1600)
    e = probe(pg4)
    check('联系站长' in e['warn'], 'E1 未配置邮件服务时弹窗给出明确退路：'+e['warn'][:50])
    c4.close(); MODE['mailOk'] = True

    # F 手机
    c5, pg5 = newctx(390, 844)
    pg5.goto('http://noxc.local/profile', wait_until='domcontentloaded'); pg5.wait_for_timeout(1600)
    f = probe(pg5)
    check(f['ov'] <= 2, f'F1 手机视口零横向溢出（{f["ov"]}px）')
    c5.close()
    check(not errs, 'F2 全程零 JS 错误' + (errs[0] if errs else ''))
    c1.close(); br.close()

for c in CHECKS: print(('  ✓ ' if c['ok'] else '  ✗ ') + c['msg'])
fails = [c for c in CHECKS if not c['ok']]
print('Z.151 邮箱弹窗死循环验收：%d 通过，%d 失败' % (len(CHECKS)-len(fails), len(fails)))
(PREVIEW/'z151_audit.json').write_text(json.dumps({'checks': len(CHECKS), 'failed': len(fails)}, indent=1))
if fails: sys.exit(1)
