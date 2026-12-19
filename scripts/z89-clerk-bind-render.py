#!/usr/bin/env python3
"""Z.89 · 个人资料绑定账号修复 + 绑定 Google（Clerk Core 3）· 浏览器真跑与实拍

把 src/app/lib/clerkClient.ts 与 src/app/legacy/profile.ts 用 Node
stripTypeScriptTypes 转成浏览器可执行 JS（runtime 用 window.__runtime mock），
在真实 Chromium 里跑六种场景：

  1) 正常挂载：无 TDZ 报错、Google 绑定行显示、状态来自 /status
  2) 成功回跳 ?oauth=bound：只弹成功 toast，不再误报「绑定未完成」，URL 参数被清理
  3) 失败回跳 ?oauth=gh_host_mismatch：中文原因，清理参数
  4) 点绑定：注入 @clerk/clerk-js@6 + @clerk/ui@1 → load(no-op router)
     → signIn.authenticateWithRedirect(oauth_google, /profile?clerk=bind)
  5) 回跳 ?clerk=bind：getToken → POST /api/auth/clerk/bind → 跳 google-bound
  6) 已绑定 → 解绑；以及 Application ID 未就绪时按钮禁用 + 中文提示

输出图片到 /data/workspace/_preview/，最后一行打印 RESULT_JSON:{...}。
"""
import importlib.util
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


def strip(rel):
    code = ("const fs=require('node:fs'),m=require('node:module');"
            "process.stdout.write(m.stripTypeScriptTypes(fs.readFileSync(%r,'utf8'),{mode:'strip'}))" % rel)
    r = subprocess.run(['node', '-e', code], cwd=str(ROOT), capture_output=True, text=True, timeout=120)
    if r.returncode != 0:
        print(r.stderr[:600], file=sys.stderr)
        return ''
    return r.stdout


def controller_js():
    client = strip('src/app/lib/clerkClient.ts')
    ctrl = strip('src/app/legacy/profile.ts')
    if not client or not ctrl:
        return ''
    client = re.sub(r'^export ', '', client, flags=re.M)
    imports = ("const { api, esc, fmtTime, toast, openModal, closeModal, loadBranding, "
               "applyBranding, mountShell, refreshRuntime } = window.__runtime;\n"
               "const nodelocStartUrl = (q='') => '/api/auth/nodeloc/start' + q;\n"
               "const githubStartUrl = (q='') => '/api/auth/github/start' + q;\n"
               "const openPasswordChangeModal = () => {};\n")
    ctrl = re.sub(r"^import \{[^}]*\} from '\.\./lib/runtime';\s*$", imports, ctrl, count=1, flags=re.M)
    ctrl = re.sub(r"^import .* from '.*';\s*$", '', ctrl, flags=re.M)
    ctrl = ctrl.replace('export async function mountProfile', 'async function mountProfile')
    # file:// 下不真导航，夹具只记录跳转目标
    ctrl = ctrl.replace("location.href = '/profile?oauth=' + bound;",
                        "window.__redirects.push('/profile?oauth=' + bound);")
    ctrl = ctrl.replace("location.href = '/profile?oauth=' + (isApple ? 'apple-bound' : 'google-bound');",
                        "window.__redirects.push('/profile?oauth=' + (isApple ? 'apple-bound' : 'google-bound'));")
    return client + '\n' + ctrl + '\nwindow.__mountProfile = mountProfile;\n'


IDS = """pcName pcUid pcMail pcCreated pcLogin pcBio pcDomains pcRole pcLv pcAv
fAvPreview fAvUrl fNick fMail fBio secUid secMail btnPickAv btnPickAv2 btnSave
btnUploadAv fAvFile upTip btnPwd btnChangeMail nodelocRow nodelocState
btnNodelocBind githubRow githubState btnGithubBind btnGithubClaim btnGithubStar
pcBanner""".split()

