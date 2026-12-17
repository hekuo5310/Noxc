import { JSDOM } from '/tmp/tsxenv/node_modules/jsdom/lib/api.js';

const ok: string[] = [];
const bad: string[] = [];
const check = (c: boolean, m: string) => (c ? ok : bad).push(m);

const portalMod = await import('../src/html/feokAdminPortalHtml.ts');
const portalHtml = portalMod.buildFeokAdminPortal();

const tabs = ['pending', 'subs', 'users', 'locks', 'ips', 'emailreq', 'quotareq', 'settings', 'partner', 'backup', 'audit'];
const tabHtml = '<div class="tabs">' + tabs.map((t) => `<button class="tab${t === 'pending' ? ' active' : ''}" data-tab="${t}">${t}</button>`).join('') + '</div>';

const rows = [
  ['alpha.noxc.uk', '已开通'],
  ['beta.noxc.uk', '已开通'],
  ['gamma.noxc.uk', '待审核'],
  ['delta.noxc.uk', '已停用'],
  ['omega.noxc.uk', '已驳回'],
].map(([n, s]) => `<tr><td>${n}</td><td><span class="badge">${s}</span></td></tr>`).join('');

const cardHtml = `<div class="card"><div class="tablewrap"><table><thead id="thead"></thead><tbody id="tbody">${rows}</tbody></table></div></div>`;

const dom = new JSDOM(
  `<!doctype html><html data-theme="dark"><body><div class="page-root"><div class="main"><div class="main-in"><div class="wrap">`
  + portalHtml
  + `<h1><span data-site-name>Noxc</span> · 管理后台</h1><div class="sub" id="envTip"></div>`
  + `<div class="stat-grid" id="stats"></div>`
  + tabHtml + cardHtml
  + `</div></div></div></div></body></html>`,
  { pretendToBeVisual: true, url: 'https://nic.299282.xyz/admin' },
);

(globalThis as any).window = dom.window;
(globalThis as any).document = dom.window.document;
(globalThis as any).Node = dom.window.Node;
(globalThis as any).MutationObserver = dom.window.MutationObserver;
(globalThis as any).HTMLElement = dom.window.HTMLElement;
(globalThis as any).Event = dom.window.Event;
(globalThis as any).fetch = async () => ({ ok: false });

const mod = await import('../src/app/lib/adminPortal.ts');
const root = dom.window.document.querySelector('.page-root') as HTMLElement;
const off = mod.mountFeokAdminPortal(root);

const stage = root.querySelector('.feok-admin-stage') as HTMLElement;
const order = Array.from(stage.children).map((el) => (el as HTMLElement).className || el.tagName);
console.log('stage order:', order.join(' | '));

const idx = (needle: string) => order.findIndex((c) => c.includes(needle));
const iCrumb = idx('feok-admin-crumb');
const iHead = idx('gl-admin-head');
const iFilters = idx('admin-content');
const iStats = idx('stat-grid');
const iClassic = idx('feok-admin-classic');
const iPanel = idx('gl-admin-panel');
const iPortal = idx('portal');
check(iCrumb >= 0 && iHead > iCrumb && iFilters > iHead && iClassic > iFilters && iPanel > iClassic && iPortal > iPanel,
  `yunamo 顺序：crumb(${iCrumb}) → head(${iHead}) → filters(${iFilters}) → classic(${iClassic}) → panel(${iPanel}) → portal(${iPortal})`);
check(iStats > iFilters && iStats < iClassic, '平台数据 #stats 在状态卡之后、标签条之前');

const panel = stage.querySelector('.gl-admin-panel') as HTMLElement;
check(!!panel.querySelector('.tabs .tab[data-tab="settings"]'), '11 个标签条搬进面板');
check(!!panel.querySelector('.card .tablewrap #tbody'), '表格卡片搬进面板');
check(!!panel.querySelector('.gl-admin-search input#adminSearch'), '面板头部有搜索框');
const head = stage.querySelector('.gl-admin-head') as HTMLElement;
check(!!head.querySelector('h1') && /管理后台/.test(head.querySelector('h1')!.textContent || ''), '页头含 h1 管理后台');
check(!!head.querySelector('.sub#envTip'), '页头含 .sub#envTip');
check(!!head.querySelector('.gl-eyebrow'), '页头有 eyebrow 管理');
check(head.querySelector('a.gl-admin-ghost')?.getAttribute('href') === '/dashboard', '页头有返回工作区链接');

const doc = dom.window.document;
const tbody = doc.getElementById('tbody') as HTMLElement;
const visible = () => Array.from(tbody.querySelectorAll('tr')).filter((tr) => !(tr as HTMLElement).hidden).length;
check(visible() === 5, '初始 5 行全显示');
check((doc.getElementById('adminCount')!.textContent || '').includes('5 / 5'), '计数 5 / 5');

const input = doc.getElementById('adminSearch') as HTMLInputElement;
input.value = 'beta';
input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
check(visible() === 1, '搜索 beta → 1 行');
check((doc.getElementById('adminCount')!.textContent || '').includes('1 / 5'), '搜索后计数 1 / 5');

input.value = 'noxc';
input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
check(visible() === 5, '搜索 noxc → 5 行');

input.value = '';
input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));

const btnApproved = stage.querySelector('.domain-filters [data-admin-status="approved"]')?.closest('button') as HTMLElement;
btnApproved.click();
check(visible() === 2, '状态筛选 approved → 2 行（与旧行为一致）');

input.value = 'alpha';
input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
check(visible() === 1, '状态 + 搜索叠加 → 1 行');
input.value = '';
input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));

/* 异步重填后仍保持过滤 */
tbody.innerHTML = '<tr><td>x.noxc.uk</td><td><span class="badge">已开通</span></td></tr><tr><td>y.noxc.uk</td><td><span class="badge">待审核</span></td></tr>';
await new Promise((r) => setTimeout(r, 20));
check(visible() === 1, '异步重填后仍按 approved 过滤（观察器生效）');

off();
console.log(`\n${ok.length} 通过 / ${bad.length} 失败`);
for (const b of bad) console.log(' ✗', b);
if (bad.length) process.exit(1);
