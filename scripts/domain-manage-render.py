#!/usr/bin/env python3
"""Z.63 · 域名「管理」页 · 释放链路真跑与实拍

把 src/app/legacy/domain.ts 里的 mountDomainAdmin() **真源码片段**抽出来
（只做 TS 类型注解清理，逻辑一字不改），配上 mock 的 api / openModal /
toast 与 Domain.tsx 的域名管理卡片骨架，在 390x844 手机视口真点：

  · 合作方控制台外链只在合作镜像域名显示
  · 点「释放域名」弹二次确认，确认键默认禁用
  · 输错 fqdn 不放行、输对才启用
  · 点确认真调 /api/subdomains/{id} 的 DELETE 并回 /dashboard
  · 接口失败时不跳页、按钮恢复可重试
  · 零横向溢出、零 JS 错误

输出 3 张实拍到 /data/workspace/_preview/mobile/，最后一行打印 RESULT_JSON。
"""
import json
import re
import subprocess
import sys
from pathlib import Path

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print('playwright not available', file=sys.stderr)
    sys.exit(0)

ROOT = Path(__file__).resolve().parent.parent
PREVIEW = Path('/data/workspace/_preview/mobile')
PREVIEW.mkdir(parents=True, exist_ok=True)
CSS_ORDER = [
    'src/app/styles/shell.css',
    'src/app/styles/captcha.css',
    'src/app/styles/oauth.css',
    'src/app/styles/design-system.css',
    'src/app/styles/nodeloc-skin.css',
]
INJECT_ORDER = [
    ('src/html/liquidGlassCss.ts', 'liquidGlassCss'),
    ('src/html/frontendMotionCss.ts', 'frontendMotionCss'),
    ('src/html/feokFrontCss.ts', 'feokScopedCss'),
    ('src/html/feokFrontCss.ts', 'feokNavScopedCss'),
    ('src/html/feokFrontCss.ts', 'mobileWorkspaceCss'),
    ('src/html/desktopWorkspaceCss.ts', 'desktopWorkspaceCss'),
    ('src/html/blueOrbitCss.ts', 'blueOrbitCss'),
    ('src/html/forceDarkCss.ts', 'forceDarkCss'),
    ('src/html/feokMotionCss.ts', 'feokMotionCss'),
    ('src/html/feokAdminCss.ts', 'feokAdminScopedCss'),
]
CHECKS = []
IMAGES = []


def check(cond, msg):
    CHECKS.append({'ok': bool(cond), 'msg': msg})


def raw_const(path, name):
    src = (ROOT / path).read_text(encoding='utf-8')
    m = re.search(r'export const ' + re.escape(name) + r' = String\.raw`([\s\S]*?)`;', src)
    return m.group(1) if m else ''


def node_eval(code):
    r = subprocess.run(['node', '--experimental-strip-types', '-e', code],
                       cwd=str(ROOT), capture_output=True, text=True, timeout=120)
    if r.returncode != 0:
        raise RuntimeError(r.stderr[-400:])
    return r.stdout


def real_admin_function():
    """逐字抽出 mountDomainAdmin 函数体，只清理固定几处 TS 类型注解。"""
    src = (ROOT / 'src/app/legacy/domain.ts').read_text(encoding='utf-8')
    start = src.index('  function mountDomainAdmin() {')
    end = src.index('\n  /* ---------------- NS 委派', start)
    fn = src[start:end]
    js = fn
    for a, b in [
        ('const cur: any =', 'const cur ='),
        ('(x: any)', '(x)'),
        (' as HTMLAnchorElement | null', ''),
        (' as HTMLButtonElement | null', ''),
        (' as HTMLInputElement | null', ''),
        ('(e as Error).message', 'e.message'),
        ("location.href = '/dashboard';", "window.__redirect = '/dashboard';"),
    ]:
        js = js.replace(a, b)
    check(not re.search(r':\s*any\b|\bas HTML|as Error\b', js),
          '真源码片段已清掉 TS 注解，浏览器跑的是原逻辑')
    check("api.del('/api/subdomains/' + subId)" in js
          and "id=\"releaseConfirm\" disabled" in js,
          '实拍用的是仓库里的 mountDomainAdmin 真源码（非手写等价物）')
    return js


def css_head():
    layers = ''.join('<style data-layer="%d">\n%s\n</style>\n' % (i, (ROOT / p).read_text(encoding='utf-8'))
                     for i, p in enumerate(CSS_ORDER))
    injected = ''.join('<style data-inject="%s">\n%s\n</style>\n' % (name, raw_const(p, name))
                       for p, name in INJECT_ORDER)
    return ('<!doctype html><html data-theme="dark" data-skin="doc" lang="zh-CN"><head>'
            '<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
            + layers + injected + '</head>')


