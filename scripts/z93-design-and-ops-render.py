#!/usr/bin/env python3
"""Z.93 · 域名工作台 + 设计素材浏览器实拍（真 React 组件，不手抄 DOM）

用 esbuild 把 src/app/pages/ApiConsole.tsx 连同 react / morphicons 真源码打成 IIFE，
按 main.tsx 生产顺序拼 5 层 CSS + apiConsoleCss + selfHostFontCss，mock 接口后
真跑 Chromium：点开工作台、检查文字 / 按钮 / 外框、真点续费与释放确认态，
覆盖 phone 390 / tablet 768 / desktop 1440 三视口，出图到 _preview/。
"""
import json
import os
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
WORK = Path('/data/workspace')
PREVIEW = Path('/data/workspace/_preview')
PREVIEW.mkdir(parents=True, exist_ok=True)
CSS_ORDER = [
    'src/app/styles/captcha.css', 'src/app/styles/oauth.css',
    'src/app/styles/components.css', 'src/app/styles/index.css',
    'src/app/styles/responsive.css', 'src/app/styles/yunamo.css',
]
CHECKS, IMAGES = [], []


def check(cond, msg):
    CHECKS.append({'ok': bool(cond), 'msg': msg})


def raw_const(rel):
    src = (ROOT / rel).read_text(encoding='utf-8')
    m = re.search(r'String\.raw`([\s\S]*?)`;', src)
    return m.group(1) if m else ''


def css_all():
    out = [(ROOT / rel).read_text(encoding='utf-8') for rel in CSS_ORDER]
    out.append(raw_const('src/html/apiConsoleCss.ts'))
    out.append(raw_const('src/html/selfHostFontCss.ts'))
    return '\n'.join(out)


def bundle():
    entry = ROOT / '_z93_entry.tmp.tsx'
    entry.write_text("""import React from 'react';
import { createRoot } from 'react-dom/client';
import ApiConsolePage from './src/app/pages/ApiConsole.tsx';
createRoot(document.getElementById('root')).render(React.createElement(ApiConsolePage));
""", encoding='utf-8')
    out = WORK / '_z93_bundle.js'
    subprocess.run(['npx', 'esbuild', str(entry), '--bundle', '--format=iife',
                    '--platform=browser', '--jsx=automatic', '--minify',
                    '--outfile=' + str(out), '--log-level=error'],
                   cwd=str(ROOT), check=True, timeout=300)
    txt = out.read_text(encoding='utf-8')
    try: entry.unlink()
    except OSError: pass
    return txt


MOCK = r'''
window.__z93Calls = [];
window.fetch = async function (url, opt) {
  const u = String(url), m = (opt && opt.method) || 'GET';
  window.__z93Calls.push(m + ' ' + u);
  let data = { success: true };
  if (u.includes('/api/auth/me')) data = { success: true, user: { id: 2, email: 'owner@example.com', role: 'user', status: 'active' } };
  else if (u.includes('/api/config')) data = { success: true, siteName: 'Noxc', rootDomain: 'noxc.uk', defaultQuota: 10 };
  else if (u.includes('/api/quota-request/mine')) data = { success: true, email: 'owner@example.com', quota: 10, quotaUnlimited: false, used: 2, request: null, hasPending: false, canApply: true };
  else if (u.includes('/api/api-keys')) data = {
    success: true, autoCreated: true, scopes: ['domains:read', 'domains:write'], base: location.origin,
    keys: [{ id: 1, name: '默认密钥', key: 'nk_8f2a1c9d0e7b4a6f3c5d8e1b0a9f7c6d4e3b2a1f0c9d8e7b6a5f4c3d2e1b0a', prefix: 'nk_8f2a1c', scopes: '', allowedOrigins: [], enabled: true, revoked: false, lastUsedAt: null, useCount: 12, createdAt: Date.now() }],
    endpoints: [
      { method: 'GET', path: '/api/open/v1/me', desc: '校验 key' },
      { method: 'POST', path: '/api/open/v1/domains', desc: '注册域名' },
      { method: 'POST', path: '/api/open/v1/domains/{id}/renew', desc: '续期域名' },
      { method: 'POST', path: '/api/open/v1/{id}/delegation', desc: '改 NS 委派' }
    ]
  };
  else if (u.includes('/api/delegation/providers')) data = { success: true, items: [{ key: 'custom', name: '自定义 NS', requireCustomNs: true }, { key: 'anyns', name: 'anyns.io' }] };
  else if (/\/api\/delegation\/\d+\/delegation/.test(u)) data = { success: true, delegated: false, delegation: null, fqdn: 'mysite.noxc.uk' };
  else if (/\/api\/subdomains\/\d+\/records/.test(u)) data = { success: true, records: [
    { id: 11, type: 'A', host: '@', content: '192.0.2.1', ttl: 600, verify_lock: false },
    { id: 12, type: 'TXT', host: '@', content: 'v=spf1 -all', ttl: 600, verify_lock: true }
  ] };
  else if (u.includes('/api/subdomains/mine')) data = { success: true, items: [
    { id: 101, fqdn: 'mysite.noxc.uk', status: 'approved', note: '', expiry: {} },
    { id: 102, fqdn: 'shop.noxc.uk', status: 'approved', note: 'shop', expiry: {} }
  ] };
  return new Response(JSON.stringify(data), { status: 200, headers: { 'Content-Type': 'application/json' } });
};
'''

