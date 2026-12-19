import { useEffect, useRef, useState } from 'react';
import { mountProfile } from '../legacy/profile';
import { refreshRuntime, cleanupPage, navigate } from '../lib/runtime';


/* Z.77 · 外观风格（个人资料页切换）：默认柔和，另四套见 glisseSkinCss 第 16 段。
   选完立刻写 <html data-theme-style> 并记到 localStorage（入口 main.tsx 首屏前读）。 */
const UI_STYLES = [
  { id: 'soft', name: '柔和', desc: '低对比，默认', bg: '#15171c', raised: '#2a2e37', line: '#434a57', dot: '#9fc2ff' },
  { id: 'deep', name: '深邃', desc: '近黑底，对比更高', bg: '#06080b', raised: '#181c24', line: '#2b3340', dot: '#8fb8ff' },
  { id: 'graphite', name: '石墨', desc: '中灰底', bg: '#23262c', raised: '#3a3f49', line: '#525a68', dot: '#a6c8ff' },
  { id: 'nord', name: '极地', desc: 'Nord', bg: '#2e3440', raised: '#434c5e', line: '#4c566a', dot: '#88c0d0' },
  { id: 'mocha', name: '摩卡', desc: 'Catppuccin Mocha', bg: '#181825', raised: '#2a2a3c', line: '#45475a', dot: '#89b4fa' },
];

