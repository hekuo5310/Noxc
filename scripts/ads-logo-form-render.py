#!/usr/bin/env python3
"""Z.108 · 「哪里是 logo 了」真跑实拍：当前构建产物 /ads 开通表单

站长实机截图里表单只有标题 / 文案 / 支付按钮，却没有 Logo 上传控件，
提交后才报「请上传 Logo」。本脚本用真实 dist/client + Chromium 验证：
  · 表单第一行就是显眼的 Logo 上传区（预览框 + 选择图片 + 地址输入 + 必填标记）
  · 没 Logo 时支付按钮禁用、就地提示；选图 / 粘贴地址后解禁并出现预览
  · 故意注入低特异性 display:none 也压不隐藏（高特异性收口生效）
  · 桌面 1440 / 手机 390 零横向溢出、按钮 ≥28px、零 JS 错误
出图到 /data/workspace/_preview/。无 Chromium 时静默跳过。
"""
import json
import sys
from pathlib import Path

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print('playwright not available', file=sys.stderr)
    sys.exit(0)

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / 'dist' / 'client'
PREVIEW = Path('/data/workspace/_preview')
PREVIEW.mkdir(parents=True, exist_ok=True)
CHECKS, IMAGES = [], []
ASSETS = {str(p.relative_to(DIST)): p.read_bytes() for p in DIST.rglob('*') if p.is_file()}


def check(cond, msg):
    CHECKS.append({'ok': bool(cond), 'msg': msg})


def handler(route, logo_ok=True):
    u = route.request.url
    path = u.split('noxc.local', 1)[-1].split('?')[0]
    if path.startswith('/api/ads/active'):
        return route.fulfill(status=200, content_type='application/json',
                             body=json.dumps({'success': True, 'items': [], 'priceNL': 500,
                                              'periodDays': 30, 'enabled': True}))
    if path.startswith('/api/ads/mine'):
        return route.fulfill(status=200, content_type='application/json',
                             body=json.dumps({'success': True, 'items': [], 'priceNL': 500,
                                              'periodDays': 30, 'balance': 0, 'enabled': True}))
    if path.startswith('/api/ads/logo') and route.request.method == 'POST':
        if not logo_ok:
            return route.fulfill(status=501, content_type='application/json',
                                 body=json.dumps({'success': False,
                                                  'message': '当前站点未开启图片上传（R2 未绑定），可改用图片地址'}))
        return route.fulfill(status=200, content_type='application/json',
                             body=json.dumps({'success': True, 'key': 'ad-1-a.png',
                                              'url': '/api/ads/logo/ad-1-a.png', 'size': 1024}))
    if path.startswith('/api/'):
        return route.fulfill(status=200, content_type='application/json',
                             body=json.dumps({'success': True, 'items': [],
                                              'user': {'id': 1, 'email': 'a@b.c', 'role': 'user',
                                                       'status': 'active', 'quota': 55}}))
    rel = path.lstrip('/') or 'index.html'
    if rel in ASSETS:
        ct = ('text/html' if rel.endswith('.html') else
              'text/javascript' if rel.endswith('.js') else
              'text/css' if rel.endswith('.css') else 'application/octet-stream')
        return route.fulfill(status=200, content_type=ct, body=ASSETS[rel])
    return route.fulfill(status=200, content_type='text/html',
                         body=(DIST / 'index.html').read_bytes())


def form_state(page):
    return page.evaluate("""() => {
      const q=(s)=>document.querySelector(s);
      const box=(e)=>{if(!e)return null;const c=getComputedStyle(e),r=e.getBoundingClientRect();
        return {disp:c.display,vis:c.visibility,w:Math.round(r.width),h:Math.round(r.height),
          top:Math.round(r.top)};};
      const f=q('.ads-form');
      const rows=f?[...f.children]:[];
      const pay=[...document.querySelectorAll('.ads-actions .ads-btn')]
        .find(b=>/支付|保存素材/.test(b.textContent||''));
      return {
        rows:rows.map(e=>({cls:e.className,disp:getComputedStyle(e).display,
          text:(e.innerText||'').slice(0,60)})),
        logo:box(q('.ads-logo-field')),
        preview:box(q('.ads-logo-preview')),
        fileLabel:box(q('.ads-file-label')),
        fileInput:!!q('#adLogoFile'),
        fileType:q('#adLogoFile')?.type||'',
        urlInput:box(q('.ads-logo-url input')),
        req:q('.ads-req')?.textContent||'',
        warn:q('.ads-logo-warn')?.textContent||'',
        payDisabled:pay?pay.disabled:null,
        payTitle:pay?pay.getAttribute('title'):null,
        previewImg:q('.ads-logo-preview img')?.getAttribute('src')||'',
        logoMsg:q('.ads-logo-warn')?.textContent||'',
        overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,
      };
    }""")


def open_form(width=1440, height=900, logo_ok=True, errors=None):
    ctx = browser.new_context(viewport={'width': width, 'height': height})
    pg = ctx.new_page()
    if errors is not None:
        pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.route('**/*', lambda r: handler(r, logo_ok))
    pg.goto('http://noxc.local/ads')
    pg.wait_for_timeout(1200)
    pg.click('.ads-hero .ads-btn')
    pg.wait_for_timeout(300)
    return ctx, pg


