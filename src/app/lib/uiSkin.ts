/**
 * Z.148 · 界面风格：Reverie 预设 + DnsNeko 前端移植层 + Yunamo 专属入口
 *
 * 两套样式层并存：主样式表末尾的 yunamo.css 是 Yunamo 风格；
 * Reverie 是 b58c18d 初版的后 4 层（theme-terra / motion / liquid-glass /
 * reverie）合并成 public/skins/reverie.css，再叠一层从 DnsNeko 前端抄来的
 * public/skins/dnsneko.css（亮蓝 / 圆角 / ybtn / Lemon 字体 / 页脚下拉）。
 * 运行时按需追加两个 <link>，后加载压过 yunamo 权威层；切回去只移除这两 link。
 *
 * 预设是 Reverie：localStorage 没写 'yunamo' 一律走 Reverie。
 * Yunamo 只在专属入口 /site-style/choose/yunamo/oon/o 启用（见下）。
 * 偏好存 localStorage，与明暗主题（meoy_theme）互不干扰。
 */
export type UiSkin = 'yunamo' | 'reverie';

const KEY = 'noxc_ui_skin';
const LINK_ID = 'noxc-skin-reverie';
const DN_LINK_ID = 'noxc-skin-dnsneko';
const HERO_STYLE_ID = 'noxc-yunamo-real';
const SKIN_HREF = '/skins/reverie.css?v=20261228';
const DN_HREF = '/skins/dnsneko.css?v=20261229';

/** Yunamo 风格的唯一启用入口（站长指定，不在 /site-style 页公开按钮） */
export const YUNAMO_ENABLE_PATH = '/site-style/choose/yunamo/oon/o';

export function currentUiSkin(): UiSkin {
  try { return localStorage.getItem(KEY) === 'yunamo' ? 'yunamo' : 'reverie'; }
  catch { return 'reverie'; }
}

/** yunamo hero 真源是注入式 <style>，晚于本模块创建，故用观察者补一次 */
let __heroWatch: MutationObserver | null = null;
function syncHeroLayer(skin: UiSkin) {
  const el = document.getElementById(HERO_STYLE_ID) as HTMLStyleElement | null;
  if (el) el.disabled = skin === 'reverie';
}
function watchHeroLayer(skin: UiSkin) {
  syncHeroLayer(skin);
  if (__heroWatch || typeof MutationObserver === 'undefined') return;
  __heroWatch = new MutationObserver(() => syncHeroLayer(currentUiSkin()));
  __heroWatch.observe(document.head, { childList: true });
}

function syncLink(id: string, href: string, on: boolean) {
  let link = document.getElementById(id) as HTMLLinkElement | null;
  if (on) {
    if (!link) {
      link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = href;
      document.head.appendChild(link);
    }
  } else if (link) link.remove();
}

export function syncUiSkinButtons(skin: UiSkin = currentUiSkin()) {
  document.querySelectorAll<HTMLButtonElement>('.ui-skin-btn').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.skin === skin));
  });
}

export function applyUiSkin(skin: UiSkin, persist = true) {
  const s: UiSkin = skin === 'yunamo' ? 'yunamo' : 'reverie';
  if (persist) { try { localStorage.setItem(KEY, s); } catch {} }
  document.documentElement.setAttribute('data-ui', s);
  syncLink(LINK_ID, SKIN_HREF, s === 'reverie');
  syncLink(DN_LINK_ID, DN_HREF, s === 'reverie');
  watchHeroLayer(s);
  syncUiSkinButtons(s);
  // 侧栏可能是异步挂载的，补两次
  setTimeout(() => syncUiSkinButtons(s), 300);
  setTimeout(() => syncUiSkinButtons(s), 1200);
  // 首页组件按皮肤二选一，广播后由 App 重挂载当前页
  try { window.dispatchEvent(new CustomEvent('noxc:uiskin', { detail: { skin: s } })); } catch {}
}

export function setUiSkin(skin: UiSkin) { applyUiSkin(skin, true); }

/** 最早执行：避免刷新时先闪一下 yunamo 再跳 Reverie */
(function boot() {
  // 专属入口直达即启用 Yunamo（刷新该地址仍是幂等启用，不依赖 referer）
  try {
    if (location.pathname.replace(/\/+$/, '') === YUNAMO_ENABLE_PATH) {
      localStorage.setItem(KEY, 'yunamo');
    }
  } catch { /* 隐私模式：本次访问仍走下面的读值 */ }
  applyUiSkin(currentUiSkin(), false);
  // 顶栏 / 侧栏异步渲染后再同步一次按钮态
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => syncUiSkinButtons());
  } else syncUiSkinButtons();
})();
