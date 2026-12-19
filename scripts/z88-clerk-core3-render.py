#!/usr/bin/env python3
"""Z.88 · Google（Clerk Core 3）登录链路 · 浏览器真跑与实拍

把 src/app/legacy/index.ts 用 Node stripTypeScriptTypes 转成浏览器可执行 JS
（runtime 用 window.__runtime mock），在真实 Chromium 里跑四种场景：

  1) 正常发起：点「使用 Google 登录」→ 注入 @clerk/clerk-js@6 + @clerk/ui@1
     两个脚本 → Clerk.load({ ui, no-op router }) → signIn.authenticateWithRedirect
     (strategy=oauth_google, redirectUrl 含 clerk=callback)
  2) 回跳完成：?clerk=callback → session.getToken() → POST /api/auth/clerk/session
     → toast「Google 登录成功」→ 安排跳 /dashboard
  3) 旧版本：Clerk.version = 5.99.0 → 明确中文报错，不发 OAuth
  4) FAPI 版本保护拦截：Core 3 的 errors[0].longMessage → 中文「版本保护拦截」提示，
     不再只显示 [object Object] / 繁中英文原卡

输出图片到 /data/workspace/_preview/，最后一行打印 RESULT_JSON:{...}。
"""
import importlib.util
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


def load_module(name, rel):
    spec = importlib.util.spec_from_file_location(name, ROOT / rel)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


Z87 = load_module('z87', 'scripts/z87-pfs-portal-render.py')


def controller_js():
    """登录控制器 + Z.90 共享 clerkClient（去 import/export 后拼成浏览器可执行 JS）"""
    code = ("const fs=require('node:fs'),m=require('node:module');"
            "let c=m.stripTypeScriptTypes(fs.readFileSync('src/app/lib/clerkClient.ts','utf8'),{mode:'strip'})"
            ".replace(/^export /gm,'');"
            "let s=m.stripTypeScriptTypes(fs.readFileSync('src/app/legacy/index.ts','utf8'),{mode:'strip'});"
            "s=s.replace(/import \\{[^}]+\\} from '\\.\\.\\/lib\\/runtime';/,"
            "'const { api, toast, loadBranding, applyBranding, authProbe } = window.__runtime;');"
            "s=s.replace(/^import .* from '\\.\\.\\/lib\\/clerkClient';\\s*$/m,'');"
            "s=s.replace(/import type \\{[^}]+\\} from '[^']+';/,'');"
            "s=s.replace('export async function mountLogin','async function mountLogin');"
            "s+='\\nwindow.__mountLogin = mountLogin;';"
            "process.stdout.write(c+'\\n'+s)")
    r = subprocess.run(['node', '-e', code], cwd=str(ROOT), capture_output=True, text=True, timeout=120)
    if r.returncode != 0:
        print(r.stderr[:600], file=sys.stderr)
        return ''
    return r.stdout


DOM_IDS = """agreeLabel backLogin bgsw btnCodeLogin btnGoogle btnLogin btnReg btnReset
btnSendLogin btnSendReg btnSendReset cCode cCodeHint cEmail clerkWrap emailReqLink
erCancel erCheck erMask erStatus erSubmit fCode fCodeHint fEmail fPass forgotLink
githubWrap ipRule lEmail lPass lRemember mailHint navLogo navReg nodelocWrap
paneCode paneLogin paneReg paneReset rAgree rCode rCodeField rCodeHint rEmail
rPass tabLogin tabReg toCodeLogin toPassLogin btnApple btnClerkSwitch""".split()

RUNTIME = r"""
window.__toasts = [];
window.__posts = [];
window.__timers = [];
window.__runtime = {
  api: {
    get: async (u) => {
      if (u === '/api/auth/clerk/config') return window.__clerkCfg;
      if (u === '/api/config') return {};
      if (u === '/api/rules') return {maxAccountsPerIp: 2, emailRuleHint: '支持 Gmail / QQ 邮箱注册'};
      return {};
    },
    post: async (u, b) => { window.__posts.push({url: u, body: b}); return {success: true, user: {id: 1}}; }
  },
  toast: (msg, kind) => { window.__toasts.push({msg: String(msg), kind: kind || ''});
    const t = document.getElementById('__toast'); if (t) { t.textContent = String(msg); t.dataset.kind = kind || ''; } },
  loadBranding: async () => ({logoUrl: ''}),
  applyBranding: () => {},
  authProbe: async () => null,
};
/* 只记下跳转安排，不让 file:// 真导航打断断言 */
window.setTimeout = (fn, ms) => { window.__timers.push(ms); return 0; };
"""

