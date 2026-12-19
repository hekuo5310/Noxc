#!/usr/bin/env python3
"""Z.90 · 「退出帐号再次使用 Google 登录 → You're already signed in」浏览器真跑与实拍

复用 Z.88 的登录控制器夹具（已把 src/app/lib/clerkClient.ts 拼进浏览器 JS），
mock 的 Clerk 实例严格复刻 Core 3 行为：**只要还挂着 session，
signIn.authenticateWithRedirect 就抛 "You're already signed in"**。

场景：
  1) 首次登录：无残留会话，正常发起，不多余 signOut
  2) 退出本站账号后再点 Google：残留 Clerk 会话 → 先 signOut 再发起，无报错
  3) signOut 后 SDK 仍抛一次（竞态）：再清再重试一次，无报错
  4) 回跳 ?clerk=callback 带 session：绝不 signOut，JWT 交 /session 后跳 dashboard
  5) 非 already-signed-in 错误：不被重试吞掉，提示照常显示
  6) 手机 390 视口实拍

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


Z88 = load_module('z88', 'scripts/z88-clerk-core3-render.py')
Z87 = load_module('z87', 'scripts/z87-pfs-portal-render.py')

RUNTIME = r"""
window.__toasts = [];
window.__posts = [];
window.__timers = [];
window.__runtime = {
  api: {
    get: async (u) => {
      if (u === '/api/auth/clerk/config') return window.__clerkCfg;
      if (u === '/api/config') return {};
      if (u === '/api/rules') return {maxAccountsPerIp:2, emailRuleHint:'支持邮箱注册'};
      return {};
    },
    post: async (u, b) => { window.__posts.push({url:u, body:b}); return {success:true, user:{id:1}}; },
  },
  toast: (msg, kind) => { window.__toasts.push({msg:String(msg), kind:kind||''});
    const t=document.getElementById('__toast'); if(t){t.textContent=String(msg);t.dataset.kind=kind||'';} },
  loadBranding: async () => ({logoUrl:''}),
  applyBranding: () => {}, authProbe: async () => null,
};
window.setTimeout = (fn, ms) => { window.__timers.push(ms); return 0; };
"""

MOCK = r"""
window.__scriptSrcs = [];
window.__loadOpts = null;
window.__oauthOpts = null;
window.__oauthCalls = 0;
window.__signOutCalls = [];
window.__errToasts = () => window.__toasts.filter(t => t.kind === 'err').map(t => t.msg);
const ALREADY = {errors:[{code:'already_signed_in', message:'already signed in',
  longMessage:"You're already signed in"}]};
