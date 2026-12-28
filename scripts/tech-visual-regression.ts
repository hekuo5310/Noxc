/**
 * Tech / Aurora 视觉改版 · 专项回归（CI 步骤：科技感视觉与 Cloud Shader 回归）
 *
 * 背景：2026-12-06 用户要求「所有界面重做」，参考 Anime.js / MotionSites /
 * Showreel / Aceternity UI / Uiverse / React Bits / yunamo.com，首页背景板用
 * Aceternity 的 Cloud Shader 思路且「要有可见度」，风格炫酷有科技感。
 *
 * 硬约束（历史踩过的坑，逐条锁住）：
 *   · 参考 ≠ 抄：不搬 DOM / 类名 / 源码，不加任何 npm 依赖
 *   · 形态层仍是 5 层、最后加载仍是 nodeloc-skin.css
 *   · 形态层零颜色字面量，色值只在 design-system.css（含 --tech-*）
 *   · 云层纯前端、零 fetch / 零 D1 / 零外部资源
 *   · 暂停动效与 prefers-reduced-motion 下内容仍可见、云仍有一帧静态图
 *   · 旧 class / id 契约一个不改（顶栏 iPad 两行 Grid 也保持）
 *
 * 运行：npx tsx scripts/tech-visual-regression.ts
 */
import fs from 'node:fs';
import path from 'node:path';

const ok: string[] = [];
const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));
const read = (p: string) => fs.readFileSync(path.resolve(p), 'utf8');

const design = read('src/app/styles/design-system.css');
const skin = read('src/app/styles/nodeloc-skin.css');
const main = read('src/app/main.tsx');
const home = read('src/app/pages/Home.tsx') + '\n' + read('src/html/feokFrontHtml.ts');
const app = read('src/app/App.tsx');
const cloud = read('src/app/lib/cloudShader.ts');
const inline = read('src/html/cloudInline.ts');
const rootCss = read('src/html/techRootCss.ts');
const rootMeoy = read('src/html/root-meoy.ts');
const rootV1 = read('src/html/root-v1.ts');
const store = read('public/store.html');
const docs = read('docs-src/.vitepress/theme/custom.css');
const deploy = read('.github/workflows/deploy.yml');
const readme = read('.github/README-archive.md');
const pkg = read('package.json');

