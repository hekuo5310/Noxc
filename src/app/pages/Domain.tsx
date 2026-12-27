import { useEffect, useRef, useState } from 'react';
import { mountDomain } from '../legacy/domain';
import { api, refreshRuntime, cleanupPage, navigate } from '../lib/runtime';

/**
 * 用户案例展示设置：预设不展示，用户在本域名里自行开启。
 * 与「用户案例」公开页共用 /api/showcase 的字段口径。
 */
function ShowcaseSettings() {
  const [on, setOn] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [emoji, setEmoji] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [reward, setReward] = useState(6000);
  const id = new URLSearchParams(window.location.search).get('id');

  useEffect(() => {
    if (!id) return;
    let alive = true;
    api.get('/api/config')
      .then((d: any) => {
        if (!alive) return;
        const n = Number(d?.showcaseRewardPoints);
        if (Number.isFinite(n) && n >= 0) setReward(n);
      })
      .catch(() => { /* 读不到时用内置默认 */ });
    api.get(`/api/subdomains/${encodeURIComponent(id)}`)
      .then((d: any) => {
        if (!alive) return;
        const s = d?.subdomain || {};
        setOn(!!s.showcase);
        setTitle(String(s.showcase_title || ''));
        setDesc(String(s.showcase_desc || ''));
        setEmoji(String(s.showcase_emoji || ''));
      })
      .catch(() => { /* 读不到时保持预设「不展示」 */ });
    return () => { alive = false; };
  }, [id]);

  const save = async () => {
    if (!id || busy) return;
    setBusy(true); setMsg('');
    try {
      const r: any = await api.patch(`/api/subdomains/${encodeURIComponent(id)}`, {
        showcase: on ? 1 : 0,
        showcase_title: title,
        showcase_desc: desc,
        showcase_emoji: emoji,
      });
      const bonus = Number(r?.showcaseReward || 0);
      setMsg(on
        ? (bonus > 0 ? `已开启展示，积分 +${bonus}` : '已开启展示，稍后会出现在用户案例页')
        : '已关闭展示');
    } catch (e: any) {
      setMsg(e?.message || '保存失败');
    } finally { setBusy(false); }
  };

  return (
    <div className="card flat showcase-settings">
      <h3>用户案例展示</h3>
      <label className="showcase-toggle">
        <input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} />
        <span>在「用户案例」页展示这个域名</span>
      </label>
      <p className="hint">{reward > 0
        ? `预设不展示。只有你主动开启、且域名已开通时才会公开显示；不会展示邮箱。首次开启已开通域名的展示可获得 ${reward} 积分（每账号一次）。`
        : '预设不展示。只有你主动开启、且域名已开通时才会公开显示；不会展示邮箱。'}</p>
      <div className="field">
        <label>展示标题</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="留空则用域名前缀" maxLength={60} />
      </div>
      <div className="field">
        <label>一句话描述</label>
        <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="这个站点是做什么的" maxLength={160} rows={2} />
      </div>
      <div className="field">
        <label>图标（可选，留空显示域名首字母）</label>
        <input value={emoji} onChange={(e) => setEmoji(e.target.value)} placeholder="留空即可" maxLength={8} />
      </div>
      <div className="row between" style={{ alignItems: 'center' }}>
        <a href="/showcase" className="showcase-preview-link">查看展示页 ↗</a>
        <button className="btn primary sm" onClick={save} disabled={busy}>{busy ? '保存中…' : '保存'}</button>
      </div>
      {msg && <p className="hint showcase-msg">{msg}</p>}
    </div>
  );
}


/** yunamo 域名详情二级栏（320）：搜索 + 分段筛选 + 域名列表 + 用量。
 * 数据走 /api/subdomains（与控制台同一真源），点击整页切换到该域名。 */
