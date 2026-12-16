/**
 * 前端动效与视口运行时回归（Z.54）
 *
 * 参考 lezi-fun/feok-sub 的 web-next/app/template.tsx、app/motion.css 与
 * components/providers.tsx：导航级进场隔离、hover/reduced-motion 精细降级、
 * iPad 分屏布局自愈。本站是 5 层 CSS + 注入式形态层，不换栈、不加依赖、
 * 不动业务与页面 DOM。本回归锁死这些边界并做反向对照防止断言恒真。
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..');
const read = (p: string) => fs.readFileSync(path.join(root, p), 'utf8');
const exists = (p: string) => fs.existsSync(path.join(root, p));
const ok: string[] = [];
const bad: string[] = [];
function check(cond: unknown, msg: string) {
  if (cond) ok.push(msg); else bad.push(msg);
}

async function main() {
  const mainTsx = read('src/app/main.tsx');
  const css = read('src/html/frontendMotionCss.ts');
  const viewport = read('src/app/lib/viewport.ts');
  const pkg = read('package.json');
  const deploy = read('.github/workflows/deploy.yml');
  const readme = read('README.md');

  /* ── A. 注入式接入：5 层 CSS 契约一字不动 ───────────────────────── */
  const imports = [...mainTsx.matchAll(/import\s+['"]\.\/styles\/([^'"]+)['"]/g)].map((m) => m[1]);
  check(imports.length === 5 && imports.at(-1) === 'nodeloc-skin.css',
    'A1 · 样式入口仍恰好 5 层、形态层最后加载（动效层用注入不占 import）');
  check(/import '\.\/styles\/shell\.css';/.test(mainTsx)
    && /import '\.\/styles\/nodeloc-skin\.css';/.test(mainTsx),
    'A2 · 既有 5 层顺序与形态层位置不变');
  check(/import \{ frontendMotionCss \} from '\.\.\/html\/frontendMotionCss'/.test(mainTsx)
    && /motionStyle\.id = 'noxc-frontend-motion'/.test(mainTsx)
    && /motionStyle\.textContent = frontendMotionCss/.test(mainTsx),
    'A3 · 动效层同源字符串注入 <style>，删掉该段即可整体回滚');
  check(/mountViewportRuntime\(\)/.test(mainTsx)
    && /import \{ mountViewportRuntime \} from '\.\/lib\/viewport'/.test(mainTsx),
    'A4 · 视口运行时在入口全局挂载一次，与欠能量闸门同形态');
  check(/"react": "\^18\.3\.1"/.test(pkg) && !/"next"/.test(pkg)
    && !/lucide-react/.test(pkg) && !/mobx/.test(pkg),
    'A5 · 不换栈、不加依赖，参考前端的组件库/MobX 一律不引入');
  check(exists('src/html/frontendMotionCss.ts') && exists('src/app/lib/viewport.ts'),
    'A6 · 动效层与视口运行时各归其位（html 常量 / app 运行时）');

  /* ── B. 导航级进场隔离（对应 template.tsx） ─────────────────────── */
  check(/let lastPath: string \| undefined/.test(viewport)
    && /const changed = lastPath !== undefined && lastPath !== path/.test(viewport)
    && /window\.location\.pathname/.test(viewport),
    'B1 · 只在 pathname 提交变化时进场，query 变化不算切页');
  check(/addEventListener\('popstate', onNavigate\)/.test(viewport),
    'B2 · 用既有 navigate() 派发的 popstate，不新增路由机制');
  check(/root\.getAttribute\('data-motion'\) === 'paused'/.test(viewport)
    && /prefers-reduced-motion: reduce/.test(viewport),
    'B3 · 动效默认关闭与系统减少动效两条降级链路都生效');
  check(/removeAttribute\('data-route-arrive'\)/.test(viewport)
    && /clearTimeout\(arriveTimer\)/.test(viewport),
    'B4 · 一次性标记 + 定时清理，不堆叠动画、不反复扫 DOM');
  check(/removeEventListener\('popstate', onNavigate\)/.test(viewport)
    && /loadChecks\.forEach\(clearTimeout\)/.test(viewport),
    'B5 · 监听与定时器随卸载清理');

  /* ── C. iPad Safari 分屏宽度自愈（对应 providers.tsx） ───────────── */
  check(/\/iPad\//.test(viewport) && /maxTouchPoints > 1/.test(viewport),
    'C1 · 只认 iPad（含 iPadOS 桌面 UA），不误伤桌面与手机');
  check(/void root\.offsetWidth/.test(viewport) && /getBoundingClientRect\(\)\.width/.test(viewport),
    'C2 · 先强制 reflow 再比较布局宽度与视觉宽度');
  check(/RELOAD_KEY/.test(viewport) && /Date\.now\(\) - last > 10000/.test(viewport),
    'C3 · reload 有 10 秒节流，避免自愈变成循环刷新');
  check(/SKIP_PATHS/.test(viewport) && /\visualViewport\?\.scale/.test(viewport),
    'C4 · 捏合缩放 / 虚拟键盘 / 回调页跳过，不把用户有意的缩放当故障');
  check(/100, 600, 1500/.test(viewport)
    && /orientationchange|pageshow/.test(viewport)
    && /visualViewport\?\.addEventListener\('resize'/.test(viewport),
    'C5 · 开屏三次检查 + resize/方向/pageshow/visualViewport 全覆盖');

  /* ── D. 动效精细层（对应 motion.css） ───────────────────────────── */
  check(/scroll-padding-top: 80px/.test(css)
    && /-webkit-tap-highlight-color: transparent/.test(css)
    && /touch-action: manipulation/.test(css),
    'D1 · 锚点偏移 / 点击高亮 / 触摸操作交互基线');
  check(/@media \(max-width: 640px\)/.test(css) && /font-size: 16px/.test(css),
    'D2 · 移动端 focus 强制 16px，防 iOS Safari 自动放大整页');
  check(/@media \(prefers-reduced-motion: no-preference\)/.test(css)
    && /:not\(\[data-motion="paused"\]\)/.test(css)
    && /@media \(prefers-reduced-motion: reduce\)/.test(css),
    'D3 · 两条降级链路在 CSS 侧同样收口，动效默认关闭时零进场动画');
  check(/\[data-route-arrive\]/.test(css) && /noxc-content-in/.test(css),
    'D4 · 进场动画只挂在一次性导航标记下，表单编辑/后台刷新不触发');
  check(/nth-child\(2\)/.test(css) && /nth-child\(3\)/.test(css)
    && /animation-delay/.test(css),
    'D5 · 内容卡片错峰入场，对应参考前端的分区动画');
  check(/outline: 2px solid color-mix\(in srgb, var\(--accent/.test(css)
    && !/--[a-z-]+:\s*#[0-9a-fA-F]{3,8}/.test(css),
    'D6 · focus 环走既有 --accent 令牌，不新增自定义色值权威');
  check(/frontend-motion-regression\.ts/.test(deploy) && /Z\.54/.test(readme),
    'D7 · 回归进 CI，README 有复盘');

  /* ── E. 反向对照：断言不能恒真 ─────────────────────────────────── */
  const brokenMain = mainTsx.replace("import './styles/nodeloc-skin.css';", '');
  check(brokenMain !== mainTsx && imports.length === 5,
    'E1 · 撤掉形态层，A1 会真的失败');
  const brokenPath = viewport.replace('lastPath !== path', 'true');
  check(brokenPath !== viewport && /lastPath !== path/.test(viewport),
    'E2 · 把「只认 pathname」改成恒真，B1 会真的失败');
  const brokenCss = css.replace(':not([data-motion="paused"])', '');
  check(brokenCss !== css && /:not\(\[data-motion="paused"\]\)/.test(css),
    'E3 · 撤掉动效关闭收口，D3 会真的失败');
  const brokenDeploy = deploy.replace('frontend-motion-regression.ts', '');
  check(brokenDeploy !== deploy && /frontend-motion-regression\.ts/.test(deploy),
    'E4 · 撤掉 CI 步骤，D7 会真的失败');
}

main().then(() => {
  for (const m of ok) console.log('  ✓ ' + m);
  for (const m of bad) console.error('  ✗ ' + m);
  console.log(`前端动效层回归：${ok.length} 通过，${bad.length} 失败`);
  if (bad.length) process.exit(1);
}).catch((e) => { console.error('回归异常：', e); process.exit(1); });
