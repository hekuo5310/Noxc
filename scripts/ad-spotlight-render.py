#!/usr/bin/env python3
"""Z.107 · 全站进站广告浮层真跑实拍（真 adSpotlight.ts + Chromium + 假时钟）

用 esbuild 把 src/app/lib/adSpotlight.ts 打成 IIFE，真跑 Chromium：
  · 0 条投放 → 零 DOM 节点；3 条投放 → 进站自动展开
  · 每 10 秒换一条、3 条轮流一圈（1→2→3→1），轮完自动收起成角标
  · 角标常驻每个页面（SPA 切页 / 刷新都不卸载），点开继续轮播
  · 到期续期弹窗在场时让位隐藏，消失后恢复
  · 手机 390 / 桌面 1440：零横向溢出、按钮尺寸、零 JS 错误、链接安全
出图到 /data/workspace/_preview/。无 Chromium 时静默跳过（阻断由静态回归承担）。
"""
import json
import subprocess
import sys
from pathlib import Path

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print('playwright not available', file=sys.stderr)
    sys.exit(0)

ROOT = Path(__file__).resolve().parent.parent
WORK = Path('/data/workspace')
PREVIEW = WORK / '_preview'
PREVIEW.mkdir(parents=True, exist_ok=True)
CHECKS, IMAGES = [], []


def check(cond, msg):
    CHECKS.append({'ok': bool(cond), 'msg': msg})


def bundle():
    entry = ROOT / '_z107_entry.tmp.ts'
    entry.write_text("""import { mountAdSpotlight, resetAdSpotlightForTest } from './src/app/lib/adSpotlight.ts';
(window as any).__mountAdSpot = mountAdSpotlight;
(window as any).__resetAdSpot = resetAdSpotlightForTest;
""", encoding='utf-8')
    out = WORK / '_z107_bundle.js'
    subprocess.run(['npx', 'esbuild', str(entry), '--bundle', '--format=iife',
                    '--platform=browser', '--minify', '--outfile=' + str(out)],
                   cwd=str(ROOT), check=True, capture_output=True)
    entry.unlink(missing_ok=True)
    return out.read_text(encoding='utf-8')


ADS = [
    {'id': 1, 'logoUrl': '/api/ads/logo/ad-1-a.png', 'title': '第一家小站',
     'copy': '好用的小工具集合，欢迎来逛逛', 'link': 'https://one.example.com'},
    {'id': 2, 'logoUrl': '/api/ads/logo/ad-2-b.png', 'title': '第二家小店',
     'copy': '域名与建站服务，长期稳定运营', 'link': '/ads'},
    {'id': 3, 'logoUrl': '/api/ads/logo/ad-3-c.png', 'title': '第三家社区',
     'copy': '开发者交流社区，每日都有新话题', 'link': 'https://three.example.com'},
]
DIRTY = {'id': 4, 'logoUrl': 'https://x/img.svg', 'title': '<img src=x onerror=alert(1)>',
         'copy': '恶意文案', 'link': 'javascript:alert(1)'}


def payload(items):
    return {'success': True, 'items': items, 'priceNL': 500, 'periodDays': 30, 'enabled': True}


def make_page(browser, items, width=1440, height=900, js_errors=None):
    ctx = browser.new_context(viewport={'width': width, 'height': height})
    page = ctx.new_page()
    if js_errors is not None:
        page.on('pageerror', lambda e: js_errors.append(str(e)))

    def handler(route):
        u = route.request.url
        if '/api/ads/active' in u:
            return route.fulfill(status=200, content_type='application/json',
                                 body=json.dumps(payload(items)))
        if u.rstrip('/') == 'http://noxc.local':
            return route.fulfill(status=200, content_type='text/html',
                                 body='<!doctype html><html><body><div id="root">站点正文</div></body></html>')
        return route.fulfill(status=404, body='')

    page.route('**/*', handler)
    page.clock.install()
    return ctx, page


def load(page, code):
    page.goto('http://noxc.local/')
    page.add_script_tag(content=code)
    page.evaluate('() => window.__mountAdSpot()')


