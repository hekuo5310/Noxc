#!/usr/bin/env python3
"""Z.91 实拍（文件名沿用 Z.90，CI 步骤名不变）

站长反馈：「使用 Google 登录，登录完之后跳转回登录页面了，可能是误清除 session 了」。
Z.90 在发起 OAuth 前 signOut 清残留 Clerk 会话，Core 3 的 signOut 会连带
导航 / 清 FAPI Cookie，把 OAuth 回跳刚拿到的 session 一起清掉。

Z.91 改成「已有 Clerk 会话就复用它换本站会话」，本实拍用严格复刻 Core 3
行为的 mock 真跑 Chromium：
  1) 首次登录：无残留会话 → 正常发起 oauth_google，零 signOut
  2) 退出本站账号后残留 Clerk 会话 → 点 Google 直接复用 → POST /session → dashboard，
     不再发起 OAuth、不再 signOut（"You're already signed in" 的根治）
  3) 回跳 ?clerk=callback → 绝不 signOut，JWT 正常交 /session
  4) 显式「使用其他账号」→ signOut 后两段式跳 /login?clerk=reauth
  5) ?clerk=reauth 新页面实例 → 自动重新发起 OAuth（干净无竞态）
  6) Apple 登录 → strategy=oauth_apple（同一套 Core 3 加载器）
  7) 非 already-signed-in 错误原样提示，不被复用逻辑吞掉

输出图片到 /data/workspace/_preview/，最后一行 RESULT_JSON:{...}。
"""
import importlib.util
import json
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


Z88 = load_module('z88', 'scripts/z88-clerk-core3-render.py')
Z87 = load_module('z87', 'scripts/z87-pfs-portal-render.py')

RUNTIME = r"""
window.__toasts = [];
window.__posts = [];
window.__timers = [];
window.__navs = [];
window.__runtime = {
  api: {
    get: async (u) => {
      if (u === '/api/auth/clerk/config') return window.__clerkCfg;
      if (u === '/api/config') return {};
      if (u === '/api/rules') return {maxAccountsPerIp: 2, emailRuleHint: '支持邮箱注册'};
      return {};
    },
    post: async (u, b) => { window.__posts.push({url: u, body: b}); return {success: true, user: {id: 1}}; },
  },
  toast: (msg, kind) => { window.__toasts.push({msg: String(msg), kind: kind || ''});
    const t = document.getElementById('__toast'); if (t) { t.textContent = String(msg); t.dataset.kind = kind || ''; } },
  loadBranding: async () => ({logoUrl: ''}),
  applyBranding: () => {}, authProbe: async () => null,
};
window.setTimeout = (fn, ms) => { window.__timers.push(ms); return 0; };
/* 夹具只记导航意图，不让 file:// 真跳转打断断言 */
Object.defineProperty(window, '__nav', {value: (u) => window.__navs.push(String(u))});
"""

