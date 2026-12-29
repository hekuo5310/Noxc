#!/usr/bin/env python3
"""Z.149 · 规则要「在网站上看见」，真跑验收

覆盖：
  A 静态契约（normalizeBrand 保留策略、注册界面策略、签到入口、短名文案、CI）
  B Chromium：/login 注册 tab/表单不可见、邮箱登录仍在、有可见说明
  C 侧栏/顶栏有「每日签到」入口，/checkin 页显示门槛
  D 两字符查名显示「需付款 100 NL」与 NL 兑换按钮
  E 反向对照：策略打开注册时 tab 恢复可见
"""
import json, sys, shutil
from pathlib import Path

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print('playwright not available', file=sys.stderr); sys.exit(0)
import importlib.util
spec = importlib.util.spec_from_file_location('base_audit', 'scripts/z117-fullsite-audit.py')
# 只复用常量与 handler，不跑 main
src = Path('scripts/z117-fullsite-audit.py').read_text(encoding='utf-8')
g = {'__name__': 'z117_base', '__file__': 'scripts/z117-fullsite-audit.py'}
exec(src[:src.find('\ndef main():')], g)
LAUNCH, base_handler = g['LAUNCH'], g['handler']
ROOT = Path(__file__).resolve().parent.parent
PREVIEW = Path('/data/workspace/_preview'); PREVIEW.mkdir(parents=True, exist_ok=True)
CHECKS = []
def check(v, msg): CHECKS.append({'ok': bool(v), 'msg': msg})

CLOSED_POLICY = {
    'emailSignupEnabled': False, 'oauthEmailDomains': ['gmail.com','qq.com','hotmail.com','outlook.com','foxmail.com'],
    'oauthEmailChangeDays': 14, 'oauthFpWeeklyLimit': 1, 'fingerprintEnabled': True,
    'checkinPartnerRequired': 10, 'checkinFjkgDays': 30, 'checkinLastDayOff': True,
    'shortLabelPrice': 100, 'singleLabelPrice': 200, 'roundCorners': True, 'siteStylePath': '/site-style',
}
CONFIG = dict(g['CONFIG'], sitePolicy=CLOSED_POLICY)
SHORT_CHECK = {
    'success': True, 'available': True, 'fqdn': 'ab.noxc.uk', 'message': '可注册',
    'cost': 0, 'pay': 0, 'freeMode': False, 'pool': 'normal', 'points': 0,
    'shortLabelNl': {'required': True, 'chars': 2, 'price': 100},
    'nlReserve': {'enabled': True, 'price': 100, 'source': 'short', 'exclusive': True,
                  'freeMode': False, 'partnerFreeMode': False, 'pointsEquivalent': 300, 'pointsPerEnergy': 3},
    'nlOnly': True, 'applyPaused': False, 'singleCharBlocked': False,
}
MODE = {'closed': True, 'anon': False}
def handler(route):
    u = route.request.url; path = u.split('noxc.local', 1)[-1].split('?')[0]
    def js(o): return route.fulfill(status=200, content_type='application/json',
                                    body=json.dumps(o, ensure_ascii=False))
    if path.startswith('/api/config'):
        return js(dict(CONFIG, sitePolicy=dict(CLOSED_POLICY, emailSignupEnabled=not MODE['closed'])))
    if path.startswith('/api/auth/me') and MODE['anon']:
        return js({'success': False, 'user': None})
    if path.startswith('/api/subdomains/check'):
        return js(SHORT_CHECK)
    return base_handler(route)

# ── A 静态 ──
rt = (ROOT/'src/app/lib/runtime.ts').read_text(encoding='utf-8')
sp = (ROOT/'src/app/lib/sitePolicyClient.ts').read_text(encoding='utf-8')
po = (ROOT/'src/lib/sitePolicy.ts').read_text(encoding='utf-8')
reg = (ROOT/'src/app/legacy/register.ts').read_text(encoding='utf-8')
sub = (ROOT/'src/routes/subdomains.ts').read_text(encoding='utf-8')
ci = (ROOT/'.github/workflows/deploy.yml').read_text(encoding='utf-8')
check('sitePolicy: d.sitePolicy' in rt, 'A1 normalizeBrand 保留服务端站点策略（此前整层读不到）')
check('enforceSignupPolicy' in sp and '#paneReg' in sp, 'A2 注册界面由策略隐藏，不只是后端 403')
check('void enforceSignupPolicy()' in rt, 'A3 每页刷新都执行注册界面策略')
check("href: '/checkin'" in rt and '每日签到' in rt, 'A4 侧栏导航含每日签到')
check('href="/checkin">每日签到' in rt, 'A5 顶栏含每日签到入口')
check('emailSignupEnabled: false' in po and "shortLabelPrice: 100" in po and 'singleLabelPrice: 200' in po,
      'A6 策略默认：关邮箱注册 / 两字符 100 NL / 单字符 200 NL')
check('shortLabelNl: { required:' in sub, 'A7 /check 明确下发短域名付款要求')
check("o.source === 'short'" in reg and '默认不开放注册，需支付' in reg, 'A8 注册页写明短名默认禁止+付款价')
check('默认禁止注册，需付款' in reg, 'A9 查名阶段就提示短名需付款')
check('z149-visible-rules-audit.py' in ci, 'A10 本验收挂进 CI')

