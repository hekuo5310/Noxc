/**
 * Z.68 · feok 后台门户的本站接线（纯 DOM，React 之外）
 *
 * 镜像是 Mock API 渲染的演示站，本站只照抄结构：
 *   · 三张大数卡填 /api/admin/stats 的真实值；
 *   · 五张状态卡由 /api/admin/subdomains 全量按 STATUS_MAP 口径统计；
 *   · 模块瓦片带 data-admin-tab 时触发经典控制台对应 tab，纯路由链接照常走 SPA；
 *   · 状态卡点击后过滤经典控制台表格行，不改 legacy/admin.ts 与任何后端接口。
 *
 * 数据没到齐前显示「—」，不展示镜像里的 1280 / 1520 / NL12800.00 演示数。
 * 挂载返回清理函数，与 cleanupPage / mountFeokNav 同形态。
 */

const STATUS_KEYS = ['approved', 'pending', 'suspended', 'rejected'] as const;

async function getJson(path: string): Promise<any> {
  try {
    const res = await fetch(path, { credentials: 'same-origin', headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

/** 兼容本站 ok() 的 { ok:true, data:{...} } 与部分接口直接返回对象两种形态。 */
function unwrap(v: any): any {
  if (!v || typeof v !== 'object') return null;
  return v.data && typeof v.data === 'object' ? v.data : v;
}

function setText(root: Element, sel: string, value: string) {
  const el = root.querySelector(sel);
  if (el) el.textContent = value;
}

/** 经典控制台 tab 切换：直接复用 legacy/admin.ts 绑在 .tab 上的原监听器。 */
function activateTab(tab: string) {
  const btn = document.querySelector<HTMLElement>(`.tabs .tab[data-tab="${tab}"]`);
  if (btn) btn.click();
  const classic = document.querySelector<HTMLElement>('.feok-admin-classic');
  /* jsdom / 老 WebView 没有 scrollIntoView 时静默跳过 */
  if (classic && typeof classic.scrollIntoView === 'function') {
    classic.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/** 表格行状态过滤：#tbody 由 legacy/admin.ts 异步填充，用 MutationObserver 兜住。 */
function filterRows(status: string) {
  const tbody = document.getElementById('tbody');
  if (tbody && !tbody.hasAttribute('data-admin-filter')) {
    const obs = new MutationObserver(() => applyRows(status));
    obs.observe(tbody, { childList: true });
    (window as any).__noxcAdminFilterObserver?.disconnect?.();
    (window as any).__noxcAdminFilterObserver = obs;
    tbody.setAttribute('data-admin-filter', status);
  } else if (tbody) {
    tbody.setAttribute('data-admin-filter', status);
  }
  applyRows(status);
}

/** Z.72 · 搜索关键字：yunamo 后台表头的搜索框，客户端过滤 #tbody，与状态筛选叠加。 */
let adminKeyword = '';

function applyRows(status?: string) {
  const tbody = document.getElementById('tbody');
  if (!tbody) return;
  /* Z.79 · 状态筛选只对域名列表（待审核 / 全部子域名）有意义：切到 站点设置 等
     其它 tab 时，如果还沿用上次点的状态卡，没有 .badge 的行会被全藏掉
     （截图里的「共 0 / 1 行」空白表格）。 */
  const activeTab = document.querySelector<HTMLElement>('.tabs .tab.active')?.getAttribute('data-tab') || '';
  const filterApplies = !activeTab || activeTab === 'subs' || activeTab === 'pending';
  const wanted = filterApplies ? (tbody.getAttribute('data-admin-filter') || 'all') : 'all';
  const labels: Record<string, string> = {
    approved: '已开通', pending: '待审核', suspended: '已停用', rejected: '已驳回',
  };
  const text = labels[wanted] || '';
  const kw = adminKeyword.trim().toLowerCase();
  let shown = 0;
  const rows = Array.from(tbody.querySelectorAll<HTMLTableRowElement>('tr'));
  rows.forEach((tr) => {
    const badge = tr.querySelector('.badge');
    const byStatus = wanted === 'all' ? true : !!badge && badge.textContent?.trim() === text;
    const byKw = !kw || (tr.textContent || '').toLowerCase().includes(kw);
    tr.hidden = !(byStatus && byKw);
    if (!tr.hidden) shown += 1;
  });
  const cnt = document.getElementById('adminCount');
  if (cnt) cnt.textContent = rows.length ? `共 ${shown} / ${rows.length} 行` : '';
}

/**
 * Z.72 · 按 yunamo 后台（zip: yunamo/console/admin-domains.html）重排 /admin：
 *   面包屑 → 页头（eyebrow 管理 / 标题 / 说明 / 返回工作区）
 *   → 五张状态筛选卡 → 平台数据 → 经典控制台标签条 → 带搜索框的表格面板 → 平台概览 / 模块瓦片。
 * 纯节点搬家：不新建业务节点（除页头 / 面板外壳 / 搜索框），所有 id、class、
 * 监听器与 legacy/admin.ts 的选择器原样可用；搬完打 data-gl-order 保证幂等。
 */
function reorderForYunamo(root: HTMLElement) {
  const wrap = root.querySelector<HTMLElement>('.wrap') || root;
  const stage = wrap.querySelector<HTMLElement>('.feok-admin-stage');
  if (!stage || stage.hasAttribute('data-gl-order')) return;

  const pick = (sel: string): HTMLElement | null => wrap.querySelector<HTMLElement>(`:scope > ${sel}`);
  const crumb = stage.querySelector<HTMLElement>('.feok-admin-crumb');
  /* 门户自身也有一个 .admin-content（包着三数卡与模块瓦片），不能直接
     querySelector('.admin-content')；状态筛选段用 .domain-filters 反查它自己的容器。 */
  const filterBtn = stage.querySelector<HTMLElement>('.domain-filters');
  const filters = filterBtn?.closest<HTMLElement>('.admin-content') || filterBtn?.closest<HTMLElement>('.y-page') || null;
  const portal = stage.querySelector<HTMLElement>('.portal');
  const classic = stage.querySelector<HTMLElement>('.feok-admin-classic');
  const h1 = pick('h1');
  const sub = pick('.sub');
  const tabs = pick('.tabs');
  const card = pick('.card');
  const stats = pick('#stats');

  /* 页头 */
  const head = document.createElement('header');
  head.className = 'gl-admin-head';
  const txt = document.createElement('div');
  txt.className = 'gl-admin-head-txt';
  const eyebrow = document.createElement('p');
  eyebrow.className = 'gl-eyebrow';
  eyebrow.textContent = '管理';
  txt.appendChild(eyebrow);
  if (h1) txt.appendChild(h1);
  if (sub) txt.appendChild(sub);
  head.appendChild(txt);
  /* Z.75 · 页头右侧动作组：举报处理 + 返回工作区（举报入口从 .wrap 底部搬上来） */
  const actions = document.createElement('div');
  actions.className = 'gl-admin-head-actions';
  const reportA = wrap.querySelector<HTMLElement>(':scope > div > a[href="/report"]');
  if (reportA) {
    const holder = reportA.parentElement;
    reportA.className = 'gl-admin-ghost';
    reportA.textContent = '举报处理 →';
    actions.appendChild(reportA);
    if (holder && holder !== wrap && holder !== head && !holder.childElementCount) holder.remove();
  }
  const back = document.createElement('a');
  back.className = 'gl-admin-ghost';
  back.href = '/dashboard';
  back.textContent = '返回工作区 ↗';
  actions.appendChild(back);
  head.appendChild(actions);

  /* Z.75 · 状态筛选段去掉自带的「域名状态」标题（yunamo 的筛选卡直接排在页头下） */
  const filterTitle = filters?.querySelector<HTMLElement>('h2.y-label');
  if (filterTitle) filterTitle.remove();

  /* Z.75 · 平台数据（#stats）单列成区：小标题 + 数据卡，排在表格面板之后 */
  const statsSection = document.createElement('section');
  statsSection.className = 'gl-admin-section';
  const statsTitle = document.createElement('h2');
  statsTitle.className = 'gl-section-title';
  statsTitle.textContent = '平台数据';
  statsSection.appendChild(statsTitle);
  if (stats) statsSection.appendChild(stats);

  /* 表格面板：搜索框 + 标签条 + 表格 */
  const panel = document.createElement('section');
  panel.className = 'gl-admin-panel';
  const phead = document.createElement('div');
  phead.className = 'gl-admin-panel-head';
  const label = document.createElement('label');
  label.className = 'gl-admin-search';
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('fill', 'none');
  icon.setAttribute('stroke', 'currentColor');
  icon.setAttribute('stroke-width', '1.5');
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = '<circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path>';
  const input = document.createElement('input');
  input.id = 'adminSearch';
  input.type = 'search';
  input.placeholder = '搜索域名、用户或邮箱…';
  input.setAttribute('autocomplete', 'off');
  label.appendChild(icon);
  label.appendChild(input);
  phead.appendChild(label);
  const count = document.createElement('span');
  count.className = 'gl-admin-count';
  count.id = 'adminCount';
  phead.appendChild(count);
  panel.appendChild(phead);

  /* Z.75 · 顺序：面包屑 → 页头 → 状态筛选卡 → 经典控制台标签条 → 搜索/标签/表格面板
     → 平台数据 → 平台概览（指标 + 管理模块）。平台数据不再夹在筛选卡与标签条之间。 */
  const seq: Element[] = [];
  if (crumb) seq.push(crumb);
  seq.push(head);
  if (filters) seq.push(filters);
  if (classic) seq.push(classic);
  seq.push(panel);
  if (stats) seq.push(statsSection);
  if (portal) seq.push(portal);
  /* 顺序 appendChild：每次把节点挪到末尾，最终顺序 = seq */
  for (const el of seq) stage.appendChild(el);
  if (tabs) panel.appendChild(tabs);
  if (card) panel.appendChild(card);

  stage.setAttribute('data-gl-order', '1');
  applyRows();
}

export function mountFeokAdminPortal(root: HTMLElement | null): () => void {
  if (!root) return () => {};
  const stage = root.querySelector<HTMLElement>('.feok-admin-stage');
  if (!stage) return () => {};
  const off: Array<() => void> = [];
  const on = (el: Element | null, type: string, fn: EventListener) => {
    if (!el) return;
    el.addEventListener(type, fn);
    off.push(() => el.removeEventListener(type, fn));
  };

  reorderForYunamo(root);

  /* Z.72 · 搜索框 + 常驻观察器：#tbody 被经典控制台异步重填后重新套用过滤。 */
  const searchInput = root.querySelector<HTMLInputElement>('#adminSearch');
  if (searchInput) {
    on(searchInput, 'input', (() => {
      adminKeyword = searchInput.value || '';
      applyRows();
    }) as EventListener);
  }
  const tbodyEl = root.querySelector<HTMLElement>('#tbody');
  if (tbodyEl) {
    const watch = new MutationObserver(() => applyRows());
    watch.observe(tbodyEl, { childList: true });
    off.push(() => watch.disconnect());
  }

  /* 1. 真实统计：三张大数卡 + 五张状态卡，各一条既有 GET，零新增后端接口。 */
  void (async () => {
    const [s, d] = await Promise.all([getJson('/api/admin/stats'), getJson('/api/admin/subdomains')]);
    const stats = unwrap(s);
    if (stats) {
      setText(stage, '[data-admin-metric="users"]', String(stats.users ?? 0));
      setText(stage, '[data-admin-metric="domains"]', String(stats.subdomains ?? 0));
      setText(stage, '[data-admin-metric="records"]', String(stats.records ?? 0));
      const pending = stage.querySelector('[data-admin-status="pending"]');
      if (pending && stats.pending != null) pending.textContent = String(stats.pending);
    }
    /* Z.78：优先用 /stats 的 byStatus（全库 GROUP BY 的准确数）；
       /subdomains 有 LIMIT 500，只作为老接口没有 byStatus 时的兜底。 */
    const byStatus = stats && stats.byStatus && typeof stats.byStatus === 'object' ? stats.byStatus : null;
    const list = unwrap(d)?.items;
    let counts: Record<string, number> | null = null;
    if (byStatus) {
      counts = { all: Number(byStatus.all ?? 0) };
      for (const k of STATUS_KEYS) counts[k] = Number(byStatus[k] ?? 0);
    } else if (Array.isArray(list)) {
      counts = { all: list.length };
      for (const k of STATUS_KEYS) counts[k] = 0;
      for (const row of list) {
        const k = String((row as any)?.status || '');
        if (k in counts) counts[k] += 1;
      }
    }
    if (counts) {
      for (const k of ['all', ...STATUS_KEYS]) {
        const el = stage.querySelector(`[data-admin-status="${k}"]`);
        if (el) el.textContent = String(counts[k] ?? 0);
      }
    }
  })();

  /* 2. 模块瓦片：带 tab 的就地触发经典控制台并滚动过去，不重载路由。 */
  stage.querySelectorAll<HTMLAnchorElement>('.admin-grid a[data-admin-tab]').forEach((a) => {
    on(a, 'click', ((e: Event) => {
      const tab = a.getAttribute('data-admin-tab') || '';
      if (!tab) return;
      e.preventDefault();
      activateTab(tab);
    }) as EventListener);
  });

  /* 3. 状态卡：切到「全部子域名」tab 并过滤表格行，aria-pressed 同步。 */
  stage.querySelectorAll<HTMLButtonElement>('.domain-filters button').forEach((btn) => {
    on(btn, 'click', (() => {
      const value = btn.querySelector<HTMLElement>('[data-admin-status]')?.getAttribute('data-admin-status') || 'all';
      stage.querySelectorAll('.domain-filters button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      activateTab('subs');
      /* tab 的数据是异步回来的，先挂标记，MutationObserver 会在填充后重放过滤。 */
      filterRows(value);
    }) as EventListener);
  });

  return () => {
    for (const fn of off) fn();
    try { (window as any).__noxcAdminFilterObserver?.disconnect?.(); } catch { /* 忽略 */ }
    delete (window as any).__noxcAdminFilterObserver;
  };
}
