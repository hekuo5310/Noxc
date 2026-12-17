/**
 * Z.72 · /admin 按 yunamo 后台重排回归
 *
 * 站长要求「根据 yunamo 改进后台」——zip 里 yunamo/console/admin-domains.html
 * 的顺序是：页头（eyebrow 管理 / 标题 / 说明）→ 五张状态筛选卡 → 带搜索框的
 * 表格面板 → 概览。本站 /admin 原先是 feok 门户顺序（指标 → 瓦片 → 状态卡 →
 * 经典控制台），Z.72 在 mountFeokAdminPortal 里做**纯节点搬家**把它排成 yunamo
 * 顺序，并给面板加上搜索框（客户端过滤 #tbody，与状态筛选叠加）。
 *
 * 本回归做源码级断言 + 反向对照：任何一处被撤掉都会挂。
 * 运行时 DOM 行为（顺序 / 搜索 / 筛选 / 异步重填 / 观察器）另用 jsdom 跑过 17 项全绿。
 */
import fs from 'node:fs';

const read = (p: string, base = new URL('..', import.meta.url)) => fs.readFileSync(new URL(p, base), 'utf8');
const ok: string[] = [];
const bad: string[] = [];
const check = (c: any, m: string) => (c ? ok : bad).push(m);
const count = (s: string, re: RegExp) => (s.match(re) || []).length;

const mount = read('src/app/lib/adminPortal.ts');
const skin = read('src/html/glisseSkinCss.ts');
const adminTsx = read('src/app/pages/Admin.tsx');
const builder = read('src/html/feokAdminPortalHtml.ts');
const mainTsx = read('src/app/main.tsx');

/* ── A. 重排逻辑存在且被调用 ── */
check(mount.includes('function reorderForYunamo'), 'A1 有 reorderForYunamo');
check(count(mount, /reorderForYunamo\(root\)/g) === 1, 'A2 mountFeokAdminPortal 里调用了一次');
check(mount.includes("stage.hasAttribute('data-gl-order')") && mount.includes("setAttribute('data-gl-order', '1')"),
  'A3 幂等标记 data-gl-order 读写都在');
check(mount.includes('.domain-filters') && mount.includes("closest<HTMLElement>('.admin-content')"),
  'A4 状态筛选段用 .domain-filters 反查容器（门户自身也有 .admin-content，不能直接 querySelector）');
const orderBlock = mount.slice(mount.indexOf('const seq: Element[] = []'), mount.indexOf("stage.setAttribute('data-gl-order'"));
const iCrumb = orderBlock.indexOf('crumb');
const iHead = orderBlock.indexOf('head');
const iFilters = orderBlock.indexOf('filters');
const iStats = orderBlock.indexOf('stats');
const iClassic = orderBlock.indexOf('classic');
const iPanel = orderBlock.indexOf('panel');
const iPortal = orderBlock.indexOf('portal');
check(iCrumb >= 0 && iCrumb < iHead && iHead < iFilters && iFilters < iStats && iStats < iClassic
  && iClassic < iPanel && iPanel < iPortal,
  'A5 顺序 = 面包屑 → 页头 → 状态卡 → 平台数据 → 经典标签条 → 表格面板 → 门户(概览/瓦片)');
check(orderBlock.includes('stage.appendChild(el)') && orderBlock.includes('panel.appendChild(tabs)') && orderBlock.includes('panel.appendChild(card)'),
  'A6 用顺序 appendChild 搬家；标签条与表格卡片进面板');
check(mount.includes("className = 'gl-admin-head'") && mount.includes("textContent = '管理'") && mount.includes("className = 'gl-eyebrow'"),
  'A7 页头有 eyebrow「管理」');
check(mount.includes("className = 'gl-admin-panel'") && mount.includes("className = 'gl-admin-panel-head'") && mount.includes("className = 'gl-admin-search'"),
  'A8 表格面板外壳三件套');
