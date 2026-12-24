#!/usr/bin/env python3
"""Z.109/Z.110 · 交付版 WHOIS 工具页真跑实拍（单独交付的 HTML + 真 fetch + Chromium）

用单独交付的 /data/workspace/公开WHOIS查询工具.html 在 Chromium 里跑，fetch 由 route.fulfill
扮演真实 API（可计数、可改响应），验证：
  · 真发 GET 到 /api/public/whois?domain=...，渲染状态 / 字段 / 链接 / 原始 JSON
  · 空域名不发请求；HTTP 错误、非法 JSON、网络失败都有可读中文提示
  · format=text 真请求 &format=text 并展示纯文本
  · 自定义 API 地址确实连到别的 host
  · 恶意字段不注入 HTML（esc）
  · curl / 请求 URL 示例与复制按钮、手机 390 零溢出、按钮 ≥28px、零 JS 错误
出图到 /data/workspace/_preview/。无 Chromium 时静默跳过（阻断由静态回归承担）。
"""
import json
import sys
from pathlib import Path
from urllib.parse import urlparse, parse_qs

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print('playwright not available', file=sys.stderr)
    sys.exit(0)

ROOT = Path(__file__).resolve().parent.parent
HTML = Path('/data/workspace/公开WHOIS查询工具.html').read_text(encoding='utf-8')
PREVIEW = Path('/data/workspace/_preview')
PREVIEW.mkdir(parents=True, exist_ok=True)
CHECKS, IMAGES = [], []


def check(cond, msg):
    CHECKS.append({'ok': bool(cond), 'msg': msg})


DOC = {
    'api': 'noxc-public-whois-v1', 'endpoint': '/api/public/whois',
    'base': 'http://noxc.local', 'timestamp': '2026-12-23T00:00:00.000Z',
    'queriedAt': 1766448000000,
    'query': 'example.com', 'fqdn': 'example.com', 'domain': 'example.com',
    'registered': True, 'available': False,
    'statusText': '已注册', 'source': 'rdap',
    'holder': 'ab***@gmail.com', 'createdAt': '1995-08-14T04:00:00.000Z',
    'nameservers': ['a.iana-servers.net', 'b.iana-servers.net'],
    'external': True, 'externalLabel': '外部域名',
    'externalLinks': [{'name': 'ICANN Lookup', 'url': 'https://lookup.icann.org/en/lookup?name=example.com'}],
}


def make(browser, handler, width=1440, height=900, errors=None):
    ctx = browser.new_context(viewport={'width': width, 'height': height})
    pg = ctx.new_page()
    if errors is not None:
        pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.route('**/*', handler)
    return ctx, pg


def base_handler(mode='json', calls=None):
    def h(route):
        req = route.request
        u = req.url
        p = urlparse(u)
        if calls is not None and '/api/' in p.path:
            calls.append({'url': u, 'path': p.path, 'query': parse_qs(p.query), 'method': req.method})
        if p.path.endswith('/whois-api.html') or p.path in ('/', ''):
            return route.fulfill(status=200, content_type='text/html; charset=utf-8', body=HTML)
        if '/favicon' in p.path:
            return route.fulfill(status=404, body='')
        if '/api/' not in p.path:
            return route.fulfill(status=200, content_type='text/html; charset=utf-8', body=HTML)
        if mode == 'http_error':
            return route.fulfill(status=502, content_type='application/json',
                                 body=json.dumps({'error': '上游注册局暂不可用', 'message': '上游注册局暂不可用'}))
        if mode == 'bad_json':
            return route.fulfill(status=200, content_type='text/html', body='<html>not json</html>')
        if mode == 'network':
            return route.abort('failed')
        if mode == 'text' or 'format=text' in p.query:
            return route.fulfill(status=200, content_type='text/plain; charset=utf-8',
                                 body='% Noxc Public WHOIS API v1\nDomain Name: example.com\nStatus: 已注册\n')
        if mode == 'xss':
            d = dict(DOC)
            d['statusText'] = '<img src=x onerror=window.__PWNED=1>'
            d['externalLinks'] = [{'name': 'evil', 'url': 'javascript:alert(1)'}]
            return route.fulfill(status=200, content_type='application/json', body=json.dumps(d))
        return route.fulfill(status=200, content_type='application/json', body=json.dumps(DOC))
    return h