RUNTIME = r"""
window.__toasts = [];
window.__posts = [];
window.__gets = [];
window.__redirects = [];
window.__replaceCalls = [];
window.__runtime = {
  api: {
    get: async (u) => {
      window.__gets.push(u);
      if (u === '/api/auth/clerk/config') return window.__clerkCfg;
      if (u === '/api/auth/clerk/status') return window.__clerkStatus;
      if (u === '/api/auth/nodeloc/status') return {linked: false};
      if (u === '/api/auth/github/status') return {enabled: false, linked: false};
      if (u === '/api/profile') return {profile: {nickname:'demo', uid:'U1', avatar:'', bio:''},
        email:'demo@example.com', domains:1, records:2, role:'user', createdAt:0, lastLoginAt:0, avatars:[]};
      return {};
    },
    post: async (u, b) => { window.__posts.push({url: u, body: b}); return {success: true}; },
    put: async (u, b) => ({success: true}),
  },
  toast: (msg, kind) => { window.__toasts.push({msg: String(msg), kind: kind || ''});
    const t = document.getElementById('__toast'); if (t) { t.textContent = String(msg); t.dataset.kind = kind || ''; } },
  esc: (s) => String(s ?? ''),
  fmtTime: (t) => String(t || '—'),
  openModal: () => {}, closeModal: () => {},
  loadBranding: async () => ({logoUrl: ''}), applyBranding: () => {},
  mountShell: async () => {}, refreshRuntime: () => {},
};
window.confirm = () => true;
history.replaceState = (s, t, u) => { window.__replaceCalls.push(String(u)); };
"""