def page_html(admin_fn):
    nav = node_eval("import('./src/html/feokNav.ts').then(m=>process.stdout.write(m.buildFeokNav()))")
    nav = nav.replace('/img/logo.jpg', (ROOT / 'public/img/logo.jpg').as_uri())
    # 与 Domain.tsx 的域名管理卡片同 id / 同文案 / 同结构
    card = '''<div class="card domain-admin-card" id="domainAdminCard">
      <h3>域名管理</h3>
      <div class="hint" style="margin-bottom: 12px">在「DNS 解析」「DNS 服务器」标签里改记录与委派；续期在右侧「快捷操作」。</div>
      <a class="op-btn" id="partnerConsoleLink" href="/" target="_blank" rel="noopener" hidden><span>↗</span>合作方控制台</a>
      <button class="btn danger sm" id="btnReleaseDomain">释放域名</button>
      <div class="hint" style="margin-top: 8px">释放后该域名及其全部 DNS 记录会一并删除，名称可被他人重新申请，不可恢复。</div>
    </div>'''
    mocks = '''
const sub = { fqdn: 'noxc.loc.cc' };
const subId = '1';
const myDomains = [{ id: 1, partnerManaged: true, partner_console_url: 'https://nic.fj.kg/console' }];
window.__calls = []; window.__toasts = []; window.__redirect = ''; window.__fail = false;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast = (m, kind) => { window.__toasts.push([m, kind || '']); };
const openModal = (title, html) => {
  const m = document.getElementById('modal');
  m.style.display = 'flex';
  m.querySelector('.box').innerHTML = '<h3>' + title + '</h3>' + html;
  window.__modalTitle = title;
};
window.closeModal = () => { document.getElementById('modal').style.display = 'none'; };
const api = { del: async (p) => {
  window.__calls.push(p);
  if (window.__fail) throw new Error('合作方删除失败，本地域名保持不变');
  return {};
} };
'''
    return (css_head() + '<body><div class="feok-nav-stage">'
            + '<div class="feok-nav-layer">' + nav + '</div>'
            + '<div class="feok-nav-content" data-workspace="1"><div class="page-root" data-ready="1">'
            + '<main class="main"><div class="main-in"><div class="wrap">'
            + '<div class="detail-layout"><div class="detail-main">'
            + '<div class="tabs"><button class="tab on" data-tab="dns">DNS 解析</button></div>'
            + '<div class="card"><h2>DNS 记录</h2><div class="hint">进来就能改记录</div></div>'
            + '</div><aside class="detail-side">' + card + '</aside></div>'
            + '</div></div></main>'
            + '<div class="modal" id="modal"><div class="box"></div></div>'
            + '</div></div></div>'
            + '<script>' + mocks + admin_fn + '\nmountDomainAdmin();</script></body></html>')


