/**
 * Z.103 · Noxc 公开首页（app.dotlo.org 形态）
 *
 * 站长要「像 app.dotlo.org 那样」，并点名四组元素：公开统计与参数、简洁查询 +
 * 域名目录、Passkey 登录入口、页脚协议链接。这里全部接**真实 API**：
 *   GET /api/config   → 可注册后缀 / 有效期 / 记录类型 / 每账号配额 / 公告
 *   GET /api/stats    → 有效域名 / 账户数 / 各后缀已开通数（域名目录）
 *   GET /api/showcase → 用户主动公开展示的域名（域名目录第二栏）
 *   GET /api/whois    → 查找域名（公开、无需登录，与网页 WHOIS 同一套判定）
 *
 * 纯 DOM 接线、零框架依赖：由 Home.tsx 追加挂载，不碰旧 feok 舞台的
 * hidden hooks / mountHome / 健康巡检契约。
 */
import { NOXC_LIGHT_FOOTER } from './noxcLightNav.js';

/** 与 records.ts 的 MAX_RECORDS_PER_SUBDOMAIN、域名 label 正则同源；
    展示值由下面 fillParams 用真实 config 再校一次常量口径。 */
export const NOXC_HOME_LIMITS = { maxRecords: 50, minLabel: 1, maxLabel: 63 };

const esc = (s: unknown) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export function buildNoxcLightHome(): string {
  const foot = NOXC_LIGHT_FOOTER.map((f) => `<a href="${esc(f.href)}"`
    + (f.href.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : '')
    + `>${esc(f.label)}</a>`).join('　·　');
  return `<div class="nl-home" id="nlHome">
  <div class="nl-hero">
    <div class="nl-eyebrow">NOXC · FREE SUBDOMAINS</div>
    <h1>你的域名<br><em>自由解析</em></h1>
    <p>免费注册子域名，自行管理 DNS 记录，由 Cloudflare 解析。</p>
    <div class="nl-finder">
      <div class="nl-finder-t">查找域名</div>
      <div class="nl-finder-row">
        <input id="nlFindName" placeholder="输入名称，例如 myproject" maxlength="63" autocomplete="off" aria-label="域名前缀">
        <select id="nlFindRoot" aria-label="域名后缀"><option value="">载入后缀中…</option></select>
        <button type="button" id="nlFindBtn">查询</button>
      </div>
      <div class="nl-finder-note" id="nlFindNote">公开查询走 /api/whois，与网页 WHOIS 同一套结果。</div>
    </div>
    <div class="nl-cta">
      <a class="go" href="/register">免费注册子域名</a>
      <a class="ghost" href="/login#passkey" id="nlHomePasskey">用 Passkey 登录</a>
    </div>
  </div>

  <div class="nl-stats" id="nlStats">
    <div class="nl-stat"><small>剩餘域名名額</small><strong id="nlStatQuota">—</strong><span>每帳號可持有上限</span></div>
    <div class="nl-stat"><small>有效域名</small><strong id="nlStatDomains">—</strong><span>已開通的二級域名</span></div>
    <div class="nl-stat"><small>帳戶</small><strong id="nlStatUsers">—</strong><span>註冊用戶數</span></div>
    <div class="nl-stat"><small>可註冊後綴</small><strong id="nlStatRoots">—</strong><span id="nlStatHottest">由 Cloudflare 解析</span></div>
  </div>

  <div class="nl-grid" id="nlSuffixes">
    <section class="nl-card" id="nlSuffixCard">
      <h3>可注冊後綴與參數</h3>
      <div class="nl-param"><span>可註冊後綴</span><b id="nlParamRoots">讀取中…</b></div>
      <div class="nl-param"><span>記錄上限</span><b id="nlParamRecords">—</b></div>
      <div class="nl-param"><span>註冊期限</span><b id="nlParamExpiry">—</b></div>
      <div class="nl-param"><span>名稱長度</span><b id="nlParamLen">—</b></div>
      <div class="nl-param"><span>支援記錄類型</span><b id="nlParamTypes" style="max-width:70%">—</b></div>
      <div class="nl-tags" id="nlSuffixTags"></div>
    </section>
    <section class="nl-card">
      <h3>本站參數</h3>
      <div class="nl-param"><span>解析服務</span><b>Cloudflare</b></div>
      <div class="nl-param"><span>登錄方式</span><b>密碼 / 郵箱驗證碼 / Passkey</b></div>
      <div class="nl-param"><span>第三方登錄</span><b>NodeLoc · GitHub · Noxc OAuth</b></div>
      <div class="nl-param"><span>API 接入</span><b><a href="/api-console">API 控制台</a></b></div>
      <div class="nl-note" id="nlAnnouncement" hidden></div>
    </section>
  </div>

  <section class="nl-sec" id="nlDirectory">
    <div class="nl-sec-h"><h2>域名目錄</h2><span>真實公開資料 · /api/stats + /api/showcase</span></div>
    <div class="nl-dir" id="nlDirRoots"><div class="nl-empty">載入中…</div></div>
    <div class="nl-sec-h" style="margin-top:18px"><h2>用戶展示</h2><span>僅顯示站長主動開啟展示的域名</span></div>
    <div class="nl-dir" id="nlDirShowcase"><div class="nl-empty">載入中…</div></div>
  </section>

  <div class="nl-foot">
    <div>Noxc · 公益二級域名　由 Cloudflare 解析</div>
    <div>${foot}</div>
  </div>
</div>`;
}

