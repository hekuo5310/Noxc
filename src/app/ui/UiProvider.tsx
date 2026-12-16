import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { currentLang, setLang } from '../lib/i18n';
import { loadBranding } from '../lib/runtime';

/**
 * 统一 UI 状态层（Z.53，参考 lezi-fun/feok-sub 的 web-next Providers）
 *
 * 参考前端用 React Context 把 language / theme / session / siteName 收进
 * `useUi()`，页面不再各自读 localStorage、不再靠 DOM 观察器互传状态。
 * 本站是 Workers + D1 + Vite 栈，不能搬 Next.js / Tailwind / MobX，
 * 所以这里做**共存式**接入：
 *
 *  - 语言仍由既有 i18n.ts 负责（terradata_lang、DOM 翻译、MutationObserver）；
 *  - 主题仍由既有 MeoyTheme 负责（meoy_theme、data-theme、CSS 令牌）；
 *  - 会话仍由既有 mountShell() 负责（sessionStorage 用户缓存 + /api/auth/me）；
 *  - 品牌仍由既有 loadBranding() 负责（stale-while-revalidate，零额外 D1）。
 *
 * Provider 只订阅这些真源的变化并暴露同一份快照，绝不另起一套状态、
 * 不写第二份 localStorage 键、不新增任何网络请求。既有页面行为完全不变，
 * 新写的组件通过 useUi() 拿到一致的语言 / 主题 / 会话，可渐进迁移。
 */
export type Lang = 'zh' | 'en';
export type Theme = 'light' | 'dark';
export type UiUser = Record<string, any>;
export interface UiSession { signedIn: boolean; user: UiUser | null }
export interface UiValue {
  language: Lang;
  theme: Theme;
  t: (zh: string, en: string) => string;
  setLanguage: (lang: Lang) => void;
  toggleTheme: () => void;
  siteName: string;
  session: UiSession | null;
}

const UiContext = createContext<UiValue | null>(null);
const LANG_KEY = 'terradata_lang';
const THEME_KEY = 'meoy_theme';
export const SESSION_EVENT = 'td:session';

function readTheme(): Theme {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

export function UiProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Lang>(() => currentLang());
  const [theme, setThemeState] = useState<Theme>(readTheme);
  const [siteName, setSiteName] = useState('Noxc');
  const [session, setSession] = useState<UiSession | null>(null);

  useEffect(() => {
    const sync = () => {
      setLanguageState(currentLang());
      setThemeState(readTheme());
    };
    const mo = typeof MutationObserver === 'undefined' ? null : new MutationObserver(sync);
    mo?.observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang', 'data-theme'] });

    const onStorage = (e: StorageEvent) => {
      if (!e.key || e.key === LANG_KEY || e.key === THEME_KEY) sync();
    };
    /* mountShell() 在拿到用户后派发；公开页派发 null */
    const onSession = (e: Event) => {
      const detail = (e as CustomEvent).detail as UiUser | null | undefined;
      setSession({ signedIn: !!(detail && detail.id), user: detail || null });
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener(SESSION_EVENT, onSession as EventListener);

    /* 与 refreshRuntime 同源的缓存：页面本来就会调，不额外打 /api/config */
    void loadBranding()
      .then((b: any) => { if (b && b.siteName) setSiteName(String(b.siteName)); })
      .catch(() => { /* 保持默认值，不打断渲染 */ });
    sync();

    return () => {
      mo?.disconnect();
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(SESSION_EVENT, onSession as EventListener);
    };
  }, []);

  const value = useMemo<UiValue>(() => ({
    language,
    theme,
    t: (zh, en) => (language === 'en' ? en : zh),
    setLanguage: (next) => {
      try { setLang(next); } catch { /* i18n 未就绪时至少更新快照 */ }
      setLanguageState(next);
    },
    toggleTheme: () => {
      const cur = (window as any).MeoyTheme?.get?.() as Theme | undefined;
      const next: Theme = cur === 'dark' ? 'light' : 'dark';
      try { (window as any).MeoyTheme?.set?.(next); } catch { /* 主题器未挂载时只更新快照 */ }
      setThemeState(next);
    },
    siteName,
    session,
  }), [language, theme, siteName, session]);

  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

/** 页面组件统一从这里取语言 / 主题 / 会话 / 站名，不再各自读全局 */
export function useUi(): UiValue {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error('UiProvider is required.');
  return ctx;
}