def state(page):
    return page.evaluate("""() => {
      const r=document.getElementById('noxc-ad-spot'), m=document.getElementById('noxc-ad-spot-mini');
      const q=(s)=>document.querySelector(s);
      const rect=(e)=>{if(!e)return null;const x=e.getBoundingClientRect();
        return {w:Math.round(x.width),h:Math.round(x.height),right:Math.round(x.right)};};
      return {
        root:!!r, mini:!!m, expanded: r ? r.dataset.min !== '1' : false,
        miniShown: m ? m.dataset.hidden !== '1' : false,
        title: q('#noxc-ad-spot .nas-title')?.textContent || '',
        copy: q('#noxc-ad-spot .nas-copy')?.textContent || '',
        count: q('#noxc-ad-spot .nas-count')?.textContent || '',
        href: q('#noxc-ad-spot .nas-go')?.getAttribute('href') || '',
        disabled: q('#noxc-ad-spot .nas-go')?.getAttribute('aria-disabled') || '',
        logo: q('#noxc-ad-spot .nas-logo')?.getAttribute('src') || '',
        bar: !!q('#noxc-ad-spot .nas-bar i'),
        vis: r ? getComputedStyle(r).visibility : '',
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        close: rect(q('#noxc-ad-spot .nas-close')), miniRect: rect(m), rootRect: rect(r),
        style: !!document.getElementById('noxc-ad-spot-css'),
      };
    }""")