def state(pg):
    return pg.evaluate("""() => {
      const q=(s)=>document.querySelector(s);
      const rect=(e)=>{if(!e)return null;const r=e.getBoundingClientRect();
        return {w:Math.round(r.width),h:Math.round(r.height)};};
      return {
        resultShown:q('#result')?getComputedStyle(q('#result')).display!=='none':false,
        state:q('#state')?.textContent||'', stateCls:q('#state')?.className||'',
        fields:[...document.querySelectorAll('#fields .item')].map(e=>e.innerText),
        links:[...document.querySelectorAll('#links a')].map(a=>({t:a.textContent,h:a.getAttribute('href')})),
        raw:q('#raw')?.textContent||'',
        err:q('#errbox')?.hidden?'':(q('#errbox')?.textContent||''),
        statusLine:q('#statusLine')?.textContent||'',
        curl:q('#curl')?.textContent||'',
        goDisabled:q('#go')?.disabled,
        go:rect(q('#go')), sample:rect(q('#sample')),
        pwned:!!window.__PWNED,
        injected:!!document.querySelector('#fields img, #links img'),
        overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,
      };
    }""")


def main():
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path='/usr/local/bin/chromium', args=['--no-sandbox'])

        # ── A. 正常 JSON：真发请求并渲染 ──
        calls = []
        ctx, pg = make(browser, base_handler('json', calls), errors=errors)
        pg.goto('http://noxc.local/whois-api.html')
        pg.wait_for_timeout(200)
        pg.fill('#domain', 'example.com')
        pg.click('#go')
        pg.wait_for_timeout(400)
        s = state(pg)
        check(len(calls) == 1 and calls[0]['method'] == 'GET' and
              calls[0]['path'] == '/api/public/whois' and
              calls[0]['query'].get('domain') == ['example.com'],
              f'A1 真发 GET /api/public/whois?domain=…，实测 {calls[:1]}')
        check(s['resultShown'] and '已注册' in s['state'] and 'ok' in s['stateCls'],
              f'A2 结果区展开且状态徽章正确，实测 {s["state"]} / {s["stateCls"]}')
        check(any('example.com' in f for f in s['fields']) and
              any('rdap' in f for f in s['fields']) and
              any('ab***@gmail.com' in f for f in s['fields']),
              f'A3 字段卡渲染真实域名 / 来源 / 脱敏持有人，实测 {s["fields"][:4]}')
        check(len(s['links']) == 1 and s['links'][0]['h'].startswith('https://lookup.icann.org'),
              'A4 外部链接按安全 URL 渲染')
        check('"registered": true' in s['raw'] and 'noxc-public-whois-v1' in s['raw'],
              'A5 原始 JSON 完整展示')
        check('curl -i' in s['curl'] and 'domain=example.com' in s['curl'],
              'A6 curl 示例随域名同步更新')
        check(s['statusLine'] == 'HTTP 200' and s['goDisabled'] is False,
              'A7 状态行显示 HTTP 200，按钮恢复可点')
        check(s['overflow'] <= 0 and s['go']['h'] >= 28 and s['sample']['h'] >= 28,
              'A8 桌面零横向溢出、按钮 ≥28px')
        pg.screenshot(path=str(PREVIEW / 'z109_whois_api_tool_desktop.png'))
        IMAGES.append(str(PREVIEW / 'z109_whois_api_tool_desktop.png'))

        # ── B. 空域名不发请求 ──
        calls.clear()
        pg.fill('#domain', '')
        pg.click('#go')
        pg.wait_for_timeout(250)
        s2 = state(pg)
        check(len(calls) == 0, f'B1 空域名不发请求，实测 {len(calls)} 次')
        check('请先填写' in s2['err'], f'B2 给出可读中文提示，实测 {s2["err"][:60]}')
        ctx.close()

        # ── C. HTTP 错误态 ──
        ctx, pg = make(browser, base_handler('http_error'), errors=errors)
        pg.goto('http://noxc.local/whois-api.html')
        pg.fill('#domain', 'example.com')
        pg.click('#go')
        pg.wait_for_timeout(300)
        s3 = state(pg)
        check('上游注册局暂不可用' in s3['err'] and '查询异常' in s3['state'],
              'C1 502 + 标准 error 形状给出真实原因（状态标「查询异常」而非笼统请求失败）')
        ctx.close()

        # ── D. 非法 JSON / 网络失败 ──
        ctx, pg = make(browser, base_handler('bad_json'), errors=errors)
        pg.goto('http://noxc.local/whois-api.html')
        pg.fill('#domain', 'example.com')
        pg.click('#go')
        pg.wait_for_timeout(300)
        check('不是合法 JSON' in state(pg)['err'], 'D1 响应非 JSON 时明确提示检查 API 地址')
        ctx.close()
        ctx, pg = make(browser, base_handler('network'), errors=errors)
        pg.goto('http://noxc.local/whois-api.html')
        pg.fill('#domain', 'example.com')
        pg.click('#go')
        pg.wait_for_timeout(300)
        check('网络请求失败' in state(pg)['err'], 'D2 网络失败给出中文排障提示')
        ctx.close()

        # ── E. format=text ──
        calls = []
        ctx, pg = make(browser, base_handler('json', calls), errors=errors)
        pg.goto('http://noxc.local/whois-api.html')
        pg.fill('#domain', 'example.com')
        pg.select_option('#fmt', 'text')
        pg.click('#go')
        pg.wait_for_timeout(300)
        s5 = state(pg)
        check(calls and calls[0]['query'].get('format') == ['text'],
              f'E1 真请求 &format=text，实测 {calls[:1]}')
        check('Noxc Public WHOIS API v1' in s5['raw'] and 'Domain Name: example.com' in s5['raw'],
              'E2 纯文本原样展示，不二次解析编字段')
        check('纯文本 WHOIS' in s5['state'], 'E3 状态徽章标明纯文本模式')
        ctx.close()

        # ── F. 自定义 API 地址真的连到别的 host ──
        calls = []
        ctx, pg = make(browser, base_handler('json', calls), errors=errors)
        pg.goto('http://noxc.local/whois-api.html')
        pg.fill('#apiBase', 'https://other.example/api/public/whois')
        pg.fill('#domain', 'foo.bar')
        pg.click('#go')
        pg.wait_for_timeout(300)
        check(calls and calls[0]['url'].startswith('https://other.example/api/public/whois') and
              calls[0]['query'].get('domain') == ['foo.bar'],
              f'F1 自定义地址真连到别的 host，实测 {calls[:1]}')
        check('other.example' in state(pg)['curl'], 'F2 curl 示例同步用新地址')
        ctx.close()

        # ── G. 恶意字段不注入 HTML ──
        ctx, pg = make(browser, base_handler('xss'), errors=errors)
        pg.goto('http://noxc.local/whois-api.html')
        pg.fill('#domain', 'example.com')
        pg.click('#go')
        pg.wait_for_timeout(300)
        s7 = state(pg)
        check(not s7['pwned'] and not s7['injected'], 'G1 esc 转义：标题里的 img 标签不执行')
        check(s7['links'] == [], 'G2 javascript: 链接被拒，不渲染可点元素')
        ctx.close()

        # ── H. 查询串预填自动发起 ──
        calls = []
        ctx, pg = make(browser, base_handler('json', calls), errors=errors)
        pg.goto('http://noxc.local/whois-api.html?domain=preset.com')
        pg.wait_for_timeout(350)
        check(calls and calls[0]['query'].get('domain') == ['preset.com'],
              'H1 ?domain= 预填自动真发一次查询')
        ctx.close()

        # ── I. 手机 390 ──
        ctx, pg = make(browser, base_handler('json'), width=390, height=844, errors=errors)
        pg.goto('http://noxc.local/whois-api.html')
        pg.fill('#domain', 'example.com')
        pg.click('#go')
        pg.wait_for_timeout(350)
        s9 = state(pg)
        check(s9['resultShown'] and s9['overflow'] <= 0,
              f'I1 手机结果展开且零横向溢出，实测 {s9["overflow"]}')
        check(s9['go']['h'] >= 28, 'I2 手机按钮 ≥28px')
        pg.screenshot(path=str(PREVIEW / 'z109_whois_api_tool_phone.png'))
        IMAGES.append(str(PREVIEW / 'z109_whois_api_tool_phone.png'))
        ctx.close()
        browser.close()

    check(not errors, f'零 JS 错误，实测 {errors[:3]}')
    failed = [c['msg'] for c in CHECKS if not c['ok']]
    for m in failed:
        print('  ✗ ' + m)
    print(f'Z.109 WHOIS API 工具页真跑实拍：{len(CHECKS) - len(failed)} 通过，{len(failed)} 失败')
    print('图片:', *IMAGES)
    if failed:
        sys.exit(1)


main()