MOCK = r"""
window.__scriptSrcs = [];
window.__loadOpts = null;
window.__oauthOpts = null;
window.__oauthCalls = 0;
window.__signOutCalls = [];
const ALREADY = {errors:[{code:'already_signed_in', message:'already signed in',
  longMessage:"You're already signed in"}]};
window.__mockClerk = {
  version: '6.42.3', loaded: false, isSignedIn: false,
  async load(opts) { window.__loadOpts = opts; this.loaded = true; },
  signIn: { async authenticateWithRedirect(opts) {
    window.__oauthCalls++;
    if (window.__mockClerk.session) throw ALREADY;
    if (window.__hardFail) throw new Error('network down');
    window.__oauthOpts = opts;
  } },
  client: { signIn: null, session: null, sessions: [] },
  session: null,
  async signOut() {
    window.__signOutCalls.push(true);
    this.session = null; this.isSignedIn = false;
    this.client.session = null; this.client.sessions = [];
  },
  async handleRedirectCallback() {},
};
if (window.__presetSession) {
  window.__mockClerk.session = {async getToken(){return 'mock.session.jwt';}};
  window.__mockClerk.isSignedIn = true;
  window.__mockClerk.client.session = window.__mockClerk.session;
  window.__mockClerk.client.sessions = [window.__mockClerk.session];
}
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


def page_html(ctrl, preset=False, hard_fail=False, apple=False):
    import base64
    pk = 'pk_test_' + base64.b64encode(b'clerk.example.test$').decode()
    cfg = {'enabled': True, 'publishableKey': pk, 'frontendApi': 'clerk.example.test',
           'frontendApiFromKey': 'clerk.example.test', 'appleEnabled': apple}
    dom = '<div hidden>' + ''.join('<div id="%s"></div>' % i for i in Z88.DOM_IDS) + '</div>'
    dom += ('<div class="card" style="max-width:420px;margin:40px auto;padding:24px">'
            '<h2>账户登录</h2>'
            '<button class="btn primary block" id="__go">使用 Google 登录</button>'
            + ('<button class="btn primary block" id="__goApple">使用 Apple 登录</button>' if apple else '')
            + '<button class="btn" id="__switch">使用其他账号</button>'
            '<p id="__toast" style="margin-top:14px;font-size:13px"></p></div>')
    flags = ''
    if preset:
        flags += 'window.__presetSession = true;\n'
    if hard_fail:
        flags += 'window.__hardFail = true;\n'
    init = flags + MOCK + 'window.__clerkCfg = ' + json.dumps(cfg) + ';\n'
    # 夹具：把真实 location.href 赋值改记成导航意图（含切换账号的两段式跳转）
    c = ctrl
    c = c.replace("location.href = '/login?clerk=reauth';", "window.__nav('/login?clerk=reauth');")
    c = c.replace("setTimeout(() => location.href = '/dashboard', 300);",
                  "window.__nav('/dashboard');")
    boot = ('<script>' + RUNTIME + init + '</script><script>\n' + c + '\n</script>'
            + '<script>window.__mountLogin().then(()=>{window.__mounted=true})'
            '.catch(e=>{window.__mountErr=String(e)});'
            'document.getElementById("__go").addEventListener("click",()=>{'
            'document.getElementById("btnGoogle").click();});'
            'document.getElementById("__switch").addEventListener("click",()=>{'
            'document.getElementById("btnClerkSwitch").click();});'
            'document.getElementById("__goApple")?.addEventListener("click",()=>{'
            'document.getElementById("btnApple").click();});</script>')
    return (Z87.css_head().replace('<html ', '<html data-theme="dark" ')
            .replace('</head>', '</head><body>' + dom + boot + '</body></html>'))


def main():
    ctrl = Z88.controller_js()
    check(len(ctrl) > 20000 and 'clerkSessionToken' in ctrl,
          '登录控制器 + 共享 Clerk 加载器转成浏览器 JS（%d 字符）' % len(ctrl))
    if not ctrl:
        print('RESULT_JSON:' + json.dumps({'checks': CHECKS, 'images': IMAGES}, ensure_ascii=False))
        sys.exit(1)
    docs = {
        'first': page_html(ctrl),
        'residue': page_html(ctrl, preset=True),
        'callback': page_html(ctrl, preset=True),
        'switch': page_html(ctrl, preset=True),
        'reauth': page_html(ctrl),
        'apple': page_html(ctrl, apple=True),
        'hardfail': page_html(ctrl, hard_fail=True),
    }
    for name, html in docs.items():
        (PREVIEW / ('z90_%s.html' % name)).write_text(html, encoding='utf-8')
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
            url = (PREVIEW / ('z90_%s.html' % name)).as_uri()
            if name == 'callback':
                url += '?clerk=callback'
            if name == 'reauth':
                url += '?clerk=reauth'
            pg.goto(url)
            pg.wait_for_function('() => window.__mounted === true || window.__mountErr', timeout=8000)

        state = """() => ({err: window.__mountErr||null, signOuts: window.__signOutCalls,
            oauthCalls: window.__oauthCalls, oauth: window.__oauthOpts,
            toasts: window.__toasts, posts: window.__posts, navs: window.__navs,
            timers: window.__timers, session: !!window.__mockClerk.session,
            load: window.__loadOpts && {routerPush: typeof window.__loadOpts.routerPush,
                                        hasUI: !!window.__loadOpts.ui}})"""

        # 1) 首次登录
        open_doc('first')
        pg.click('#__go')
        pg.wait_for_function('() => window.__oauthOpts !== null || window.__toasts.length >= 2', timeout=8000)
        d = pg.evaluate(state)
        check(d['oauth'] and d['oauth']['strategy'] == 'oauth_google', '首次·正常发起 oauth_google')
        check(len(d['signOuts']) == 0, '首次·零 signOut（不误清 session）')
        check(d['load'] and d['load']['routerPush'] == 'function' and d['load']['hasUI'],
              '首次·no-op router 与 UI 构造器仍生效')

        # 2) 退出本站账号后残留 Clerk 会话 → 复用，不再跳 provider
        open_doc('residue')
        pg.click('#__go')
        pg.wait_for_function("() => window.__posts.some(p=>p.url==='/api/auth/clerk/session') || window.__toasts.length >= 2", timeout=8000)
        r = pg.evaluate(state)
        check(any(p['url'] == '/api/auth/clerk/session' and p['body']['token'] == 'mock.session.jwt' for p in r['posts']),
              '残留·直接复用 Clerk 会话 JWT 换本站会话')
        check(r['oauthCalls'] == 0 and len(r['signOuts']) == 0,
              '残留·不发起 OAuth、不 signOut（既无 already signed in，也不误清）')
        check(any(n == '/dashboard' for n in r['navs']),
              '残留·成功后跳 /dashboard，不会落回登录页')
        check(not any(t['kind'] == 'err' or 'already' in t['msg'].lower() for t in r['toasts']),
              '残留·零错误 toast')
        pg.screenshot(path=str(PREVIEW / 'z90_residue_desktop.png'))
        IMAGES.append(str(PREVIEW / 'z90_residue_desktop.png'))

        # 3) 回跳处理：绝不 signOut
        open_doc('callback')
        pg.wait_for_function("() => window.__posts.some(p=>p.url==='/api/auth/clerk/session')", timeout=8000)
        c = pg.evaluate(state)
        check(len(c['signOuts']) == 0 and c['oauthCalls'] == 0,
              '回跳·finishClerkCallback 不 signOut、不再发起 OAuth')
        check(any(p['url'] == '/api/auth/clerk/session' for p in c['posts'])
              and any(n == '/dashboard' for n in c['navs']),
              '回跳·JWT 正常交 /session 并跳 dashboard')
        check(any(t['msg'] == 'Google 登录成功' for t in c['toasts']), '回跳·成功提示不变')

        # 4) 显式切换账号：signOut + 两段式导航
        open_doc('switch')
        pg.click('#__switch')
        pg.wait_for_function("() => window.__signOutCalls.length >= 1 && window.__navs.length >= 1", timeout=8000)
        s = pg.evaluate(state)
        check(s['session'] is False, '切换账号·残留 Clerk 会话被清掉')
        check(any(n == '/login?clerk=reauth' for n in s['navs']),
              '切换账号·signOut 后跳 /login?clerk=reauth（两段式，不同页竞态）')

        # 5) reauth 新页面实例：自动重新发起 OAuth
        open_doc('reauth')
        pg.wait_for_function('() => window.__oauthOpts !== null || window.__toasts.length >= 2', timeout=8000)
        a = pg.evaluate(state)
        check(a['oauth'] and a['oauth']['strategy'] == 'oauth_google' and len(a['signOuts']) == 0,
              'reauth·干净实例上自动重新发起 oauth_google，零 signOut')

        # 6) Apple 登录
        open_doc('apple')
        pg.click('#__goApple')
        pg.wait_for_function('() => window.__oauthOpts !== null || window.__toasts.length >= 2', timeout=8000)
        ap = pg.evaluate(state)
        check(ap['oauth'] and ap['oauth']['strategy'] == 'oauth_apple',
              'Apple·同一套 Core 3 加载器发起 oauth_apple')

        # 7) 其它错误不被吞
        open_doc('hardfail')
        pg.click('#__go')
        pg.wait_for_function('() => window.__toasts.some(t=>t.kind==="err")', timeout=8000)
        h = pg.evaluate(state)
        check(any('network down' in t['msg'] for t in h['toasts'] if t['kind'] == 'err')
              and len(h['signOuts']) == 0,
              '其它错误·原样提示，不误触 signOut / 不盲目复用')
        pg.screenshot(path=str(PREVIEW / 'z90_other_error.png'))
        IMAGES.append(str(PREVIEW / 'z90_other_error.png'))

        # 8) 手机视口
        pg2 = browser.new_page(viewport={'width': 390, 'height': 844})
        pg2.goto((PREVIEW / 'z90_residue.html').as_uri())
        pg2.wait_for_function('() => window.__mounted === true', timeout=8000)
        pg2.click('#__go')
        pg2.wait_for_timeout(300)
        pg2.screenshot(path=str(PREVIEW / 'z90_residue_phone.png'))
        IMAGES.append(str(PREVIEW / 'z90_residue_phone.png'))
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
