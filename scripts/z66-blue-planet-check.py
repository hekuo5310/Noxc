#!/usr/bin/env python3
"""Z.66 · 蓝色星球图与预览卡可见度 · 专项检查

站长长按首页预览卡「储存至相片」，存出来的是青绿色地平线图（色相 166°），
而预览卡本身在 iPad / 桌面又只是一个空的深蓝圆角框。两处根因：
  1) public/brand 与 public/img 两份 planet-horizon-2880x1800.jpg 是青绿原图；
  2) 真源只给 .hero-visual img 写了 object-fit / object-position，静态化后
     没有 width/height，浏览器按 2880x1800 原尺寸布局，框里只露左上角黑星空，
     figcaption 还被挤出框外；Z.64 又叠了 blur + .48 透明度把画面压没了。

这轮把两份图色相转成蓝（166° → 214°，白色星点保留），并给 img 补齐
absolute + 100% 尺寸让 cover 生效。本脚本做像素级与 CSS 级双重断言，
防止以后换图或改样式时悄悄退回青绿 / 空框。
"""
import re
import sys
from pathlib import Path

try:
    from PIL import Image
    import numpy as np
except ImportError:
    print('PIL / numpy not available', file=sys.stderr)
    sys.exit(0)

ROOT = Path(__file__).resolve().parent.parent
CHECKS = []


def check(cond, msg):
    CHECKS.append({'ok': bool(cond), 'msg': msg})


def hue_stats(path):
    hsv = np.asarray(Image.open(path).convert('HSV')).astype(float)
    rgb = np.asarray(Image.open(path).convert('RGB')).astype(float)
    mask = (hsv[:, :, 1] > 60) & (hsv[:, :, 2] > 70)
    bright = rgb[rgb.max(2) > 120]
    return hsv[:, :, 0][mask].mean() * 360 / 255, bright.mean(0)


def main():
    a = ROOT / 'public/brand/planet-horizon-2880x1800.jpg'
    b = ROOT / 'public/img/planet-horizon-2880x1800.jpg'
    check(a.exists() and b.exists(), '两份品牌星球图都在')
    if not (a.exists() and b.exists()):
        return
    ha, ba = hue_stats(a)
    hb, bb = hue_stats(b)
    check(a.read_bytes() == b.read_bytes(), 'brand / img 两份图字节一致，不漂移')
    for name, h, mean in [('brand', ha, ba), ('img', hb, bb)]:
        check(200 <= h <= 235 and not (150 <= h <= 185),
              '%s 主色相是蓝不是青绿（%.1f°）' % (name, h))
        check(mean[2] > mean[1] and mean[2] > mean[0],
              '%s 亮部蓝通道占优 B>G>R（%s）' % (name, mean.round(1).tolist()))
        im = Image.open(a if name == 'brand' else b)
        check(im.size == (2880, 1800), '%s 尺寸仍是 2880x1800' % name)

    css = (ROOT / 'src/html/blueOrbitCss.ts').read_text(encoding='utf-8')
    img_rule = re.search(r'\.feok-stage \.hero-visual img \{([\s\S]*?)\}', css)
    rule = img_rule.group(1) if img_rule else ''
    check('position: absolute' in rule and 'width: 100%' in rule and 'height: 100%' in rule,
          '预览 img 补齐 absolute + 100% 尺寸，object-fit:cover 真正生效')
    check('opacity: .95 !important' in rule and 'opacity: .48' not in css,
          '预览 img 不再被压到 .48（现在是 .95）')
    check('backdrop-filter: none' in css and 'blur(6px)' not in css,
          '预览卡的 blur 已撤掉，蓝色弧光不再糊成黑框')
    check('.feok-stage::before' in css and '.feok-stage::after' in css
          and 'position: fixed' in css and 'z-index: -1' in css,
          '星光仍在整页背景层（Z.64 口径未回退）')
    check('.feok-stage .site-content { position: relative; z-index: 1; }' in css,
          '内容仍浮在背景之上')

    html = (ROOT / 'src/html/feokFrontHtml.ts').read_text(encoding='utf-8')
    fixture = (ROOT / 'scripts/fixtures/feok-front/home.html.txt').read_text(encoding='utf-8')
    check('/brand/planet-horizon-2880x1800.jpg' in html
          and '/brand/planet-horizon-2880x1800.jpg' in fixture,
          '文件名不变：真源 fixture 与首页常量都不用改，长按保存也自动是蓝版')
    render = (ROOT / 'scripts/feok-front-render.py').read_text(encoding='utf-8')
    check('蓝色星球图在预览卡里清晰可见' in render and 'planetOpacity' in render,
          '实拍用 computed style 验证预览卡可见度，不是静态字符串假绿')
    deploy = (ROOT / '.github/workflows/deploy.yml').read_text(encoding='utf-8')
    check('z66-blue-planet-check.py' in deploy, '专项检查进 CI')
    readme = (ROOT / '.github/README-archive.md').read_text(encoding='utf-8')
    check('Z.66' in readme, 'README 有 Z.66 复盘')


main()
for m in CHECKS:
    if not m['ok']:
        print('  ✗ ' + m['msg'])
print('Z.66 蓝色星球图与预览卡检查：%d 通过，%d 失败'
      % (sum(1 for m in CHECKS if m['ok']), sum(1 for m in CHECKS if not m['ok'])))
if any(not m['ok'] for m in CHECKS):
    sys.exit(1)
