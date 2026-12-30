import { useEffect, useRef } from 'react';
import { mountTransfer } from '../legacy/transfer';
import { refreshRuntime, cleanupPage } from '../lib/runtime';

/** 域名转移 · 72 小时限时转移码：生成 → 交给对方 → 对方输入码领取 */
export default function TransferPage() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    document.body.className = '';
    document.documentElement.setAttribute('data-skin', 'doc');
    (window as any).MEOY_PUBLIC_PAGE = false;
    let alive = true;
    (async () => {
      try { await mountTransfer(ref.current); } catch (e) { console.error('[transfer] 页面初始化失败', e); }
      if (alive) refreshRuntime();
    })();
    return () => { alive = false; cleanupPage(); };
  }, []);
  return (
    <div className="page-root" ref={ref}>
      <div id="bg"></div>
      <header className="topbar" id="topbar"></header>
      <aside className="sidebar" id="sidebar"></aside>

      <main className="main"><div className="main-in"><div className="wrap">
        <h1>域名转移</h1>
        <div className="sub" style={{ margin: '-6px 0 16px' }}>用 72 小时限时转移码，把域名交给其他人</div>

        <div className="card">
          <div className="notice-list" id="noticeList">加载中…</div>
        </div>

        {/* 转出：生成转移码 */}
        <div className="card">
          <h2>生成转移码</h2>
          <div className="hint" style={{ marginBottom: 12 }}>
            所有后缀的域名都走同一套规则。生成后把码发给对方，对方登录本站输入即可领取；领取前可随时撤销。
          </div>
          <div className="field">
            <label>选择域名</label>
            <select id="selDom"></select>
            <div className="hint">仅显示你名下<b>已开通</b>的域名；同一域名同时只保留一个有效转移码。</div>
          </div>
          <div className="row"><button className="btn primary" id="btnGen" type="button">生成转移码</button></div>
          <div id="genBox" className="alert info" style={{ display: 'none', marginTop: 14, lineHeight: 1.9 }}>
            <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: '.08em' }} id="genCode"></div>
            <div className="hint" id="genMeta"></div>
            <div className="row" style={{ marginTop: 10, gap: 8 }}>
              <button className="btn sm" id="btnCopyGen" type="button">复制转移码</button>
              <button className="btn sm" id="btnRevokeGen" type="button">立即撤销</button>
            </div>
          </div>
        </div>

        {/* 转入：凭码领取 */}
        <div className="card">
          <h2>领取域名</h2>
          <div className="hint" style={{ marginBottom: 12 }}>输入对方给你的转移码，先核对域名，再确认领取。</div>
          <div className="field">
            <label>转移码</label>
            <input id="inpCode" placeholder="NX-XXXX-XXXX-XXXX-XXXX" autoComplete="off" spellCheck={false} />
          </div>
          <div className="row" style={{ gap: 8 }}>
            <button className="btn" id="btnCheck" type="button">核对转移码</button>
          </div>
          <div id="chkInfo" className="kv" style={{ marginTop: 12 }}></div>
          <div className="field" style={{ marginTop: 12 }}>
            <label className="check"><input type="checkbox" id="agReceive" /> 我确认以上信息无误，并知悉领取后不可撤销</label>
          </div>
          <div className="alert danger" style={{ marginBottom: 12 }}>
            领取成功后域名及全部 DNS 记录归你所有，原持有者失去管理权限，<b>无法撤销</b>。
          </div>
          <div className="row"><button className="btn danger" id="btnRedeem" type="button">确认领取</button></div>
        </div>

        {/* 我的转移码 */}
        <div className="card">
          <h2>我的转移码</h2>
          <div className="tablewrap">
            <table>
              <thead><tr><th>转移码</th><th>域名</th><th>状态 / 到期</th><th>操作</th></tr></thead>
              <tbody id="codeList"><tr><td colSpan={4} className="empty">加载中…</td></tr></tbody>
            </table>
          </div>
        </div>

        {/* 留痕 */}
        <div className="card">
          <h2>我的转移记录</h2>
          <div className="tablewrap">
            <table>
              <thead><tr><th>域名</th><th>接收方</th><th>时间</th></tr></thead>
              <tbody id="hisList"><tr><td colSpan={3} className="empty">加载中…</td></tr></tbody>
            </table>
          </div>
        </div>
      </div></div></main>

      <div className="modal" id="modal"><div className="modal-card" id="modalCard"></div></div>
      <div id="toast"></div>
    </div>
  );
}
