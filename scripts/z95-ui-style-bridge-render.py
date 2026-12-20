#!/usr/bin/env python3
"""Z.95 · 外观风格真组件实拍：真 Profile.tsx + 全量皮肤层，点五套风格看计算色

用 esbuild 把 src/app/pages/Profile.tsx（含 ThemePicker）打成 IIFE，按 main.tsx
生产顺序拼 5 层 CSS + 全部注入层（含新增桥接层），真跑 Chromium：
  · 五套风格各自的 body / 卡片 / 按钮 / 顶栏计算色确实不同且跟 Z.77 配色一致
  · soft = 未加桥接层的 Z.87 纯黑口径（零回退）
  · 形状硬约束不漂移：980px 窄容器 / 32px 按钮 / 零横向溢出 / 零 JS 错误
  · 真点选择卡 → dataset.themeStyle / localStorage 更新且样式立即重算
出图到 _preview/。无 Chromium 时静默跳过（阻断由静态回归承担）。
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
    'src/app/styles/shell.css', 'src/app/styles/captcha.css', 'src/app/styles/oauth.css',
    'src/app/styles/design-system.css', 'src/app/styles/nodeloc-skin.css',
]
# 与 main.tsx 注入顺序严格一致，桥接层必须排在 PFS 最终层之后
INJECT = [
    'src/html/liquidGlassCss.ts', 'src/html/frontendMotionCss.ts', 'src/html/feokFrontCss.ts',
    'src/html/blueOrbitCss.ts', 'src/html/desktopWorkspaceCss.ts', 'src/html/forceDarkCss.ts',
    'src/html/feokMotionCss.ts', 'src/html/feokAdminCss.ts', 'src/html/glisseSkinCss.ts',
    'src/html/pfsPortalSkinCss.ts', 'src/html/uiStyleBridgeCss.ts', 'src/html/selfHostFontCss.ts',
]
CHECKS, IMAGES = [], []


def check(cond, msg):
    CHECKS.append({'ok': bool(cond), 'msg': msg})


def all_raw_consts(rel):
    src = (ROOT / rel).read_text(encoding='utf-8')
    return '\n'.join(re.findall(r'String\.raw`([\s\S]*?)`;', src))


def css_all(with_bridge=True):
    out = [(ROOT / rel).read_text(encoding='utf-8') for rel in CSS_ORDER]
    for rel in INJECT:
        if not with_bridge and rel.endswith('uiStyleBridgeCss.ts'):
            continue
        out.append(all_raw_consts(rel))
    return '\n'.join(out)


def bundle():
    entry = ROOT / '_z95_entry.tmp.tsx'
    entry.write_text("""import React from 'react';
