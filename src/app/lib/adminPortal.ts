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
  classic?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

function applyRows(status: string) {
  const tbody = document.getElementById('tbody');
  if (!tbody) return;
  const wanted = tbody.getAttribute('data-admin-filter') || 'all';
  const labels: Record<string, string> = {
    approved: '已开通', pending: '待审核', suspended: '已停用', rejected: '已驳回',
  };
  const text = labels[wanted] || '';
  Array.from(tbody.querySelectorAll<HTMLTableRowElement>('tr')).forEach((tr) => {
    if (!tr.querySelector('.badge') && wanted !== 'all') { tr.hidden = true; return; }
    const badge = tr.querySelector('.badge');
    tr.hidden = wanted !== 'all' && (!badge || badge.textContent?.trim() !== text);
  });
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
    const list = unwrap(d)?.items;
    if (Array.isArray(list)) {
      const counts: Record<string, number> = { all: list.length };
      for (const k of STATUS_KEYS) counts[k] = 0;
      for (const row of list) {
        const k = String((row as any)?.status || '');
        if (k in counts) counts[k] += 1;
      }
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