function ThemePicker() {
  const [cur, setCur] = useState<string>(() => {
    try { return document.documentElement.dataset.themeStyle || 'soft'; } catch { return 'soft'; }
  });
  const pick = (id: string) => {
    document.documentElement.dataset.themeStyle = id;
    try { localStorage.setItem('noxc-ui-style', id); } catch { /* 忽略 */ }
    setCur(id);
  };
  return (
    <div className="card ui-style-card">
      <h2>外观风格</h2>
      <div className="hint">选择界面配色风格，立即生效并记在这台设备上。</div>
      <div className="ui-style-grid" role="group" aria-label="外观风格">
        {UI_STYLES.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`ui-style-opt${cur === s.id ? ' on' : ''}`}
            aria-pressed={cur === s.id}
            onClick={() => pick(s.id)}
          >
            <span className="us-preview" style={{ background: s.bg }}>
              <span className="us-line" style={{ background: '#e6e8ee' }} />
              <span className="us-line short" style={{ background: s.line }} />
              <span className="us-dots">
                <i style={{ background: s.raised }} />
                <i style={{ background: s.dot }} />
              </span>
            </span>
            <span className="us-name">{s.name}</span>
            <span className="us-desc">{s.desc}</span>
            {cur === s.id && <span className="us-check" aria-hidden="true">✓</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Profile —— 由 profile.html 迁移，页面结构与交互逻辑 100% 保留 */
export default function ProfilePage() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    document.body.className = "";
    document.documentElement.setAttribute('data-skin', 'doc');
    (window as any).MEOY_PUBLIC_PAGE = false;
    let alive = true;
    (async () => {
      try { await mountProfile(ref.current); } catch (e) { console.error('[profile] 页面初始化失败', e); }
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
        <h1>个人资料</h1>
        <div className="sub" style={{margin: "-6px 0 16px"}}>管理你的头像、昵称与账号安全</div>
      
        <div className="profile-grid">
          {/* 左：资料卡（参考 DnsNeko：横幅 + 头像 + 等级 + 域名数 + UID） */}
          <div className="card profile-card">
            <div className="pc-banner">
              <img id="pcBanner" src="/img/sakura1.jpg" alt="" />
              <div className="pc-banner-mask"></div>
            </div>
            <div className="pc-body">
              <div className="pc-av-wrap">
                <img className="pc-av" id="pcAv" src="/img/avatar/miku-headset.webp" alt="" />
                <button className="pc-av-btn" id="btnPickAv" title="更换头像">更换</button>
              </div>
              <div className="pc-name" id="pcName">—</div>
              <div className="pc-tags">
                <span className="badge ok" id="pcState">在线</span>
                <span className="badge inf" id="pcLv">LV 1</span>
                <span className="badge" id="pcDomains">0 Domains</span>
                <span className="badge" id="pcRole">用户</span>
              </div>
              <div className="pc-bio" id="pcBio"></div>
              <div className="kv pc-meta">
                <div className="k">UID</div><div className="mono" id="pcUid">—</div>
                <div className="k">邮箱</div><div className="mono" id="pcMail">—</div>
                <div className="k">注册时间</div><div className="mono" id="pcCreated">—</div>
                <div className="k">最近登录</div><div className="mono" id="pcLogin">—</div>
              </div>
            </div>
          </div>
      
          {/* 右：资料编辑 + 安全设置 */}
          <div className="profile-main">
            <ThemePicker />
            <div className="card">
              <h2>基本资料</h2>
              <div className="field">
                <label>昵称</label>
                <input id="fNick" maxlength="24" placeholder="给自己起个名字" />
              </div>
              <div className="field">
                <label>邮箱</label>
                <input id="fMail" disabled />
                <div className="hint">邮箱即登录账号。如需更换，请在下方「安全设置」里通过新邮箱验证码修改。</div>
              </div>
              <div className="field">
                <label>头像</label>
                <div className="row" style={{gap: "9px", alignItems: "center"}}>
                  <img id="fAvPreview" src="/img/avatar/miku-headset.webp" style={{width: "44px", height: "44px", borderRadius: "50%", border: "1px solid var(--line)", objectFit: "cover"}} />
                  <button className="btn sm" id="btnPickAv2">选择头像</button>
                  <button className="btn sm" id="btnUploadAv" style={{display: "none"}}>上传本地图片</button>
                  <input type="file" id="fAvFile" accept="image/png,image/jpeg,image/gif,image/webp" style={{display: "none"}} />
                  <span className="hint" style={{margin: "0"}}>可从内置头像库选择，或在下方填写图片外链</span>
                </div>
                <input id="fAvUrl" placeholder="/img/avatar/miku-headset.webp 或 https://..." />
                <div className="hint" id="upTip"></div>
              </div>
              <div className="field">
                <label>个人简介</label>
                <textarea id="fBio" maxlength="160" placeholder="写点什么，会显示在资料卡上"></textarea>
              </div>
              <div className="row end">
                <button className="btn primary" id="btnSave">保存修改</button>
              </div>
            </div>
      
            <div className="card">
              <h2>安全设置</h2>
              <div className="alert info" style={{marginBottom: "12px"}}>
                修改密码需通过账号邮箱的验证码确认，不再需要输入原密码。修改后，其它设备上的登录状态会被登出。
              </div>
              <div className="sec-row">
                <div><div className="sec-t">登录密码</div><div className="sec-d">上次修改时间未知</div></div>
                <button className="btn sm" id="btnPwd">修改</button>
              </div>
              <div className="sec-row">
                <div><div className="sec-t">UID</div><div className="sec-d">对外展示用，不含敏感信息</div></div>
                <span className="mono" id="secUid">—</span>
              </div>
              <div className="sec-row">
                <div><div className="sec-t">账号邮箱</div><div className="sec-d" id="secMail">—</div></div>
                <button className="btn sm" id="btnChangeMail" type="button">更换邮箱</button>
              </div>
              {/* 站点启用 NodeLoc 登录后才由控制器显示 */}
              <div className="sec-row td-oauth-row" id="nodelocRow" hidden>
                <div><div className="sec-t">NodeLoc 账号</div><div className="sec-d" id="nodelocState">未绑定</div></div>
                <button className="btn sm td-oauth-btn" id="btnNodelocBind" type="button">绑定</button>
              </div>
              {/* Z.89 · 站点启用 Google（Clerk）登录 + 配好 Application ID 后才显示绑定 */}
              <div className="sec-row td-oauth-row" id="googleRow" hidden>
                <div><div className="sec-t">Google 账号</div><div className="sec-d" id="googleState">未绑定</div></div>
                <button className="btn sm td-oauth-btn" id="btnGoogleBind" type="button">绑定</button>
              </div>
              {/* Z.91 · Apple 绑定（同为 Clerk，后台开启 Apple 登录后才显示） */}
              <div className="sec-row td-oauth-row" id="appleRow" hidden>
                <div><div className="sec-t">Apple 账号</div><div className="sec-d" id="appleState">未绑定</div></div>
                <button className="btn sm td-oauth-btn" id="btnAppleBind" type="button">绑定</button>
              </div>
              {/* 站点启用 GitHub OAuth 后才显示：绑定 + 领取 Star 配额奖励 */}
              <div className="sec-row td-oauth-row" id="githubRow" hidden>
                <div><div className="sec-t">GitHub 账号</div><div className="sec-d" id="githubState">未绑定</div></div>
                <div className="row" style={{gap: "8px", flexWrap: "wrap", justifyContent: "flex-end"}}>
                  <a className="btn sm" id="btnGithubStar" href="https://github.com/wcvjk8tnz8-create/Noxc" target="_blank" rel="noopener noreferrer" hidden>去点 Star</a>
                  <button className="btn sm" id="btnGithubClaim" type="button" hidden>领取 Star 奖励</button>
                  <button className="btn sm td-oauth-btn" id="btnGithubBind" type="button">绑定</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div></div></main>
      
      <div className="modal" id="modal"><div className="modal-card" id="modalCard"></div></div>
      <div id="toast"></div>
    </div>
  );
}
