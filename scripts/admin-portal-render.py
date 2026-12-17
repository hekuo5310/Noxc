#!/usr/bin/env python3
"""Z.68 · feok 后台镜像照抄 · 浏览器真跑与实拍

按 main.tsx 生产顺序拼 5 层 CSS + 10 层注入样式，/admin 页面用
buildFeokAdminPortal() 与 buildFeokNav()（location=/admin）的真实产物，
在 1440 桌面 / 1180 iPad / 390 手机断言：

  · 零横向溢出、强制黑夜、令牌是蓝（--y-mint 127 179 255）
  · 三张大数卡 / 9 个模块瓦片 / 5 张状态卡 / 三层导航分组都在
  · 无演示数字（1280/1520/NL12800）、无死链、无对方品牌
  · mountFeokAdminPortal 真源码注入后：mock 两条既有 API 填真实数字、
    点瓦片触发经典控制台 tab、点状态卡过滤表格行

输出图片到 /data/workspace/_preview/，最后一行打印 RESULT_JSON:{...}。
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
PREVIEW = Path('/data/workspace/_preview')
PREVIEW.mkdir(parents=True, exist_ok=True)
CHECKS = []
IMAGES = []


def check(cond, msg):
    CHECKS.append({'ok': bool(cond), 'msg': msg})


def load_front_module():
    import importlib.util
    spec = importlib.util.spec_from_file_location('fr', ROOT / 'scripts/feok-front-render.py')
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def built(name, expr, guard):
    code = expr
    for cmd in (['node', '--experimental-strip-types', '-e', code],
                ['npx', 'tsx', '-e', code]):
        try:
            r = subprocess.run(cmd, cwd=str(ROOT), capture_output=True, text=True, timeout=120)
            if r.returncode == 0 and guard in r.stdout:
                return r.stdout
        except Exception:
            pass
    check(False, name + ' 可由运行时导出（实拍用的是真实产物）')
    return ''


def built_admin_nav():
    return built('buildFeokNav(/admin)',
                 "globalThis.location={pathname:'/admin'};import('./src/html/feokNav.ts').then(m=>process.stdout.write(m.buildFeokNav()))",
                 'desktop-sidebar')


def built_portal():
    return built('buildFeokAdminPortal',
                 "import('./src/html/feokAdminPortalHtml.ts').then(m=>process.stdout.write(m.buildFeokAdminPortal()))",
                 'feok-admin-stage')


def built_mount_source():
    """用 Node 24 的 stripTypeScriptTypes 把真源码转成浏览器可执行 JS。"""
    code = ("const fs=require('node:fs'),m=require('node:module');"
            "let s=m.stripTypeScriptTypes(fs.readFileSync('src/app/lib/adminPortal.ts','utf8'),{mode:'strip'});"
            "s=s.replace(/export function /g,'function ');"
            "s+='\\nwindow.__mountFeokAdminPortal = mountFeokAdminPortal;';"
            "process.stdout.write(s)")
    r = subprocess.run(['node', '-e', code], cwd=str(ROOT), capture_output=True, text=True, timeout=120)
    if r.returncode != 0:
        check(False, 'adminPortal.ts 真源码可被类型剥离（' + r.stderr[:120] + '）')
        return ''
    return r.stdout


def main():
    fr = load_front_module()
    nav = built_admin_nav()
    portal = built_portal()
    mount = built_mount_source()
    if not nav or not portal or not mount:
        print('RESULT_JSON:' + json.dumps({'checks': CHECKS, 'images': IMAGES}))
        return

    # 经典控制台的 12 个 tab（与 Admin.tsx 真源码一致），供交互断言
    tabs = ('<div class="tabs">' + ''.join(
        '<button class="tab' + (' active' if t == 'pending' else '') + '" data-tab="' + t + '">' + t + '</button>'
        for t in ['pending', 'subs', 'users', 'locks', 'ips', 'emailreq', 'quotareq', 'settings', 'partner', 'backup', 'audit'])
        + '</div><div class="card"><div class="tablewrap"><table><thead id="thead"></thead>'
        + '<tbody id="tbody">'
        + '<tr><td>a</td><td><span class="badge ok">已开通</span></td></tr>'
        + '<tr><td>b</td><td><span class="badge warn">待审核</span></td></tr>'
        + '<tr><td>c</td><td><span class="badge danger">已停用</span></td></tr>'
        + '</tbody></table></div></div>')

    # 生产里 mountFeokNav 会写 data-theme="dark"，实拍补上同款属性，
    # 让 forceDarkCss / --zx-paper 的黑夜口径与线上一致。
    html = (fr.css_head().replace('<html class="page-store"', '<html data-theme="dark" class="page-store"')
            + '<body class="page-store" data-skin="doc"><div class="feok-nav-stage">'
            + '<div class="feok-nav-layer">' + nav + '</div>'
            + '<div class="feok-nav-content" data-workspace="1"><div class="page-root">'
            + '<div class="main"><div class="main-in"><div class="wrap">'
            + portal + '<h1>Noxc · 管理后台</h1>' + tabs
            + '</div></div></div></div></div></div></body></html>')
    (PREVIEW / '_admin_portal.html').write_text(html, encoding='utf-8')
    uri = (PREVIEW / '_admin_portal.html').as_uri()

    exe = ('/usr/local/bin/chromium' if Path('/usr/local/bin/chromium').exists()
           else '/usr/bin/google-chrome' if Path('/usr/bin/google-chrome').exists() else None)
    kw = {'headless': True, 'args': ['--no-sandbox', '--disable-dev-shm-usage']}
    if exe:
        kw['executable_path'] = exe
    with sync_playwright() as p:
        try:
            browser = p.chromium.launch(**kw)
        except Exception as e:
            print('chromium not available: ' + str(e)[:120], file=sys.stderr)
            print('RESULT_JSON:' + json.dumps({'checks': CHECKS, 'images': IMAGES}))
            return
        for label, w, h in [('desktop', 1440, 900), ('ipad', 1180, 820), ('mobile', 390, 844)]:
            pg = browser.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1)
            errors = []
            pg.on('pageerror', lambda e: errors.append(str(e)))
            # mock 两条既有 API：真实数字，绝不出现镜像演示值
            pg.route('**/api/admin/stats', lambda route: route.fulfill(
                status=200, content_type='application/json',
                body=json.dumps({'ok': True, 'data': {'users': 37, 'subdomains': 21, 'records': 88, 'pending': 2}})))
            pg.route('**/api/admin/subdomains', lambda route: route.fulfill(
                status=200, content_type='application/json',
                body=json.dumps({'ok': True, 'data': {'items': [
                    {'status': 'approved'}, {'status': 'approved'}, {'status': 'pending'},
                    {'status': 'suspended'}, {'status': 'rejected'}]}})))
            pg.goto(uri, wait_until='load')
            pg.add_script_tag(content=mount)
            # 等价桩：复现 legacy/admin.ts 的 .tabs .tab onclick（清 active → 加 active）。
            # 实拍只加载门户接线真源码，不跑整个后台控制器，故用同行为桩承接
            # btn.click()，验证的是「接线确实调用了经典控制台的 tab 按钮」。
            pg.evaluate('''() => {
              document.querySelectorAll('.tab').forEach((t) => {
                t.onclick = () => {
                  document.querySelectorAll('.tab').forEach((x) => x.classList.remove('active'));
                  t.classList.add('active');
                };
              });
            }''')
            pg.evaluate('() => window.__mountFeokAdminPortal(document.querySelector(".page-root"))')
            pg.wait_for_timeout(350)

            d = pg.evaluate(r'''() => {
              const cs = (el, prop) => el ? getComputedStyle(el)[prop] : '';
              const stage = document.querySelector('.feok-admin-stage');
              const metric = document.querySelector('.metric-card');
              const st = (sel) => (stage.querySelector(sel)?.textContent || '').trim();
              return {
                scroll: document.documentElement.scrollWidth, inner: window.innerWidth,
                bg: cs(document.body, 'backgroundColor'),
                scheme: cs(document.querySelector('.feok-nav-stage'), 'colorScheme'),
                mint: stage ? getComputedStyle(stage).getPropertyValue('--y-mint').trim() : '',
                stageScheme: cs(stage, 'colorScheme'),
                radius: cs(metric, 'borderRadius'),
                metrics: stage.querySelectorAll('[data-admin-metric]').length,
                tiles: stage.querySelectorAll('.admin-grid a').length,
                filters: stage.querySelectorAll('.domain-filters button').length,
                navGroups: document.querySelectorAll('.sheet-heading').length,
                adminGroups: Array.from(document.querySelectorAll('.sheet-heading')).filter(x => x.textContent.trim() === '管理后台').length,
                navTabs: document.querySelectorAll('.feok-nav-layer [data-admin-tab]').length,
                users: st('[data-admin-metric="users"]'), domains: st('[data-admin-metric="domains"]'),
                records: st('[data-admin-metric="records"]'),
                all: st('[data-admin-status="all"]'), approved: st('[data-admin-status="approved"]'),
                pending: st('[data-admin-status="pending"]'),
                crumb: !!stage.querySelector('.feok-admin-crumb'),
                classic: !!stage.querySelector('.feok-admin-classic'),
                demo: /1280|1520|NL12800/.test(stage.textContent),
                dead: Array.from(stage.querySelectorAll('a')).filter(a => /admin-[a-z-]+\.html/.test(a.getAttribute('href') || '')).length,
                brand: /乐子Domain/.test(document.body.textContent),
                portalBg: cs(stage.querySelector('.portal'), 'backgroundColor'),
              };
            }''')
            tag = '[' + label + '] '
            check(d['scroll'] <= d['inner'] + 1, tag + '零横向溢出（%s/%s）' % (d['scroll'], d['inner']))
            check(d['scheme'] == 'dark' and d['stageScheme'] == 'dark' and d['brand'] is False,
                  tag + '强制黑夜 + 品牌本站化（壳=%s / 舞台=%s / 乐子=%s）'
                  % (d['scheme'], d['stageScheme'], d['brand']))
            check('127 179 255' in (d['mint'] or ''), tag + '令牌是本站蓝不是青绿（%s）' % d['mint'])
            check(d['metrics'] == 3 and d['tiles'] == 9 and d['filters'] == 5,
                  tag + '概览三卡 / 9 瓦片 / 状态五卡（%s/%s/%s）' % (d['metrics'], d['tiles'], d['filters']))
            check(d['adminGroups'] == 2 and d['navTabs'] >= 10,
                  tag + '三层导航：桌面+抽屉各一份后台分组（%s 组 / %s tab 链接）' % (d['adminGroups'], d['navTabs']))
            check(d['crumb'] and d['classic'], tag + '面包屑 + 经典控制台分隔条都在')
            check(d['demo'] is False and d['dead'] == 0,
                  tag + '无演示数字、无死链（demo=%s / dead=%s）' % (d['demo'], d['dead']))
            check(d['users'] == '37' and d['domains'] == '21' and d['records'] == '88'
                  and d['all'] == '5' and d['approved'] == '2' and d['pending'] == '1',
                  tag + '真源码接线填的是既有 API 真实值（%s/%s/%s · 全部%s/开通%s/待审%s）'
                  % (d['users'], d['domains'], d['records'], d['all'], d['approved'], d['pending']))

            # 交互：点带 tab 的瓦片 → 经典控制台对应 tab 激活
            pg.evaluate('() => document.querySelector(".admin-grid a[data-admin-tab=\'users\']").click()')
            pg.wait_for_timeout(120)
            act = pg.evaluate('() => document.querySelector(".tabs .tab[data-tab=\'users\']").classList.contains("active")')
            check(act is True, tag + '点「用户」瓦片触发经典控制台 users tab')

            # 交互：点状态卡 → aria-pressed 同步 + 表格行过滤
            pg.evaluate('() => document.querySelector(".domain-filters [data-admin-status=\'approved\']").closest("button").click()')
            pg.wait_for_timeout(150)
            flt = pg.evaluate(r'''() => ({
              pressed: document.querySelectorAll('.domain-filters button[aria-pressed="true"]').length,
              hidden: Array.from(document.querySelectorAll('#tbody tr')).filter(t => t.hidden).length,
              shown: Array.from(document.querySelectorAll('#tbody tr')).filter(t => !t.hidden).length,
              filter: document.getElementById('tbody').getAttribute('data-admin-filter'),
            })''')
            check(flt['pressed'] == 1 and flt['filter'] == 'approved' and flt['shown'] == 1 and flt['hidden'] == 2,
                  tag + '点状态卡过滤表格行（pressed=%s / filter=%s / 显示%s 隐藏%s）'
                  % (flt['pressed'], flt['filter'], flt['shown'], flt['hidden']))
            check(not errors, tag + '零 JS 错误' + (('：' + errors[0][:100]) if errors else ''))
            out = PREVIEW / ('admin_portal_' + label + '.png')
            pg.screenshot(path=str(out), full_page=True)
            IMAGES.append(str(out))
            pg.close()
        browser.close()

    print('RESULT_JSON:' + json.dumps({'checks': CHECKS, 'images': IMAGES}))


if __name__ == '__main__':
    main()
