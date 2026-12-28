/**
 * Z.144 · 界面风格切换（Yunamo / Reverie·TerraDomain）
 *
 * 两套样式层并存：主样式表末尾的 yunamo.css 是当前风格；
 * Reverie 是 b58c18d 初版的 7 层里的后 4 层（theme-terra / motion /
 * liquid-glass / reverie），合并成 public/skins/reverie.css，运行时按需
 * 追加 <link>，后加载压过 yunamo 权威层；切回去只移除这一个 link。
 * 偏好存 localStorage，与明暗主题（meoy_theme）互不干扰。
 */
export type UiSkin = 'yunamo' | 'reverie';

const KEY = 'noxc_ui_skin';
const LINK_ID = 'noxc-skin-reverie';
const HERO_STYLE_ID = 'noxc-yunamo-real';
const SKIN_HREF = '/skins/reverie.css?v=20261228';

export function currentUiSkin(): UiSkin {
  try { return localStorage.getItem(KEY) === 'reverie' ? 'reverie' : 'yunamo'; }
  catch { return 'yunamo'; }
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

export function syncUiSkinButtons(skin: UiSkin = currentUiSkin()) {
  document.querySelectorAll<HTMLButtonElement>('.ui-skin-btn').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.skin === skin));
  });
}

export function applyUiSkin(skin: UiSkin, persist = true) {
  const s: UiSkin = skin === 'reverie' ? 'reverie' : 'yunamo';
  if (persist) { try { localStorage.setItem(KEY, s); } catch {} }
  const html = document.documentElement;
  html.setAttribute('data-ui', s);
  let link = document.getElementById(LINK_ID) as HTMLLinkElement | null;
  if (s === 'reverie') {
    if (!link) {
      link = document.createElement('link');
      link.id = LINK_ID;
      link.rel = 'stylesheet';
      link.href = SKIN_HREF;
      document.head.appendChild(link);
    }
  } else if (link) link.remove();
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
  applyUiSkin(currentUiSkin(), false);
  // 顶栏 / 侧栏异步渲染后再同步一次按钮态
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => syncUiSkinButtons());
  } else syncUiSkinButtons();
})();
