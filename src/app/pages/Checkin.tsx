import { useEffect, useRef, useState } from 'react';
import { api, mountShell, refreshRuntime, cleanupPage } from '../lib/runtime';

type St = {
  today: string; checkedIn: boolean; canCheckIn: boolean; total: number;
  monthCount: number; month: string; dayAllowed: boolean;
  gates: { local: boolean; partner: boolean; fjkg: boolean; partnerNeed: number; fjkgNeed: number };
  isAdmin?: boolean; exempt?: boolean;
};

/** Z.147 · 签到：不计分版，只统计累计次数与当月天数，决定兑换门槛 */
export default function CheckinPage() {
  const ref = useRef<HTMLDivElement>(null);
  const [st, setSt] = useState<St | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const load = async () => { try { setSt(await api.get('/api/checkin/me')); } catch (e: any) { setMsg(e?.message || '加载失败'); } };
  useEffect(() => {
    document.body.className = '';
    document.documentElement.setAttribute('data-skin', 'doc');
    (window as any).MEOY_PUBLIC_PAGE = false;
    /* Z.150 · 这两页是纯 React 新页，必须自己挂外壳：
       否则 #topbar / #sidebar 永远是空的，Reverie 下壁纸穿透、内容压在图上。 */
    let alive = true;
    (async () => {
      try { await mountShell('checkin'); } catch (e) { console.error('[checkin] 外壳初始化失败', e); }
      if (alive) { void load(); refreshRuntime(); }
    })();
    return () => { alive = false; cleanupPage(); };
  }, []);
  const sign = async () => {
    if (st?.exempt) return;   // 管理员无需签到
    setBusy(true); setMsg('');
    try { const r = await api.post('/api/checkin', {}); setSt(r as St); setMsg('签到成功'); }
    catch (e: any) { setMsg(e?.message || '签到失败'); }
    finally { setBusy(false); }
  };
  const g = st?.gates;
  return (
    <div className="page-root" ref={ref}>
      <div id="bg"></div>
      <header className="topbar" id="topbar"></header>
      <aside className="sidebar" id="sidebar"></aside>
      <main className="main"><div className="main-in">
        <div className="page-head">
          <h1 className="page-title">签到</h1>
          <p className="page-sub">{st?.exempt ? '管理员账号不受签到门槛限制' : '每天一次，累计次数决定可兑换的域名范围'}</p>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '28px 20px' }}>
          <div style={{ fontSize: 40, fontWeight: 700 }}>{st?.exempt ? '∞' : st?.total ?? '—'}</div>
          <div className="hint" style={{ margin: '4px 0 14px' }}>
            {st?.exempt ? '管理员无需签到，不受签到门槛限制' :
              `累计签到 · 本月 ${st?.monthCount ?? '—'} 天${!st?.dayAllowed ? '（31 号不开放签到）' : ''}`}
          </div>
          <button className="btn primary" type="button" disabled={busy || !!st?.exempt || !st?.canCheckIn}
            onClick={() => void sign()} style={{ padding: '10px 30px' }}>
            {st?.exempt ? '管理员无需签到' : st?.checkedIn ? '今日已签到' : busy ? '签到中…' : '今日签到'}
          </button>
          {msg ? <div className="hint" id="checkTip" style={{ marginTop: 12 }}>{msg}</div> : null}
        </div>
        <div className="card">
          <h2>兑换门槛</h2>
          <div style={{ lineHeight: 2.1, fontSize: 13.5 }}>
            {st?.exempt ? <div>· 管理员账号：全部域名可直接兑换，无需签到 ✓</div> : <>
            <div>· 本站域名（noxc.uk 等）：无需签到，可直接兑换 ✓</div>
            <div>· 合作方域名（除 fj.kg）：累计签到 {g?.partnerNeed ?? 10} 次 {g?.partner ? '✓' : `（已 ${st?.total ?? 0}）`}</div>
            <div>· fj.kg：当月签到满 {g?.fjkgNeed ?? 30} 天（1–30 号） {g?.fjkg ? '✓' : `（本月已 ${st?.monthCount ?? 0} 天）`}</div>
            </>}
          </div>
          <div className="hint" style={{ marginTop: 12 }}>
            {st?.exempt ? '管理员账号无需签到；规则由站点设置统一下发。' : '每月 31 号不开放签到；规则由站点设置统一下发。'}
          </div>
        </div>
      </div></main>
      <div id="toast"></div>
    </div>
  );
}
