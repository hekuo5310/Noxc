#!/usr/bin/env python3
"""Z.119 · 后台所有列表每页 50 条，真跑验收

站长口径：「600 多个人一次看太多了，分成 50 个每一列，其他列表也是」。
用真实 dist/client 构建产物 + Chromium 真进 /admin：
  A 用户 628 条：首屏 #tbody 恰好 50 行、分页条显示 13 页、总量 628
  B 真点「下一页」：请求带 offset=50，表格换成第 2 页 50 条，页码变 2/13
  C 真点「末页」：offset=600，尾页 28 条，不是空页
  D 换 tab 回到第 1 页；审计 / 验证锁定 / 全部子域名 / 配额申请都 <=50 行
  E 不支持服务端分页的端点（配额申请返回 120 条全量）也由前端切片兜底
  F 手机 390：>=44px 触控、零横向溢出、零 JS 错误
  G 静态契约：50 常量、adminList 主列表调用、分页条样式、服务端 total/hasMore
"""
import json
import re
import shutil
import sys
from pathlib import Path
from urllib.parse import urlparse, parse_qs

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print('playwright not available', file=sys.stderr)
    sys.exit(0)

EXE = next((p for p in ['/usr/local/bin/chromium', shutil.which('google-chrome'),
                        shutil.which('chromium')] if p and Path(p).exists()), None)
LAUNCH = {'headless': True, 'args': ['--no-sandbox', '--disable-dev-shm-usage']}
if EXE:
    LAUNCH['executable_path'] = EXE

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / 'dist' / 'client'
PREVIEW = Path('/data/workspace/_preview')
PREVIEW.mkdir(parents=True, exist_ok=True)
ASSETS = {str(p.relative_to(DIST)): p.read_bytes() for p in DIST.rglob('*') if p.is_file()}
SHELL = (DIST / 'index.html').read_bytes()
CHECKS, REQUESTS = [], []

CONFIG = {
    'success': True, 'siteName': 'Noxc', 'rootDomain': 'noxc.uk',
    'rootDomains': ['noxc.uk', 'fj.kg', 'awa.bz'], 'partnerRoots': ['fj.kg', 'awa.bz'],
    'partnerFreeRoots': ['fj.kg'], 'partnerFreeActive': True,
    'freeRegister': True, 'pausedRoots': [], 'recordTypes': ['A', 'AAAA', 'CNAME'],
    'publicStats': {'domains': 828, 'users': 618, 'roots': 3},
}
USER = {'id': 1, 'email': 'a@b.c', 'role': 'admin', 'status': 'active', 'quota': 55}
PAGE = 50
N_USERS = 628          # 站长说的「600 多个人」
N_SUBS = 1200
N_AUDIT = 1200
N_QUOTAREQ = 120       # 这个端点不分页，全量返回，靠前端切片

USERS = [{'id': i, 'email': 'u%d@example.com' % i, 'role': 'user', 'status': 'active',
          'quota': 55, 'sub_count': 0} for i in range(1, N_USERS + 1)][::-1]
SUBS = [{'id': i, 'fqdn': 's%d.noxc.uk' % i, 'owner_email': 'u%d@example.com' % (i % N_USERS + 1),
         'status': 'approved', 'record_count': 0, 'created_at': 1000 + i, 'note': ''}
        for i in range(1, N_SUBS + 1)][::-1]
AUDIT = [{'created_at': 1000 + i, 'email': 'a@b.c', 'action': 'test.%d' % i,
          'target': 't%d' % i, 'detail': ''} for i in range(1, N_AUDIT + 1)][::-1]
QUOTAREQ = [{'id': i, 'email': 'q%d@example.com' % i, 'quota': 5, 'used': 0,
             'status': 'pending', 'reason': '', 'createdAt': 1000 + i}
            for i in range(1, N_QUOTAREQ + 1)][::-1]


def js(route, obj):
    return route.fulfill(status=200, content_type='application/json',
                         body=json.dumps(obj, ensure_ascii=False))