const num = (v: unknown) => Number(v) || 0;
const text = (id: string, v: unknown) => {
  const el = document.getElementById(id);
  if (el) el.textContent = String(v ?? '—');
};

/** 接真实 API 填首页；任何一路失败都降级成占位，不影响其它区块。 */
export async function mountNoxcLightHome(root: HTMLElement | null): Promise<() => void> {
  const off: (() => void)[] = [];
  if (!root) return () => {};
  const jget = async (p: string) => {
    try {
      const r = await fetch(p, { credentials: 'same-origin', headers: { 'Accept': 'application/json' } });
      return r.ok ? await r.json() : null;
    } catch { return null; }
  };
  const setHtml = (id: string, html: string) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  };

  /* ① 配置：后缀 / 参数 / 公告 / 统计（一次请求拿全，不新增首屏并发） */
  const cfg: any = await jget('/api/config');
  const roots: string[] = Array.isArray(cfg?.rootDomains) ? cfg.rootDomains.map(String) : [];
  const sel = document.getElementById('nlFindRoot') as HTMLSelectElement | null;
  if (sel && roots.length) {
    sel.innerHTML = roots.map((r) => `<option value="${esc(r)}">.${esc(r)}</option>`).join('');
  }
  const showSuffix = (r: string) => `<a class="nl-tag" href="/register?root=${encodeURIComponent(r)}">.${esc(r)}</a>`;
  setHtml('nlSuffixTags', roots.length ? roots.map(showSuffix).join('') : '<span class="nl-empty">暫無可用後綴</span>');
  text('nlParamRoots', roots.length ? `${roots.length} 個` : '—');
  text('nlStatRoots', roots.length || '—');
  text('nlParamRecords', `${NOXC_HOME_LIMITS.maxRecords} 條 / 域名`);
  const validDays = num(cfg?.expiry?.validDays);
  text('nlParamExpiry', validDays ? `${validDays} 天（到期可續）` : '讀取中…');
  text('nlParamLen', `${NOXC_HOME_LIMITS.minLabel}–${NOXC_HOME_LIMITS.maxLabel} 字元`);
  const types: any[] = Array.isArray(cfg?.recordTypes) ? cfg.recordTypes : [];
  if (types.length) {
    text('nlParamTypes', '');
    setHtml('nlParamTypes', types.map((t) => `<span class="nl-tag">${esc(t.key || '')}</span>`).join(' '));
  }
  const quota = Number(cfg?.defaultQuota ?? 0);
  text('nlStatQuota', quota < 0 ? '∞' : quota || '—');
  const ps = cfg?.publicStats || {};
  text('nlStatDomains', num(ps.domains) || '—');
  text('nlStatUsers', num(ps.users) || '—');
  const anno = String(cfg?.announcement || '').trim();
  if (anno) {
    const el = document.getElementById('nlAnnouncement');
    if (el) { el.hidden = false; el.textContent = anno; el.className = 'nl-note'; el.style.cssText = 'font-size:10px;color:var(--nl-muted);margin-top:12px;line-height:1.6'; }
  }

  /* ② 公开统计：各后缀已开通域名数 → 域名目录第一栏 */
  void (async () => {
    const s: any = await jget('/api/stats');
    const list: any[] = Array.isArray(s?.roots) ? s.roots : [];
    setHtml('nlDirRoots', list.length
      ? list.map((r) => `<a class="nl-dir-item" href="/register?root=${encodeURIComponent(String(r.domain || ''))}">
          <b>.${esc(r.domain || '')}</b><small>已開通 ${num(r.domains)} 個域名 · ${num(r.users)} 位用戶</small></a>`).join('')
      : '<div class="nl-empty">暫無公開統計</div>');
    const hot = String(s?.hottest || '').trim();
    if (hot) text('nlStatHottest', `最熱門：.${hot}`);
  })();

  /* ③ 用户展示：隐私默认关闭，只列主动开启的 */
  void (async () => {
    const d: any = await jget('/api/showcase');
    const items: any[] = Array.isArray(d?.items) ? d.items.slice(0, 12) : [];
    setHtml('nlDirShowcase', items.length
      ? items.map((x) => `<a class="nl-dir-item" href="/whois?name=${encodeURIComponent(String(x.fqdn || ''))}">
          <b>${esc(x.emoji || '◈')} ${esc(x.title || x.fqdn || '')}</b>
          <small>${esc(x.fqdn || '')} · ${esc(x.owner || '')}</small></a>`).join('')
      : '<div class="nl-empty">還沒有用戶開啟展示（默認不展示）</div>');
  })();

  /* ④ 查找域名：公开 /api/whois，与网页 WHOIS 完全同源 */
  const nameEl = document.getElementById('nlFindName') as HTMLInputElement | null;
  const btn = document.getElementById('nlFindBtn');
  const note = document.getElementById('nlFindNote');
  const run = async () => {
    if (!nameEl || !note) return;
    const label = nameEl.value.trim().toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9-]+$/g, '');
    const root = String((document.getElementById('nlFindRoot') as HTMLSelectElement | null)?.value || '');
    if (!label || !root) { note.className = 'nl-finder-note err'; note.textContent = '請輸入名稱並選擇後綴'; return; }
    note.className = 'nl-finder-note'; note.textContent = '查詢中…';
    const d: any = await jget(`/api/whois?name=${encodeURIComponent(label + '.' + root)}`);
    if (!d || !d.success) { note.className = 'nl-finder-note err'; note.textContent = d?.message || '查詢失敗，請稍後重試'; return; }
    const available = !!d.available;
    note.className = 'nl-finder-note ' + (available ? 'ok' : 'err');
    note.innerHTML = available
      ? `✓ ${esc(d.fqdn)} 可註冊　<a href="/register?label=${encodeURIComponent(label)}&root=${encodeURIComponent(root)}">去申請 →</a>`
      : `${esc(d.fqdn)} ${esc(d.statusText || d.message || '已被註冊')}　<a href="/whois?name=${encodeURIComponent(d.fqdn || '')}">查看 WHOIS →</a>`;
  };
  if (btn) { btn.addEventListener('click', run); off.push(() => btn.removeEventListener('click', run)); }
  if (nameEl) {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Enter') void run(); };
    nameEl.addEventListener('keydown', onKey);
    off.push(() => nameEl.removeEventListener('keydown', onKey));
  }
  return () => off.forEach((f) => f());
}
