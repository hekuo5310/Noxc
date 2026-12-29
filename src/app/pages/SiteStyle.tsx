import { useEffect, useRef, useState } from 'react';
import { refreshRuntime, cleanupPage } from '../lib/runtime';
import { currentUiSkin, setUiSkin, type UiSkin } from '../lib/uiSkin';

/** Z.147 · 界面风格独立页：Reverie / Yunamo 切换从侧栏收到这里 */
export default function SiteStylePage() {
  const ref = useRef<HTMLDivElement>(null);
  const [skin, setSkin] = useState<UiSkin>('yunamo');
  useEffect(() => {
    document.body.className = '';
    document.documentElement.setAttribute('data-skin', 'doc');
    (window as any).MEOY_PUBLIC_PAGE = false;
    setSkin(currentUiSkin());
    refreshRuntime();
    return () => cleanupPage();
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
          <p className="page-sub">选择你喜欢的站点外观，偏好保存在本机</p>
        </div>
        <div className="card" style={{ padding: '24px' }}>
          <h2 style={{ marginTop: 0 }}>风格切换</h2>
          <div className="row" style={{ gap: 12, flexWrap: 'wrap', marginTop: 14 }}>
            <button className={`btn ${skin === 'reverie' ? 'primary' : ''}`} type="button"
              onClick={() => pick('reverie')} aria-pressed={skin === 'reverie'}>
              Reverie · TerraDomain 风格
            </button>
            <button className={`btn ${skin === 'yunamo' ? 'primary' : ''}`} type="button"
              onClick={() => pick('yunamo')} aria-pressed={skin === 'yunamo'}>
              Yunamo · 当前风格
            </button>
          </div>
          <div className="hint" style={{ marginTop: 16, lineHeight: 1.9 }}>
            当前：{skin === 'reverie' ? 'Reverie（羊皮纸 · 液态玻璃 · 初版首页）' : 'Yunamo（深蓝灰 · 现版首页）'}。
            切换会立即生效，刷新后仍保留；与明暗主题互不干扰。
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