def main():
    doc = PREVIEW / 'domain_admin_fixture.html'
    html = page_html(real_admin_function())
    html = html.replace('/img/logo-light.png', (ROOT / 'public/img/logo-light.png').as_uri())
    doc.write_text(html, encoding='utf-8')
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=['--no-sandbox'], **({'executable_path': '/usr/local/bin/chromium'} if Path('/usr/local/bin/chromium').exists() else {}))
        pg = browser.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=1,
                              is_mobile=True, has_touch=True)
        errors = []
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.goto(doc.as_uri())
        pg.wait_for_timeout(300)
        tag = '[390x844] '

        d = pg.evaluate('''() => {
          const link = document.getElementById('partnerConsoleLink');
          const btn = document.getElementById('btnReleaseDomain');
          const r = btn.getBoundingClientRect();
          return {scroll: document.documentElement.scrollWidth, inner: innerWidth,
            linkHidden: link.hidden, linkHref: link.getAttribute('href'),
            btnH: r.height, btnText: btn.textContent.trim(),
            modalDisplay: getComputedStyle(document.getElementById('modal')).display};
        }''')
        check(d['scroll'] <= d['inner'] + 1, tag + '管理页零横向溢出（%d/%d）' % (d['scroll'], d['inner']))
        check(not d['linkHidden'] and 'nic.fj.kg' in (d['linkHref'] or ''),
              tag + '合作镜像域名显示「合作方控制台」外链（%s）' % d['linkHref'])
        check(d['btnH'] >= 44 and d['btnText'] == '释放域名',
              tag + '释放按钮触控 >= 44px 且文案明确（%spx）' % d['btnH'])
        check(d['modalDisplay'] == 'none', tag + '确认弹窗默认不显示')
        pg.screenshot(path=str(PREVIEW / 'mobile_manage_page.png'))
        IMAGES.append(str(PREVIEW / 'mobile_manage_page.png'))

        # 1) 点释放 → 二次确认
        pg.click('#btnReleaseDomain')
        pg.wait_for_timeout(150)
        d = pg.evaluate('''() => ({
          modal: getComputedStyle(document.getElementById('modal')).display,
          title: window.__modalTitle || '',
          confirmDisabled: (document.getElementById('releaseConfirm') || {}).disabled,
          hint: (document.querySelector('#modal .field label') || {}).textContent,
          warn: (document.querySelector('#modal .alert') || {}).textContent.trim().slice(0, 80),
          calls: window.__calls.slice(),
        })''')
        check(d['modal'] != 'none' and d['title'] == '释放域名', tag + '点释放弹出「释放域名」确认框')
        check(d['confirmDisabled'] is True, tag + '确认键默认禁用，不误触')
        check('请输入完整域名' in (d['hint'] or '')
              and '不可恢复' in (d['warn'] or '') and '合作方域名会同步删除' in (d['warn'] or ''),
              tag + '确认框写清手输域名 / 不可恢复 / 合作方同步删除')
        check(d['calls'] == [], tag + '未确认时零删除请求')
        pg.screenshot(path=str(PREVIEW / 'mobile_manage_confirm.png'))
        IMAGES.append(str(PREVIEW / 'mobile_manage_confirm.png'))

        # 2) 输错 / 输对
        pg.fill('#releaseFqdn', 'noxc.loc.c')
        d = pg.evaluate("document.getElementById('releaseConfirm').disabled")
        check(d is True, tag + '输错 fqdn 不放行')
        pg.fill('#releaseFqdn', 'NOXC.LOC.CC')
        d = pg.evaluate("document.getElementById('releaseConfirm').disabled")
        check(d is False, tag + '输对（大小写不敏感）才启用确认键')
        pg.screenshot(path=str(PREVIEW / 'mobile_manage_ready.png'))
        IMAGES.append(str(PREVIEW / 'mobile_manage_ready.png'))

        # 3) 点确认 → DELETE + 回域名管理
        pg.click('#releaseConfirm')
        pg.wait_for_timeout(200)
        d = pg.evaluate('''() => ({calls: window.__calls, redirect: window.__redirect,
          toasts: window.__toasts, label: document.getElementById('releaseConfirm').textContent})''')
        check(d['calls'] == ['/api/subdomains/1'],
              tag + '确认后真调 DELETE /api/subdomains/1（%s）' % d['calls'])
        check(d['redirect'] == '/dashboard', tag + '成功后返回域名管理（/dashboard）')
        check(['已释放', ''] in d['toasts'], tag + '成功提示「已释放」')

        # 4) 失败不跳页、可重试（同一套真源码再跑一遍）
        pg.reload()
        pg.wait_for_timeout(200)
        pg.evaluate('window.__fail = true')
        pg.click('#btnReleaseDomain')
        pg.fill('#releaseFqdn', 'noxc.loc.cc')
        pg.click('#releaseConfirm')
        pg.wait_for_timeout(200)
        d = pg.evaluate('''() => ({calls: window.__calls, redirect: window.__redirect,
          toasts: window.__toasts,
          disabled: document.getElementById('releaseConfirm').disabled,
          label: document.getElementById('releaseConfirm').textContent})''')
        check(d['calls'] == ['/api/subdomains/1'] and d['redirect'] == '',
              tag + '接口失败时不跳页')
        check(d['disabled'] is False and d['label'] == '确认释放',
              tag + '失败后确认键恢复可重试（%s）' % d['label'])
        check(any('合作方删除失败' in str(x[0]) for x in d['toasts']),
              tag + '失败原因原样 toast 给用户')
        check(not errors, tag + '零 JS 错误' + (('：' + errors[0][:100]) if errors else ''))
        pg.close()
        browser.close()
    for m in CHECKS:
        if not m['ok']:
            print('  ✗ ' + m['msg'])
    print('RESULT_JSON:' + json.dumps({'checks': CHECKS, 'images': [str(x) for x in IMAGES]}, ensure_ascii=False))
    if any(not m['ok'] for m in CHECKS):
        sys.exit(1)


if __name__ == '__main__':
    main()