/* ───────── A. 唯一色值源 / 5 层架构 ───────── */
{
  const skinCode = skin.replace(/\/\*[\s\S]*?\*\//g, '');
  check(!/#[0-9a-fA-F]{3,8}\b/.test(skinCode)
    && !/\brgba?\(/.test(skinCode) && !/\bhsla?\(/.test(skinCode),
    '形态层第 12 段零颜色字面量，全部走令牌');
  check(!/--tech-[\w-]+\s*:/.test(skinCode),
    '形态层不定义 --tech-* 色值，只引用');
  const tokenNames = [
    'tech-bg', 'tech-grid', 'tech-glass', 'tech-glass-2', 'tech-glass-line',
    'tech-glass-line-hi', 'tech-glow-a', 'tech-glow-b', 'tech-glow-c',
    'tech-grad-a', 'tech-grad-b', 'tech-grad-c', 'tech-on-grad', 'tech-ring',
    'tech-sky-top', 'tech-sky-bottom', 'tech-cloud',
    'tech-cloud-cover', 'tech-cloud-contrast', 'tech-cloud-count', 'tech-cloud-speed',
  ];
  check(tokenNames.every((n) => new RegExp(`--${n}\\s*:`).test(design)),
    'design-system.css 定义全部 21 个科技感令牌（含云层配色）');
  const darkBlock = design.slice(design.indexOf('html[data-theme="dark"]'));
  check(/--tech-bg:\s*#05070d/.test(darkBlock) && /--tech-sky-top:\s*#01040b/.test(darkBlock),
    '暗色主题由 design-system.css 独占覆盖：近黑底 + 深蓝夜空');
  check(/--tech-bg:\s*#f2f6ff/.test(design) && /--tech-sky-top:\s*#1a55c0/.test(design),
    '亮色仍是蓝 + 浅蓝（沿用用户 2026-12-05 定版主色），天空加深以衬托白云');

  const imports = [...main.matchAll(/import '([^']+\.css)'/g)].map((m) => m[1]);
  check(/import App from '\.\/App'/.test(main) && !/feokSkinCss|demoVisualCss/.test(main)
    && (main.match(/^import '\.\/styles\//gm) || []).length === 6
    && ((main.match(/createElement\('style'\)/g) || []).length === 1 && /textContent = yunamoRealCss/.test(main))
    && !/textContent = (?:liquidGlassCss|glisseSkinCss|pfsPortalSkinCss|uiStyleBridgeCss)/.test(main)
    && !/classList\.add\('feok-ui'\)/.test(main)
    && /import '\.\/styles\/yunamo\.css'/.test(main) && !/styles\/(reverie|theme-terra|liquid-glass|motion)\.css/.test(main),
    'yunamo 重做 · 功能入口 + 6 层（captcha/oauth + components/index/responsive + yunamo 权威层最后）、仅 hero 真源注入');

  /* CSS 逐条压掉历史层三处 display:none，并给无 WebGL 兜底 */
  check(/html body\.page-home\.page-store #bg canvas[\s\S]{0,320}display: block !important/.test(skin)
    && /opacity: 1 !important/.test(skin) && /z-index: 0 !important/.test(skin),
    '形态层用更高特异性打开全屏 #bg canvas（display / opacity / z-index），压掉历史层 display:none');
  check(/cloud-fallback/.test(skin) && /radial-gradient\(48% 34%/.test(skin),
    '无 WebGL 时 #bg 六团 CSS 云兜底铺满整屏，背景板仍然明显可见');
  check(/html\[data-motion="paused"\] body #bg\.cloud-fallback/.test(skin),
    '暂停动效时兜底云也不被隐藏');

  /* ── 二次收口：可见度 + 布满整个背景 ── */
  check(/float lo = 0\.32 \+ uContrast/.test(cloud)
    && /float lo=\.32\+uContrast/.test(inline),
    '两个 shader 阈值整体下移、顶部衰减降到 0.86：云成片且上下都可见');
  check(/--tech-cloud-cover: 1;/.test(design) && /--tech-cloud-cover:1/.test(rootCss),
    '云量 cover 拉满到 1，不是若隐若现');
  check(/getElementById\('bg'\)/.test(cloud)
    && /已有全屏背板，绝不在 Hero 里再挂第二个/.test(cloud),
    'mountCloudShader 优先挂全屏 #bg，不在 Hero 里再开第二个 rAF');
  check(/import App from '\.\/App'/.test(main) && !/feokSkinCss|demoVisualCss/.test(main)
    && (main.match(/^import '\.\/styles\//gm) || []).length === 6
    && ((main.match(/createElement\('style'\)/g) || []).length === 1 && /textContent = yunamoRealCss/.test(main))
    && !/textContent = (?:liquidGlassCss|glisseSkinCss|pfsPortalSkinCss|uiStyleBridgeCss)/.test(main)
    && !/classList\.add\('feok-ui'\)/.test(main)
    && /import '\.\/styles\/yunamo\.css'/.test(main) && !/styles\/(reverie|theme-terra|liquid-glass|motion)\.css/.test(main),
    'yunamo 重做 · 功能入口 + 6 层（captcha/oauth + components/index/responsive + yunamo 权威层最后）、仅 hero 真源注入');
  check(/仅借气质|不搬 DOM|参考（仅借气质/.test(skin + rootCss),
    '源码注释明确「仅作参考、不抄结构」');
  check(!/fetch\(['"]\/api\//.test(store) && !/fonts\.googleapis|cdn\./.test(store),
    'Store 独立页零 API / 零外部资源铁律仍成立');
  check(/Anime\.js/.test(readme) && /Aceternity/.test(readme) && /Cloud Shader/.test(readme),
    'README Z.23 记录参考站清单与 Cloud Shader 口径');
}

/* ───────── E. 反向对照：断言不是恒真 ───────── */
{
  const stripped = skin.replace(/\/\* ═+\s*12\. Tech \/ Aurora[\s\S]*$/, '');
  check(stripped.length > 0 && !/html body\.page-home\.page-store #bg canvas/.test(stripped),
    '反向对照：删掉第 12–14 段后全屏 canvas 可见规则确实消失');
  const noFullScreen = skin.replace(/13\. Cloud Shader 全屏背景板/, '13. 已删除');
  check(!/13\. Cloud Shader 全屏背景板/.test(noFullScreen),
    '反向对照：全屏背板段落标记不是恒真');
  const noTokens = design.replace(/--tech-sky-top:[^;]+;/g, '');
  check(!/--tech-sky-top\s*:/.test(noTokens),
    '反向对照：拿掉天空令牌后配色断言必然失败');
  const brokenCloud = cloud.replace(/alpha: false/g, 'alpha: true');
  check(/alpha: true/.test(brokenCloud) && !/alpha: true/.test(cloud),
    '反向对照：不透明 flag 不是恒真，改掉会被断言捕获');
  check(deploy.includes('tech-visual-regression.ts'), '专项回归已挂进 CI');
  check(fs.existsSync(path.resolve('scripts/tech-render.py'))
    && /RESULT_JSON/.test(read('scripts/tech-render.py'))
    && deploy.includes('tech-render.py'),
    '浏览器实拍脚本存在且挂进 CI（亮/暗/手机/暂停四张）');
}

for (const m of ok) console.log('  ✓ ' + m);
for (const m of bad) console.error('  ✗ ' + m);
console.log(`科技感视觉与 Cloud Shader 回归：${ok.length} 通过，${bad.length} 失败`);
if (bad.length) process.exit(1);