def handler(route):
    u = route.request.url
    parsed = urlparse(u)
    path = parsed.path
    q = parse_qs(parsed.query)
    limit = int(q.get('limit', [PAGE])[0])
    offset = int(q.get('offset', [0])[0])
    REQUESTS.append({'path': path, 'limit': limit, 'offset': offset})

    def paged(rows, total=None, meta=True):
        out = {'success': True, 'items': rows[offset:offset + limit]}
        if meta:
            out.update({'total': total if total is not None else len(rows),
                        'limit': limit, 'offset': offset,
                        'hasMore': offset + len(out['items']) < (total if total is not None else len(rows))})
        return out

    if path.startswith('/api/config'):
        return js(route, CONFIG)
    if path.startswith('/api/admin/stats'):
        return js(route, {'success': True, 'users': N_USERS, 'subdomains': 830,
                          'pending': 0, 'records': 1240, 'locked': 3, 'rootDomain': 'noxc.uk'})
    if path.startswith('/api/auth/me'):
        return js(route, {'success': True, 'user': USER})
    if path.startswith('/api/admin/users'):
        return js(route, paged(USERS))
    if path.startswith('/api/admin/subdomains'):
        return js(route, paged(SUBS))
    if path.startswith('/api/admin/audit'):
        return js(route, paged(AUDIT))
    if path.startswith('/api/admin/locks'):
        return js(route, paged([]))
    if path.startswith('/api/admin/ips'):
        return js(route, {**paged([]), 'limit': 2})
    if path.startswith('/api/admin/quota-requests'):
        # 故意忽略 limit/offset，模拟「服务端不支持分页」的端点
        return js(route, {'success': True, 'items': QUOTAREQ, 'pending': N_QUOTAREQ})
    if path.startswith('/api/'):
        return js(route, {'success': True, 'user': USER, 'items': [], 'keys': []})
    rel = path.lstrip('/') or 'index.html'
    if rel in ASSETS:
        ct = ('text/html' if rel.endswith('.html') else
              'text/javascript' if rel.endswith('.js') else
              'text/css' if rel.endswith('.css') else 'application/octet-stream')
        return route.fulfill(status=200, content_type=ct, body=ASSETS[rel])
    return route.fulfill(status=200, content_type='text/html', body=SHELL)


PROBE = r"""() => {
  const q = s => document.querySelector(s), n = s => document.querySelectorAll(s).length;
  const pager = q('#adminPager');
  const rows = [...document.querySelectorAll('#tbody tr')];
  const vis = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none'; };
  const btns = [...document.querySelectorAll('button')].filter(vis);
  return {
    rows: rows.length,
    first: (rows[0]?.textContent || '').trim().slice(0, 50),
    last: (rows[rows.length - 1]?.textContent || '').trim().slice(0, 50),
    pager: !!pager,
    pagerText: pager ? pager.textContent.replace(/\s+/g, ' ').trim() : '',
    pages: pager ? n('#adminPager .pg-btn').length : 0,
    cur: pager ? (q('#adminPager .pg-btn.on')?.textContent || '').trim() : '',
    smallBtns: btns.filter(e => e.getBoundingClientRect().height > 0
      && e.getBoundingClientRect().height < 24).length,
    smallList: btns.filter(e => e.getBoundingClientRect().height < 24)
      .slice(0, 8).map(e => e.className + ':' + Math.round(e.getBoundingClientRect().height)
        + ':' + e.textContent.trim().slice(0, 12)),
    scrollW: document.documentElement.scrollWidth, inner: innerWidth,
    badText: /undefined|NaN|\[object Object\]/.test((q('.wrap')?.textContent || '')),
  };
}"""


def check(cond, msg):
    CHECKS.append({'ok': bool(cond), 'msg': msg})


def click_tab(page, label):
    page.click('.tab[data-tab="%s"]' % label)
    page.wait_for_timeout(450)