MOCK = r"""
window.__scriptSrcs = [];
window.__loadOpts = null;
window.__oauthOpts = null;
window.__mockClerk = {
  version: '6.42.3',
  loaded: false,
  async load(opts) { window.__loadOpts = opts; this.loaded = true; },
  signIn: { async authenticateWithRedirect(opts) {
    if (window.__oauthThrow) throw window.__oauthThrow;
    window.__oauthOpts = opts;
  } },
  client: { signIn: null, session: null, sessions: [] },
  session: null,
  async handleRedirectCallback() {},
};
/* Z.91：默认无残留会话（模拟首次登录）；回跳场景才预设 session */
if (window.__presetSession) {
  window.__mockClerk.session = {async getToken(){return 'mock.session.jwt';}};
  window.__mockClerk.client.session = window.__mockClerk.session;
  window.__mockClerk.client.sessions = [window.__mockClerk.session];
}
/* 拦截 script 注入：记录 URL / key，并按官方 script mode 设置全局 */
const _append = document.head.appendChild.bind(document.head);
document.head.appendChild = function (el) {
  if (el.tagName === 'SCRIPT' && String(el.src || '').includes('/npm/')) {
    window.__scriptSrcs.push({src: el.src, key: el.getAttribute('data-clerk-publishable-key')});
    Promise.resolve().then(() => {
      if (el.src.includes('clerk-js')) window.Clerk = window.__mockClerk;
      else window.__internal_ClerkUICtor = function ClerkUI() {};
      if (el.onload) el.onload();
    });
    return el;
  }
  return _append(el);
};
"""


def page_html(ctrl, query='', preset=False, version='6.42.3', throw=False, cfg_bad=False, apple=False):
    pk = 'pk_test_' + __import__('base64').b64encode(b'clerk.example.test$').decode()
    cfg = {'enabled': True, 'publishableKey': pk,
           'frontendApi': 'wrong-host.example.test' if cfg_bad else 'clerk.example.test',
           'frontendApiFromKey': 'clerk.example.test', 'appleEnabled': apple}
    dom = '<div hidden>' + ''.join('<div id="%s"></div>' % i for i in DOM_IDS) + '</div>'
    # 让按钮看起来像登录页真实控件
    dom += ('<div class="card" style="max-width:420px;margin:40px auto;padding:24px">'
            '<h2>账户登录</h2><button class="btn primary block" id="__go">使用 Google 登录</button>'
            + ('<button class="btn primary block" id="__goApple">使用 Apple 登录</button>' if apple else '')
            + '<p id="__toast" style="margin-top:14px;font-size:13px"></p></div>')
    init = ('window.__presetSession = true;\n' if preset else '') + MOCK
    init += 'window.__clerkCfg = ' + json.dumps(cfg) + ';\n'
    if preset:
        init += 'window.Clerk = window.__mockClerk; window.__internal_ClerkUICtor = function(){};\n'
    init += 'window.__mockClerk.version = ' + json.dumps(version) + ';\n'
    if throw:
        init += ("window.__oauthThrow = {errors:[{code:'outdated_clerkjs',"
                 "longMessage:'This app uses an outdated version of Clerk, so signing in "
                 "isn\\'t available right now. Core 3 upgrade guide https://clerk.com/docs/"
                 "guides/development/upgrading/upgrade-guides/core-3'}]};\n")
    boot = ('<script>' + RUNTIME + init + '</script><script>\n' + ctrl + '\n</script>'
            + '<script>'
            + 'document.getElementById("btnGoogle").addEventListener("click", ()=>{});'
            + 'window.__mountLogin().then(()=>{window.__mounted=true});'
            + 'document.getElementById("__go").addEventListener("click",()=>{'
            + 'document.getElementById("btnGoogle").click();});'
            + 'document.getElementById("__goApple")?.addEventListener("click",()=>{'
            + 'document.getElementById("btnApple").click();});'
            + '</script>')
    return (Z87.css_head().replace('<html ', '<html data-theme="dark" ')
            .replace('</head>', '</head><body>' + dom + boot + '</body></html>'))


