/**
 * Z.104 · 首页「新广告推广位」注入（不改 feok 真源 HTML / CSS）
 *
 * 与 price line 一样用追加层：找到首页真源的 #siteStats，afterend 插一张卡，
 * 内容由 /api/ads/active 的真实投放数据填充（最多 3 条），带「广告推广」标识
 * 与「投放广告 →」入口。id 守卫保证切页不重复插入；没数据时只留投放入口。
 */
const esc = (v: any): string => String(v ?? '').replace(/[&<>"']/g, (ch) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
} as Record<string, string>)[ch]);
const SLOT_ID = 'noxc-ad-slot';
let fetched = false;

function card(items: any[], priceNL: number): string {
  const rows = items.slice(0, 3).map((a) => {
    const inner = '<span class="nas-logo"' +
      (a.logoUrl ? ` style="background-image:url('${esc(a.logoUrl)}')"` : '') + '></span>' +
      '<span class="nas-main"><span class="nas-title">' + esc(a.title) + '</span>' +
      '<span class="nas-copy">' + esc(a.copy) + '</span></span>' +
      '<span class="nas-tag">广告推广</span>';
    const href = String(a.link || '').trim();
    return href
      ? '<a class="nas-row" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + inner + '</a>'
      : '<div class="nas-row">' + inner + '</div>';
  }).join('');
  return '<div class="nas-head"><span>新广告推广位</span>' +
    '<span class="nas-price">' + esc(priceNL || 500) + ' NL / 月</span></div>' +
    (rows || '<div class="nas-empty">位置空着，抢第一个吧</div>') +
    '<a class="nas-cta" href="/ads">投放广告 / 查看全部 →</a>';
}

/** refreshRuntime 每次切页调用；只在首页真源舞台里干活。 */
export function mountAdPromo(): void {
  try {
    const anchor = document.querySelector('.feok-stage #siteStats');
    if (!anchor) return;
    let el = document.getElementById(SLOT_ID);
    if (!el) {
      el = document.createElement('div');
      el.id = SLOT_ID;
      el.className = 'noxc-extras';
      el.setAttribute('aria-label', '新广告推广位');
      anchor.insertAdjacentElement('afterend', el);
    }
    if (fetched) return;
    fetched = true;
    void fetch('/api/ads/active', { credentials: 'same-origin' })
      .then((r) => r.json())
      .then((d) => {
        const node = document.getElementById(SLOT_ID);
        if (node && d?.success) node.innerHTML = card(d.items || [], d.priceNL);
      })
      .catch(() => { /* 接口挂了不破坏首页 */ });
  } catch { /* 注入失败不影响页面 */ }
}

/** 切回首页时数据可能变了：允许重新拉一次（测试与手动刷新用）。 */
export function resetAdPromo(): void { fetched = false; }
