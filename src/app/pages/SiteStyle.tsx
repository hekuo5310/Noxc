import { useEffect, useRef, useState } from 'react';
import { mountShell, refreshRuntime, cleanupPage } from '../lib/runtime';
import { currentUiSkin, setUiSkin, type UiSkin } from '../lib/uiSkin';

/** Z.148 · 界面风格独立页：预设 Reverie，Yunamo 只在专属入口启用 */
export default function SiteStylePage() {
  const ref = useRef<HTMLDivElement>(null);
  const [skin, setSkin] = useState<UiSkin>('reverie');
  useEffect(() => {
    document.body.className = '';
    document.documentElement.setAttribute('data-skin', 'doc');
    (window as any).MEOY_PUBLIC_PAGE = false;
    setSkin(currentUiSkin());
    /* Z.150 · 与签到页同病：纯 React 新页必须挂外壳，否则顶栏/侧栏空、壁纸穿透 */
    let alive = true;
    (async () => {
      try { await mountShell('site-style', { title: '界面风格' }); } catch (e) { console.error('[site-style] 外壳初始化失败', e); }
      if (alive) refreshRuntime();
    })();
    return () => { alive = false; cleanupPage(); };
  }, []);
  const pick = (s: UiSkin) => { setUiSkin(s); setSkin(s); };
  return (
    <div className="page-root" ref={ref}>
      <div id="bg"></div>
      <header className="topbar" id="topbar"></header>
      <aside className="sidebar" id="sidebar"></aside>
      <main className="main"><div className="main-in">
        <div className="page-head">
          <h1 className="page-title">界面风格</h1>
          <p className="page-sub">站点预设为 Reverie 风格，偏好保存在本机</p>
        </div>
        <div className="card" style={{ padding: '24px' }}>
          <h2 style={{ marginTop: 0 }}>当前风格</h2>
          <div className="hint" style={{ marginTop: 10, lineHeight: 1.9 }}>
            {skin === 'reverie'
              ? 'Reverie · 预设风格（羊皮纸 · 液态玻璃 · 初版首页），并叠了 DnsNeko 前端移植层的亮蓝圆角与字体。'
              : 'Yunamo · 已通过专属入口启用（深蓝灰 · 现版首页）。'}
          </div>
          <div className="row" style={{ gap: 12, flexWrap: 'wrap', marginTop: 14 }}>
            <button className={`btn ${skin === 'reverie' ? 'primary' : ''}`} type="button"
              onClick={() => pick('reverie')} aria-pressed={skin === 'reverie'}>
              {skin === 'reverie' ? 'Reverie · 当前预设' : '返回 Reverie 预设'}
            </button>
          </div>
          <div className="hint" style={{ marginTop: 16, lineHeight: 1.9 }}>
            切换会立即生效，刷新后仍保留；与明暗主题互不干扰。Yunamo 风格不在本页提供开关，
            只在站长指定的专属入口启用。
          </div>
        </div>
        <div className="card" style={{ padding: '24px' }}>
          <h2 style={{ marginTop: 0 }}>圆角</h2>
          <div className="hint" style={{ lineHeight: 1.9 }}>
            站点使用统一圆角外观。站长可在「站点设置 → 站点策略」里关闭或调整；
            所有规则集中在那一张卡，改完即时生效。
          </div>
        </div>
      </div></main>
      <div id="toast"></div>
    </div>
  );
}