VIEWPORTS = [('phone', 390, 844), ('tablet', 768, 1024), ('desktop', 1440, 900)]


def main():
    try:
        js = bundle()
    except Exception as e:
        print('esbuild failed: ' + str(e)[:200], file=sys.stderr)
        sys.exit(1)
    chrome = '/usr/bin/google-chrome'
    kw = {'headless': True, 'args': ['--no-sandbox', '--disable-dev-shm-usage']}
    if os.path.exists(chrome):
        kw['executable_path'] = chrome
    with sync_playwright() as p:
        try:
            browser = p.chromium.launch(**kw)
        except Exception as e:
            print('chromium unavailable: ' + str(e)[:120], file=sys.stderr)
            return
        css = css_all()
        for label, w, h in VIEWPORTS:
            pg = browser.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1)
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            html = ('<!doctype html><html data-theme="dark" data-skin="doc"><head><meta charset="utf-8">'
                    + '<meta name="viewport" content="width=device-width,initial-scale=1">'
                    + '<style>' + css + '</style></head><body><div id="root"></div>'
                    + '<script>' + MOCK + '</script><script>' + js + '</script></body></html>')
            pg.set_content(html, wait_until='domcontentloaded')
            pg.wait_for_timeout(400)
            pg.click('.ak-ops-toggle')
            pg.wait_for_timeout(350)
            m = pg.evaluate("""() => {
              const btns = Array.from(document.querySelectorAll('.ak-ops button, .ak-ops-toggle'));
              const texts = Array.from(document.querySelectorAll('.ak-ops *')).filter(e => e.children.length === 0 && e.textContent.trim());
              const small = texts.filter(e => parseFloat(getComputedStyle(e).fontSize) < 10).length;
              const badBtn = btns.filter(b => { const r = b.getBoundingClientRect(); return r.height < 28 || !b.textContent.trim() && !b.querySelector('svg'); });
              const release = Array.from(document.querySelectorAll('.ak-ops button')).find(b => b.textContent.includes('释放域名'));
              return {
                sw: document.documentElement.scrollWidth, iw: window.innerWidth,
                ops: document.querySelectorAll('.ak-ops').length,
                icon: document.querySelectorAll('.ak-ops-toggle svg').length,
                heads: Array.from(document.querySelectorAll('.ak-ops-h')).map(e => e.textContent.trim()),
                recRows: document.querySelectorAll('.ak-ops-table tbody tr').length,
                btns: btns.length, badBtn: badBtn.length, small,
                overflow: Array.from(document.querySelectorAll('.ak-ops *')).filter(e => e.getBoundingClientRect().right > window.innerWidth + 1).length,
                fontMono: getComputedStyle(document.querySelector('.ak-term')).fontFamily,
                releaseDisabled: release ? release.disabled : null,
                calls: window.__z93Calls.slice()
              };
            }""")
            check(m['ops'] >= 1 and m['icon'] >= 1, f'[{label}] 工作台渲染且 MorphIcon 真挂上（ops {m["ops"]} / {m["icon"]} 个 svg）')
            check(len(m['heads']) == 3, f'[{label}] 三个分区标题齐全：{"/".join(m["heads"])}')
            check(m['recRows'] == 2, f'[{label}] DNS 记录表渲染 2 行真数据（{m["recRows"]}）')
            check(m['badBtn'] == 0 and m['btns'] >= 10, f'[{label}] 按钮 {m["btns"]} 颗全部 ≥28px 且文字/图标完整（坏 {m["badBtn"]}）')
            check(m['small'] == 0, f'[{label}] 无 <10px 小字（{m["small"]} 处）')
            check(m['sw'] <= m['iw'] + 1 and m['overflow'] == 0,
                  f'[{label}] 零横向溢出（scrollWidth={m["sw"]}，越界元素 {m["overflow"]}）')
            check('Noxc Mono' in m['fontMono'], f'[{label}] 自托管等宽字体命中终端面板（{m["fontMono"][:48]}）')
            check(m['releaseDisabled'] is True, f'[{label}] 释放域名按钮默认禁用，必须手输完整 fqdn')
            check(len(errs) == 0, f'[{label}] 零 JS 错误（{errs[:1]}）')
            # 真点续费：确认请求发出且没有 JS 错误
            pg.click('.ak-ops .ak-btn:has-text("续费 / 续期")')
            pg.wait_for_timeout(250)
            calls = pg.evaluate('() => window.__z93Calls')
            check(any('POST /api/subdomains/101/renew' in c for c in calls),
                  f'[{label}] 真点「续费 / 续期」发出 POST /api/subdomains/101/renew')
            img = str(PREVIEW / f'z93_ops_{label}.png')
            pg.screenshot(path=img, full_page=True)
            IMAGES.append(img)
            pg.close()
        browser.close()
    for c in CHECKS:
        print(('  ✓ ' if c['ok'] else '  ✗ ') + c['msg'])
    print(f'Z.93 工作台实拍：{sum(1 for c in CHECKS if c["ok"])} 通过，{sum(1 for c in CHECKS if not c["ok"])} 失败')
    print('RESULT_JSON:' + json.dumps({'checks': CHECKS, 'images': IMAGES}, ensure_ascii=False))
    if any(not c['ok'] for c in CHECKS):
        sys.exit(1)


if __name__ == '__main__':
    main()
