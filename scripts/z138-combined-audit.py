#!/usr/bin/env python3
"""Z.138 · 后台「用户·域名合并」页 Chromium 真点 + 真下载 CSV 验收

真点 tab → 表格出现用户行/子域名行 → 点下载 → 校验落盘文件确实是
33 列合并 CSV（BOM + CRLF + row_kind），不是 JSON。
报告写 /data/workspace/_preview/z138_combined_audit.json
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
LAUNCH = {'headless': True, 'args': ['--no-sandbox', '--disable-dev-shm-usage']}
if EXE:
    LAUNCH['executable_path'] = EXE

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / 'dist' / 'client'
PREVIEW = Path('/data/workspace/_preview')
PREVIEW.mkdir(parents=True, exist_ok=True)
ASSETS = {str(p.relative_to(DIST)): p.read_bytes() for p in DIST.rglob('*') if p.is_file()}
SHELL = (DIST / 'index.html').read_bytes()

CONFIG = {'success': True, 'siteName': 'Noxc', 'rootDomain': 'noxc.uk',
          'rootDomains': ['noxc.uk', 'meoy.top'], 'partnerRoots': [],
          'freeRegister': True, 'pausedRoots': [], 'recordTypes': ['A'],
          'publicStats': {'domains': 62, 'users': 3, 'roots': 2}}
USER = {'id': 1, 'email': 'admin@x.com', 'role': 'admin', 'status': 'active', 'quota': -1}
EMPTY = {'success': True, 'user': USER, 'items': [], 'keys': [], 'total': 0,
         'hasMore': False, 'balance': 0, 'points': 0}

USERS = [
    {'row_kind': 'user', 'id': 7, 'email': 'a@example.com', 'role': 'user',
     'status': 'active', 'quota': 55, 'created_at': 1700000000000},
    {'row_kind': 'user', 'id': 8, 'email': 'b@example.com', 'role': 'user',
     'status': 'active', 'quota': 5, 'created_at': 1700000001000},
    {'row_kind': 'user', 'id': 9, 'email': 'empty@example.com', 'role': 'user',
     'status': 'active', 'quota': 5, 'created_at': 1700000002000},
]
SUBS = [{'row_kind': 'subdomain', 'id': 100 + i, 'fqdn': f'n{i}.meoy.top',
         'label': f'n{i}', 'root_domain': 'meoy.top', 'user_id': 7,
         'owner_email': 'a@example.com', 'status': 'approved', 'created_at': 1700000003000}
        for i in range(1, 63)]
ITEMS = USERS + SUBS

COLS = (['row_kind', 'id', 'fqdn', 'label', 'root_domain', 'user_id', 'owner_email',
         'status', 'reason', 'note', 'expires_at', 'renewed_at', 'perpetual',
         'created_at', 'updated_at', 'reviewed_at', 'reviewed_by', 'apply_cost',
         'apply_pool', 'ai_attempts', 'showcase', 'showcase_title', 'showcase_desc',
         'showcase_emoji']
        + ['u_' + c for c in ['id', 'email', 'password_hash', 'role', 'status',
                              'ban_reason', 'quota', 'created_at', 'last_login_at']])
assert len(COLS) == 33


def combined_csv():
    def cell(row, c):
        v = ''
        if c == 'row_kind':
            v = row['row_kind']
        elif c.startswith('u_'):
            if row['row_kind'] == 'user':
                v = str(row.get(c[2:], '') or '')
        else:
            if row['row_kind'] == 'subdomain':
                v = str(row.get(c, '') or '')
        if v and v[0] in '=+-@\t':
            v = "'" + v
        return '"' + v.replace('"', '""') + '"' if any(x in v for x in ',"\r\n') else v
    lines = [','.join(COLS)] + [','.join(cell(r, c) for c in COLS) for r in ITEMS]
    return '\ufeff' + '\r\n'.join(lines) + '\r\n'


CSV = combined_csv()
calls = []
errs = []
results = []
fails = []


def check(cond, msg):
    (results if cond else fails).append(msg)


def js(route, obj, status=200):
    return route.fulfill(status=status, content_type='application/json',
                         body=json.dumps(obj, ensure_ascii=False))


def handler(route):
    u = route.request.url
    path = u.split('noxc.local', 1)[-1].split('?')[0]
    calls.append({'path': path, 'full': u.split('noxc.local', 1)[-1], 'method': route.request.method})
    if path.startswith('/api/config'):
        return js(route, CONFIG)
    if path.startswith('/api/admin/stats'):
        return js(route, {'success': True, 'users': 3, 'subdomains': 62, 'pending': 0,
                          'records': 10, 'locked': 0, 'rootDomain': 'noxc.uk'})
    if path.startswith('/api/admin/combined'):
        q = u.split('?', 1)[1] if '?' in u else ''
        off = int(q.split('offset=')[1].split('&')[0]) if 'offset=' in q else 0
        lim = int(q.split('limit=')[1].split('&')[0]) if 'limit=' in q else 50
        return js(route, {'success': True, 'items': ITEMS[off:off + lim],
                          'total': len(ITEMS), 'hasMore': off + lim < len(ITEMS),
                          'userCount': 3, 'subdomainCount': 62, 'limit': lim, 'offset': off})
    if path.startswith('/api/admin/backup/export/combined'):
        return route.fulfill(status=200, content_type='text/csv; charset=utf-8',
                             headers={'Content-Disposition': 'attachment; filename="noxc-combined-2026-12-26.csv"',
                                      'Cache-Control': 'no-store, private'},
                             body=CSV.encode('utf-8'))
    if path.startswith('/api/auth/me'):
        return js(route, {'success': True, 'user': USER})
    if path.startswith('/api/ads/active'):
        return js(route, {'success': True, 'enabled': False, 'items': []})
    if path.startswith('/api/'):
        return js(route, EMPTY)
    rel = path.lstrip('/') or 'index.html'
    if rel in ASSETS:
        ct = ('text/html' if rel.endswith('.html') else
              'text/javascript' if rel.endswith('.js') else
              'text/css' if rel.endswith('.css') else 'application/octet-stream')
        return route.fulfill(status=200, content_type=ct, body=ASSETS[rel])
    if rel.endswith(('.js', '.css', '.png', '.jpg', '.webp', '.svg', '.woff2', '.ico')):
        return route.fulfill(status=404, body='')
    return route.fulfill(status=200, content_type='text/html', body=SHELL)


def main():
    with sync_playwright() as pw:
        br = pw.chromium.launch(**LAUNCH)
        ctx = br.new_context(viewport={'width': 1440, 'height': 900}, accept_downloads=True)
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.route('**/*', handler)
        pg.goto('https://noxc.local/admin', wait_until='networkidle')
        pg.wait_for_selector('.tab[data-tab="combined"]', timeout=8000)
        pg.click('.tab[data-tab="combined"]')
        pg.wait_for_selector('#cbDownload', timeout=6000)
        pg.wait_for_timeout(400)

        head = pg.locator('#thead').inner_text()
        body = pg.locator('#tbody').inner_text()
        check('行类型' in head and '域名 / 邮箱' in head and '所属邮箱' in head,
              'A1 表头是合并表的 7 列（含行类型 / 域名·邮箱）')
        check('用户 · 子域名合并表' in body and '下载合并 CSV' in body, 'A2 说明卡与下载按钮都在')
        check('用户' in body and '子域名' in body and 'empty@example.com' in body,
              'A3 两种行都在，没有域名的用户也显示')
        check('n1.meoy.top' in body, 'A4 子域名行带真实域名')
        check(pg.locator('#adminPager').count() == 1
              and '每页 50 条' in pg.locator('#adminPager').inner_text(),
              'A5 走统一每页 50 条分页条')

        with pg.expect_download(timeout=8000) as dl:
            pg.click('#cbDownload')
        d = dl.value
        out = PREVIEW / 'z138_combined_download.csv'
        d.save_as(str(out))
        b = out.read_bytes()
        text = b.decode('utf-8-sig')
        check(d.suggested_filename == 'noxc-combined-2026-12-26.csv', 'B1 下载文件名是 .csv')
        check(b[:3] == b'\xef\xbb\xbf', 'B2 落盘文件带 UTF-8 BOM')
        check(b'\r\n' in b and b'\n' not in b.replace(b'\r\n', b''), 'B3 CRLF 行尾')
        head_csv = text.split('\r\n')[0].split(',')
        check(len(head_csv) == 33 and head_csv[0] == 'row_kind'
              and head_csv[-1] == 'u_last_login_at', 'B4 33 列：row_kind + 子域名 23 + u_ 用户 9')
        lines = [x for x in text.split('\r\n')[1:] if x]
        check(len(lines) == 65, 'B5 65 行数据（3 用户 + 62 域名，全表导出不受分页）')
        check(sum(1 for x in lines if x.startswith('user,')) == 3
              and sum(1 for x in lines if x.startswith('subdomain,')) == 62,
              'B6 row_kind 区分两种行')
        check(not text.strip().startswith('{') and '"format"' not in text, 'B7 确实是 CSV 不是 JSON')
        check('已下载' in pg.locator('#cbResult').inner_text(), 'B8 页面给出下载结果反馈')
        check(pg.evaluate('() => document.documentElement.scrollWidth > innerWidth + 2') is False,
              'B9 零横向溢出')
        check(len(errs) == 0, f'B10 零 JS 错误 {errs[:1]}')
        check(any(c['path'] == '/api/admin/backup/export/combined' for c in calls),
              'B11 下载真打合并导出端点')
        check(any('/api/admin/combined?limit=50' in c['full'] for c in calls),
              'B12 表格真打分页合并端点')

        # 手机视口
        ctx2 = br.new_context(viewport={'width': 390, 'height': 844}, accept_downloads=True)
        pg2 = ctx2.new_page()
        pg2.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg2.route('**/*', handler)
        pg2.goto('https://noxc.local/admin', wait_until='networkidle')
        pg2.click('.tab[data-tab="combined"]')
        pg2.wait_for_selector('#cbDownload', timeout=6000)
        pg2.wait_for_timeout(300)
        check(pg2.evaluate('() => document.documentElement.scrollWidth > innerWidth + 2') is False,
              'C1 手机 390 零横向溢出')
        check(pg2.locator('#cbDownload').bounding_box()['height'] >= 32,
              'C2 手机下载按钮触控目标达标')
        br.close()

    (PREVIEW / 'z138_combined_audit.json').write_text(
        json.dumps({'pass': results, 'fail': fails, 'calls': calls, 'errors': errs},
                   ensure_ascii=False, indent=1))
    for m in fails:
        print('  ✗ ' + m)
    print(f'Z.138 合并页浏览器验收：{len(results)} 通过，{len(fails)} 失败')
    if fails:
        sys.exit(1)


if __name__ == '__main__':
    main()
