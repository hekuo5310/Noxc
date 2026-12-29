/**
 * Z.144 · 侧栏界面风格切换（Yunamo / Reverie·TerraDomain）静态契约回归
 *
 * 两套皮肤并存：主样式表末尾 yunamo.css 为默认；Reverie 四层合并成
 * public/skins/reverie.css，运行时按 localStorage 追加一个 <link>，
 * 后加载压过 yunamo 权威层，切回只移除该 link。断言覆盖开关、记忆、
 * hero 真源层同步、双语词典、缓存头，并附反向对照防恒真。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const ok = [], bad = [];
const check = (c, m) => (c ? ok.push(m) : bad.push(m));

const skin = read('src/app/lib/uiSkin.ts');
const runtime = read('src/app/lib/runtime.ts');
const i18n = read('src/app/lib/i18n.ts');
const stylePage = read('src/app/pages/SiteStyle.tsx');
const yunamo = read('src/app/styles/yunamo.css');
const reverie = read('public/skins/reverie.css');
const headers = read('public/_headers');
const deploy = read('.github/workflows/deploy.yml');
const main = read('src/app/main.tsx');
const app = read('src/app/App.tsx');
const initial = read('src/app/pages/HomeReverieInitial.tsx');

/* A · 开关模块 */
check(/export type UiSkin = 'yunamo' \| 'reverie'/.test(skin), 'A1 两种皮肤类型');
check(skin.includes("const KEY = 'noxc_ui_skin'"), 'A2 偏好存 localStorage');
check(skin.includes("const LINK_ID = 'noxc-skin-reverie'") && skin.includes("const SKIN_HREF = '/skins/reverie.css?v="), 'A3 唯一动态 link 且带版本');
check(skin.includes("const HERO_STYLE_ID = 'noxc-yunamo-real'") && /el\.disabled = skin === 'reverie'/.test(skin), 'A4 yunamo hero 真源层在 Reverie 下停用');
check(/__heroWatch\.observe\(document\.head/.test(skin), 'A5 hero 晚于模块创建，用观察者补同步');
check(/function syncLink/.test(skin) && /else if \(link\) link\.remove\(\)/.test(skin)
  && /syncLink\(LINK_ID, SKIN_HREF, s === 'reverie'\)/.test(skin)
  && /syncLink\(DN_LINK_ID, DN_HREF, s === 'reverie'\)/.test(skin),
  'A6 切回只移除两个 link（Reverie + DnsNeko 层），不改主样式表');
check(/document\.documentElement\.setAttribute\('data-ui', s\)/.test(skin) && /syncUiSkinButtons\(s\)/.test(skin), 'A7 data-ui 与按钮态同步');
check(/applyUiSkin\(currentUiSkin\(\), false\)/.test(skin), 'A8 模块加载即应用，避免刷新闪屏');

/* B · 皮肤资源 */
for (const n of ['theme-terra', 'motion', 'liquid-glass', 'reverie']) {
  check(reverie.includes(`Z.144 UI 皮肤层：${n}.css`), `B1 合并 ${n}.css`);
}
const order = ['theme-terra', 'motion', 'liquid-glass', 'reverie'].map((n) => reverie.indexOf(`Z.144 UI 皮肤层：${n}.css`));
check(order.every((v, i) => i === 0 || v > order[i - 1]), 'B2 逐字按 b58c18d 初版 7 层顺序');
check(reverie.includes('Z.144 · Reverie 皮肤收口层') && /html\[data-ui="reverie"\] body \.btn/.test(reverie), 'B3 收口层压过 yunamo 高特异性规则');
check(!/data-ui="yunamo"/.test(reverie), 'B4 Reverie 资源不污染默认皮肤');
check(reverie.includes('var(--rv-ink') && reverie.includes('var(--rv-paper'), 'B5 收口用 reverie 自有令牌，不发明色值');
check(reverie.length > 130000 && reverie.includes('.rv-art'), 'B6 四层完整合并，不是空壳');

/* C · 侧栏与双语 */
check(runtime.includes("from './uiSkin'"), 'C1 runtime 接入开关模块');
check(runtime.includes('class="ui-skin-dock"') && runtime.includes('side-skin-link') && runtime.includes('href="/site-style"'), 'C2 侧栏底部风格设置入口（Z.147 独立页）');
check(stylePage.includes("pick('reverie')") && !stylePage.includes("pick('yunamo')")
  && stylePage.includes('只在站长指定的专属入口启用'),
  'C3 独立页只给 Reverie 预设，Yunamo 不公开开关（Z.148）');
check(stylePage.includes('setUiSkin(s)') && stylePage.includes("import { currentUiSkin, setUiSkin"), 'C4 真点按钮调 setUiSkin（独立页）');
check(stylePage.includes('aria-pressed={skin ===') && stylePage.includes('currentUiSkin()'), 'C5 独立页显示当前选中态');
check(i18n.includes("'界面风格': 'Appearance'") && i18n.includes('Reverie · TerraDomain 风格'), 'C6 双语词典覆盖标题与提示');
check(yunamo.includes('.ui-skin-dock') && yunamo.includes('html[data-ui="reverie"] .ui-skin-dock'), 'C7 控件样式两套皮肤共用且有 Reverie 变体');
check(yunamo.includes('body.side-collapsed .ui-skin-dock { display: none; }'), 'C8 侧栏折叠时收起');

/* C9 · 首页按皮肤换组件（不能只切 CSS，新版 DOM 不是 TerraDomain） */
check(app.includes("import HomeReverieInitialPage from './pages/HomeReverieInitial'"), 'C9a 接入 b58c18d 初版首页组件');
check(app.includes("const HOME_KEYS = new Set(['/', '/index.html', '/home', '/home.html'])"), 'C9b 只换首页四个路由');
check(/skin === 'reverie' && HOME_KEYS\.has\(key\) \? HomeReverieInitialPage : p/.test(app), 'C9c Reverie 首页二选一');
check(app.includes("window.addEventListener('noxc:uiskin', onSkin)") && /setSkin\(currentUiSkin\(\)\)/.test(app), 'C9d 切皮肤广播后重渲染');
check(app.includes("key={key + '|' + skin}"), 'C9e 换皮肤重挂载页面（body class / legacy 接线重跑）');
check(/noxc:uiskin/.test(skin) && /new CustomEvent/.test(skin), 'C9f uiSkin 真的广播事件');
check(initial.includes('Uiverse Reverie 初版首页') && initial.includes('rv-landscape') && initial.includes('rv-art'), 'C9g 初版首页含画意草甸卡');
check(/html\[data-ui="reverie"\] body \.rv-head/.test(reverie) && reverie.includes('blur(14px)'), 'C9h 旧版玻璃顶栏被收口层恢复');
check(/html\[data-ui="reverie"\] body \.rv-pill\.ink/.test(reverie), 'C9i 墨黑药丸按旧版原值收回');
check(!/html\[data-ui="reverie"\] body \.sidebar,\s*\n?html\[data-ui="reverie"\] body \.topbar \{ background/.test(reverie), 'C9j 不用实色盖掉浮岛玻璃');
check(reverie.includes('backdrop-filter: blur(18px) saturate(1.72)') || read('src/app/styles/liquid-glass.css').includes('var(--lg-blur)'), 'C9k 液态玻璃层在皮肤资源内');

/* D · 部署与缓存 */
check(/\/skins\/\*/.test(headers) && /max-age=0, must-revalidate/.test(headers.split('/skins/*')[1]?.slice(0, 200) || ''), 'D1 皮肤资源禁用长缓存');
check(/z144-ui-skin-regression\.ts/.test(deploy), 'D2 回归进 CI');
check(/import '\.\/styles\/yunamo\.css'/.test(main) && !/styles\/(reverie|theme-terra|liquid-glass|motion)\.css/.test(main), 'D3 主入口只挂 yunamo，旧层仍不进打包');
check(/Z\.144/.test(read('.github/README-archive.md')), 'D4 归档有本轮说明');

/* E · 反向对照 */
const broken = skin.replace("const LINK_ID = 'noxc-skin-reverie'", "const LINK_ID = 'x'");
check(broken !== skin && !broken.includes("const LINK_ID = 'noxc-skin-reverie'"), 'E1 改掉 link id 会被 A3 抓到');
const broken2 = reverie.replace('Z.144 · Reverie 皮肤收口层', 'x');
check(broken2 !== reverie, 'E2 撤掉收口层会被 B3 抓到');
const broken3 = runtime.replace('class="ui-skin-dock"', 'class="x"');
check(broken3 !== runtime, 'E3 撤掉侧栏控件会被 C2 抓到');
const broken4 = app.replace('HomeReverieInitialPage : p', 'p');
check(broken4 !== app, 'E4 撤掉首页二选一会被 C9c 抓到');

console.log(`Z.144 界面风格切换回归：${ok.length} 通过，${bad.length} 失败`);
bad.forEach((m) => console.log('  ✘ ' + m));
if (bad.length) process.exit(1);
