import { useEffect, useRef } from 'react';
import { mountDashboard } from '../legacy/dashboard';
import { refreshRuntime, cleanupPage } from '../lib/runtime';

/** Dashboard —— 由 dashboard.html 迁移，页面结构与交互逻辑 100% 保留 */
export default function DashboardPage() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    document.body.className = "";
    document.documentElement.setAttribute('data-skin', 'doc');
    (window as any).MEOY_PUBLIC_PAGE = false;
    let alive = true;
    (async () => {
      try { await mountDashboard(ref.current); } catch (e) { console.error('[dashboard] 页面初始化失败', e); }
      if (alive) refreshRuntime();
    })();
    return () => { alive = false; cleanupPage(); };
  }, []);
  return (
    <div className="page-root" ref={ref} data-ready="0">
      <div id="bg"></div>
      <header className="topbar" id="topbar"></header>
      <aside className="sidebar" id="sidebar"></aside>
      
      <main className="main"><div className="main-in"><div className="wrap td-wrap">
        <div className="td-crumbbar">
          <div className="td-crumb">控制台 <span>/</span> <b>域名管理</b></div>
          <div className="td-crumb-meta"><span>DNS ZONES</span><span>·</span><span>实时状态</span></div>
        </div>
          <div className="welcome td-pagehead yn-pagehead" id="welcome">
          <img className="w-av" id="wAv" src="/img/avatar/miku-headset.webp" alt="" />
          <div className="w-txt yn-pagehead-txt">
            <div className="yn-eyebrow">概览</div>
            {/* 骨架不放假数据：数据到齐前整块隐藏，避免「欢迎回来 → 下午好」跳一帧 */}
            <h1 className="w-hi" id="wHi">&nbsp;</h1>
            <div className="w-sub" id="wSub">&nbsp;</div>
            <div className="yn-quota-line" id="quotaTip"></div>
          </div>
          <div className="yn-pagehead-actions">
            <a className="btn primary" href="/register">＋ 注册域名</a>
            <div className="yn-pagehead-sub">
              <button className="yn-textbtn" id="btnPwd" type="button">修改密码</button>
              <span aria-hidden="true">·</span>
              <a href="/terms" target="_blank">服务条款</a>
            </div>
          </div>
        </div>
      
        <div className="stat-row td-stats">
          <div className="stat-card sc-pink">
            <span className="sc-ico"><svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2c1.3 0 2.6 2 3.2 5H8.8C9.4 6 10.7 4 12 4ZM4.3 9h3.1c-.1 1-.2 2.1-.2 3s.1 2 .2 3H4.3a8 8 0 0 1 0-6Zm1.1 8h3.4c.6 3 1.9 5 3.2 5-2.5 0-4.8-2-6.6-5Zm4.6 0h7.9c-1.8 3-4.1 5-6.6 5 1.3 0 2.6-2 3.2-5h-4.5Zm8.6-2c.1-1 .2-2.1.2-3s-.1-2-.2-3h3.1a8 8 0 0 1 0 6h-3.1Z" /></svg></span>
            <div className="sc-body"><div className="sc-lbl">域名总数</div><div className="sc-num" id="stDomains">—</div><div className="sc-desc">名下全部域名</div></div>
          </div>
          <div className="stat-card sc-blue">
            <span className="sc-ico"><svg viewBox="0 0 24 24"><path d="M4 4h16a1 1 0 0 1 1 1v4H3V5a1 1 0 0 1 1-1Zm-1 7h18v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-8Zm3 3v2h4v-2H6Z" /></svg></span>
            <div className="sc-body"><div className="sc-lbl">DNS 记录</div><div className="sc-num" id="stRecords">—</div><div className="sc-desc">全部解析记录</div></div>
          </div>
          <div className="stat-card sc-indigo">
            <span className="sc-ico"><svg viewBox="0 0 24 24"><path d="M12 1 3 5v6c0 5.6 3.8 10.7 9 12 5.2-1.3 9-6.4 9-12V5l-9-4Zm0 3.2 7 3.1V11c0 4.4-3 8.3-7 9.4-4-1.1-7-5-7-9.4V7.3l7-3.1Zm-1 5v2H7.5v2H11v2h2v-2h3.5v-2H13v-2h-2Z" /></svg></span>
            <div className="sc-body"><div className="sc-lbl">我的余额</div><div className="sc-num" id="stPoints">—</div><div className="sc-desc">积分余额</div></div>
          </div>
          <div className="stat-card sc-amber">
            <span className="sc-ico"><svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5-3 6-3 6h20s-3-1-3-6a7 7 0 0 0-7-7Zm0 2a5 5 0 0 1 5 5c0 2.3.5 3.8 1.3 5H5.7C6.5 12.8 7 11.3 7 9a5 5 0 0 1 5-5Zm-2.2 12h4.4a2.2 2.2 0 0 1-2.2 1.8A2.2 2.2 0 0 1 9.8 16Z" /></svg></span>
            <div className="sc-body"><div className="sc-lbl">待审核</div><div className="sc-num" id="stPending">—</div><div className="sc-desc">等待审核的申请</div></div>
          </div>
        </div>
      
        <div className="quick-row td-quickbar">
          <a className="quick" href="#listAnchor" data-quick="list"><span className="q-ico"><svg viewBox="0 0 24 24"><path d="M4 6h16v2H4V6Zm0 5h16v2H4v-2Zm0 5h16v2H4v-2Z" /></svg></span><span className="q-txt">我的域名</span><span className="q-desc">查看与管理全部域名</span><span className="q-arrow" aria-hidden="true">↗</span></a>
          <a className="quick" href="#applyCard" data-quick="apply"><span className="q-ico"><svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 5v4h4v2h-4v4h-2v-4H7v-2h4V7h2Z" /></svg></span><span className="q-txt">注册域名</span><span className="q-desc">申请新的子域名</span><span className="q-arrow" aria-hidden="true">↗</span></a>
          <a className="quick" href="/rewards"><span className="q-ico"><svg viewBox="0 0 24 24"><path d="M20 7h-2.2A3 3 0 0 0 12 3.2 3 3 0 0 0 6.2 7H4a1 1 0 0 0-1 1v3h8V8h2v3h8V8a1 1 0 0 0-1-1ZM4 13v7a1 1 0 0 0 1 1h6v-8H4Zm9 8h6a1 1 0 0 0 1-1v-7h-7v8Z" /></svg></span><span className="q-txt">域名永久化</span><span className="q-desc">积分兑换永久有效</span><span className="q-arrow" aria-hidden="true">↗</span></a>
          <a className="quick" href="/energy"><span className="q-ico"><svg viewBox="0 0 24 24"><path d="M7 2v2H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7Zm12 8v9H5v-9h14ZM8 12h3v3H8v-3Z" /></svg></span><span className="q-txt">能量支付</span><span className="q-desc">NodeLoc 能量兑换</span><span className="q-arrow" aria-hidden="true">↗</span></a>
          <a className="quick" href="/whois"><span className="q-ico"><svg viewBox="0 0 24 24"><path d="M10 2a8 8 0 1 0 4.9 14.3l4.4 4.4 1.4-1.4-4.4-4.4A8 8 0 0 0 10 2Zm0 2a6 6 0 1 1 0 12 6 6 0 0 1 0-12Z" /></svg></span><span className="q-txt">WHOIS</span><span className="q-desc">查询域名状态</span><span className="q-arrow" aria-hidden="true">↗</span></a>
          <a className="quick" href="/chat"><span className="q-ico"><svg viewBox="0 0 24 24"><path d="M4 3h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H8l-4 4V4a1 1 0 0 1 1-1Zm2 4v2h12V7H6Zm0 4v2h9v-2H6Z" /></svg></span><span className="q-txt">聊天地</span><span className="q-desc">社区讨论与互助</span><span className="q-arrow" aria-hidden="true">↗</span></a>
          <a className="quick" href="/showcase"><span className="q-ico"><svg viewBox="0 0 24 24"><path d="M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2Z"/></svg></span><span className="q-txt">用户案例</span><span className="q-desc">看看大家建了什么</span><span className="q-arrow" aria-hidden="true">↗</span></a>
        </div>
      
      <div className="card nlocdomain-notice" id="nlocdomainNotice">
        <h2>nloc.im 域名服务</h2>
        <p className="sub" data-en="nloc.im has moved to nlocdomain. To move a .nloc.im domain, sign in with your nlocdomain account first.">nloc.im 已转移至 nlocdomain。持有 .nloc.im 域名的用户，需登录 nlocdomain 账号后才能完成转移。</p>
        <a className="btn primary" href="https://nic.nloc.im/transfer" data-en="Go to nlocdomain ↗">前往 nlocdomain ↗</a>
      </div>

      <div className="card" id="pointsCard" style={{display: "none"}}>
          <div className="row between" style={{flexWrap: "wrap", gap: "10px"}}>
            <div>
              <div className="yn-points-num" id="ptVal">—</div>
              <div className="sub" id="ptRules" style={{margin: "2px 0 0"}}></div>
            </div>
            <div className="row" style={{gap: "6px"}}>
              <button className="btn primary" id="btnCheckin">每日签到</button>
              <button className="btn sm ghost" id="btnLogs">明细</button>
            </div>
          </div>
          <div className="hint" id="ptTip" style={{marginTop: "8px"}}></div>
        </div>
      
        <div className="card" id="applyCard">
          <div className="head-row"><h3>注册域名</h3><a className="btn sm" id="goRegister" href="/register">前往注册 →</a></div>
          <div className="hint" id="applyCardHint">注册入口已独立为单独页面：可先检查名称是否可用、查看 NL 价格，再提交申请。</div>
        </div>

      
        <div className="card td-table-card" id="listAnchor">
          <div className="td-cardhead"><h2>我的域名</h2><span className="td-cardhint">ZONE LIST · 可搜索 / 分页</span></div>
          <div className="td-toolbar">
            <div className="td-field" style={{flex: "1", minWidth: "170px"}}>
              <label>搜索域名</label>
              <input id="kw" placeholder="域名关键字" autocomplete="off" />
            </div>
            <select id="filterSource" className="td-filter-select" aria-label="全部来源" data-en="All sources">
              <option value="">全部来源</option>
              <option value="platform">平台分发</option>
              <option value="partner">合作方镜像</option>
              <option value="external">外部接入</option>
            </select>
            <select id="filterStatus" className="td-filter-select" aria-label="全部状态" data-en="All statuses">
              <option value="">全部状态</option>
              <option value="approved">正常</option>
              <option value="provisioning">开通中</option>
              <option value="pending">审核中</option>
              <option value="suspended">已停用</option>
              <option value="rejected">已驳回</option>
            </select>
            <button className="btn sm" id="btnSearch">搜索</button>
            <span className="td-count" id="tdCount">共 — 个域名</span>
            <a className="btn sm ghost" href="/register">＋ 注册域名</a>
          </div>
          <div className="tablewrap">
            <table>
              <thead><tr><th>域名</th><th>状态</th><th>根域名</th><th>记录数</th><th>注册时间</th><th>到期时间</th><th className="right">操作</th></tr></thead>
              <tbody id="list"><tr><td colspan="7" className="empty">加载中…</td></tr></tbody>
            </table>
          </div>
          <div className="row between" style={{marginTop: "12px"}}>
            <button className="btn sm" id="btnPrev">上一页</button>
            <span className="dim" id="pageTip" style={{fontSize: "12px"}}></span>
            <button className="btn sm" id="btnNext">下一页</button>
          </div>
        </div>

      </div></div></main>
      
      <div className="modal" id="modal"><div className="box"></div></div>
      <div id="toast"></div>
    </div>
  );
}
