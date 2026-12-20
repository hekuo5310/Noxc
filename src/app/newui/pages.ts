/* 25 画面真结构：由前端重写演示 build.py 逐字导出，非手写复刻。 */
export type PageDef = { id:string; title:string; group:string; shell:string; html:string };
export const PAGES: PageDef[] = [
  { id: "home", title: "首页", group: "站点", shell: "site", html: `
<section class="hero"><div class="wrap">
  <p class="hero-kicker">Noxc · 二级域名分发</p>
  <h1>给你的项目一个<br><em>好记的名字</em></h1>
  <p class="hero-desc">注册、解析、续期、转移，都收在一个清爽的控制台里。没有花哨的皮肤叠加，只有能用的东西。</p>
  <form class="search" id="search-form">
    <input class="input" id="q-name" placeholder="输入想要的域名前缀" aria-label="域名前缀">
    <span class="search-suffix mono">.noxc.uk</span>
    <button class="btn btn-primary" type="submit">查询域名</button>
  </form>
  <div class="try-row"><span>试试：</span>
    <button class="chip" data-try="hello-world">hello-world</button>
    <button class="chip" data-try="my-blog">my-blog</button>
    <button class="chip" data-try="api">api</button>
    <span id="search-note" class="muted"></span></div>
</div></section>
<main class="wrap">
  <div class="stats" style="margin-top:42px">
    <div class="stat"><div class="stat-val">1,280</div><div class="stat-lbl">已注册域名</div></div>
    <div class="stat"><div class="stat-val">57</div><div class="stat-lbl">开发者</div></div>
    <div class="stat"><div class="stat-val">1</div><div class="stat-lbl">可用后缀</div></div>
    <div class="stat"><div class="stat-val">9</div><div class="stat-lbl">记录类型</div></div>
  </div>
  <div class="section-head"><h2>该有的都在</h2><p>把复杂留给后端，把干净留给界面。</p></div>
  <div class="features">
    <div class="card feature"><div class="feature-num">01</div><h3>DNS 记录管理</h3>
      <p>A / AAAA / CNAME / TXT / MX / NS 全类型，增删改查即时生效，与开放 API 同一套后端。</p></div>
    <div class="card feature"><div class="feature-num">02</div><h3>一个「管理」按钮</h3>
      <p>续期、改 NS、释放域名不再在列表里堆一排小按钮，点进去按标签分组，手机也不误触。</p></div>
    <div class="card feature"><div class="feature-num">03</div><h3>开放 API</h3>
      <p>服务端持密钥即可注册与管理域名，43 条端点，配额与归属校验和网页端完全一致。</p></div>
  </div>
</main>
<footer class="site-footer"><div class="wrap"><span>© 2026 Noxc · 前端重写演示</span>
  <span>文档 · 公告 · 用户案例 · GitHub</span></div></footer>
` },
  { id: "login", title: "登录", group: "站点", shell: "site", html: `
<div class="auth"><div class="card auth-card">
  <h1>登录 Noxc</h1><p class="auth-sub">管理你的域名、DNS 记录与账号设置</p>
  <p class="form-note" aria-live="polite"></p>
  <form data-demo-form>
    <label class="field"><span class="field-label">邮箱</span><input class="input" type="email" placeholder="you@example.com" required></label>
    <label class="field"><span class="field-label">密码</span><input class="input" type="password" placeholder="••••••••" required></label>
    <button class="btn btn-primary btn-block" type="submit">登录</button>
  </form>
  <div class="divider">或使用其他方式</div>
  <div class="auth-alt">
    <button class="btn btn-block" data-note="演示模式：邮箱验证码未接入。">邮箱验证码登录</button>
    <button class="btn btn-block" data-note="演示模式：GitHub 登录未接入。">使用 GitHub 登录</button>
    <button class="btn btn-block" data-note="演示模式：NodeLoc 登录未接入。">使用 NodeLoc 登录</button>
  </div>
  <p class="form-note page-note" style="margin-top:12px"></p>
  <div class="hr"></div>
  <p class="auth-foot">还没有账号？<a href="#" style="color:var(--accent)">注册一个</a></p>
  <div class="notice" style="margin:20px 0 0">忘记密码可用邮箱验证码重置。同一邮箱只对应一个账号，禁止批量注册或代他人囤积短域名；登录异常时先检查邮箱拼写与验证码有效期。</div>
</div></div>
` },
  { id: "announcements", title: "公告", group: "站点", shell: "site", html: `
<main class="wrap" style="padding-top:48px;padding-bottom:70px">
  <div class="section-head"><h2>站点公告</h2><p>与全站顶部横幅同读一处配置，不编造历史公告。</p></div>
  <div class="grid2">
    <div class="card"><span class="tag tag-ok">当前公告</span>
      <h3 style="margin:16px 0 8px;font-size:17px">欢迎使用 Noxc</h3>
      <p class="muted" style="font-size:13px;line-height:1.9;margin:0 0 18px">
        站长在线时间一般为晚间，域名审核与工单回复会在 24 小时内处理。DNS 记录即时生效，注册与续费前请先确认能量余额。</p>
      <button class="btn btn-sm" data-go="docs">阅读文档</button></div>
    <div class="card panel" style="padding:0">
      <div class="panel-head"><h2>公告列表</h2><span class="muted" style="font-size:12px">共 1 条</span></div>
      <div class="panel-body">
        <div class="row-item"><div><div class="row-title">欢迎使用 Noxc</div><div class="row-sub">站点公告 · 当前生效</div></div>
          <button class="btn btn-sm" data-note="演示模式：当前公告已在左侧展示。">查看</button></div>
        <div class="empty">没有更多公告</div></div>
      <div class="panel-body"><p class="form-note page-note" style="margin:0"></p></div>
    </div>
  </div>
</main>
` },
  { id: "docs", title: "文档", group: "站点", shell: "site", html: `
<main class="wrap" style="padding-top:44px;padding-bottom:80px">
  <div class="doc-layout">
    <nav class="doc-nav"><h4>资源</h4><a class="on" href="#">快速开始</a><a href="#">DNS 记录</a><a href="#">开放 API</a>
      <h4 style="margin-top:24px">关于我们</h4><a href="#">服务条款</a><a href="#">联系</a>
      <h4 style="margin-top:24px">政策</h4><a href="#">隐私政策</a><a href="#">滥用处理</a></nav>
    <article class="doc-body">
      <h1>快速开始</h1><div class="doc-meta">更新于 2026-12-20 · 约 4 分钟阅读</div>
      <p>注册一个二级域名只需三步：查询前缀、选择年限、确认订单。注册成功后可在「我的域名」里管理 DNS 记录、NS 委派与续期。</p>
      <div class="notice">根域名由本站统一维护，用户无需自行配置权威 NS；接入自己的域名则走「接入外部域名」流程。</div>
      <h2>1 · 查询并注册</h2>
      <p>在首页输入前缀，系统会检查保留词、验证锁定与归属。可用时选择年限并提交，价格按后台配置结算。</p>
      <div class="code" style="margin:14px 0">GET /api/subdomains/check?name=hello-world&amp;root=noxc.uk
POST /api/subdomains  { "name": "hello-world", "years": 1 }</div>
      <h2>2 · 添加解析记录</h2>
      <p>支持 A、AAAA、CNAME、TXT、MX、NS、SRV、CAA、PTR 共 9 类。记录变更即时同步到权威服务器。</p>
      <div class="code" style="margin:14px 0">POST /api/dns/records
{ "type": "A", "name": "@", "value": "203.0.113.10", "ttl": 600 }</div>
      <h2>3 · 用开放 API 自动化</h2>
      <p>在 API 控制台申请密钥后，可用 Bearer Token 调用 43 条端点；网页端与开放端共用同一套归属校验与审计。</p>
      <div class="hr"></div>
      <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap">
        <button class="btn btn-sm" data-go="terms">上一篇：服务条款</button>
        <button class="btn btn-sm" data-go="api-console">下一篇：开放 API</button></div>
    </article>
    <aside class="doc-toc">快速开始<br>查询并注册<br>添加解析记录<br>开放 API</aside>
  </div>
</main>
` },
  { id: "terms", title: "服务条款", group: "站点", shell: "site", html: `
<main class="wrap" style="padding-top:48px;padding-bottom:80px">
  <div class="doc-layout">
    <nav class="doc-nav"><h4>资源</h4><a href="#">快速开始</a><a href="#">DNS 记录</a><a href="#">开放 API</a>
      <h4 style="margin-top:24px">关于我们</h4><a class="on" href="#">服务条款</a><a href="#">联系</a>
      <h4 style="margin-top:24px">政策</h4><a href="#">隐私政策</a><a href="#">滥用处理</a></nav>
    <article class="doc-body"><h1>服务条款</h1><div class="doc-meta">更新于 2026-12-01 · 约 6 分钟阅读</div>
      <p>使用 Noxc 即表示你同意以下条款。本站提供免费二级域名与 DNS 解析，不保证任何商业可用性承诺。</p>
      <h2>1 · 账号与资格</h2><p>一个邮箱对应一个账号。禁止批量注册、转售配额、代他人囤积短域名；管理员可限制或回收违规账号。</p>
      <h2>2 · 可接受使用</h2><p>不得用于钓鱼、恶意软件分发、垃圾邮件、绕过验证锁定或攻击第三方服务。收到有效举报后会暂停解析并通知所有者。</p>
      <h2>3 · 域名与数据</h2><p>释放域名不可恢复，会同步删除 DNS 记录与合作方镜像。长期不续费的域名到期后进入回收队列。</p>
      <h2>4 · 服务变更</h2><p>根域名、价格、配额与记录类型可能随后台配置调整；重大变更会通过站点公告提前告知。</p>
      <div class="hr"></div><button class="btn btn-sm" data-go="report">举报滥用</button>
    </article><aside class="doc-toc">账号与资格<br>可接受使用<br>域名与数据<br>服务变更</aside>
  </div>
</main>
` },
  { id: "showcase", title: "用户案例", group: "站点", shell: "site", html: `
<main class="wrap" style="padding-top:48px;padding-bottom:80px">
  <div class="section-head"><h2>用户案例</h2><p>由域名所有者在个人资料里自行选择是否展示。</p></div>
  <div class="grid3">
    <div class="card"><span class="tag">个人博客</span><h3 style="margin:14px 0 6px;font-size:16px">my-blog.noxc.uk</h3>
      <p class="muted" style="font-size:13px;margin:0 0 16px">静态博客 + CNAME 到托管平台，一条记录搞定。</p>
      <span class="mono faint">A / CNAME · 3 条记录</span></div>
    <div class="card"><span class="tag">API 服务</span><h3 style="margin:14px 0 6px;font-size:16px">api.noxc.uk</h3>
      <p class="muted" style="font-size:13px;margin:0 0 16px">自用接口网关，配 CAA 与 TXT 验证。</p>
      <span class="mono faint">A / TXT / CAA · 5 条记录</span></div>
    <div class="card"><span class="tag">实验室</span><h3 style="margin:14px 0 6px;font-size:16px">lab.noxc.uk</h3>
      <p class="muted" style="font-size:13px;margin:0 0 16px">DNS 实验场，SRV 与 PTR 委托测试。</p>
      <span class="mono faint">SRV / PTR / NS · 9 条记录</span></div>
  </div>
  <div class="card" style="margin-top:22px"><h3 style="margin:0 0 8px;font-size:16px">展示你的域名</h3>
    <p class="muted" style="font-size:13px;margin:0 0 16px">在个人资料里开启「展示到用户案例」，可填一句简介与站点分类。</p>
    <button class="btn btn-sm btn-primary" data-go="profile">去个人资料</button></div>
</main>
` },
  { id: "whois", title: "WHOIS 查询", group: "站点", shell: "site", html: `
<main class="wrap" style="padding-top:48px;padding-bottom:80px">
  <div class="section-head"><h2>WHOIS 查询</h2><p>查本站名下后缀的注册状态与归属概览，不暴露所有者联系方式。</p></div>
  <div class="card" style="max-width:720px">
    <form data-demo-form><label class="field"><span class="field-label">完整域名</span>
      <input class="input mono" placeholder="hello-world.noxc.uk" value="noxc.loc.cc"></label>
      <button class="btn btn-primary" type="submit">查询</button></form>
    <p class="form-note"></p><div class="hr"></div>
    <dl class="kv">
      <dt>域名</dt><dd class="mono">noxc.loc.cc</dd>
      <dt>状态</dt><dd><span class="tag tag-ok">已注册</span></dd>
      <dt>注册时间</dt><dd class="mono">2026-12-16</dd>
      <dt>到期时间</dt><dd class="mono">2126-12-16 · 终身</dd>
      <dt>权威 NS</dt><dd class="mono">a.ns.fs5.net / b.ns.fs5.net</dd>
      <dt>DNSSEC</dt><dd>已启用</dd>
    </dl>
  </div>
</main>
` },
  { id: "report", title: "滥用举报", group: "站点", shell: "site", html: `
<main class="wrap" style="padding-top:48px;padding-bottom:80px">
  <div class="section-head"><h2>滥用举报</h2><p>提交后由管理员复核，处理期间可暂停相关解析。</p></div>
  <div class="split" style="max-width:900px">
    <div class="card"><form data-demo-form>
      <label class="field"><span class="field-label">被举报域名</span><input class="input mono" placeholder="bad.example.uk"></label>
      <label class="field"><span class="field-label">滥用类型</span><select class="input"><option>钓鱼 / 仿冒</option><option>恶意软件</option><option>垃圾邮件</option><option>其他</option></select></label>
      <label class="field"><span class="field-label">证据与说明</span><textarea class="input" placeholder="贴 URL、截图链接或描述"></textarea></label>
      <button class="btn btn-primary" type="submit">提交举报</button>
      <p class="form-note"></p></form></div>
    <div class="card"><h3 style="margin:0 0 10px;font-size:15px">处理流程</h3>
      <div class="row-item"><div><div class="row-title">提交</div><div class="row-sub">记录证据与时间</div></div><span class="tag">1</span></div>
      <div class="row-item"><div><div class="row-title">复核</div><div class="row-sub">管理员核验归属与内容</div></div><span class="tag">2</span></div>
      <div class="row-item"><div><div class="row-title">处置</div><div class="row-sub">暂停 / 驳回 / 回复</div></div><span class="tag">3</span></div>
      <button class="btn btn-sm" style="margin-top:14px" data-go="tickets">查看我的工单</button></div>
  </div>
</main>
` },
  { id: "external-domains", title: "接入外部域名", group: "站点", shell: "site", html: `
<main class="wrap" style="padding-top:48px;padding-bottom:80px">
  <div class="section-head"><h2>接入外部域名</h2><p>把你自己的域名交给本站管解析，用一条 TXT 验证归属。</p></div>
  <div class="steps" style="margin-bottom:26px">
    <div class="card step"><div class="step-n">1</div><h3>填写域名</h3><p>输入完整域名，系统生成专属验证 TXT 记录名与值。</p></div>
    <div class="card step"><div class="step-n">2</div><h3>添加 TXT</h3><p>到原注册商处添加该 TXT，等待生效后点「检查 NS」。</p></div>
    <div class="card step"><div class="step-n">3</div><h3>完成接入</h3><p>验证通过后即可在本站管理记录与委派，随时可移除。</p></div>
  </div>
  <div class="card" style="max-width:760px"><h3 style="margin:0 0 14px;font-size:15px">验证记录</h3>
    <div class="code">记录名  _noxc-verify.example.com
类型    TXT
值      noxc-verify=8f3c21a9d4e</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px">
      <button class="btn btn-sm btn-primary" data-note="演示模式：NS 检查未接入后端。">检查 NS</button>
      <button class="btn btn-sm" data-note="演示模式：连接未接入后端。">连接域名</button></div>
    <p class="form-note page-note" style="margin:12px 0 0"></p></div>
</main>
` },
  { id: "energy", title: "能量兑换", group: "站点", shell: "site", html: `
<main class="wrap" style="padding-top:48px;padding-bottom:80px">
  <div class="section-head"><h2>能量兑换</h2><p>用 NodeLoc 能量兑换本站额度，价格与注册页同源。</p></div>
  <div class="split" style="max-width:900px">
    <div class="card"><span class="muted" style="font-size:13px">当前单价</span>
      <div class="price" style="margin:8px 0 4px">10 NL / 个</div>
      <p class="faint" style="font-size:12px;margin:0 0 20px">按后台配置实时变动</p>
      <form data-demo-form>
        <label class="field"><span class="field-label">兑换码 / 订单号</span><input class="input mono" placeholder="输入兑换码"></label>
        <label class="field"><span class="field-label">数量</span><select class="input"><option>1 个域名</option><option>3 个域名</option><option>6 个域名</option></select></label>
        <button class="btn btn-primary btn-block" type="submit">发起兑换</button>
        <p class="form-note"></p></form></div>
    <div class="stack">
      <div class="card"><h3 style="margin:0 0 8px;font-size:15px">余额</h3>
        <div class="kpi-val">0 NL</div><p class="faint" style="font-size:12px;margin:6px 0 14px">订单已结清</p>
        <button class="btn btn-sm" data-go="balance">查看流水</button></div>
      <div class="card"><h3 style="margin:0 0 8px;font-size:15px">说明</h3>
        <p class="muted" style="font-size:13px;line-height:1.8;margin:0">兑换成功后额度即时到账；欠能量账号会先进入付回闸门，结清后再开放注册与管理。</p></div>
    </div>
  </div>
</main>
` },
  { id: "dashboard", title: "仪表盘", group: "工作区", shell: "workspace", html: `<p class="crumb">工作区 / 仪表盘</p><div class="ws-head"><div><h1>仪表盘</h1><p>域名、配额与最近操作一眼看完</p></div><div class="ws-actions"><button class="btn btn-sm" data-go="external-domains">接入外部域名</button><button class="btn btn-primary btn-sm" data-go="register">＋ 注册域名</button></div></div>
<div class="kpis">
  <div class="card kpi"><div class="kpi-lbl">已用域名</div><div class="kpi-val">2 / 16</div><div class="kpi-sub">含额度券加成</div></div>
  <div class="card kpi"><div class="kpi-lbl">DNS 记录</div><div class="kpi-val">9</div><div class="kpi-sub">全部记录类型</div></div>
  <div class="card kpi"><div class="kpi-lbl">能量余额</div><div class="kpi-val">0 NL</div><div class="kpi-sub">订单已结清</div></div>
  <div class="card kpi"><div class="kpi-lbl">账号等级</div><div class="kpi-val">常规</div><div class="kpi-sub">邮箱已验证</div></div>
</div>
<section class="card panel">
  <div class="panel-head"><h2>我的域名</h2><div class="filters">
    <input class="input" placeholder="搜索域名" aria-label="搜索域名">
    <select class="input" aria-label="全部来源"><option>全部来源</option><option>本站注册</option><option>合作方镜像</option></select>
    <select class="input" aria-label="全部状态"><option>全部状态</option><option>正常</option><option>已暂停</option></select></div></div>
  <table><thead><tr><th>域名</th><th>状态</th><th>到期时间</th><th>记录数</th><th></th></tr></thead><tbody>
    <tr><td data-label="域名" class="mono">noxc.loc.cc</td><td data-label="状态"><span class="tag tag-ok">正常</span></td>
      <td data-label="到期时间" class="muted">2126-12-16 · 终身</td><td data-label="记录数">4</td>
      <td class="right" data-label="操作"><button class="btn btn-sm btn-primary" data-go="domain">管理 ›</button></td></tr>
    <tr><td data-label="域名" class="mono">jf1.vvpp.cc</td><td data-label="状态"><span class="tag tag-ok">正常</span></td>
      <td data-label="到期时间" class="muted">2032-11-25 · 6 年</td><td data-label="记录数">5</td>
      <td class="right" data-label="操作"><button class="btn btn-sm btn-primary" data-go="domain">管理 ›</button></td></tr>
    <tr><td data-label="域名" class="mono">pending.example.uk</td><td data-label="状态"><span class="tag tag-warn">待审核</span></td>
      <td data-label="到期时间" class="muted">—</td><td data-label="记录数">0</td>
      <td class="right" data-label="操作"><button class="btn btn-sm" data-note="演示模式：移除未接入后端。">移除</button></td></tr>
  </tbody></table></section>
<section class="card panel"><div class="panel-head"><h2>最近操作</h2><button class="btn btn-sm btn-ghost" data-go="admin">查看全部</button></div>
  <table><thead><tr><th>时间</th><th>操作</th><th>对象</th></tr></thead><tbody>
    <tr><td data-label="时间" class="muted">12-16 23:31</td><td data-label="操作">创建 TXT 记录</td><td data-label="对象" class="mono">noxc.loc.cc</td></tr>
    <tr><td data-label="时间" class="muted">12-16 22:08</td><td data-label="操作">注册域名</td><td data-label="对象" class="mono">noxc.loc.cc</td></tr>
    <tr><td data-label="时间" class="muted">11-25 09:14</td><td data-label="操作">订单支付 −600 NL</td><td data-label="对象" class="mono">jf1.vvpp.cc</td></tr>
  </tbody></table></section>
<p class="form-note page-note" style="margin:0"></p>
` },
  { id: "register", title: "注册域名", group: "工作区", shell: "workspace", html: `<p class="crumb">工作区 / 注册域名</p><div class="ws-head"><div><h1>注册域名</h1><p>查前缀、选年限、确认价格，三步完成</p></div><div class="ws-actions"><button class="btn btn-sm" data-go="dashboard">我的域名</button></div></div>
<div class="card" style="margin-bottom:20px">
  <form id="search-form">
    <label class="field"><span class="field-label">域名前缀</span>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><input class="input" id="q-name" style="flex:1;min-width:180px" placeholder="例如 hello-world">
        <span class="search-suffix mono">.noxc.uk</span><button class="btn btn-primary" type="submit">检查可用性</button></div></label>
  </form>
  <div class="try-row"><span>试试：</span><button class="chip" data-try="hello-world">hello-world</button>
    <button class="chip" data-try="my-blog">my-blog</button><span id="search-note" class="muted"></span></div>
  <div class="notice" style="margin:18px 0 0">保留词与验证锁定前缀不可注册；短前缀按后台规则走审核。</div>
</div>
<div class="split">
  <section class="card panel" style="padding:0"><div class="panel-head"><h2>订单确认</h2><span class="tag tag-ok">可注册</span></div>
    <div class="panel-body">
      <div class="row-item"><div><div class="row-title mono">hello-world.noxc.uk</div><div class="row-sub">本站注册 · 1 个可用后缀</div></div>
        <span class="price" style="font-size:20px">10 NL</span></div>
      <label class="field" style="margin-top:18px"><span class="field-label">年限</span>
        <select class="input"><option>1 年 · 10 NL</option><option>6 年 · 60 NL</option><option>终身 · 100 NL</option></select></label>
      <label class="field"><span class="field-label">备注（可选）</span><input class="input" placeholder="给自己看的备注"></label>
      <button class="btn btn-primary btn-block" data-note="演示模式：订单未提交，不扣能量。">确认注册</button>
      <p class="form-note page-note" style="margin:12px 0 0"></p></div></section>
  <div class="card"><h3 style="margin:0 0 10px;font-size:15px">当前额度</h3>
    <div class="kpi-val">2 / 16</div><p class="faint" style="font-size:12px;margin:6px 0 14px">基础 10 + 额度券 6</p>
    <div class="progress"><i style="width:13%"></i></div>
    <div class="hr"></div>
    <p class="muted" style="font-size:13px;line-height:1.8;margin:0 0 14px">额度不足可用能量兑换，或兑换额度券。</p>
    <button class="btn btn-sm" data-go="energy">能量兑换</button>
    <button class="btn btn-sm" data-go="coupons" style="margin-top:8px">兑换优惠券</button></div>
</div>
` },
  { id: "domain", title: "域名详情", group: "工作区", shell: "workspace", html: `<p class="crumb">工作区 / 我的域名 / 域名详情</p><div class="ws-head"><div><h1>noxc.loc.cc</h1><p>概览 · DNS 解析 · 设置 · 证书</p></div><div class="ws-actions"><button class="btn btn-sm" data-go="dashboard">返回列表</button></div></div>
<div class="tabs" data-tab-group="domain">
  <button class="tab on" data-tab="overview">概览</button><button class="tab" data-tab="dns">DNS 解析</button>
  <button class="tab" data-tab="settings">设置与 NS</button><button class="tab" data-tab="cert">证书</button></div>
<div data-panel="domain" data-panel-tab="overview">
  <div class="kpis kpis-4">
    <div class="card kpi"><div class="kpi-lbl">状态</div><div class="kpi-val" style="font-size:20px">正常</div></div>
    <div class="card kpi"><div class="kpi-lbl">记录数</div><div class="kpi-val">4</div></div>
    <div class="card kpi"><div class="kpi-lbl">到期</div><div class="kpi-val" style="font-size:18px">终身</div></div>
    <div class="card kpi"><div class="kpi-lbl">DNSSEC</div><div class="kpi-val" style="font-size:20px">已启用</div></div>
  </div>
  <section class="card panel"><div class="panel-head"><h2>域名信息</h2><button class="btn btn-sm" data-note="演示模式：续期未接入后端。">续期</button></div>
    <div class="panel-body"><dl class="kv"><dt>完整域名</dt><dd class="mono">noxc.loc.cc</dd>
      <dt>注册时间</dt><dd class="mono">2026-12-16</dd><dt>到期时间</dt><dd class="mono">2126-12-16</dd>
      <dt>权威 NS</dt><dd class="mono">a.ns.fs5.net / b.ns.fs5.net</dd>
      <dt>所有者</dt><dd class="mono">owner@example.com</dd></dl></div></section>
</div>
<div data-panel="domain" data-panel-tab="dns" hidden>
  <section class="card panel"><div class="panel-head"><h2>DNS 记录</h2><button class="btn btn-sm btn-primary" data-note="演示模式：新增记录未接入后端。">＋ 添加记录</button></div>
    <table><thead><tr><th>类型</th><th>名称</th><th>值</th><th>TTL</th><th></th></tr></thead><tbody>
      <tr><td data-label="类型"><span class="tag">A</span></td><td data-label="名称" class="mono">@</td>
        <td data-label="值" class="mono">203.0.113.10</td><td data-label="TTL" class="mono">600</td>
        <td class="right" data-label="操作"><button class="btn btn-sm" data-note="演示模式：编辑未接入后端。">编辑</button></td></tr>
      <tr><td data-label="类型"><span class="tag">CNAME</span></td><td data-label="名称" class="mono">www</td>
        <td data-label="值" class="mono">noxc.loc.cc</td><td data-label="TTL" class="mono">600</td>
        <td class="right" data-label="操作"><button class="btn btn-sm" data-note="演示模式：编辑未接入后端。">编辑</button></td></tr>
      <tr><td data-label="类型"><span class="tag">TXT</span></td><td data-label="名称" class="mono">_verify</td>
        <td data-label="值" class="mono">noxc-verify=8f3c21a9</td><td data-label="TTL" class="mono">600</td>
        <td class="right" data-label="操作"><button class="btn btn-sm" data-note="演示模式：编辑未接入后端。">编辑</button></td></tr>
    </tbody></table><div class="panel-body"><p class="form-note page-note" style="margin:0"></p></div></section>
</div>
<div data-panel="domain" data-panel-tab="settings" hidden>
  <div class="split"><section class="card"><h3 style="margin:0 0 14px;font-size:15px">NS 委派</h3>
    <div class="code" style="margin-bottom:14px">a.ns.fs5.net&#10;b.ns.fs5.net</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-sm btn-primary" data-note="演示模式：设置 NS 未接入后端。">设置委派</button>
      <button class="btn btn-sm" data-note="演示模式：检查生效未接入后端。">检查生效</button>
      <button class="btn btn-sm" data-note="演示模式：撤销委派未接入后端。">撤销委派</button></div>
    <p class="form-note page-note" style="margin:12px 0 0"></p></section>
    <div class="card"><h3 style="margin:0 0 10px;font-size:15px">域名管理</h3>
      <p class="muted" style="font-size:13px;line-height:1.8;margin:0 0 14px">释放域名不可恢复，需手输完整域名二次确认；合作镜像域名会同步删除对方记录。</p>
      <button class="btn btn-sm btn-danger" data-note="演示模式：释放未接入后端，需二次确认。">释放域名</button></div></div>
</div>
<div data-panel="domain" data-panel-tab="cert" hidden>
  <div class="card"><h3 style="margin:0 0 8px;font-size:15px">证书状态</h3>
    <p class="muted" style="font-size:13px;margin:0 0 16px">本站不签发证书；HTTPS 由托管平台自行配置。可在此查看 CAA 与 DNSSEC 状态。</p>
    <span class="tag tag-ok">DNSSEC 已启用</span> <span class="tag">CAA 未设置</span></div>
</div>
` },
  { id: "orders", title: "订单", group: "工作区", shell: "workspace", html: `<p class="crumb">工作区 / 订单</p><div class="ws-head"><div><h1>订单</h1><p>能量支付与兑换记录，全部有据可查</p></div><div class="ws-actions"></div></div>
<section class="card panel"><div class="panel-head"><h2>订单列表</h2><div class="filters">
  <select class="input"><option>全部类型</option><option>域名注册</option><option>能量充值</option></select></div></div>
  <table><thead><tr><th>订单号</th><th>项目</th><th>金额</th><th>时间</th><th>状态</th></tr></thead><tbody>
    <tr><td data-label="订单号" class="mono">ORD17974297486afd2273</td><td data-label="项目">noxc.loc.cc · 终身</td>
      <td data-label="金额" class="mono">NL0.00</td><td data-label="时间" class="muted">12-16 22:08</td>
      <td data-label="状态"><span class="tag tag-ok">已完成</span></td></tr>
    <tr><td data-label="订单号" class="mono">ORD17956176861b46d3de</td><td data-label="项目">jf1.vvpp.cc · 6 年</td>
      <td data-label="金额" class="mono">NL600.00</td><td data-label="时间" class="muted">11-25 09:14</td>
      <td data-label="状态"><span class="tag tag-ok">已完成</span></td></tr>
  </tbody></table></section>
` },
  { id: "balance", title: "余额", group: "工作区", shell: "workspace", html: `<p class="crumb">工作区 / 余额</p><div class="ws-head"><div><h1>余额</h1><p>能量收支与欠单</p></div><div class="ws-actions"></div></div>
<div class="kpis kpis-3">
  <div class="card kpi"><div class="kpi-lbl">当前余额</div><div class="kpi-val">0 NL</div></div>
  <div class="card kpi"><div class="kpi-lbl">累计支出</div><div class="kpi-val">600 NL</div></div>
  <div class="card kpi"><div class="kpi-lbl">待付欠单</div><div class="kpi-val">0</div></div>
</div>
<div class="split">
  <section class="card panel" style="padding:0"><div class="panel-head"><h2>收支流水</h2></div>
    <table><thead><tr><th>时间</th><th>项目</th><th>金额</th></tr></thead><tbody>
      <tr><td data-label="时间" class="muted">11-25 09:14</td><td data-label="项目">订单支付 · jf1.vvpp.cc</td><td data-label="金额" class="mono">−600 NL</td></tr>
      <tr><td data-label="时间" class="muted">11-24 20:02</td><td data-label="项目">能量充值</td><td data-label="金额" class="mono">+600 NL</td></tr>
      <tr><td data-label="时间" class="muted">11-20 18:40</td><td data-label="项目">券抵扣 · FREEDEC2026</td><td data-label="金额" class="mono">−1000 NL</td></tr>
    </tbody></table></section>
  <div class="card"><h3 style="margin:0 0 8px;font-size:15px">充值</h3>
    <p class="muted" style="font-size:13px;margin:0 0 16px">用 NodeLoc 能量兑换，充值成功后额度即时到账。</p>
    <button class="btn btn-sm btn-primary" data-go="energy">前往兑换</button></div>
</div>
` },
  { id: "coupons", title: "优惠券", group: "工作区", shell: "workspace", html: `<p class="crumb">工作区 / 优惠券</p><div class="ws-head"><div><h1>优惠券</h1><p>兑换码、已兑换记录与额度加成</p></div><div class="ws-actions"></div></div>
<div class="card" style="margin-bottom:20px"><form data-demo-form>
  <label class="field"><span class="field-label">兑换码</span>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><input class="input mono" style="flex:1;min-width:180px" placeholder="例如 FREEDEC2026">
      <button class="btn btn-primary" type="submit">兑换</button></div></label><p class="form-note"></p></form></div>
<div class="grid3" style="margin-bottom:20px">
  <div class="card"><span class="tag tag-ok">已兑换</span><h3 style="margin:14px 0 6px;font-size:15px" class="mono">CHUSHUOGE</h3>
    <p class="muted" style="font-size:13px;margin:0">域名额度增加 +3</p></div>
  <div class="card"><span class="tag tag-ok">已兑换</span><h3 style="margin:14px 0 6px;font-size:15px" class="mono">KEVINADD</h3>
    <p class="muted" style="font-size:13px;margin:0">域名额度增加 +3</p></div>
  <div class="card"><span class="tag tag-ok">已兑换</span><h3 style="margin:14px 0 6px;font-size:15px" class="mono">FREEDEC2026</h3>
    <p class="muted" style="font-size:13px;margin:0">终身订单折扣 1000.00</p></div>
</div>
<section class="card panel"><div class="panel-head"><h2>已兑换券</h2><span class="muted" style="font-size:12px">共 3 张</span></div>
  <table><thead><tr><th>券码</th><th>效果</th><th>兑换时间</th></tr></thead><tbody>
    <tr><td data-label="券码" class="mono">CHUSHUOGE</td><td data-label="效果">额度 +3</td><td data-label="兑换时间" class="muted">12-14</td></tr>
    <tr><td data-label="券码" class="mono">KEVINADD</td><td data-label="效果">额度 +3</td><td data-label="兑换时间" class="muted">12-12</td></tr>
    <tr><td data-label="券码" class="mono">FREEDEC2026</td><td data-label="效果">折扣 1000.00</td><td data-label="兑换时间" class="muted">12-16</td></tr>
  </tbody></table></section>
` },
  { id: "invite", title: "邀请", group: "工作区", shell: "workspace", html: `<p class="crumb">工作区 / 邀请</p><div class="ws-head"><div><h1>邀请</h1><p>把 Noxc 推荐给朋友</p></div><div class="ws-actions"></div></div>
<div class="notice">本站暂未开启邀请奖励：不显示邀请人数，也不发放 NL 奖励。下面仅是可分享的注册链接。</div>
<div class="card" style="max-width:720px"><h3 style="margin:0 0 8px;font-size:15px">你的邀请链接</h3>
  <p class="muted" style="font-size:13px;margin:0 0 14px">朋友通过此链接访问，可直接进入注册页。</p>
  <div class="code">https://noxc.uk/register</div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px">
    <button class="btn btn-sm btn-primary" data-note="演示模式：链接已展示，可自行复制。">复制链接</button>
    <button class="btn btn-sm" data-go="register">预览注册页</button></div>
  <p class="form-note page-note" style="margin:12px 0 0"></p></div>
` },
  { id: "api-console", title: "API 控制台", group: "工作区", shell: "workspace", html: `<p class="crumb">工作区 / API 控制台</p><div class="ws-head"><div><h1>API 控制台</h1><p>密钥、43 条端点与域名工作台</p></div><div class="ws-actions"><button class="btn btn-sm btn-primary" data-note="演示模式：未生成新密钥。">＋ 申请密钥</button></div></div>
<div class="card" style="margin-bottom:20px"><h3 style="margin:0 0 8px;font-size:15px">访问密钥</h3>
  <p class="muted" style="font-size:13px;margin:0 0 14px">Bearer Token 调用开放 API；密钥只在创建时完整显示一次。</p>
  <div class="code">noxc_sk_••••••••••••••••••••••••••••</div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
    <button class="btn btn-sm" data-note="演示模式：轮换未接入后端。">轮换密钥</button>
    <button class="btn btn-sm btn-danger" data-note="演示模式：吊销未接入后端。">吊销</button></div>
  <p class="form-note page-note" style="margin:12px 0 0"></p></div>
<div class="split">
  <section class="card panel" style="padding:0"><div class="panel-head"><h2>接口清单</h2><span class="muted" style="font-size:12px">43 条端点 · 29 条写操作</span></div>
    <div class="panel-body code-list" style="max-height:420px;overflow-y:auto">
      <div class="endpoint"><span class="method">GET</span>/api/open/v1/domains<span>列出域名</span></div>
      <div class="endpoint"><span class="method post">POST</span>/api/open/v1/domains<span>注册域名</span></div>
      <div class="endpoint"><span class="method">GET</span>/api/open/v1/domains/{id}/records<span>查记录</span></div>
      <div class="endpoint"><span class="method post">POST</span>/api/open/v1/domains/{id}/records<span>加记录</span></div>
      <div class="endpoint"><span class="method post">POST</span>/api/open/v1/domains/{id}/renew<span>续费</span></div>
      <div class="endpoint"><span class="method post">POST</span>/api/open/v1/domains/{id}/delegation<span>改 NS</span></div>
      <div class="endpoint"><span class="method del">DEL</span>/api/open/v1/domains/{id}<span>释放域名</span></div>
      <div class="endpoint"><span class="method">GET</span>/api/open/v1/notifications<span>通知</span></div>
      <div class="endpoint"><span class="method post">POST</span>/api/open/v1/tickets<span>提交工单</span></div>
    </div></section>
  <div class="stack">
    <div class="card"><h3 style="margin:0 0 8px;font-size:15px">域名工作台</h3>
      <p class="muted" style="font-size:13px;margin:0 0 14px">选域名后直接增删查改 DNS 记录、续费、改 NS、改备注、释放域名。</p>
      <select class="input" style="margin-bottom:10px"><option>noxc.loc.cc</option><option>jf1.vvpp.cc</option></select>
      <button class="btn btn-sm btn-primary" data-note="演示模式：工作台已展开。">展开工作台</button>
      <p class="form-note page-note" style="margin:12px 0 0"></p></div>
    <div class="card"><h3 style="margin:0 0 8px;font-size:15px">未开放</h3>
      <p class="muted" style="font-size:13px;line-height:1.8;margin:0">管理后台、资金充值、券派发、改密码与邮箱，不由第三方站点密钥代操作。</p></div>
  </div>
</div>
` },
  { id: "rewards", title: "奖励中心", group: "工作区", shell: "workspace", html: `<p class="crumb">工作区 / 奖励中心</p><div class="ws-head"><div><h1>奖励中心</h1><p>签到、任务与积分</p></div><div class="ws-actions"></div></div>
<div class="kpis kpis-3">
  <div class="card kpi"><div class="kpi-lbl">我的积分</div><div class="kpi-val">9,999</div></div>
  <div class="card kpi"><div class="kpi-lbl">连续签到</div><div class="kpi-val">7 天</div></div>
  <div class="card kpi"><div class="kpi-lbl">单字域名兑换</div><div class="kpi-val">35 分</div></div>
</div>
<section class="card panel"><div class="panel-head"><h2>每日任务</h2><button class="btn btn-sm btn-primary" data-go="checkin">去签到地</button></div>
  <div class="panel-body">
    <div class="row-item"><div><div class="row-title">每日签到</div><div class="row-sub">连续签到有额外积分</div></div><span class="tag tag-ok">今日已完成</span></div>
    <div class="row-item"><div><div class="row-title">完善个人资料</div><div class="row-sub">昵称 + 头像</div></div><button class="btn btn-sm" data-go="profile">去完成</button></div>
    <div class="row-item"><div><div class="row-title">添加第一条 DNS 记录</div><div class="row-sub">任意类型</div></div><span class="tag tag-ok">已完成</span></div>
  </div></section>
` },
  { id: "checkin", title: "签到地", group: "工作区", shell: "workspace", html: `<p class="crumb">工作区 / 签到地</p><div class="ws-head"><div><h1>签到地</h1><p>连续 7 天，明天继续</p></div><div class="ws-actions"></div></div>
<div class="card" style="margin-bottom:20px"><div class="row-item"><div><div class="row-title">今日签到</div>
  <div class="row-sub">连续 7 天 · 累计 7 次</div></div><button class="btn btn-sm btn-primary" data-note="演示模式：签到未写入后端。">签到</button></div>
  <p class="form-note page-note" style="margin:12px 0 0"></p></div>
<section class="card panel" style="margin-bottom:20px"><div class="panel-head"><h2>本周签到</h2><span class="muted" style="font-size:12px">12-14 ~ 12-20</span></div>
  <div class="panel-body"><div class="calendar">
    <div class="cal-day on">一</div><div class="cal-day on">二</div><div class="cal-day on">三</div>
    <div class="cal-day on">四</div><div class="cal-day on">五</div><div class="cal-day on">六</div><div class="cal-day on">日</div>
  </div></div></section>
<section class="card"><h3 style="margin:0 0 10px;font-size:15px">签到规则</h3>
  <p class="muted" style="font-size:13px;line-height:1.9;margin:0">每天可签到一次，连续天数越多单次积分越高；中断后从第一天重新累计。积分可在奖励中心兑换单字域名等权益，签到记录只保留最近 30 天。</p>
</section>
` },
  { id: "chat", title: "聊天地", group: "工作区", shell: "workspace", html: `<p class="crumb">工作区 / 聊天地</p><div class="ws-head"><div><h1>聊天地</h1><p>社区留言与站长回复</p></div><div class="ws-actions"></div></div>
<div class="split">
  <div class="stack">
    <div class="card"><form data-demo-form><label class="field"><span class="field-label">说点什么</span>
      <textarea class="input" placeholder="分享你的域名用法或提问"></textarea></label>
      <button class="btn btn-sm btn-primary" type="submit">发布</button><p class="form-note"></p></form></div>
    <div class="bubble"><div class="bubble-head"><div class="bubble-av">站</div><b>站长</b><time>12-16 21:02</time></div>
      <p>晚间在线，工单和审核一般 24 小时内处理。DNS 记录是即时生效的。</p></div>
    <div class="bubble"><div class="bubble-head"><div class="bubble-av">A</div><b>AlotofSkymoon</b><time>12-16 20:41</time></div>
      <p>用 CNAME 接到托管平台很顺，一条记录就够了。</p></div>
    <div class="bubble"><div class="bubble-head"><div class="bubble-av">K</div><b>Kevin</b><time>12-15 18:20</time></div>
      <p>终身域名配合 DNSSEC 挺省心，感谢。</p></div>
  </div>
  <div class="card"><h3 style="margin:0 0 8px;font-size:15px">社区约定</h3>
    <p class="muted" style="font-size:13px;line-height:1.9;margin:0">不发广告、不贴密钥、不重复刷屏。技术问题建议开工单，方便跟踪。</p>
    <button class="btn btn-sm" style="margin-top:14px" data-go="tickets">开个工单</button></div>
</div>
` },
  { id: "tickets", title: "工单", group: "工作区", shell: "workspace", html: `<p class="crumb">工作区 / 工单</p><div class="ws-head"><div><h1>工单</h1><p>提交、回复、关闭与附件</p></div><div class="ws-actions"><button class="btn btn-sm btn-primary" data-note="演示模式：新建工单未接入后端。">＋ 新建工单</button></div></div>
<div class="split">
  <section class="card panel" style="padding:0"><div class="panel-head"><h2>我的工单</h2>
    <select class="input" style="width:auto;height:34px"><option>全部状态</option><option>进行中</option><option>已关闭</option></select></div>
    <table><thead><tr><th>编号</th><th>主题</th><th>状态</th><th>更新时间</th></tr></thead><tbody>
      <tr><td data-label="编号" class="mono">#1042</td><td data-label="主题">NS 委派生效咨询</td>
        <td data-label="状态"><span class="tag tag-warn">进行中</span></td><td data-label="更新时间" class="muted">12-16</td></tr>
      <tr><td data-label="编号" class="mono">#1031</td><td data-label="主题">验证锁定解除</td>
        <td data-label="状态"><span class="tag tag-ok">已关闭</span></td><td data-label="更新时间" class="muted">12-10</td></tr>
    </tbody></table></section>
  <div class="card"><h3 style="margin:0 0 10px;font-size:15px">#1042 · 回复</h3>
    <div class="bubble" style="margin-bottom:14px"><div class="bubble-head"><div class="bubble-av">站</div><b>站长</b><time>12-16 21:10</time></div>
      <p>委派已设置，等上级 NS 刷新即可，一般 10 分钟内。</p></div>
    <form data-demo-form><label class="field"><span class="field-label">追加回复</span>
      <textarea class="input" placeholder="补充信息或上传截图"></textarea></label>
      <button class="btn btn-sm btn-primary" type="submit">发送回复</button><p class="form-note"></p></form></div>
</div>
<p class="form-note page-note" style="margin:0"></p>
` },
  { id: "transfer", title: "域名转移", group: "工作区", shell: "workspace", html: `<p class="crumb">工作区 / 域名转移</p><div class="ws-head"><div><h1>域名转移</h1><p>把域名转给另一个本站账号</p></div><div class="ws-actions"></div></div>
<div class="split" style="max-width:900px">
  <div class="card"><form data-demo-form>
    <label class="field"><span class="field-label">要转移的域名</span>
      <select class="input"><option>noxc.loc.cc</option><option>jf1.vvpp.cc</option></select></label>
    <label class="field"><span class="field-label">接收方邮箱</span><input class="input" type="email" placeholder="friend@example.com"></label>
    <label class="field"><span class="field-label">确认完整域名</span><input class="input mono" placeholder="noxc.loc.cc"></label>
    <button class="btn btn-primary btn-block" type="submit">发起转移</button><p class="form-note"></p></form></div>
  <div class="card"><h3 style="margin:0 0 8px;font-size:15px">转移说明</h3>
    <p class="muted" style="font-size:13px;line-height:1.9;margin:0 0 14px">转移后 DNS 记录、备注与到期时间一并跟随域名；原账号不再管理该域名。接收方需已有本站账号。</p>
    <div class="notice" style="margin:0">操作前请确认接收方邮箱拼写，转移不可撤销。</div></div>
</div>
` },
  { id: "profile", title: "个人资料", group: "账户", shell: "workspace", html: `<p class="crumb">工作区 / 账户 / 个人资料</p><div class="ws-head"><div><h1>个人资料</h1><p>头像、昵称与账号安全</p></div><div class="ws-actions"></div></div>
<div class="split">
  <div class="stack">
    <section class="card panel" style="padding:0"><div class="panel-head"><h2>基本资料</h2></div>
      <div class="panel-body"><div style="display:flex;align-items:center;gap:14px;margin-bottom:20px">
        <div class="ws-avatar" style="width:52px;height:52px;font-size:20px">N</div>
        <div><div style="font-weight:600">owner</div><div class="faint" style="font-size:12px">UID 2 · 邮箱已验证</div></div>
        <button class="btn btn-sm" style="margin-left:auto" data-note="演示模式：更换头像未接入后端。">更换头像</button></div>
        <form data-demo-form>
          <label class="field"><span class="field-label">昵称</span><input class="input" value="owner" maxlength="24"></label>
          <label class="field"><span class="field-label">邮箱</span><input class="input" type="email" value="owner@example.com"></label>
          <button class="btn btn-sm btn-primary" type="submit">保存资料</button><p class="form-note"></p></form></div></section>
    <section class="card panel" style="padding:0"><div class="panel-head"><h2>账号安全</h2></div>
      <div class="panel-body">
        <div class="row-item"><div><div class="row-title">修改密码</div><div class="row-sub">需验证原密码</div></div>
          <button class="btn btn-sm" data-note="演示模式：改密未接入后端。">修改</button></div>
        <div class="row-item"><div><div class="row-title">第三方账号绑定</div><div class="row-sub">GitHub / NodeLoc</div></div>
          <button class="btn btn-sm" data-note="演示模式：绑定未接入后端。">管理绑定</button></div>
      </div><div class="panel-body"><p class="form-note page-note" style="margin:0"></p></div></section>
  </div>
  <div class="stack">
    <div class="card"><h3 style="margin:0 0 8px;font-size:15px">账号概览</h3>
      <dl class="kv"><dt>等级</dt><dd>常规</dd><dt>域名额度</dt><dd class="mono">2 / 16</dd>
        <dt>邮箱状态</dt><dd><span class="tag tag-ok">已验证</span></dd><dt>注册时间</dt><dd class="mono">2026-11-25</dd></dl></div>
    <div class="card"><h3 style="margin:0 0 8px;font-size:15px">展示设置</h3>
      <p class="muted" style="font-size:13px;line-height:1.8;margin:0 0 14px">开启后域名会出现在用户案例墙，附一句简介与分类。</p>
      <button class="btn btn-sm" data-go="showcase">查看案例墙</button></div>
  </div>
</div>
` },
  { id: "admin", title: "管理后台", group: "管理后台", shell: "workspace", html: `<p class="crumb">工作区 / 管理后台</p><div class="ws-head"><div><h1>平台概览</h1><p>站点数据与管理模块入口</p></div><div class="ws-actions"><button class="btn btn-sm" data-note="演示模式：导出未接入后端。">导出数据</button></div></div>
<div class="kpis">
  <div class="card kpi"><div class="kpi-lbl">总用户</div><div class="kpi-val">1,280</div></div>
  <div class="card kpi"><div class="kpi-lbl">总域名</div><div class="kpi-val">1,520</div></div>
  <div class="card kpi"><div class="kpi-lbl">总收入</div><div class="kpi-val">12,800</div><div class="kpi-sub">NL</div></div>
  <div class="card kpi"><div class="kpi-lbl">待审核</div><div class="kpi-val">3</div></div>
</div>
<section class="card panel" style="margin-bottom:20px"><div class="panel-head"><h2>管理模块</h2>
  <span class="muted" style="font-size:12px">经典控制台 11 个功能页保留</span></div>
  <div class="panel-body tile-grid">
    <button class="tile" data-note="演示模式：待审核模块。"><b>待审核域名</b><span>3 条待处理</span></button>
    <button class="tile" data-note="演示模式：全部子域名模块。"><b>全部子域名</b><span>1,520 条</span></button>
    <button class="tile" data-note="演示模式：用户模块。"><b>用户管理</b><span>编辑弹窗</span></button>
    <button class="tile" data-note="演示模式：验证锁定模块。"><b>验证锁定</b><span>保留词与抢占</span></button>
    <button class="tile" data-note="演示模式：同 IP 模块。"><b>同 IP 查询</b><span>关联账号</span></button>
    <button class="tile" data-note="演示模式：站点设置模块。"><b>站点设置</b><span>失焦自动保存</span></button>
    <button class="tile" data-note="演示模式：合作方模块。"><b>合作方接入</b><span>镜像同步</span></button>
    <button class="tile" data-note="演示模式：备份模块。"><b>数据备份</b><span>导入与导出</span></button>
    <button class="tile" data-note="演示模式：审计日志模块。"><b>审计日志</b><span>全部写操作</span></button>
  </div><div class="panel-body" style="border-top:1px solid var(--border)"><p class="form-note page-note" style="margin:0"></p></div></section>
<section class="card"><h3 style="margin:0 0 14px;font-size:15px">域名状态分布</h3>
  <div class="grid3" style="gap:12px">
    <div class="card kpi"><div class="kpi-lbl">正常</div><div class="kpi-val">1,486</div></div>
    <div class="card kpi"><div class="kpi-lbl">已暂停</div><div class="kpi-val">21</div></div>
    <div class="card kpi"><div class="kpi-lbl">待激活</div><div class="kpi-val">13</div></div>
  </div></section>
` },
];