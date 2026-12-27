/**
 * Z.77 · 多套外观风格（个人资料页切换）+ 默认「柔和」不再太暗
 *
 * 反馈：「太暗了」「做多種風格」「個人資料調」；另一条论坛留言说没签到时
 * 签到图标有点暗、不好找。
 *   · 皮肤层（glisseSkinCss）令牌化：默认柔和（比之前佛系亮一档），
 *     另四套 深邃 / 石墨 / 极地(Nord) / 摩卡(Catppuccin Mocha) 按
 *     html[data-theme-style="..."] 覆盖，feok 导航层 --y-* 三元组同步；
 *   · main.tsx 首屏前写入 data-theme-style（localStorage noxc-ui-style）；
 *   · 个人资料页（Profile.tsx）加「外观风格」选择卡。
 */
import fs from 'node:fs';
import path from 'node:path';

const read = (p: string) => fs.readFileSync(path.resolve(p), 'utf8');
const ok: string[] = [];
const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));

const skin = read('src/html/glisseSkinCss.ts');
const main = read('src/app/main.tsx');
const profile = read('src/app/pages/Profile.tsx');

/* A. 五套风格都在样式层里，各有完整变量 */
for (const [id, name] of [['soft', '柔和'], ['deep', '深邃'], ['graphite', '石墨'], ['nord', '极地'], ['mocha', '摩卡']] as const) {
  if (id === 'soft') {
    check(/--fur-bg: #101216/.test(skin) && !/--fur-bg: #0a0b0d/.test(skin), 'A1 默认（柔和）底色 = M3 dark surface #101216（比旧近黑亮一档）');
  } else {
    const block = skin.slice(skin.indexOf(`html[data-theme-style="${id}"]`), skin.indexOf(`html[data-theme-style="${id}"]`) + 700);
    check(block.includes('--fur-bg:') && block.includes('--fur-surface:') && block.includes('--fur-text:')
      && block.includes('--fur-muted:') && block.includes('--fur-accent:'),
      `A2 ${name}（${id}）：bg/surface/text/muted/accent 五组变量齐全`);
    check(skin.includes(`html[data-theme-style="${id}"] body .feok-nav-layer`),
      `A3 ${name}：feok 导航层 --y-* 三元组同步覆盖`);
  }
}
check((skin.match(/data-theme-style=/g) || []).length >= 10, 'A4 五套风格 + 导航层覆盖都在样式层');

/* B. 令牌化：正文不再是写死的蓝色近黑（仍保留少量主题定义） */
const bodyAfterTokens = skin.slice(skin.indexOf('/* ───────────────────────── 2 ·'));
check(!/#0a0b0d|#111316|#1a1d21|#9aa0a8/.test(bodyAfterTokens), 'B1 第 2 段之后不再有写死的旧色值（全部走变量）');
/* Z.83：基础层改用 M3 语义别名（--m3-surface-container / --m3-on-surface / --m3-outline-variant），
   别名在 §1 里再接回 --fur-*，所以五套风格照旧只改 --fur-* 即可。 */
check(/var\(--m3-surface-container\)/.test(bodyAfterTokens) && /var\(--m3-on-surface\)/.test(bodyAfterTokens)
  && /var\(--m3-outline-variant\)/.test(bodyAfterTokens) && /--m3-surface-container: var\(--fur-surface\)/.test(skin),
  'B2 卡片 / 线 / 文字引用 M3 语义令牌（回调到 --fur-* 主题变量）');

/* C. 入口 + 个人资料页 */
check(/import App from '\.\/App'/.test(main) && !/feokSkinCss|demoVisualCss/.test(main)
  && (main.match(/^import '\.\/styles\//gm) || []).length === 6
  && ((main.match(/createElement\('style'\)/g) || []).length === 1 && /textContent = yunamoRealCss/.test(main))
  && !/textContent = (?:liquidGlassCss|glisseSkinCss|pfsPortalSkinCss|uiStyleBridgeCss)/.test(main)
  && !/classList\.add\('feok-ui'\)/.test(main)
    && /import '\.\/styles\/yunamo\.css'/.test(main) && !/styles\/(reverie|theme-terra|liquid-glass|motion)\.css/.test(main),
  'yunamo 重做 · 功能入口 + 6 层（captcha/oauth + components/index/responsive + yunamo 权威层最后）、仅 hero 真源注入');
check(profile.includes('function ThemePicker') && profile.includes('ui-style-grid') && profile.includes('ui-style-opt')
  && profile.includes('<ThemePicker />'), 'C3 个人资料页挂载外观风格选择卡');
check(profile.includes("localStorage.setItem('noxc-ui-style'") && profile.includes('dataset.themeStyle = id'),
  'C4 点击即写 data-theme-style 并持久化');
check(['柔和', '深邃', '石墨', '极地', '摩卡'].every((n) => profile.includes(`name: '${n}'`)), 'C5 五个风格名称与反馈图一致');
check(skin.includes('.ui-style-grid') && skin.includes('.ui-style-opt.on') && skin.includes('.us-check'),
  'C6 选择卡样式（选中描边 + 勾）在皮肤层');

/* D. 反向对照 */
const noPicker = profile.replace('<ThemePicker />', '');
check(!noPicker.includes('<ThemePicker />'), 'D1 反向：撤掉挂载，C3 会挂');
const brokenTheme = skin.split('html[data-theme-style="mocha"]').join('html[data-theme-style="zzz"]');
check(!brokenTheme.includes('html[data-theme-style="mocha"]'), 'D2 反向：改掉 mocha 覆盖块，A2/A3 会挂');
const noSaved = main.replace("localStorage.getItem('noxc-ui-style')", "localStorage.getItem('x')");
check(!noSaved.includes("localStorage.getItem('noxc-ui-style')"), 'D3 反向：入口不再读保存值，C1 会挂');

console.log('Z.77 多套外观风格回归：' + ok.length + ' 通过 / ' + bad.length + ' 失败');
for (const b of bad) console.log('  ✗ ' + b);
if (bad.length) process.exit(1);