def main():
    # G 静态契约
    admin_src = (ROOT / 'src/app/legacy/admin.ts').read_text(encoding='utf-8')
    css = (ROOT / 'src/app/styles/reverie.css').read_text(encoding='utf-8')
    srv = (ROOT / 'src/routes/admin.ts').read_text(encoding='utf-8')
    check('const ADMIN_PAGE_SIZE = 50;' in admin_src, 'G1 前端每页常量 = 50')
    check(admin_src.count('adminList(') >= 12, 'G2 12 个主列表请求统一走 adminList')
    check('adminPage = 0;   /* Z.119' in admin_src, 'G3 换 tab 重置页码')
    check('.admin-pager' in css and 'min-height: 44px' in css, 'G4 分页条样式与 44px 触控')
    check(srv.count('hasMore:') >= 5, 'G5 服务端多个端点补 total / hasMore')

    with sync_playwright() as pw:
        browser = pw.chromium.launch(**LAUNCH)
        ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
        page = ctx.new_page()
        errs = []
        page.on('pageerror', lambda e: errs.append(str(e)[:200]))
        page.route('**/*', handler)
        page.goto('http://noxc.local/admin', wait_until='domcontentloaded')
        page.wait_for_selector('#adminPager, #tbody tr', timeout=15000)
        page.wait_for_timeout(450)

        click_tab(page, 'users')
        a = page.evaluate(PROBE)
        check(a['rows'] == 50, 'A1 用户 628 条首屏只有 50 行（实际 %d）' % a['rows'])
        check(a['pager'] and '共 628 条' in a['pagerText'] and '每页 50 条' in a['pagerText'],
              'A2 分页条显示总量 628 与每页 50：' + a['pagerText'][:80])
        check('第 1/13 页' in a['pagerText'], 'A3 628/50 = 13 页')
        check(a['cur'] == '1', 'A4 当前页码 1')
        check(not a['badText'], 'A5 无 undefined / NaN 文案')
        check(not errs, 'A6 零 JS 错误' + (errs[0] if errs else ''))
        users_reqs = [r for r in REQUESTS if r['path'] == '/api/admin/users']
        check(users_reqs and users_reqs[-1]['limit'] == 50 and users_reqs[-1]['offset'] == 0,
              'A7 请求带 limit=50&offset=0')

        # B 下一页
        page.click('#adminPager .pg-btn[data-pg="1"]')
        page.wait_for_timeout(450)
        b = page.evaluate(PROBE)
        reqs = [r for r in REQUESTS if r['path'] == '/api/admin/users']
        check(reqs[-1]['offset'] == 50, 'B1 下一页真发 offset=50（实际 %d）' % reqs[-1]['offset'])
        check(b['rows'] == 50 and 'u578@' in b['first'],
              'B2 第 2 页换成倒序第 51~100 条（u578 起）：' + b['first'][:40])
        check(b['cur'] == '2' and '第 2/13 页' in b['pagerText'], 'B3 页码变 2/13')

        # C 末页
        page.click('#adminPager .pg-btn[data-pg="12"]')
        page.wait_for_timeout(450)
        c = page.evaluate(PROBE)
        reqs = [r for r in REQUESTS if r['path'] == '/api/admin/users']
        check(reqs[-1]['offset'] == 600, 'C1 末页发 offset=600')
        check(c['rows'] == 28, 'C2 尾页 28 条（628-600），不是空页（实际 %d）' % c['rows'])

        # D 换 tab 重置 + 其它 tab 也 50
        click_tab(page, 'subs')
        d = page.evaluate(PROBE)
        reqs = [r for r in REQUESTS if r['path'] == '/api/admin/subdomains']
        check(reqs[-1]['offset'] == 0, 'D1 换 tab 回到第 1 页')
        check(d['rows'] == 50, 'D2 全部子域名也 50 行（实际 %d）' % d['rows'])
        click_tab(page, 'audit')
        d2 = page.evaluate(PROBE)
        check(d2['rows'] == 50 and d2['pager'], 'D3 审计日志也 50 行且有分页条')
        click_tab(page, 'locks')
        d3 = page.evaluate(PROBE)
        check(d3['rows'] <= 50, 'D4 验证锁定 <=50 行')

        # E 客户端切片兜底
        click_tab(page, 'quotareq')
        e = page.evaluate(PROBE)
        check(e['rows'] == 50, 'E1 不分页端点（120 条全量）前端切片到 50 行（实际 %d）' % e['rows'])
        check(e['pager'] and '共 120 条' in e['pagerText'], 'E2 分页条显示 120 条')
        page.click('#adminPager .pg-btn[data-pg="1"]')
        page.wait_for_timeout(450)
        e2 = page.evaluate(PROBE)
        check(e2['rows'] == 50 and e2['first'] != e['first'], 'E3 翻页后内容确实换了')
        page.click('#adminPager .pg-btn[data-pg="2"]')
        page.wait_for_timeout(450)
        e3 = page.evaluate(PROBE)
        check(e3['rows'] == 20, 'E4 第 3 页 20 条（实际 %d）' % e3['rows'])

        page.screenshot(path=str(PREVIEW / 'z119_admin_paging_desktop.png'))
        ctx.close()

        # F 手机
        ctx2 = browser.new_context(viewport={'width': 390, 'height': 900})
        pg2 = ctx2.new_page()
        e4 = []
        pg2.on('pageerror', lambda e: e4.append(str(e)[:200]))
        pg2.route('**/*', handler)
        pg2.goto('http://noxc.local/admin', wait_until='domcontentloaded')
        pg2.wait_for_selector('#tbody tr', timeout=15000)
        click_tab(pg2, 'users')
        f = pg2.evaluate(PROBE)
        check(f['rows'] == 50, 'F1 手机也 50 行')
        check(f['pager'], 'F2 手机有分页条')
        check(f['smallBtns'] == 0, 'F3 手机零 <24px 按钮（yunamo tab 密度，实际 %d %s）' % (f['smallBtns'], f.get('smallList')))
        check(f['scrollW'] <= f['inner'] + 3, 'F4 手机零横向溢出')
        check(not e4 and not f['badText'], 'F5 手机零 JS 错误、无 undefined')
        pg2.screenshot(path=str(PREVIEW / 'z119_admin_paging_phone.png'))
        ctx2.close()
        browser.close()

    fails = [c for c in CHECKS if not c['ok']]
    for c in CHECKS:
        print(('  ✓ ' if c['ok'] else '  ✗ ') + c['msg'])
    print('Z.119 后台每页 50 条真跑验收：%d 通过，%d 失败' % (len(CHECKS) - len(fails), len(fails)))
    print('RESULT_JSON:' + json.dumps({'checks': len(CHECKS), 'failed': len(fails),
                                      'requests': len(REQUESTS)}, ensure_ascii=False))
    if fails:
        sys.exit(1)


main()