with sync_playwright() as pw:
    br = pw.chromium.launch(**LAUNCH)
    ctx = br.new_context(viewport={'width': 1440, 'height': 900})
    pg = ctx.new_page(); errs = []
    MODE['anon'] = True   # 已登录态会把 /login 跳到控制台，先以访客真测登录页
    pg.on('pageerror', lambda e: errs.append(str(e)[:180]))
    pg.route('**/*', handler)

    # B 登录页
    pg.goto('http://noxc.local/login', wait_until='domcontentloaded'); pg.wait_for_timeout(1600)
    b = pg.evaluate("""() => {const v=s=>{const e=document.querySelector(s);if(!e)return false;
      const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).display!=='none';};
      return {tab:v('#tabReg'),pane:v('#paneReg'),nav:v('#navReg'),login:v('#paneLogin'),
        email:v('#lEmail'),note:(document.querySelector('#signupClosedNote')||{}).textContent||''};}""")
    check(not b['tab'] and not b['pane'] and not b['nav'], 'B1 注册 tab / 表单 / 导航注册账号都不可见')
    check(b['login'] and b['email'], 'B2 邮箱登录仍在（登录与验证码登录不受影响）')
    check('邮箱注册已关闭' in b['note'], 'B3 页面上能看到「邮箱注册已关闭」说明：'+b['note'][:40])
    pg.screenshot(path=str(PREVIEW/'z149_login_closed.png'))
    MODE['anon'] = False

    # C 签到入口（新 context：登录态与品牌缓存隔离）
    ctx.close()
    ctx = br.new_context(viewport={'width': 1440, 'height': 900})
    pg = ctx.new_page(); pg.route('**/*', handler)
    pg.on('pageerror', lambda e: errs.append(str(e)[:180]))
    pg.goto('http://noxc.local/dashboard', wait_until='domcontentloaded'); pg.wait_for_timeout(1000)
    c = pg.evaluate("""() => {const a=[...document.querySelectorAll('a[href="/checkin"]')];
      return {n:a.length,vis:a.filter(x=>x.getBoundingClientRect().width>0).map(x=>x.textContent.trim())};}""")
    check(c['n'] >= 1 and any('签到' in t for t in c['vis']), 'C1 侧栏/顶栏能看见「每日签到」入口：'+str(c['vis']))
    pg.screenshot(path=str(PREVIEW/'z149_checkin_entry.png'))
    pg.goto('http://noxc.local/checkin', wait_until='domcontentloaded'); pg.wait_for_timeout(800)
    txt = pg.evaluate('() => document.body.innerText')
    check('累计签到' in txt and '兑换门槛' in txt and '合作方域名' in txt, 'C2 /checkin 显示累计次数与兑换门槛')

    # D 两字符查名
    pg.goto('http://noxc.local/register', wait_until='domcontentloaded'); pg.wait_for_timeout(900)
    lab = pg.locator('#label')
    if lab.count():
        lab.first.fill('ab'); pg.wait_for_timeout(1200)
    d = pg.evaluate('() => document.body.innerText')
    check('两字符' in d and '100 NL' in d, 'D1 两字符查名显示「需付款 100 NL」默认禁止提示')
    check('用 100 NL 兑换' in d, 'D2 给出 100 NL 收银台兑换按钮')
    check('本站域名免费注册 · AI 自动审核通过后立即开通' not in d,
          'D3 短名时不再同时显示「免费注册」自相矛盾的提示')
    pg.screenshot(path=str(PREVIEW/'z149_short_label.png'))

    # E 反向：策略打开注册，tab 应恢复
    MODE['closed'] = False; MODE['anon'] = True
    pg.goto('http://noxc.local/login', wait_until='domcontentloaded'); pg.wait_for_timeout(1600)
    # loadBranding 有缓存，需新 context 让配置重新拉取
    ctx2 = br.new_context(viewport={'width': 1440, 'height': 900})
    pg2 = ctx2.new_page(); pg2.route('**/*', handler)
    pg2.goto('http://noxc.local/login', wait_until='domcontentloaded'); pg2.wait_for_timeout(1600)
    e = pg2.evaluate("""() => {const x=document.querySelector('#tabReg');
      return x ? x.getBoundingClientRect().width>0 && getComputedStyle(x).display!=='none' : false;}""")
    check(e, 'E1 反向对照：策略允许注册时「注册」tab 恢复可见（开关真的可调）')
    MODE['closed'] = True; MODE['anon'] = False
    check(not errs, 'E2 全程零 JS 错误'+(errs[0] if errs else ''))
    ctx2.close(); ctx.close(); br.close()

for c in CHECKS: print(('  ✓ ' if c['ok'] else '  ✗ ')+c['msg'])
fails=[c for c in CHECKS if not c['ok']]
print('Z.149 网站可见规则验收：%d 通过，%d 失败' % (len(CHECKS)-len(fails), len(fails)))
(PREVIEW/'z149_audit.json').write_text(json.dumps({'checks':len(CHECKS),'failed':len(fails)},indent=1))
if fails: sys.exit(1)