window.__mockClerk = {
  version: '6.42.3', loaded: false, isSignedIn: false,
  async load(opts) { window.__loadOpts = opts; this.loaded = true; },
  signIn: { async authenticateWithRedirect(opts) {
    window.__oauthCalls++;
    if (window.__mockClerk.session) throw ALREADY;
    if (window.__failOnceAfterSignOut && window.__signOutCalls.length >= 1 && window.__oauthCalls === 1) {
      /* 竞态：signOut 已返回，但 SDK 内部仍挂着一份会话并抛 already signed in，
         重试前的二次清理必须真的把它清掉 */
      window.__mockClerk.session = {async getToken(){return 'stale.jwt';}};
      window.__mockClerk.isSignedIn = true;
      throw ALREADY;
    }
    if (window.__hardFail) throw new Error('network down');
    window.__oauthOpts = opts;
  } },
  client: { signIn: null, session: null, sessions: [] },
  session: null,
  async signOut(opts) {
    window.__signOutCalls.push(opts || null);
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
    window.__scriptSrcs.push({src:el.src, key:el.getAttribute('data-clerk-publishable-key')});
    Promise.resolve().then(() => {
      if (el.src.includes('clerk-js')) window.Clerk = window.__mockClerk;
      else window.__internal_ClerkUICtor = function ClerkUI(){};
      if (el.onload) el.onload();
    });
    return el;
  }
  return _append(el);
};
"""


def page_html(ctrl, preset=False, fail_once=False, hard_fail=False):
    import base64
    pk = 'pk_test_' + base64.b64encode(b'clerk.example.test$').decode()
    cfg = {'enabled': True, 'publishableKey': pk, 'frontendApi': 'clerk.example.test',
           'frontendApiFromKey': 'clerk.example.test'}
    dom = '<div hidden>' + ''.join('<div id="%s"></div>' % i for i in Z88.DOM_IDS) + '</div>'
    dom += ('<div class="card" style="max-width:420px;margin:40px auto;padding:24px">'
            '<h2>账户登录</h2>'
            '<button class="btn primary block" id="__go">使用 Google 登录</button>'
            '<p id="__toast" style="margin-top:14px;font-size:13px"></p></div>')
    # 标志必须在 MOCK 执行前就位：MOCK 会据此决定初始 session / 竞态行为
    flags = ''
    if preset:
        flags += 'window.__presetSession = true;\n'
    if fail_once:
        flags += 'window.__failOnceAfterSignOut = true;\n'
    if hard_fail:
        flags += 'window.__hardFail = true;\n'
    init = flags + MOCK + 'window.__clerkCfg = ' + json.dumps(cfg) + ';\n'
    boot = '<script>' + RUNTIME + init + '</script><script>\n' + ctrl + '\n</script>'
    boot += ('<script>window.__mountLogin().then(()=>{window.__mounted=true})'
             '.catch(e=>{window.__mountErr=String(e)});'
             'document.getElementById("__go").addEventListener("click",()=>{'
             'document.getElementById("btnGoogle").click();});</script>')
    return (Z87.css_head().replace('<html ', '<html data-theme="dark" ')
            .replace('</head>', '</head><body>' + dom + boot + '</body></html>'))


def main():
    ctrl = Z88.controller_js()
    check(len(ctrl) > 20000 and 'clerkSignOutIfSignedIn' in ctrl,
          '登录控制器 + 共享 clerkClient 转成浏览器 JS（%d 字符）' % len(ctrl))
    if not ctrl:
        print('RESULT_JSON:' + json.dumps({'checks': CHECKS, 'images': IMAGES}, ensure_ascii=False))
        sys.exit(1)
    docs = {
        'first': page_html(ctrl),
        'residue': page_html(ctrl, preset=True),
        'race': page_html(ctrl, preset=True, fail_once=True),
        'callback': page_html(ctrl, preset=True),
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
            pg.goto(url)
            pg.wait_for_function('() => window.__mounted === true || window.__mountErr', timeout=8000)

        state = """() => ({err: window.__mountErr||null, signOuts: window.__signOutCalls,
            oauthCalls: window.__oauthCalls, oauth: window.__oauthOpts,
            toasts: window.__toasts, errToasts: window.__errToasts(),
            session: !!window.__mockClerk.session, posts: window.__posts,
            timers: window.__timers, load: window.__loadOpts && {
              routerPush: typeof window.__loadOpts.routerPush,
              hasUI: !!window.__loadOpts.ui}})"""

        # 1) 首次登录
        open_doc('first')
        pg.click('#__go')
        pg.wait_for_function('() => window.__oauthOpts !== null || window.__errToasts().length', timeout=8000)
        d = pg.evaluate(state)
        check(d['oauth'] and d['oauth']['strategy'] == 'oauth_google', '首次·正常发起 oauth_google')
        check(len(d['signOuts']) == 0, '首次·无残留会话时不多余 signOut')
        check(not d['errToasts'] and not d['err'], '首次·零错误')
        check(d['load'] and d['load']['routerPush'] == 'function' and d['load']['hasUI'],
              '首次·no-op router 与 UI 构造器仍生效（signOut 不会卸载页面）')

        # 2) 退出账号后再次点 Google（用户报的场景）
        open_doc('residue')
        pg.wait_for_function('() => window.__mockClerk.session !== null', timeout=8000)
        pg.click('#__go')
        pg.wait_for_function('() => window.__oauthOpts !== null || window.__errToasts().length', timeout=8000)
        r = pg.evaluate(state)
        check(len(r['signOuts']) >= 1 and r['session'] is False,
              '残留·发起前 signOut 清掉 Clerk 会话（本站登出没清的那份）')
        check(r['signOuts'][0] and 'redirectUrl' in r['signOuts'][0],
              '残留·signOut 带 redirectUrl，不依赖 SDK 默认 "/" 导航')
        check(r['oauth'] and 'clerk=callback' in r['oauth']['redirectUrl'],
              '残留·清理后成功发起 OAuth（oauth_google 回调 /login?clerk=callback）')
        check(not r['errToasts'] and not any('already' in t['msg'].lower() for t in r['toasts']),
              '残留·不再出现 You\'re already signed in / 错误 toast')
        pg.screenshot(path=str(PREVIEW / 'z90_residue_desktop.png'))
        IMAGES.append(str(PREVIEW / 'z90_residue_desktop.png'))

        # 3) signOut 后 SDK 仍抛一次（竞态）→ 再清再重试
        open_doc('race')
        pg.click('#__go')
        pg.wait_for_function('() => window.__oauthOpts !== null || window.__errToasts().length', timeout=8000)
        q = pg.evaluate(state)
        check(q['oauthCalls'] == 2 and len(q['signOuts']) >= 2,
              '竞态·第一次被 SDK 拒绝后再清一次并重试（共 2 次发起）')
        check(q['oauth'] is not None and not q['errToasts'], '竞态·重试成功且零错误提示')

        # 4) 回跳路径绝不 signOut
        open_doc('callback')
        pg.wait_for_function("() => window.__posts.some(p=>p.url==='/api/auth/clerk/session')", timeout=8000)
        c = pg.evaluate(state)
        check(len(c['signOuts']) == 0, '回跳·finishClerkCallback 不调用 signOut（不清掉刚拿到的 session）')
        post = next((p for p in c['posts'] if p['url'] == '/api/auth/clerk/session'), None)
        check(post and post['body']['token'] == 'mock.session.jwt',
              '回跳·session.getToken() 的 JWT 仍正常交给 /session')
        check(any(t['msg'] == 'Google 登录成功' for t in c['toasts']) and 300 in c['timers'],
              '回跳·成功提示与跳 dashboard 不变')

        # 5) 非 already-signed-in 错误不被重试吞掉
        open_doc('hardfail')
        pg.click('#__go')
        pg.wait_for_function('() => window.__errToasts().length', timeout=8000)
        h = pg.evaluate(state)
        check(h['oauthCalls'] == 1 and len(h['signOuts']) == 0,
              '其它错误·不误触发 signOut / 不盲目重试')
        check(any('network down' in m for m in h['errToasts']), '其它错误·原样提示，不被吞掉')
        pg.screenshot(path=str(PREVIEW / 'z90_other_error.png'))
        IMAGES.append(str(PREVIEW / 'z90_other_error.png'))

        # 6) 手机视口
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