function DomainSideList() {
  const [items, setItems] = useState<any[]>([]);
  const [kw, setKw] = useState('');
  const [seg, setSeg] = useState<'all' | 'ok' | 'todo'>('all');
  const [quota, setQuota] = useState<{ used: number; quota: number; unlimited: boolean } | null>(null);
  const curId = new URLSearchParams(window.location.search).get('id');
  useEffect(() => {
    let alive = true;
    api.get('/api/subdomains').then((d: any) => {
      if (!alive) return;
      setItems(Array.isArray(d?.items) ? d.items : []);
      setQuota({ used: Number(d?.used ?? 0), quota: Number(d?.quota ?? 0),
                 unlimited: !!d?.quotaUnlimited });
    }).catch(() => { /* 读不到时列表留空，主区不受影响 */ });
    return () => { alive = false; };
  }, []);
  const fqdnOf = (it: any) => it.fqdn || it.domain ||
    `${it.label || it.name || ''}.${it.root_domain || it.rootDomain || ''}`;
  const shown = items.filter((it) => {
    if (kw && !fqdnOf(it).toLowerCase().includes(kw.toLowerCase())) return false;
    if (seg === 'ok') return it.status === 'approved';
    if (seg === 'todo') return it.status !== 'approved';
    return true;
  });
  const pct = quota && !quota.unlimited && quota.quota > 0
    ? Math.min(100, Math.round(quota.used / quota.quota * 100)) : 0;
  return (
    <aside className="detail-side">
      <h2>我的域名</h2>
      <div className="yn-side-search">
        <input value={kw} onChange={(e) => setKw(e.target.value)}
          placeholder="搜索域名" aria-label="搜索域名" autoComplete="off" />
      </div>
      <div className="tabs yn-side-seg" role="tablist">
        <button type="button" className={`tab${seg === 'all' ? ' on' : ''}`}
          onClick={() => setSeg('all')}>全部</button>
        <button type="button" className={`tab${seg === 'ok' ? ' on' : ''}`}
          onClick={() => setSeg('ok')}>正常</button>
        <button type="button" className={`tab${seg === 'todo' ? ' on' : ''}`}
          onClick={() => setSeg('todo')}>需要处理</button>
      </div>
      <div className="yn-side-count">共 {shown.length} 个域名</div>
      <div>
        {shown.map((it) => (
          <a key={it.id} href={`/domain?id=${it.id}`}
            className={`yn-domain-item${String(it.id) === curId ? ' on' : ''}`}>
            <span className="yn-d-name">
              <span className={`yn-dot${it.status === 'approved' ? '' : it.status === 'pending' ? ' warn' : ' gray'}`}></span>
              {fqdnOf(it)}
            </span>
            <span className="yn-d-meta">
              {it.status === 'approved' ? '正常' : it.status === 'pending' ? '审核中' : it.status}
              {it.record_count != null ? ` · ${it.record_count} 条记录` : ''}
            </span>
          </a>
        ))}
        {shown.length === 0 && <div className="empty">暂无域名</div>}
      </div>
      {quota && (
        <div className="yn-usage">
          <div>{quota.unlimited ? '配额不限' : `已使用 ${quota.used} / ${quota.quota} 个域名`}</div>
          {!quota.unlimited && (
            <div className="yn-progress"><i style={{ width: `${pct}%` }}></i></div>
          )}
        </div>
      )}
      <a className="btn primary" href="/register"
        style={{ width: '100%', minHeight: '48px', marginTop: '16px' }}>新建子域名</a>
    </aside>
  );
}