def main():
    ctrl = controller_js()
    check(len(ctrl) > 5000 and 'window.__mountLogin' in ctrl,
          '登录控制器可由 stripTypeScriptTypes 转成浏览器可执行 JS（%d 字符）' % len(ctrl))
    if not ctrl:
        print('RESULT_JSON:' + json.dumps({'checks': CHECKS, 'images': IMAGES}, ensure_ascii=False))
        sys.exit(1)
    docs = {
        'flow': page_html(ctrl),
        'callback': page_html(ctrl, query='?clerk=callback', preset=True),
        'old': page_html(ctrl, version='5.99.0'),
        'blocked': page_html(ctrl, throw=True),
        'badhost': page_html(ctrl, cfg_bad=True),
        'apple': page_html(ctrl, apple=True),
    }
    for name, html in docs.items():
        (PREVIEW / ('z88_%s.html' % name)).write_text(html, encoding='utf-8')
    exe = ('/usr/local/bin/chromium' if Path('/usr/local/bin/chromium').exists()
           else '/usr/bin/google-chrome' if Path('/usr/bin/google-chrome').exists() else None)
    kw = {'args': ['--no-sandbox', '--disable-dev-shm-usage']}
    if exe:
        kw['executable_path'] = exe
    with sync_playwright() as pw:
        try:
            browser = pw.chromium.launch(**kw)
        except Exception as e:
            print('chromium not available: ' + str(e)[:120], file=sys.stderr)
            sys.exit(0)
        pg = browser.new_page(viewport={'width': 1280, 'height': 900})
        errors = []
        pg.on('pageerror', lambda e: errors.append(str(e)))

        def open_doc(name):
            url = (PREVIEW / ('z88_%s.html' % name)).as_uri()
            if name == 'callback':
                url += '?clerk=callback'
            pg.goto(url)
            pg.wait_for_function('() => window.__mounted === true', timeout=8000)

        # 1) 正常发起
        open_doc('flow')
        pg.click('#__go')
        pg.wait_for_function('() => window.__oauthOpts !== null || window.__toasts.length > 1', timeout=8000)
        d = pg.evaluate('''() => ({srcs: window.__scriptSrcs, load: window.__loadOpts && {
              keys: Object.keys(window.__loadOpts),
              routerPush: typeof window.__loadOpts.routerPush,
              routerReplace: typeof window.__loadOpts.routerReplace,
              hasUI: !!window.__loadOpts.ui},
            oauth: window.__oauthOpts, toasts: window.__toasts,
            version: window.Clerk && window.Clerk.version})''')
        srcs = [s['src'] for s in d['srcs']]
        check(any('@clerk/clerk-js@6/' in s and s.endswith('clerk.browser.js') for s in srcs),
              '发起·加载 Core 3 的 @clerk/clerk-js@6/dist/clerk.browser.js')
        check(any('@clerk/ui@1/' in s and s.endswith('ui.browser.js') for s in srcs),
              '发起·按官方 script mode 并行加载 @clerk/ui@1 UI 构造器')
        check(all('clerk.example.test' in s for s in srcs),
              '发起·脚本 host 由 Publishable Key 派生（clerk.example.test）')
        check(any(s['key'] and s['key'].startswith('pk_test_') for s in d['srcs']),
              '发起·SDK 脚本带 data-clerk-publishable-key')
        check(d['load'] and d['load']['routerPush'] == 'function' and d['load']['routerReplace'] == 'function'
              and d['load']['hasUI'],
              '发起·load() 带 UI 构造器与 no-op router')
        nav = pg.evaluate('''() => { const before = location.href;
            window.__loadOpts.routerPush('/somewhere'); return location.href === before; }''')
        check(nav, '发起·no-op router 真不触发导航（避免 setActive 卸载回跳页）')
        check(d['oauth'] and d['oauth']['strategy'] == 'oauth_google'
              and 'clerk=callback' in d['oauth']['redirectUrl']
              and d['oauth']['redirectUrlComplete'].endswith('/dashboard'),
              '发起·signIn.authenticateWithRedirect 参数正确（oauth_google / 回调 / dashboard）')
        check(any(t['msg'] == '正在跳转 Google 登录…' for t in d['toasts']),
              '发起·toast「正在跳转 Google 登录…」')
        check(d['version'] == '6.42.3', '发起·Clerk.version 达到新实例最低 6.42.3')
        pg.screenshot(path=str(PREVIEW / 'z88_login_desktop.png'))
        IMAGES.append(str(PREVIEW / 'z88_login_desktop.png'))

        # 2) 回跳完成
        open_doc('callback')
        pg.wait_for_function("() => window.__posts.some(p=>p.url==='/api/auth/clerk/session')", timeout=8000)
        c = pg.evaluate('''() => ({posts: window.__posts, toasts: window.__toasts, timers: window.__timers})''')
        post = next((p for p in c['posts'] if p['url'] == '/api/auth/clerk/session'), None)
        check(post and post['body']['token'] == 'mock.session.jwt',
              '回跳·session.getToken() 的 JWT 交给 /api/auth/clerk/session')
        check(any(t['msg'] == 'Google 登录成功' for t in c['toasts']), '回跳·toast「Google 登录成功」')
        check(300 in c['timers'], '回跳·安排跳 /dashboard（300ms）')

        # 3) 旧版本诊断
        open_doc('old')
        pg.click('#__go')
        pg.wait_for_function('() => window.__toasts.length >= 1', timeout=8000)
        o = pg.evaluate('''() => ({toasts: window.__toasts, oauth: window.__oauthOpts})''')
        msg = o['toasts'][-1]['msg']
        check('版本过旧' in msg and 'Protections' in msg,
              '旧版·中文明确提示版本过旧与 Protections 开关（%s）' % msg[:70])
        check(o['oauth'] is None, '旧版·低版本不发 OAuth 跳转，避免又被 FAPI 拦截')

        # 4) FAPI 版本保护拦截（Core 3 errors 数组）
        open_doc('blocked')
        pg.click('#__go')
        pg.wait_for_function('() => window.__toasts.length >= 1', timeout=8000)
        b = pg.evaluate('''() => window.__toasts[window.__toasts.length-1]''')
        check('版本保护拦截' in b['msg'] and 'Protections' in b['msg'] and 'Core 3' in b['msg'],
              '拦截·繁中英文错误卡转成中文可操作提示（%s）' % b['msg'][:70])
        check('outdated' not in b['msg'] and '[object Object]' not in b['msg'],
              '拦截·不再出现英文原文或 [object Object]')
        pg.screenshot(path=str(PREVIEW / 'z88_blocked_zh.png'))
        IMAGES.append(str(PREVIEW / 'z88_blocked_zh.png'))

        # 5) 后台填错 host 也按 pk 派生
        open_doc('badhost')
        pg.click('#__go')
        pg.wait_for_function('() => window.__oauthOpts !== null', timeout=8000)
        bh = pg.evaluate('() => window.__scriptSrcs.map(s=>s.src)')
        check(all('clerk.example.test' in s and 'wrong-host' not in s for s in bh),
              '错配·后台 Frontend API 填错仍按 pk 派生 host 加载')

        # Apple 登录（Z.91）：同一套加载器，strategy=oauth_apple
        open_doc('apple')
        pg.click('#__goApple')
        pg.wait_for_function('() => window.__oauthOpts !== null || window.__errToasts?.().length', timeout=8000)
        ap = pg.evaluate("() => ({oauth: window.__oauthOpts, srcs: window.__scriptSrcs.map(s=>s.src)})")
        check(ap['oauth'] and ap['oauth']['strategy'] == 'oauth_apple',
              'Apple·发起 oauth_apple（同为 Clerk Core 3 加载器）')
        check(any('@clerk/clerk-js@6/' in x for x in ap['srcs']), 'Apple·复用 @6 脚本')

        # 手机视口实拍
        pg2 = browser.new_page(viewport={'width': 390, 'height': 844})
        pg2.goto((PREVIEW / 'z88_flow.html').as_uri())
        pg2.wait_for_function('() => window.__mounted === true', timeout=8000)
        pg2.click('#__go')
        pg2.wait_for_timeout(300)
        pg2.screenshot(path=str(PREVIEW / 'z88_login_phone.png'))
        IMAGES.append(str(PREVIEW / 'z88_login_phone.png'))
        pg2.close()
        check(not errors, '零 JS 错误' + (('：' + errors[0][:120]) if errors else ''))
        browser.close()

    for c in CHECKS:
        print(('  ✓ ' if c['ok'] else '  ✗ ') + c['msg'])
    print('RESULT_JSON:' + json.dumps({'checks': CHECKS, 'images': IMAGES}, ensure_ascii=False))
    if any(not c['ok'] for c in CHECKS):
        sys.exit(1)


if __name__ == '__main__':
    main()