def main():
    code = bundle()
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=['--no-sandbox'], **({'executable_path': '/usr/local/bin/chromium'} if Path('/usr/local/bin/chromium').exists() else {}))

        # ── A. 0 条投放：完全不挂 DOM ──
        ctx, page = make_page(browser, [], js_errors=errors)
        load(page, code)
        page.clock.run_for(200)
        s = state(page)
        check(not s['root'] and not s['mini'] and not s['style'],
              'A1 没人投广告时零节点、零样式注入')
        check(s['overflow'] <= 0, 'A2 零投放时页面零横向溢出')
        ctx.close()

        # ── B. 3 条投放：进站展开 + 10 秒一个轮流 ──
        ctx, page = make_page(browser, ADS + [DIRTY], js_errors=errors)
        load(page, code)
        page.clock.run_for(200)
        s = state(page)
        check(s['root'] and s['mini'] and s['style'], 'B1 有投放就挂全站浮层 + 角标 + 自包含样式')
        check(s['expanded'] and not s['miniShown'], 'B2 进入站点自动展开「一会」')
        check(s['title'] == ADS[0]['title'] and s['bar'] and '10 秒轮换' in s['count'],
              f'B3 首条广告 + 10 秒进度条，实测 {s["title"]} / {s["count"]}')
        check('/ 4' in s['count'], 'B4 计数取真实投放条数（4 条）')
        check(s['close']['w'] >= 28 and s['close']['h'] >= 28,
              f'B5 收起按钮 ≥28px，实测 {s["close"]}')
        check(s['overflow'] <= 0, 'B6 桌面 1440 浮层零横向溢出')
        page.screenshot(path=str(PREVIEW / 'z107_ad_spot_desktop.png'))
        IMAGES.append(str(PREVIEW / 'z107_ad_spot_desktop.png'))

        titles = [state(page)['title']]
        dirty, dirtyHtml = None, ''
        for k in range(4):
            page.clock.fast_forward(10000)
            cur = state(page)
            titles.append(cur['title'])
            if k == 2:
                dirty = cur
                dirtyHtml = page.evaluate(
                    "() => document.querySelector('#noxc-ad-spot .nas-title').innerHTML")
        dirty = dirty or state(page)
        check(titles == [ADS[0]['title'], ADS[1]['title'], ADS[2]['title'],
                         '<img src=x onerror=alert(1)>', ADS[0]['title']],
              f'B7 每 10 秒换一条并轮流一圈，实测 {titles}')
        check(dirty['href'] == '' and dirty['disabled'] == 'true',
              'B8 javascript: 链接被前端二次拦截，不给可点 href')
        check(dirty['logo'] == '', 'B9 SVG logo 被拒，不渲染破图')
        check('<img' not in dirtyHtml and '&lt;img' in dirtyHtml,
              f'B10 标题走 esc 转义，不注入 HTML，实测 {dirtyHtml[:80]}')

        # 轮完一轮（4×10s）自动收起成常驻角标
        page.clock.fast_forward(10000)
        s2 = state(page)
        check(not s2['expanded'] and s2['miniShown'],
              'B11 轮完一轮自动收起，角标常驻（每个页面都在）')
        check(s2['miniRect']['h'] >= 28, 'B12 角标按钮 ≥28px 可点')
        page.screenshot(path=str(PREVIEW / 'z107_ad_spot_mini.png'))
        IMAGES.append(str(PREVIEW / 'z107_ad_spot_mini.png'))

        # 点角标重新展开并继续轮播
        page.click('#noxc-ad-spot-mini')
        page.clock.fast_forward(10000)
        s3 = state(page)
        check(s3['expanded'] and s3['title'] == ADS[1]['title'],
              f'B13 点角标展开后继续 10 秒轮播，实测 {s3["title"]}')

        # SPA 切页：浮层挂在 React 之外不卸载
        page.evaluate("() => { history.pushState({}, '', '/dashboard'); window.dispatchEvent(new PopStateEvent('popstate')); }")
        check(state(page)['root'] and state(page)['expanded'],
              'B14 SPA 切页浮层不卸载，每个地方都在')

        # 续期弹窗让位
        page.evaluate("""() => { const d=document.createElement('div');
          d.id='noxc-ad-renewal-overlay'; document.body.appendChild(d); }""")
        page.clock.run_for(100)
        check(state(page)['vis'] == 'hidden', 'B15 广告主续期弹窗在场时浮层让位隐藏')
        page.evaluate("() => document.getElementById('noxc-ad-renewal-overlay')?.remove()")
        page.clock.run_for(100)
        check(state(page)['vis'] != 'hidden', 'B16 续期弹窗消失后自动恢复')

        # 收起并记住本次会话
        page.click('#noxc-ad-spot .nas-close')
        check(page.evaluate("() => sessionStorage.getItem('noxc_ad_spot_auto_v1')") == '1',
              'B17 主动收起后写会话标记，不反复打扰')
        ctx.close()

        # ── C. 同会话再次进入：不自动弹，但角标常驻 ──
        ctx, page = make_page(browser, ADS, js_errors=errors)
        page.goto('http://noxc.local/')
        page.evaluate("() => sessionStorage.setItem('noxc_ad_spot_auto_v1','1')")
        page.add_script_tag(content=code)
        page.evaluate('() => window.__mountAdSpot()')
        page.clock.run_for(200)
        s4 = state(page)
        check(not s4['expanded'] and s4['miniShown'],
              'C1 同会话再次进入不自动弹，角标仍在（每个地方可点开）')
        ctx.close()

        # ── D. 手机 390 ──
        ctx, page = make_page(browser, ADS, width=390, height=844, js_errors=errors)
        load(page, code)
        page.clock.run_for(200)
        s5 = state(page)
        check(s5['expanded'] and s5['overflow'] <= 0,
              f'D1 手机 390 浮层展开且零横向溢出，实测 overflow={s5["overflow"]}')
        check(s5['rootRect']['w'] <= 390 and s5['rootRect']['right'] <= 390,
              f'D2 手机浮层不越屏，实测 {s5["rootRect"]}')
        page.screenshot(path=str(PREVIEW / 'z107_ad_spot_phone.png'))
        IMAGES.append(str(PREVIEW / 'z107_ad_spot_phone.png'))
        ctx.close()
        browser.close()

    check(not errors, f'零 JS 错误，实测 {errors[:3]}')
    failed = [c['msg'] for c in CHECKS if not c['ok']]
    for m in failed:
        print('  ✗ ' + m)
    print(f'Z.107 全站广告轮播真跑实拍：{len(CHECKS) - len(failed)} 通过，{len(failed)} 失败')
    print('图片:', *IMAGES)
    if failed:
        sys.exit(1)


main()
