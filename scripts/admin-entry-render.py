#!/usr/bin/env python3
"""Z.69 · 后台入口可达性 · 真实工作区页浏览器实拍

Z.68 的实拍脚本把 globalThis.location 伪造成 /admin，只验证了后台页自己
内部的门户；站长在 dashboard / 首页侧栏根本看不到「管理后台」入口，于是
「甚至找不到后台」。这里改成从**真实工作区页**出发：

  · buildFeokNav() 在 /dashboard 路径的真实产物 + mountFeokNav 真源码
  · 未登录 / 普通用户 / 管理员三种登录态的显隐
  · 管理员点击侧栏入口，核对 href=/admin 真的可达
  · 再加载 /admin 路径产物，核对 16 项三层导航展开
  · iPad 1180 横屏（与站长实机一致）出两张实拍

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


def built_nav(pathname):
    """真实调用 buildFeokNav()，只替换 location.pathname，不伪造其它环境。"""
    code = ("globalThis.location={pathname:'%s'};"
            "import('./src/html/feokNav.ts').then(m=>process.stdout.write(m.buildFeokNav()))" % pathname)
    for cmd in (['node', '--experimental-strip-types', '-e', code],
                ['npx', 'tsx', '-e', code]):
        try:
            r = subprocess.run(cmd, cwd=str(ROOT), capture_output=True, text=True, timeout=120)
            if r.returncode == 0 and 'desktop-sidebar' in r.stdout:
                return r.stdout
        except Exception:
            pass
    check(False, 'buildFeokNav(%s) 真实产物可导出' % pathname)
    return ''


def built_mount_source():
    """真源码类型剥离后注入浏览器；mountFeokNav 不依赖外部 import，删掉即可。"""
    code = ("const fs=require('node:fs'),m=require('node:module');"
            "let s=m.stripTypeScriptTypes(fs.readFileSync('src/html/feokNav.ts','utf8'),{mode:'strip'});"
            "s=s.replace(/^import .*?;\\s*$/gm,'');"
            "s=s.replace(/export (function|const) /g,'$1 ');"
            "s+='\\nwindow.__mountFeokNav = mountFeokNav;';"
            "process.stdout.write(s)")
    r = subprocess.run(['node', '-e', code], cwd=str(ROOT), capture_output=True, text=True, timeout=120)
    if r.returncode != 0:
        check(False, 'feokNav.ts 真源码可类型剥离（' + r.stderr[:120] + '）')
        return ''
    return r.stdout


def main():
    fr = load_front_module()
    dash_nav = built_nav('/dashboard')
    admin_nav = built_nav('/admin')
    mount = built_mount_source()
    if not dash_nav or not admin_nav or not mount:
        print('RESULT_JSON:' + json.dumps({'checks': CHECKS, 'images': IMAGES}))
        return

    head = fr.css_head().replace('<html class="page-store"', '<html data-theme="dark" class="page-store"')
    def page(nav):
        # inner_html 会把 logo 换成本地 as_uri()，所以不能拿原始 nav 串做 replace
        return (fr.inner_html(nav).replace(fr.css_head(), head)
                .replace('</body></html>', '<script>' + mount + '</script></body></html>'))

    uri_dash = PREVIEW / '_admin_entry_dashboard.html'
    uri_dash.write_text(page(dash_nav), encoding='utf-8')
    uri_admin = PREVIEW / '_admin_entry_admin.html'
    uri_admin.write_text(page(admin_nav), encoding='utf-8')

    exe = ('/usr/local/bin/chromium' if Path('/usr/local/bin/chromium').exists()
           else '/usr/bin/google-chrome' if Path('/usr/bin/google-chrome').exists() else None)
    kw = {'headless': True, 'args': ['--no-sandbox', '--disable-dev-shm-usage']}
    if exe:
        kw['executable_path'] = exe

    with sync_playwright() as p:
        browser = p.chromium.launch(**kw)
        pg = browser.new_page(viewport={'width': 1180, 'height': 820}, device_scale_factor=1)
        errors = []
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.goto(uri_dash.as_uri(), wait_until='load')

        def state(user_expr, open_drawer=False):
            return pg.evaluate('''({u, open}) => {
              if (open) { try { document.querySelector('#site-drawer').showModal(); } catch {} }
              window.__mountFeokNav(document.querySelector('.feok-nav-layer'), u);
              const els = Array.from(document.querySelectorAll('[data-admin-nav]'));
              // 桌面侧栏那份用真实 rect；抽屉是 <dialog>，桌面视口本来就 display:none，
              // 所以那份用 mountFeokNav 写下的 hidden / display 状态判定。
              const live = e => !e.hasAttribute('hidden') && getComputedStyle(e).display !== 'none';
              const side = document.querySelector('#desktop-menu [data-admin-nav]');
              return {
                count: els.length,
                shown: els.filter(live).length,
                sideVisible: !!side && side.getClientRects().length > 0 && live(side),
                drawerOpen: live(document.querySelector('#site-drawer [data-admin-nav]')),
                entries: els.filter(live).flatMap(e => Array.from(e.querySelectorAll('a[href="/admin"]')))
                          .map(a => ({ href: a.getAttribute('href'), text: a.textContent.trim() })),
                tabs: document.querySelectorAll('[data-admin-nav] [data-admin-tab]').length,
                headings: Array.from(document.querySelectorAll('[data-admin-nav]'))
                            .filter(live).flatMap(e => Array.from(e.querySelectorAll('.sheet-heading')))
                            .map(h => h.textContent.trim())
              };
            }''', {'u': user_expr, 'open': open_drawer})

        s0 = state(None)
        check(s0['count'] == 2 and s0['shown'] == 0 and not s0['entries'],
              '未登录：侧栏 + 抽屉各一份后台分组，全部隐藏（%s 组 / 显示 %s）' % (s0['count'], s0['shown']))

        s1 = state({'username': 'someone', 'email': 'u@example.com', 'role': 'user'})
        check(s1['shown'] == 0 and not s1['entries'],
              '普通用户：后台入口不可见（显示 %s 组 / %s 个入口）' % (s1['shown'], len(s1['entries'])))

        s2 = state({'username': 'avreepercreeper', 'email': 'a@example.com', 'role': 'admin'}, True)
        check(s2['count'] == 2 and s2['shown'] == 2 and s2['sideVisible'] and s2['drawerOpen']
              and len(s2['entries']) == 2,
              '管理员：桌面侧栏真实可见 + 抽屉解开隐藏，各一个后台入口（%s 组 / %s 入口）'
              % (s2['shown'], len(s2['entries'])))
        check(all(e['href'] == '/admin' and e['text'] == '管理后台' for e in s2['entries']),
              '入口 href=/admin 且文案「管理后台」，不摆死链')
        check(s2['headings'] == ['管理后台', '管理后台'], '两组都带「管理后台」分组标题')
        check(s2['tabs'] == 0, '工作区页不展开 16 项后台 tab（避免侧栏爆炸）')

        # 真点一次：阻止默认导航，只记录目标，证明入口可达
        clicked = pg.evaluate('''() => {
          const a = document.querySelector('#desktop-menu [data-admin-nav] a[href="/admin"]');
          let href = '';
          const fn = (e) => { e.preventDefault(); href = a.getAttribute('href'); };
          a.addEventListener('click', fn);
          a.click();
          a.removeEventListener('click', fn);
          return href;
        }''')
        check(clicked == '/admin', '真点侧栏入口跳转到 /admin（拿到 %s）' % clicked)

        # 重载后只挂管理员态，避免前两次 state 留下的普通用户卡片混进实拍
        pg.reload(wait_until='load')
        state({'username': 'avreepercreeper', 'email': 'a@example.com', 'role': 'admin'}, True)
        pg.screenshot(path=str(PREVIEW / 'admin_entry_dashboard_ipad.png'), full_page=True)
        IMAGES.append(str(PREVIEW / 'admin_entry_dashboard_ipad.png'))

        pg.goto(uri_admin.as_uri(), wait_until='load')
        s3 = state({'username': 'avreepercreeper', 'email': 'a@example.com', 'role': 'admin'}, True)
        check(s3['shown'] == 2 and s3['sideVisible'] and s3['drawerOpen'] and s3['tabs'] >= 20,
              '/admin 页两组后台分组展开成 16 项三层导航（%s 组 / %s tab 链接）' % (s3['shown'], s3['tabs']))
        check(not errors, '零 JS 错误' + (('：' + errors[0][:100]) if errors else ''))
        pg.screenshot(path=str(PREVIEW / 'admin_entry_admin_ipad.png'), full_page=True)
        IMAGES.append(str(PREVIEW / 'admin_entry_admin_ipad.png'))
        pg.close()
        browser.close()

    print('RESULT_JSON:' + json.dumps({'checks': CHECKS, 'images': IMAGES}))


if __name__ == '__main__':
    main()