def main():
    global browser
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=['--no-sandbox'], **({'executable_path': '/usr/local/bin/chromium'} if Path('/usr/local/bin/chromium').exists() else {}))

        # ── A. 桌面：Logo 区在第一行且显眼 ──
        ctx, pg = open_form(errors=errors)
        s = form_state(pg)
        check(s['rows'] and s['rows'][0]['cls'].find('ads-logo-field') >= 0,
              f'A1 表单第一行就是 Logo 上传区，实测 {s["rows"][0]["cls"] if s["rows"] else "无表单"}')
        check(s['logo'] and s['logo']['disp'] == 'flex' and s['logo']['h'] > 100,
              f'A2 Logo 区可见且有高度，实测 {s["logo"]}')
        check(s['preview'] and s['preview']['w'] >= 54 and s['preview']['h'] >= 54,
              f'A3 有 64px 预览框，实测 {s["preview"]}')
        check(s['fileLabel'] and s['fileLabel']['h'] >= 28 and s['fileInput'] and s['fileType'] == 'file',
              'A4 「选择图片」按钮可见、≥28px 且绑定真 file input')
        check(s['urlInput'] and s['urlInput']['disp'] != 'none',
              'A5 「或粘贴 Logo 图片地址」输入框可见')
        check('必填' in s['req'], 'A6 明确标「必填」，不再让人猜')
        check(s['payDisabled'] is True and 'Logo' in (s['payTitle'] or ''),
              f'A7 没 Logo 时支付按钮禁用并说明原因，实测 disabled={s["payDisabled"]} / {s["payTitle"]}')
        check('还没有 Logo' in s['warn'], f'A8 就地提示而非提交后才报红字，实测 {s["warn"][:60]}')
        check(s['overflow'] <= 0, 'A9 桌面零横向溢出')
        pg.screenshot(path=str(PREVIEW / 'z108_ads_logo_form_desktop.png'))
        IMAGES.append(str(PREVIEW / 'z108_ads_logo_form_desktop.png'))

        # ── B. 选图上传 → 预览 + 解禁 ──
        pg.set_input_files('#adLogoFile', {
            'name': 'logo.png', 'mimeType': 'image/png', 'buffer': b'\x89PNG\r\n\x1a\n' + b'0' * 64})
        pg.wait_for_timeout(500)
        s2 = form_state(pg)
        check('/api/ads/logo/ad-1-a.png' in s2['previewImg'],
              f'B1 上传后立刻出现 Logo 预览，实测 {s2["previewImg"]}')
        check(s2['payDisabled'] is False, 'B2 上传成功后支付按钮解禁')
        check('Logo 已上传' in s2['logoMsg'], f'B3 就地显示上传成功，实测 {s2["logoMsg"][:60]}')

        # ── C. 粘贴地址也能解禁（R2 未绑定时的兜底路径）──
        pg.fill('.ads-logo-url input', 'https://img.example.com/logo.png')
        pg.wait_for_timeout(200)
        s3 = form_state(pg)
        check('img.example.com' in s3['previewImg'] and s3['payDisabled'] is False,
              'C1 手填地址同样出预览并解禁，不依赖 R2')

        # ── D. 故意注入低特异性隐藏规则，高特异性收口必须压住 ──
        pg.add_style_tag(content='.ads-field.ads-wide{display:none}')
        pg.wait_for_timeout(100)
        s4 = form_state(pg)
        check(s4['logo'] and s4['logo']['disp'] == 'flex',
              'D1 低特异性 display:none 也压不隐藏 Logo 区（高特异性收口）')
        check(all(r['disp'] != 'none' for r in s4['rows']),
              'D2 三个 ads-wide 行都不被任何皮肤层吃掉')
        ctx.close()

        # ── E. 上传接口 501：明确引导到地址输入 ──
        ctx, pg = open_form(logo_ok=False, errors=errors)
        pg.set_input_files('#adLogoFile', {
            'name': 'logo.png', 'mimeType': 'image/png', 'buffer': b'\x89PNG\r\n\x1a\n' + b'0' * 64})
        pg.wait_for_timeout(400)
        s5 = form_state(pg)
        check('可改用图片地址' in s5['logoMsg'] or '粘贴' in s5['logoMsg'],
              f'E1 R2 未绑定时明确引导粘贴地址，实测 {s5["logoMsg"][:80]}')
        ctx.close()

        # ── F. 手机 390 ──
        ctx, pg = open_form(width=390, height=844, errors=errors)
        s6 = form_state(pg)
        check(s6['logo'] and s6['logo']['disp'] == 'flex' and s6['overflow'] <= 0,
              f'F1 手机 Logo 区可见且零横向溢出，实测 {s6["overflow"]}')
        check(s6['preview'] and s6['preview']['w'] <= 390, 'F2 预览框不越屏')
        pg.screenshot(path=str(PREVIEW / 'z108_ads_logo_form_phone.png'))
        IMAGES.append(str(PREVIEW / 'z108_ads_logo_form_phone.png'))
        ctx.close()
        browser.close()

    check(not errors, f'零 JS 错误，实测 {errors[:3]}')
    failed = [c['msg'] for c in CHECKS if not c['ok']]
    for m in failed:
        print('  ✗ ' + m)
    print(f'Z.108 Logo 上传表单真跑实拍：{len(CHECKS) - len(failed)} 通过，{len(failed)} 失败')
    print('图片:', *IMAGES)
    if failed:
        sys.exit(1)


main()