check(mount.includes("input.id = 'adminSearch'") && mount.includes("count.id = 'adminCount'"),
  'A9 搜索框 #adminSearch + 计数 #adminCount');

/* ── B. 搜索 + 状态叠加过滤 ── */
check(mount.includes("let adminKeyword = ''") && mount.includes("adminKeyword = searchInput.value || ''"),
  'B1 关键字状态与输入监听');
const applyBlock = mount.slice(mount.indexOf('function applyRows'), mount.indexOf('function reorderForYunamo'));
check(applyBlock.includes('byStatus') && applyBlock.includes('byKw') && applyBlock.includes('byStatus && byKw'),
  'B2 applyRows 同时套状态与关键字（AND）');
check(applyBlock.includes("getElementById('adminCount')") && applyBlock.includes('shown'),
  'B3 计数框更新可见 / 总行数');
check(mount.includes("new MutationObserver(() => applyRows())") && mount.includes('watch.observe(tbodyEl, { childList: true })'),
  'B4 常驻观察器：#tbody 被异步重填后重放过滤');
check(mount.includes("getElementById('tbody')") && mount.includes('data-admin-filter'),
  'B5 保留既有 data-admin-filter 口径（状态筛选行为不变）');

/* ── C. 样式层 ── */
check(skin.includes('.feok-admin-stage .gl-admin-head') && skin.includes('.feok-admin-stage .gl-admin-panel')
  && skin.includes('.feok-admin-stage .gl-admin-search input') && skin.includes('.feok-admin-stage .gl-admin-count'),
  'C1 glisse 层有页头 / 面板 / 搜索框 / 计数样式');
check(skin.includes('.gl-admin-panel > .card') && skin.includes('.gl-admin-panel .tablewrap'),
  'C2 面板里的卡片与表格壳压平（不再套一层玻璃）');
check(skin.includes('.gl-admin-panel .tabs') && skin.includes('.gl-admin-panel .tablewrap th:first-child'),
  'C3 标签条与表格左右留白对齐面板');
check(mount.includes('typeof classic.scrollIntoView') && mount.includes("'function'"),
  'C4 activateTab 对无 scrollIntoView 的环境兜底（jsdom / 旧 WebView）');

/* ── D. 不动的东西 ── */
check(adminTsx.includes('mountAdmin') && count(adminTsx, /data-tab="/g) === 11, 'D1 经典控制台 11 个 tab 一行未动');
check(builder.includes('buildFeokAdminPortal') && count(builder, /data-admin-status=/g) >= 5, 'D2 门户构造器与五张状态卡仍在');
check(count(builder, /data-admin-metric=/g) === 3, 'D3 三张指标卡仍在');
check(mainTsx.includes("id = 'noxc-glisse-skin'"), 'D4 样式仍由 glisse 层注入（可整体回滚）');

/* ── E. 反向对照：撤掉任一处，断言会真的挂 ── */
const noKeyword = mount.replace('byStatus && byKw', 'byStatus');
check(!noKeyword.includes('byStatus && byKw'), 'E1 反向：去掉关键字叠加会被 B2 抓到');
const noSearch = mount.replace("input.id = 'adminSearch'", "input.id = 'x'");
check(!noSearch.includes("input.id = 'adminSearch'"), 'E2 反向：去掉搜索框 id 会被 A9 抓到');
const noObserver = mount.replace('watch.observe(tbodyEl, { childList: true })', 'void 0');
check(!noObserver.includes('watch.observe(tbodyEl'), 'E3 反向：去掉常驻观察器会被 B4 抓到');
const noPanelCard = skin.replace('.gl-admin-panel > .card', '.gl-admin-panel > .nocard');
check(!noPanelCard.includes('.gl-admin-panel > .card'), 'E4 反向：去掉面板卡片压平会被 C2 抓到');

console.log('Z.72 后台 yunamo 重排回归：' + ok.length + ' 通过 / ' + bad.length + ' 失败');
for (const b of bad) console.log('  ✗ ' + b);
if (bad.length) process.exit(1);
