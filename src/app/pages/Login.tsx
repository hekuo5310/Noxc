import { useEffect, useRef } from 'react';
import { mountLogin } from '../legacy/index';
import { refreshRuntime, cleanupPage } from '../lib/runtime';
import { nodelocStartUrl, githubStartUrl } from '../lib/oauthUrl';

/**
 * Login —— 登录 / 注册 / 找回密码三合一。
 * 版式重做：左侧品牌陈述 + 右侧表单卡片，去掉原先右侧四块堆砌的说明模块。
 * 所有 id 与 legacy 控制器一一对应，交互逻辑保持不变。
 */
export default function LoginPage() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    document.body.className = "";
    document.documentElement.setAttribute('data-skin', 'doc');
    (window as any).MEOY_PUBLIC_PAGE = true;
    let alive = true;
    (async () => {
      try { await mountLogin(ref.current); } catch (e) { console.error('[index] 页面初始化失败', e); }
      if (alive) refreshRuntime();
    })();
    return () => { alive = false; cleanupPage(); };
  }, []);
  return (
    <div className="page-root" ref={ref}>
      <div id="bg"></div>

      {/* 顶部导航：只留必要入口，语言切换器由 i18n 运行时注入 */}
      <header className="site-nav">
        <div className="site-nav-in">
          <a className="brand" href="/">
            <img id="navLogo" src="/img/logo.jpg" alt="Noxc" />
            <span className="brand-name" data-site-name>Noxc</span>
          </a>
          <div className="spacer"></div>
          <nav className="site-links">
            <a href="#" id="navReg">注册账号</a>
            <a href="/whois">WHOIS 查询</a>
            <a href="/terms">服务条款</a>
            <a href="/">返回首页</a>
            <span id="bgsw" hidden></span>
          </nav>
        </div>
      </header>

      <div className="auth-wrap">
        {/* 左：品牌陈述 */}
        <section className="auth-intro">
          <div className="auth-eyebrow"><i></i> FREE SUBDOMAINS <span>/</span> DNS HOSTING</div>
          <h1 className="auth-lead">给每个想法，<br />一个好记的地址。</h1>
          <p className="auth-intro-sub">免费申请二级域名，自行管理 DNS 记录，几分钟就能把服务挂上线。</p>

          <div className="auth-feats">
            <div className="auth-feat">
              <b>01</b>
              <div><strong>即时开通</strong><span>审核通过即可使用，无需等待生效</span></div>
            </div>
            <div className="auth-feat">
              <b>02</b>
              <div><strong>完整解析</strong><span>12 种记录类型，平台验证一键写入</span></div>
            </div>
            <div className="auth-feat">
              <b>03</b>
              <div><strong>开源免费</strong><span>基于 Cloudflare Workers + D1</span></div>
            </div>
          </div>

          <div className="auth-intro-foot">
            <span>12+ 种记录类型 · 全球 Anycast 解析 · 永久免费</span>
          </div>
        </section>

        {/* 右：表单卡片 */}
        <section className="auth-card">
          <div className="tabs">
            <button className="tab active" id="tabLogin">登录</button>
            <button className="tab" id="tabReg">注册</button>
          </div>

          {/* 登录 */}
          <div id="paneLogin">
            <h2 className="auth-title">欢迎回来</h2>
            <p className="auth-sub">登录后即可管理你的二级子域名与 DNS 记录</p>

            <div className="field">
              <label>邮箱</label>
              <input id="lEmail" type="email" placeholder="yourname@gmail.com" autocomplete="username" />
            </div>
            <div className="field">
              <label>密码</label>
              <input id="lPass" type="password" placeholder="请输入密码" autocomplete="current-password" />
            </div>

            <div className="row between" style={{marginBottom: "16px"}}>
              <label className="check" style={{margin: "0"}}>
                <input type="checkbox" id="lRemember" checked />
                <span>记住我（90 天免登录）</span>
              </label>
              <a href="#" id="forgotLink" style={{fontSize: "12px"}}>忘记密码？</a>
            </div>

            <button className="btn primary block" id="btnLogin">登录账户</button>
            <div className="row" style={{margin: "10px 0 0", justifyContent: "flex-end"}}>
              <a href="#" id="toCodeLogin" style={{fontSize: "12px"}}>改用邮箱验证码登录 →</a>
            </div>

            {/* Z.78 · Google 登录（Clerk 托管）：站点配置了 Clerk 才显示，由控制器绑点击 */}
            <div className="td-oauth-wrap" id="clerkWrap" hidden>
              <div className="td-oauth-sep">OR</div>
              <a className="td-oauth-btn" id="btnGoogle" href="#">
                <span className="td-oauth-mark">
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                    <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.09 3.57-5.16 3.57-8.81Z"/>
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.92l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24Z"/>
                    <path fill="#FBBC05" d="M5.29 14.28a7.2 7.2 0 0 1 0-4.56v-3.1H1.29a12 12 0 0 0 0 10.76l4-3.1Z"/>
                    <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l4 3.1C6.23 6.88 8.88 4.77 12 4.77Z"/>
                  </svg>
                </span>
                <span>使用 Google 登录</span>
              </a>
              {/* Z.91 · Apple 登录同样走 Clerk（Clerk 控制台开启 oauth_apple 后，
                  后台「站点设置」勾上 Apple 才由控制器显示） */}
              <a className="td-oauth-btn" id="btnApple" href="#" hidden>
                <span className="td-oauth-mark">
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
                    <path d="M17.05 12.54c-.02-2.3 1.88-3.41 1.97-3.46-1.08-1.58-2.76-1.8-3.35-1.82-1.43-.15-2.78.83-3.5.83-.72 0-1.84-.81-3.03-.79-1.56.02-3 .91-3.8 2.3-1.62 2.81-.41 6.97 1.16 9.25.77 1.12 1.69 2.38 2.9 2.33 1.16-.05 1.6-.75 3-.75s1.8.75 3.03.73c1.25-.02 2.05-1.14 2.82-2.27.88-1.3 1.24-2.56 1.26-2.63-.03-.01-2.41-.93-2.44-3.72ZM14.9 5.64c.64-.78 1.07-1.86.95-2.94-.92.04-2.04.62-2.7 1.39-.59.69-1.11 1.79-.97 2.85 1.03.08 2.08-.52 2.72-1.3Z"/>
                  </svg>
                </span>
                <span>使用 Apple 登录</span>
              </a>
              <div className="td-oauth-alt">
                <a href="#" id="btnClerkSwitch">使用其他账号 →</a>
              </div>
            </div>
            {/* 第三方登录：后端开启且凭据齐备时才由控制器去掉 hidden，
                用 <a> 整页跳转，保证无 JS 也能发起授权、且能触发跳页过渡。
                href 必须是 https 绝对地址（NodeLoc 只接受 HTTPS 回调）；
                仍走站内 /start 生成一次性 state，不直连 provider authorize。 */}
            <div className="td-oauth-wrap" id="nodelocWrap" hidden>
              <div className="td-oauth-sep">OR</div>
              <a className="td-oauth-btn" id="btnNodeloc" href={nodelocStartUrl()}>
                <span className="td-oauth-mark">
                  <img src="/img/nodeloc-logo.png" alt="NodeLoc" width="20" height="20" />
                </span>
                <span>使用 NodeLoc 登录</span>
              </a>
            </div>
            {/* 站点配置好 GitHub OAuth 后才由控制器显示，href 为 https 绝对地址 */}
            <div className="td-oauth-wrap" id="githubWrap" hidden>
              <a className="td-oauth-btn" id="btnGithub" href={githubStartUrl()}>
                <span className="td-oauth-mark">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
                    <path d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.34-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z"/>
                  </svg>
                </span>
                <span>使用 GitHub 登录</span>
              </a>
            </div>
          </div>

          {/* Z.78 · 邮箱验证码登录（免密码，与密码登录并列） */}
          <div id="paneCode" className="hidden">
            <h2 className="auth-title">验证码登录</h2>
            <p className="auth-sub">用注册邮箱收取 6 位验证码，免密码登录</p>
            <div className="field">
              <label>邮箱</label>
              <input id="cEmail" type="email" placeholder="yourname@gmail.com" autocomplete="username" />
            </div>
            <div className="field">
              <label>验证码</label>
              <div className="row" style={{gap: "8px", alignItems: "center"}}>
                <input id="cCode" inputMode="numeric" maxLength={6} placeholder="6 位验证码" style={{flex: "1", minWidth: "0"}} />
                <button type="button" className="btn" id="btnSendLogin">获取验证码</button>
              </div>
              <div className="hint" id="cCodeHint"></div>
            </div>
            <button className="btn primary block" id="btnCodeLogin">登录账户</button>
            <div className="row" style={{margin: "12px 0 0"}}>
              <a href="#" id="toPassLogin" style={{fontSize: "12px"}}>← 改用密码登录</a>
            </div>
          </div>

          {/* 忘记密码：邮箱验证码重置 */}
          <div id="paneReset" className="hidden">
            <h2 className="auth-title">重置密码</h2>
            <p className="auth-sub">通过邮箱验证码重置，验证通过后即可设置新密码</p>

            <div className="field">
              <label>邮箱</label>
              <input id="fEmail" type="email" placeholder="yourname@gmail.com" autocomplete="username" />
            </div>
            <div className="field">
              <label>验证码</label>
              <div className="row" style={{gap: "8px", flexWrap: "nowrap"}}>
                <input id="fCode" placeholder="6 位数字" inputmode="numeric" maxlength="6" style={{flex: "1", minWidth: "0"}} />
                <button className="btn sm" id="btnSendReset" style={{whiteSpace: "nowrap"}}>发送验证码</button>
              </div>
              <div className="hint" id="fCodeHint">验证码 10 分钟内有效</div>
            </div>
            <div className="field">
              <label>新密码</label>
              <input id="fPass" type="password" placeholder="至少 8 位" autocomplete="new-password" />
            </div>

            <button className="btn primary block" id="btnReset">确认重置</button>
            <div style={{textAlign: "center", marginTop: "12px"}}>
              <a href="#" id="backLogin" style={{fontSize: "12.5px"}}>返回登录</a>
            </div>
          </div>

          {/* 注册 */}
          <div id="paneReg" className="hidden">
            <h2 className="auth-title">创建账号</h2>
            <p className="auth-sub">注册后即可申请根域名下的二级子域名</p>

            <div className="field">
              <label>邮箱</label>
              <input id="rEmail" type="email" placeholder="name@school.edu" autocomplete="username" />
              <div className="hint" id="mailHint">支持白名单邮箱，以及任何包含 "edu" 的邮箱注册</div>
              <div className="hint" style={{marginTop: "6px"}}>
                <a href="#" id="emailReqLink" style={{color: "var(--accent, #111318)", textDecoration: "underline", textUnderlineOffset: "3px"}}>邮箱不在允许范围？申请使用此邮箱注册</a>
              </div>
            </div>
            <div className="field">
              <label>密码</label>
              <input id="rPass" type="password" placeholder="至少 8 位" autocomplete="new-password" />
            </div>
            <div className="field" id="rCodeField" style={{display: "none"}}>
              <label>邮箱验证码</label>
              <div className="row" style={{gap: "8px", flexWrap: "nowrap"}}>
                <input id="rCode" placeholder="6 位数字" inputmode="numeric" maxlength="6" style={{flex: "1", minWidth: "0"}} />
                <button className="btn sm" id="btnSendReg" style={{whiteSpace: "nowrap"}}>发送验证码</button>
              </div>
              <div className="hint" id="rCodeHint">注册前需先验证邮箱</div>
            </div>

            <div className="alert warn" style={{marginBottom: "10px"}} id="ipRule">
              同一网络最多注册 2 个账号，超限账号一经发现将被全部封禁。
            </div>

            <label className="check" style={{marginBottom: "14px"}}>
              <input type="checkbox" id="rAgree" />
              <span id="agreeLabel">我已阅读并同意《服务条款与免责声明》，了解并接受禁止滥用与免责条款</span>
            </label>

            <button className="btn primary block" id="btnReg">注册账户</button>
          </div>

          <div className="auth-foot">
            <span>本站不会以任何理由索要你的密码</span>
            <a href="/terms">服务条款</a>
          </div>
        </section>
      </div>

      <div id="toast"></div>
    </div>
  );
}
