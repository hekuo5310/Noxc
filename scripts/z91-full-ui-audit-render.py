#!/usr/bin/env python3
"""Z.91 · 全站 UI 巡检：所有真源页面夹具 × 4 视口，真跑 Chromium 查文字/按钮/外框 bug

复用 Z.87 的 PROBE（零外链、按生产顺序拼好的 CSS 夹具），覆盖：
  首页 / 工作区 / 后台门户 / feok 前台 / Admin Portal / 登录链路 / 个人资料链路 /
  yunamo hero / 桌面工作区 / 域名管理 / 手机工作区 等真源夹具。
每个夹具跑 390×844、768×1024、1024×768、1440×900 四个视口，逐项检查：
  · 文字：undefined / NaN / [object Object]、nowrap 截断、<10px 小字
  · 按钮：高 <28、宽 <24、文字被裁、pointer-events:none、字号 <12
  · 外框：卡片越过视口、边框 >1.5px、渐变背景、非契约投影
  · 页面：横向溢出、可见元素越过右边界、零 JS 错误

结果写 /data/workspace/_preview/z91_ui_audit.json，最后一行 RESULT_JSON:{...}。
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


def check(cond, msg):
    CHECKS.append({'ok': bool(cond), 'msg': msg})


def load_module(name, rel):
    spec = importlib.util.spec_from_file_location(name, ROOT / rel)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


Z87 = load_module('z87', 'scripts/z87-pfs-portal-render.py')

# 真源夹具白名单（历史专项诊断夹具不纳入，避免误报）
NAMES = [
    'z87_home.html', 'z87_workspace.html', 'z87_admin.html',
    'feok_front_fixture.html', 'feok_front_inner_fixture.html', '_admin_portal.html',
    'yunamo_hero_fixture.html', '_nodeloc_shell.html', '_nodeloc_shell_dark.html',
    'z88_flow.html', 'z88_callback.html', 'z88_blocked.html', 'z88_badhost.html',
    'z89_flow.html', 'z89_bind.html', 'z89_bound.html', 'z89_gherr.html',
    'z90_residue.html', 'z90_first.html', 'z90_callback.html', 'z90_other_error.html',
]

VIEWPORTS = [
    {'width': 390, 'height': 844, 'name': 'phone'},
    {'width': 768, 'height': 1024, 'name': 'tablet'},
    {'width': 1024, 'height': 768, 'name': 'ipad'},
    {'width': 1440, 'height': 900, 'name': 'desktop'},
]


def main():
    # 先确保 z87 三个真源页面夹具是最新产物
    try:
        for kind in ('home', 'workspace', 'admin'):
            (PREVIEW / ('z87_%s.html' % kind)).write_text(Z87.build_page(kind), encoding='utf-8')
    except Exception as e:
        print('z87 fixture build failed: ' + str(e)[:160], file=sys.stderr)

    docs = [(n, PREVIEW / n) for n in NAMES if (PREVIEW / n).exists()]
    check(len(docs) >= 8, '纳入巡检的真源夹具 ≥8 个（实际 %d）' % len(docs))
    exe = ('/usr/local/bin/chromium' if Path('/usr/local/bin/chromium').exists()
           else '/usr/bin/google-chrome' if Path('/usr/bin/google-chrome').exists() else None)
    kw = {'args': ['--no-sandbox', '--disable-dev-shm-usage']}
    if exe:
        kw['executable_path'] = exe
    report = {'viewports': [v['name'] for v in VIEWPORTS], 'pages': {}, 'issues': []}
    with sync_playwright() as pw:
        try:
            browser = pw.chromium.launch(**kw)
        except Exception as e:
            print('chromium not available: ' + str(e)[:120], file=sys.stderr)
            sys.exit(0)
        pg = browser.new_page(viewport={'width': 1440, 'height': 900})
        js_errors = []
        pg.on('pageerror', lambda e: js_errors.append(str(e)))
        for name, path in docs:
            report['pages'][name] = {}
            for v in VIEWPORTS:
                pg.set_viewport_size({'width': v['width'], 'height': v['height']})
                pg.goto(path.as_uri())
                pg.wait_for_timeout(120)
                d = pg.evaluate(Z87.PROBE)
                issues = []
                if d['badText']:
                    issues.append({'kind': 'text', 'detail': d['badText']})
                if d['cut']:
                    issues.append({'kind': 'cut', 'count': len(d['cut']), 'sample': d['cut'][:3]})
                if d['tiny']:
                    issues.append({'kind': 'tiny', 'count': len(d['tiny']), 'sample': d['tiny'][:3]})
                if d['badBtn']:
                    issues.append({'kind': 'button', 'count': len(d['badBtn']), 'sample': d['badBtn'][:3]})
                if d['badFrame']:
                    issues.append({'kind': 'frame', 'count': len(d['badFrame']), 'sample': d['badFrame'][:3]})
                if d['scroll'] > d['inner'] + 3:
                    issues.append({'kind': 'overflow', 'scroll': d['scroll'], 'inner': d['inner']})
                if d['overRight']:
                    issues.append({'kind': 'overRight', 'count': len(d['overRight']), 'sample': d['overRight'][:3]})
                report['pages'][name][v['name']] = {
                    'buttons': d['btnCount'], 'frames': d['frameCount'],
                    'radii': d['radii'], 'issues': issues,
                }
                for it in issues:
                    report['issues'].append({'page': name, 'viewport': v['name'], **it})
        browser.close()
    check(not js_errors, '零 JS 错误' + (('：' + js_errors[0][:120]) if js_errors else ''))
    (PREVIEW / 'z91_ui_audit.json').write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding='utf-8')
    total = len(report['issues'])
    print('全站 UI 巡检：%d 夹具 × %d 视口 = %d 组，%d 项问题' %
          (len(docs), len(VIEWPORTS), len(docs) * len(VIEWPORTS), total))
    for it in report['issues'][:40]:
        print('  %s / %s / %s %s' % (it['page'], it['viewport'], it['kind'],
                                     json.dumps(it.get('detail') or it.get('sample') or it.get('scroll') or '', ensure_ascii=False)[:160]))
    for c in CHECKS:
        print(('  ✓ ' if c['ok'] else '  ✗ ') + c['msg'])
    print('RESULT_JSON:' + json.dumps({'checks': CHECKS, 'issue_count': total,
                                      'report': str(PREVIEW / 'z91_ui_audit.json')}, ensure_ascii=False))
    if any(not c['ok'] for c in CHECKS):
        sys.exit(1)


if __name__ == '__main__':
    main()