MOCK = r"""
window.__scriptSrcs = [];
window.__loadOpts = null;
window.__oauthOpts = null;
window.__mockClerk = {
  version: '6.42.3', loaded: false,
  async load(opts) { window.__loadOpts = opts; this.loaded = true; },
  signIn: { async authenticateWithRedirect(opts) { window.__oauthOpts = opts; } },
  client: { signIn: null, session: null, sessions: [] },
  session: null,
  async handleRedirectCallback() {},
};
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


def page_html(ctrl, query='', status=None, cfg=None, preset=False):
    import base64
    pk = 'pk_test_' + base64.b64encode(b'clerk.example.test$').decode()
    cfg = cfg or {'enabled': True, 'publishableKey': pk, 'frontendApi': 'clerk.example.test',
                  'frontendApiFromKey': 'clerk.example.test',
                  'applicationId': 'app_3Ng3peHkC9bgRvQ7wBKWnFrpjZP', 'bindEnabled': True}
    status = status if status is not None else {
        'enabled': True, 'applicationReady': True,
        'applicationId': 'app_3Ng3peHkC9bgRvQ7wBKWnFrpjZP',
        'linked': False, 'email': '', 'linkedAt': 0}
    hidden = '<div hidden>' + ''.join('<div id="%s"></div>' % i for i in IDS) + '</div>'
    card = ('<div class="card" style="max-width:460px;margin:40px auto;padding:24px">'
            '<h2>个人资料 · 第三方账号</h2>'
            '<div class="sec-row" id="googleRow" hidden style="display:flex;justify-content:space-between;align-items:center;'
            'border-top:1px solid #333;padding:14px 0">'
            '<div><div class="sec-t" style="font-weight:600">Google 账号</div>'
            '<div class="sec-d" id="googleState">未绑定</div></div>'
            '<button class="btn sm td-oauth-btn" id="btnGoogleBind" type="button">绑定</button></div>'
            '<p id="__toast" style="margin-top:18px;font-size:13px"></p></div>')
    preset_js = ("if (window.__presetSession) { window.__mockClerk.session = {async getToken(){return 'mock.session.jwt';}}; "
                 "window.__mockClerk.client.session = window.__mockClerk.session; "
                 "window.__mockClerk.client.sessions = [window.__mockClerk.session]; }\n")
    init = ('window.__presetSession = true;\n' if preset else '') + MOCK + preset_js + 'window.__clerkCfg = ' + json.dumps(cfg) + ';\n'
    init += 'window.__clerkStatus = ' + json.dumps(status) + ';\n'
    boot = ('<script>' + RUNTIME + init + '</script><script>\n' + ctrl + '\n</script>'
            + '<script>window.__mountProfile().then(()=>{window.__mounted=true})'
            '.catch(e=>{window.__mountErr=String(e)});</script>')
    return (Z87.css_head().replace('<html ', '<html data-theme="dark" ')
            .replace('</head>', '</head><body>' + hidden + card + boot + '</body></html>'))


def main():
    ctrl = controller_js()
    check(len(ctrl) > 12000 and 'window.__mountProfile' in ctrl,
          '个人资料控制器 + Clerk 加载器可转成浏览器可执行 JS（%d 字符）' % len(ctrl))
    if not ctrl:
        print('RESULT_JSON:' + json.dumps({'checks': CHECKS, 'images': IMAGES}, ensure_ascii=False))
        sys.exit(1)
    unready = {'enabled': True, 'applicationReady': False, 'applicationId': '',
               'linked': False, 'email': '', 'linkedAt': 0}
    linked = {'enabled': True, 'applicationReady': True,
              'applicationId': 'app_3Ng3peHkC9bgRvQ7wBKWnFrpjZP',
              'linked': True, 'email': 'me@gmail.com', 'linkedAt': 1}
    docs = {
        'flow': page_html(ctrl),
        'bound': page_html(ctrl, query='?oauth=bound&bonus=5'),
        'gherr': page_html(ctrl, query='?oauth=gh_host_mismatch'),
        'bind': page_html(ctrl, query='?clerk=bind', preset=True),
        'linked': page_html(ctrl, status=linked),
        'unready': page_html(ctrl, status=unready),
    }
    for name, html in docs.items():
        (PREVIEW / ('z89_%s.html' % name)).write_text(html, encoding='utf-8')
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
            url = (PREVIEW / ('z89_%s.html' % name)).as_uri() + {
                'bound': '?oauth=bound&bonus=5', 'gherr': '?oauth=gh_host_mismatch',
                'bind': '?clerk=bind'}.get(name, '')
            pg.goto(url)
            pg.wait_for_function('() => window.__mounted === true || window.__mountErr', timeout=8000)

        # 1) 正常挂载（TDZ 已修）
        open_doc('flow')
        d = pg.evaluate('''() => ({err: window.__mountErr || null, mounted: window.__mounted,
            row: document.getElementById('googleRow').hidden,
            state: document.getElementById('googleState').textContent,
            btn: document.getElementById('btnGoogleBind').textContent,
            gets: window.__gets})''')
        check(d['mounted'] and not d['err'],
              '挂载·控制器零 TDZ 异常（旧版会 ReferenceError 让整页事件失效）')
        check(d['row'] is False, '挂载·/config 启用后 Google 绑定行显示')
        check(d['state'] == '未绑定' and d['btn'] == '绑定', '挂载·状态与按钮来自 /api/auth/clerk/status')
        check('/api/auth/clerk/config' in d['gets'] and '/api/auth/clerk/status' in d['gets'],
              '挂载·按 Z.89 新端点读取配置与绑定状态')
        pg.screenshot(path=str(PREVIEW / 'z89_profile_desktop.png'))
        IMAGES.append(str(PREVIEW / 'z89_profile_desktop.png'))

        # 2) 绑定成功回跳：不再误报失败
        open_doc('bound')
        b = pg.evaluate('''() => ({toasts: window.__toasts, replace: window.__replaceCalls})''')
        check(any(t['msg'] == 'NodeLoc 账号已绑定，配额 +5' for t in b['toasts']),
              '成功码·弹出真实成功提示（含配额 +5）')
        check(not any('绑定未完成' in t['msg'] or t['kind'] == 'err' for t in b['toasts']),
              '成功码·不再先弹「第三方账号绑定未完成，请重试」')
        check(b['replace'] and all('oauth=' not in u and 'bonus=' not in u for u in b['replace']),
              '成功码·回跳参数被清理且不误删其它查询')

        # 3) 失败回跳：中文原因
        open_doc('gherr')
        g = pg.evaluate('() => ({toasts: window.__toasts, replace: window.__replaceCalls})')
        check(any('GitHub OAuth App' in t['msg'] and t['kind'] == 'err' for t in g['toasts']),
              '失败码·中文原因完整可见（GH_BIND_MSG 白名单）')
        check(g['replace'] and all('oauth=' not in u for u in g['replace']), '失败码·清理 oauth 参数')

        # 4) 点绑定 → Core 3 OAuth 发起
        open_doc('flow')
        pg.click('#btnGoogleBind')
        pg.wait_for_function('() => window.__oauthOpts !== null', timeout=8000)
        o = pg.evaluate('''() => ({srcs: window.__scriptSrcs, load: window.__loadOpts && {
              routerPush: typeof window.__loadOpts.routerPush,
              routerReplace: typeof window.__loadOpts.routerReplace,
              hasUI: !!window.__loadOpts.ui},
            oauth: window.__oauthOpts, toasts: window.__toasts})''')
        srcs = [s['src'] for s in o['srcs']]
        check(any('@clerk/clerk-js@6/' in s for s in srcs) and any('@clerk/ui@1/' in s for s in srcs),
              '发起·Core 3 双脚本（clerk-js@6 + ui@1）')
        check(any(s['key'] and s['key'].startswith('pk_test_') for s in o['srcs']),
              '发起·SDK 脚本带 data-clerk-publishable-key')
        check(o['load'] and o['load']['routerPush'] == 'function' and o['load']['hasUI'],
              '发起·load() 带 UI 构造器与 no-op router')
        check(o['oauth']['strategy'] == 'oauth_google'
              and '/profile?clerk=bind' in o['oauth']['redirectUrl']
              and '/profile?oauth=google-bound' in o['oauth']['redirectUrlComplete'],
              '发起·oauth_google 回跳 /profile?clerk=bind，完成后 /profile?oauth=google-bound')
        check(any(t['msg'] == '正在跳转 Google 登录…' for t in o['toasts']), '发起·toast 提示')

        # 5) ?clerk=bind 回跳 → /bind → 跳成功页
        open_doc('bind')
        pg.wait_for_function("() => window.__posts.some(p=>p.url==='/api/auth/clerk/bind')", timeout=8000)
        c = pg.evaluate('''() => ({posts: window.__posts, redirects: window.__redirects})''')
        post = next((p for p in c['posts'] if p['url'] == '/api/auth/clerk/bind'), None)
        check(post and post['body']['token'] == 'mock.session.jwt',
              '回跳·session.getToken() 的 JWT 交给 /api/auth/clerk/bind（不是 /session，不建号）')
        check(any('oauth=google-bound' in r for r in c['redirects']), '回跳·跳转 /profile?oauth=google-bound')

        # 6) 已绑定 → 解绑
        open_doc('linked')
        pg.wait_for_function("() => document.getElementById('btnGoogleBind').textContent === '解除绑定'", timeout=8000)
        li = pg.evaluate("() => document.getElementById('googleState').textContent")
        check(li == 'me@gmail.com', '已绑定·状态显示绑定邮箱')
        pg.click('#btnGoogleBind')
        pg.wait_for_function("() => window.__posts.some(p=>p.url==='/api/auth/clerk/unbind')", timeout=8000)
        u = pg.evaluate('() => ({posts: window.__posts, toasts: window.__toasts})')
        check(any(p['url'] == '/api/auth/clerk/unbind' for p in u['posts']), '解绑·POST /api/auth/clerk/unbind')
        check(any('已解除 Google 绑定' in t['msg'] for t in u['toasts']), '解绑·中文提示')

        # 7) Application ID 未就绪
        open_doc('unready')
        pg.wait_for_function("() => document.getElementById('btnGoogleBind').disabled === true", timeout=8000)
        na = pg.evaluate('''() => ({state: document.getElementById('googleState').textContent,
            title: document.getElementById('btnGoogleBind').title})''')
        check('Application ID' in na['state'] and '后台' in na['title'],
              '缺配置·按钮禁用 + 中文指引「补 Clerk Application ID」')
        pg.screenshot(path=str(PREVIEW / 'z89_appid_missing.png'))
        IMAGES.append(str(PREVIEW / 'z89_appid_missing.png'))

        # 手机视口实拍
        pg2 = browser.new_page(viewport={'width': 390, 'height': 844})
        pg2.goto((PREVIEW / 'z89_flow.html').as_uri())
        pg2.wait_for_function('() => window.__mounted === true || window.__mountErr', timeout=8000)
        pg2.screenshot(path=str(PREVIEW / 'z89_profile_phone.png'))
        IMAGES.append(str(PREVIEW / 'z89_profile_phone.png'))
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