/** Domain —— yunamo 三栏：320 域名列表栏 + 主区（概览/DNS/NS 标签与全部 id 契约保留） */
export default function DomainPage() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    document.body.className = "";
    document.documentElement.setAttribute('data-skin', 'doc');
    (window as any).MEOY_PUBLIC_PAGE = false;
    let alive = true;
    (async () => {
      try { await mountDomain(ref.current); } catch (e) { console.error('[domain] 页面初始化失败', e); }
      if (alive) refreshRuntime();
    })();
    return () => { alive = false; cleanupPage(); };
  }, []);
  return (
    <div className="page-root" ref={ref}>
      <div id="bg"></div>
      <header className="topbar" id="topbar"></header>
      <aside className="sidebar" id="sidebar"></aside>
      
      <main className="main"><div className="main-in"><div className="wrap yn-domain-wrap">
        <div className="detail-layout">
          <DomainSideList />
          <div className="detail-main">
            {/* yunamo 域名详情主区头：标题行 → 元信息行 → 状态行。
                域名切换并入左侧二级列表选中态，不再有顶部空下拉。 */}
            <div className="yn-domain-head">
              <a className="yn-back" href="/dashboard">← 返回域名管理</a>
              <div className="yn-domain-title">
                <h1 className="fqdn" id="fqdn"></h1>
                <button type="button" className="copy yn-copy" id="copyFqdn" aria-label="复制域名" title="复制域名">⧉</button>
                <a className="yn-ext" id="fqdnExt" href="#" target="_blank" rel="noopener" aria-label="打开站点" title="打开站点">↗</a>
                <span id="statusBadge"></span>
                <div className="yn-domain-actions">
                  <button type="button" className="btn sm op-btn yn-renew" data-act="renew">续费</button>
                  <details className="yn-menu">
                    <summary aria-label="更多操作" title="更多操作">…</summary>
                    <div className="yn-menu-pop">
                      <a href="/whois">WHOIS 查询</a>
                      <a href="/dashboard">域名列表</a>
                      <button type="button" onClick={() => document.getElementById('btnReleaseDomain')?.click()}>释放域名</button>
                    </div>
                  </details>
                </div>
              </div>
              <div className="yn-domain-meta" id="ynDomainMeta"></div>
              <div className="yn-domain-status" id="ynDomainStatus"></div>
            </div>
            <div id="statusAlert"></div>
      
            <div className="tabs yn-seg" id="tabs" role="tablist">
              <button className="tab on" data-tab="overview">概览</button>
              <button className="tab" data-tab="dns">DNS 解析</button>
              <button className="tab" data-tab="ns">DNS 服务器</button>
            </div>
      
            {/* 概览 */}
            <div className="tabpane on" data-pane="overview">
              <div className="card">
                <h2>概览</h2>
                <div id="overviewBox"><div className="empty">加载中…</div></div>
              </div>
            </div>
      
            {/* DNS 解析 */}
            <div className="tabpane" data-pane="dns">
        <div className="card">
          <h2>自助验证</h2>
          <div className="sub" style={{marginBottom: "12px"}}
            data-en="Choose a platform → pick where to write → the hostname is filled in → paste the verification value → the record is locked. While locked nobody can edit or delete it; only the requester can remove the TXT by clicking Confirm verification.">选择平台 → 写入位置 → 主机名会自动填入 → 粘贴平台给出的验证值 → 写入锁定。锁定期间任何人都不能修改或删除，只有发起者点击「确认认证完成」后才会移除该验证 TXT。</div>
          <div className="alert info" style={{marginBottom: "12px"}} id="verifyIntro">
            <span>当前操作域名：</span><b className="mono" id="vDomainLabel"></b><span id="verifyIntroNote">。要操作其它域名请用左侧域名列表切换，切换后概览、DNS 记录、NS 委派与展示设置会一起更新；验证记录默认写在这条域名所属的根域名下（如 <span className="mono" data-verify-example>_vercel.meoy.top</span>）。</span>
          </div>
          <div className="field">
            <label>① 选择平台</label>
            <div className="preset-grid" id="presets"></div>
            <div className="hint" id="presetHint"></div>
          </div>
          <div className="field">
            <label>② 写入位置</label>
            <div className="row" style={{gap: "6px"}}>
              <button className="btn sm primary" id="scopeRoot" data-scope="root">根域名 · <span className="mono" id="rootLbl"></span></button>
              <button className="btn sm" id="scopeSub" data-scope="sub">本子域名 · <span className="mono" id="subLbl"></span></button>
            </div>
            <div className="hint" id="verifyScopeHint">Vercel / Netlify / DNSPod 等验证根域名所有权时，记录写在根域名下（如 <span className="mono" data-verify-example>_vercel.meoy.top</span>）；若平台只校验你自己的子域名，再选「本子域名」。</div>
          </div>
          <div className="grid2">
            <div className="field">
              <label>③ 验证主机名（已按平台自动填入，可微调）</label>
              <input id="vHost" placeholder="_vercel" autocomplete="off" />
              <div className="hint">将生成 <span className="mono" id="vPreview"></span></div>
            </div>
            <div className="field">
              <label>④ 验证值（从平台复制粘贴）</label>
              <textarea id="vValue" placeholder="粘贴平台提供的验证值"></textarea>
            </div>
          </div>
          <div className="row end">
            <button className="btn primary" id="btnVerify">写入并锁定</button>
          </div>
        </div>
      
        <div className="card">
          <div className="row between" style={{marginBottom: "10px"}}>
            <h2 style={{margin: "0"}}>DNS 记录</h2>
            <div className="row" style={{gap: "8px", flexWrap: "wrap", justifyContent: "flex-end"}}>
              <button className="btn sm" data-ns-dnshe title="ns1.dnshe.org / ns2.dnshe.org">一键添加 DNSHE NS</button>
              <button className="btn primary sm" id="btnAdd">添加记录</button>
            </div>
          </div>
          <div className="hint" style={{marginBottom: "10px"}}>托管服务名称服务器：<span className="mono">ns1.dnshe.org</span> · <span className="mono">ns2.dnshe.org</span></div>
          <div className="tablewrap">
            <table>
              <thead><tr><th>类型</th><th>主机名</th><th>记录值</th><th>TTL</th><th>状态</th><th className="right">操作</th></tr></thead>
              <tbody id="recList"><tr><td colspan="6" className="empty">加载中…</td></tr></tbody>
            </table>
          </div>
        </div>
      
        <div className="card flat">
          <h3>常用模板</h3>
          <div className="row" id="tpls" style={{gap: "6px", flexWrap: "wrap"}}></div>
          <div className="hint" style={{marginTop: "8px"}}>NS 记录也是普通 DNS 记录，添加后会出现在上方列表，可编辑或删除</div>
        </div>
            </div>
      
            {/* DNS 服务器 */}
            <div className="tabpane" data-pane="ns">
        <div className="card">
          <h2>域名托管（NS 委派）</h2>
          <div className="sub" style={{marginBottom: "12px"}}>
            把该子域名的解析权整体交给第三方 DNS（anyns.io / DNSHE / Cloudflare 等）。
            系统会在父区域写入 NS 记录，之后该域名下的全部记录由目标服务商负责，本站不再接管解析。
          </div>
          <div className="row between" style={{marginBottom: "12px", gap: "10px", flexWrap: "wrap"}}>
            <div className="hint" style={{margin: 0}}>只想写入 DNSHE 的 NS 记录、不转移解析权？</div>
            <button className="btn sm" data-ns-dnshe title="ns1.dnshe.org / ns2.dnshe.org">一键添加 DNSHE NS</button>
          </div>
          <div id="delegationBox"><div className="empty">加载中…</div></div>
        </div>
      
        <div className="card flat">
          <div className="row between">
            <h3 style={{margin: "0"}}>SOA 记录</h3>
            <button className="btn sm" id="btnSoa">查看 SOA</button>
          </div>
          <div className="hint" style={{marginTop: "8px"}}>SOA 由 DNS 服务商自动生成，只读，无法通过 API 修改。</div>
        </div>
            </div>

          <div className="detail-extra">
            <div className="card">
              <h2>快捷操作</h2>
              <div className="ops">
                <button className="op-btn" data-act="add"><span>＋</span>添加解析</button>
                <button className="op-btn" data-act="ns"><span>◎</span>DNS 服务器</button>
                <button className="op-btn" data-act="whois"><span>⌕</span>WHOIS 查询</button>
                <button className="op-btn" data-act="renew"><span>↻</span>续期</button>
              </div>
            </div>
            {/* Z.63：列表的「管理」按钮进来后，改 DNS / 改 NS / 续期在上方各标签，
                释放域名与对方控制台集中在这一张卡片，不再散落在列表操作列。 */}
            <div className="card domain-admin-card" id="domainAdminCard">
              <h3>域名管理</h3>
              <div className="hint" style={{marginBottom: "12px"}}>
                在「DNS 解析」「DNS 服务器」标签里改记录与委派；续期在右侧「快捷操作」。
              </div>
              <a className="op-btn" id="partnerConsoleLink" href="/" target="_blank" rel="noopener" hidden>
                <span>↗</span>合作方控制台
              </a>
              <button className="btn danger sm" id="btnReleaseDomain">释放域名</button>
              <div className="hint" style={{marginTop: "8px"}}>
                释放后该域名及其全部 DNS 记录会一并删除，名称可被他人重新申请，不可恢复。
              </div>
            </div>
            <ShowcaseSettings />
            <div className="card flat">
              <h3>小提示</h3>
              <div style={{color: "var(--text-2)", fontSize: "12px", lineHeight: "1.8"}}>
                创建子域名默认不写入任何 DNS 记录，需要时在「DNS 解析」里添加。
              </div>
            </div>
          </div>
          </div>
        </div>
      </div></div></main>
      
      <div className="modal" id="modal"><div className="box"></div></div>
      <div id="toast"></div>
    </div>
  );
}