import { createRoot } from 'react-dom/client';
import ProfilePage from './src/app/pages/Profile.tsx';
createRoot(document.getElementById('root')).render(React.createElement(ProfilePage));
""", encoding='utf-8')
    out = WORK / '_z95_bundle.js'
    subprocess.run(['npx', 'esbuild', str(entry), '--bundle', '--format=iife',
                    '--platform=browser', '--jsx=automatic', '--minify',
                    '--outfile=' + str(out), '--log-level=error'],
                   cwd=str(ROOT), check=True, timeout=300)
    txt = out.read_text(encoding='utf-8')
    try:
        entry.unlink()
    except OSError:
        pass
    return txt


MOCK = r'''
window.fetch = async function (url) {
  const u = String(url);
  let data = { success: true };
  if (u.includes('/api/auth/me')) data = { success: true, user: { id: 2, email: 'owner@example.com', role: 'user', status: 'active' } };
  else if (u.includes('/api/config')) data = { success: true, siteName: 'Noxc', rootDomain: 'noxc.uk' };
  else if (u.includes('/api/profile')) data = { success: true, profile: { nick: 'tester', email: 'owner@example.com', avatar: '' } };
  else if (u.includes('/api/subdomains/mine')) data = { success: true, items: [] };
  return new Response(JSON.stringify(data), { status: 200, headers: { 'Content-Type': 'application/json' } });
};
'''

# 与 glisseSkinCss §16 / Z.77 五套配色一一对应（PFS 语义映射后的期望值）
EXPECT = {
    'soft': ('rgb(0, 0, 0)', 'rgb(20, 20, 20)', 'rgb(255, 255, 255)'),
    'deep': ('rgb(6, 8, 11)', 'rgb(15, 18, 24)', 'rgb(143, 184, 255)'),
    'graphite': ('rgb(35, 38, 44)', 'rgb(47, 51, 59)', 'rgb(166, 200, 255)'),
    'nord': ('rgb(46, 52, 64)', 'rgb(59, 66, 82)', 'rgb(136, 192, 208)'),
    'mocha': ('rgb(24, 24, 37)', 'rgb(30, 30, 46)', 'rgb(137, 180, 250)'),
}
NAMES = ['柔和', '深邃', '石墨', '极地', '摩卡']


def metrics(pg):
    return pg.evaluate("""() => {
      const g = (s) => getComputedStyle(document.querySelector(s));
      const btn = document.querySelector('.pc-av-btn') || document.querySelector('button');
      const grad = Array.from(document.querySelectorAll('body *')).filter(
        e => /gradient/.test(getComputedStyle(e).backgroundImage || '')).length;
      return {
        body: g('body').backgroundColor, fg: g('body').color,
        card: g('.card').backgroundColor, btn: btn ? getComputedStyle(btn).backgroundColor : '',
        btnH: btn ? getComputedStyle(btn).height : '',
        top: g('.topbar') ? g('.topbar').backgroundColor : '',
        shell: g('.main') ? g('.main').maxWidth : '',
        sw: document.documentElement.scrollWidth, iw: window.innerWidth,
        grad, style: document.documentElement.dataset.themeStyle,
        saved: localStorage.getItem('noxc-ui-style'),
      };
    }""")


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
        for label, w, h in [('desktop', 1440, 900), ('phone', 390, 844)]:
            pg = browser.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1)
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            html = ('<!doctype html><html data-theme="dark" data-theme-style="soft"><head><meta charset="utf-8">'
                    + '<meta name="viewport" content="width=device-width,initial-scale=1">'
                    + '<style>' + css + '</style></head><body><div id="root"></div>'
                    + '<script>' + MOCK + '</script><script>' + js + '</script></body></html>')
            pg.route('http://noxc.test/', lambda r: r.fulfill(
                status=200, content_type='text/html', body=html))
            pg.goto('http://noxc.test/', wait_until='domcontentloaded')
            pg.wait_for_timeout(500)
            check(pg.evaluate("() => document.querySelectorAll('.ui-style-opt').length") == 5,
                  f'[{label}] 真 Profile.tsx 渲染出 5 张外观风格选择卡')
            seen = set()
            btn_colors = set()
            top_colors = set()
            grad_base = None
            for st, name in zip(EXPECT, NAMES):
                pg.click(f'.ui-style-opt:has-text("{name}")')
                pg.wait_for_timeout(140)
                m = metrics(pg)
                eb, ec, ebtn = EXPECT[st]
                check(m['style'] == st and m['saved'] == st,
                      f'[{label}] 点「{name}」写 dataset.themeStyle 与 localStorage（{st}）')
                check(m['body'] == eb and m['card'] == ec and m['btn'] == ebtn,
                      f'[{label}] 「{name}」计算色 = {eb} / {ec} / {ebtn}（实得 {m["body"]} / {m["card"]} / {m["btn"]}）')
                if grad_base is None:
                    grad_base = m['grad']
                check(m['shell'] == '980px' and m['btnH'] == '32px' and m['grad'] == grad_base,
                      f'[{label}] 「{name}」形状硬约束不漂移（980px / 32px / 渐变元素不增减）')
                check(m['sw'] <= m['iw'] + 1, f'[{label}] 「{name}」零横向溢出（{m["sw"]}）')
                seen.add((m['body'], m['card'], m['btn']))
                btn_colors.add(m['btn'])
                top_colors.add(m['top'])
            check(len(seen) == 5, f'[{label}] 五套风格产生 5 组不同的计算色（不是点了没反应）')
            check(len(btn_colors) == 5, f'[{label}] 主按钮色也随风格产生 5 种变化（实得 {sorted(btn_colors)}）')
            check(len(top_colors) >= 4, f'[{label}] sticky 顶栏跟随风格换同系半透明（实得 {sorted(top_colors)}）')
            check(len(errs) == 0, f'[{label}] 零 JS 错误（{errs[:1]}）')
            img = str(PREVIEW / f'z95_style_{label}.png')
            pg.screenshot(path=img, full_page=True)
            IMAGES.append(img)
            pg.close()

        # 对照组：不注入桥接层时，五套风格必须仍然完全相同（复现原 bug）
        pg = browser.new_page(viewport={'width': 1440, 'height': 900})
        no_bridge = css_all(with_bridge=False)
        ctrl_html = ('<!doctype html><html data-theme="dark"><head><meta charset="utf-8"><style>' + no_bridge
                     + '</style></head><body><div class="page-root"><div class="topbar"></div><main class="main">'
                     + '<div class="wrap"><div class="card"><button class="btn">保存</button></div></div></main></div></body></html>')
        pg.route('http://noxc.test/', lambda r: r.fulfill(status=200, content_type='text/html', body=ctrl_html))
        pg.goto('http://noxc.test/', wait_until='domcontentloaded')
        old = set()
        for st in EXPECT:
            pg.evaluate('(s) => document.documentElement.dataset.themeStyle = s', st)
            pg.wait_for_timeout(80)
            old.add(pg.evaluate("() => getComputedStyle(document.body).backgroundColor + '|' + getComputedStyle(document.querySelector('.card')).backgroundColor"))
        check(len(old) == 1,
              '反向对照：不注入桥接层时五套风格仍是同一套色（复现「点了没效果」）')
        pg.close()
        browser.close()
    for c in CHECKS:
        print(('  ✓ ' if c['ok'] else '  ✗ ') + c['msg'])
    print(f'Z.95 外观风格实拍：{sum(1 for c in CHECKS if c["ok"])} 通过，{sum(1 for c in CHECKS if not c["ok"])} 失败')
    print('RESULT_JSON:' + json.dumps({'checks': CHECKS, 'images': IMAGES}, ensure_ascii=False))
    if any(not c['ok'] for c in CHECKS):
        sys.exit(1)


if __name__ == '__main__':
    main()
