/**
 * Home 页面控制器（由 home.html 内联脚本平移）
 * 外部符号由 runtime 提供；DOM 查询作用于当前挂载的页面。
 */
import { api, esc, loadBranding, applyBranding } from '../lib/runtime';
import { svgIcon } from '../lib/icons';
import { startI18n } from '../lib/i18n';
import { expiryTipText } from '../../lib/expiry';
import { configureApplyPause, isApplyPausedFor, sortPreferred } from '../lib/applyPause';

import type { LegacyCtx } from '../lib/types';

export async function mountHome(_root: HTMLElement | null): Promise<void> {
  
  loadBranding().then(applyBranding).catch(() => {});
  const yrEl = document.getElementById('yr');
  if (yrEl) yrEl.textContent = String(new Date().getFullYear());
  
  let ROOTS = [];
  let RT = [];
  /* 首推 noxc.uk：无论 /api/config 返回的顺序，都把它排到第一位。
     「可申请入口」（后缀卡片 / 查询下拉）剔除暂停后缀；但统计展开是数据展示，
     暂停 ≠ 不存在，meoy.top 等仍要照常列出，只做灰显标注。 */
  const preferNoxc = (list) => sortPreferred(list);
  
  /* ---------- 可选后缀卡片 ----------
     有效期与续期窗口来自 /api/config，不再写死 365 / 180：
     后台把有效期改成 90 天，这里自动变成「单次注册 90 天，到期前 45 天可续期」。 */
  /* HOT = 实际已开通子域名最多的后缀（与「首推」是两个不同维度）。
     用户没展开统计也能在首页后缀卡片上直接看到。 */
  let HOTTEST = '';
  /* 后台「按后缀单独暂停新申请」：只拦新建，查询与其它后缀照常 */
  let PAUSED_ROOTS = [];
  function renderSuffix(list, rules) {
    const box = document.getElementById('suffixGrid');
    if (!list.length) { box.innerHTML = '<div class="nk-sk">暂未配置根域名</div>'; return; }
    const tip = esc(expiryTipText(rules));
    /* 紧凑芯片排版：后缀多时逐个大卡竖排会把整行撑到几千像素。
       有效期是全站统一规则（expiryTipText 同一份），只在卡内显示一行，
       不逐后缀重复。芯片可点，进注册页并预选该后缀。 */
    const chips = list.map((d, i) => {
      const isHot = HOTTEST && String(d).toLowerCase() === HOTTEST;
      const paused = PAUSED_ROOTS.indexOf(String(d).toLowerCase()) >= 0;
      const badges = [
        i === 0 ? '<em class="nk-badge">首推</em>' : '',
        isHot ? '<em class="nk-badge nk-badge-hot">HOT</em>' : '',
        paused ? '<em class="nk-badge nk-badge-paused" data-en="Applications paused">暂停申请</em>' : '',
      ].filter(Boolean).join('');
      const inner = `<span class="nk-suf-name">.${esc(d)}</span>${badges}`;
      return paused
        ? `<span class="nk-suf-chip is-paused">${inner}</span>`
        : `<a class="nk-suf-chip" href="/register?root=${encodeURIComponent(d)}">${inner}</a>`;
    }).join('');
    box.innerHTML = chips
      + `<div class="nk-suf-tip-line" data-expiry-tip>${tip}</div>`;
    /* 动态徽标带 data-en，刷新一次让英文模式立即生效 */
    try { startI18n(); } catch {}
  }
  
  /* ---------- 记录类型标签 ---------- */
  function renderTags() {
    const box = document.getElementById('rtTags');
    if (!RT.length) return;
    /* recordTypes 正常为 {key,...} 对象；兼容字符串条目，避免芯片渲染成空 pill */
    const keyOf = (t) => String((t && typeof t === 'object' ? t.key : t) || '').trim();
    const keys = RT.map(keyOf).filter(Boolean);
    const show = keys.slice(0, 13).map((k) => `<span class="nk-tag mono">${esc(k)}</span>`).join('');
    const rest = keys.slice(13).map((k) => `<span class="nk-tag mono">${esc(k)}</span>`).join('');
    box.innerHTML = show + (rest ? `<span class="nk-tag-hidden" id="rtRest">${rest}</span>` : '');
    const more = document.getElementById('rtMore');
    if (!rest) { more.style.display = 'none'; return; }
    more.onclick = () => {
      const el = document.getElementById('rtRest');
      const on = el.classList.toggle('show');
      more.textContent = on ? '收起' : '更多…';
    };
  }
  
  /* ---------- 按根域名展开的统计清单 ---------- */
  function renderBreakdown(list, fmt) {
    const rows = document.getElementById('statBreakdownRows');
    if (!rows) return;
    /* 暂停申请只影响「能不能新注册」，不影响「有多少已开通域名」：
       统计展开必须列出全部生效后缀（含被暂停的 meoy.top），只做灰显标注。 */
    const items = (Array.isArray(list) ? list : []);
    if (!items.length) {
      rows.innerHTML = '<div class="rv-bd-empty" data-en="No suffix data yet">暂无后缀数据</div>';
      return;
    }
    rows.innerHTML = items.map((r) => {
      const d = String(r.domain || '').trim().toLowerCase();
      const hot = HOTTEST && d === HOTTEST;
      const paused = isApplyPausedFor(d);
      return `<div class="rv-bd-row${paused ? ' is-paused' : ''}">
        <span class="rv-bd-name mono">.${esc(d)}${hot ? '<em class="rv-bd-hot">HOT</em>' : ''}${paused ? '<em class="rv-bd-paused" data-en="PAUSED">暂停申请</em>' : ''}</span>
        <span class="rv-bd-num">${fmt(r.domains)}</span>
        <span class="rv-bd-num">${fmt(r.users)}</span>
      </div>`;
    }).join('');
    /* 动态节点也走一遍 i18n，英文模式表头 / 空态不会冒中文 */
    try { startI18n(); } catch {}
  }

  function renderHottest(hot) {
    const box = document.getElementById('statHottest');
    if (!box) return;
    if (!hot) { box.hidden = true; box.innerHTML = ''; return; }
    box.innerHTML = `<span class="rv-hottest-label" data-en="Most active suffix">最热后缀</span>
      <b class="mono">.${esc(hot)}</b><em class="rv-bd-hot">HOT</em>`;
    box.hidden = false;
    try { startI18n(); } catch {}
  }

  /* 点击「已开通域名」展开 / 收起 */
  /* Z.58 · 照抄 yunamo 首页右上角 .motion-toggle 的行为：切 .orbit-active /
     .motion-running 让真源 CSS 自行启停星轨、光晕、星球漂浮与滚动提示。
     不新增定时器，也不改真源 CSS 本体。 */
  const yunamoStage = document.querySelector('.noxc-yunamo') as HTMLElement | null;
  const yunamoToggle = document.querySelector('.noxc-yunamo .motion-toggle') as HTMLButtonElement | null;
  if (yunamoStage && yunamoToggle) {
    const syncYunamoMotion = () => {
      const running = yunamoStage.classList.contains('orbit-active');
      yunamoToggle.setAttribute('aria-pressed', running ? 'false' : 'true');
      const label = running ? '暂停动效' : '恢复动效';
      const textNode = Array.from(yunamoToggle.childNodes).find((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim());
      if (textNode) textNode.textContent = label; else yunamoToggle.append(label);
    };
    syncYunamoMotion();
    yunamoToggle.addEventListener('click', () => {
      const running = yunamoStage.classList.toggle('orbit-active');
      yunamoStage.classList.toggle('motion-running', running);
      syncYunamoMotion();
    });
  }

  const toggle = document.getElementById('statDomainsToggle');
  const panel = document.getElementById('statBreakdown');
  if (toggle && panel) {
    toggle.onclick = () => {
      const open = panel.hidden;
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
  }

  /* ---------- 初始化配置 ---------- */
  (async () => {
    try {
      const cfg = await api.get('/api/config');
      /* 与注册页 / WHOIS 同一份暂停判定，先配置再算可用后缀 */
      configureApplyPause({
        applyPaused: !!cfg.applyPaused,
        applyPausedMessage: cfg.applyPausedMessage,
        pausedRoots: cfg.pausedRoots,
      });
      PAUSED_ROOTS = Array.isArray(cfg.pausedRoots)
        ? cfg.pausedRoots.map((d) => String(d).trim().toLowerCase()) : [];
      ROOTS = Array.isArray(cfg.rootDomains) && cfg.rootDomains.length
        ? cfg.rootDomains
        : (cfg.rootDomain ? [cfg.rootDomain] : []);
      /* preferNoxc 会剔除暂停后缀并把主推域名排到第一位：
         首页后缀卡片与查询下拉只列可申请后缀；HOT 来自真实统计，不受影响。 */
      ROOTS = preferNoxc(ROOTS);
      RT = Array.isArray(cfg.recordTypes) ? cfg.recordTypes : [];
      /* qRoot 现在是下拉框：列出全部已配置根域名，可切换查询其它后缀 */
      const sel = document.getElementById('qRoot') as HTMLSelectElement | null;
      if (sel) {
        sel.innerHTML = ROOTS.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join('')
          || '<option value="">—</option>';
        const want = new URLSearchParams(location.search).get('root');
        if (want && ROOTS.indexOf(String(want).toLowerCase()) >= 0) sel.value = String(want).toLowerCase();
        else if (want && ROOTS.length) {
          // 带暂停后缀进首页：自动落到主推域名，顺手把 URL 改掉避免刷新又跳回
          try {
            const u = new URL(location.href);
            u.searchParams.set('root', ROOTS[0]);
            history.replaceState({}, '', u.toString());
          } catch {}
        }
      }
      /* 站点公开数据：与 /api/config 同一次请求返回，不新增首屏往返，
         也不会出现「先 0 后补数」的分阶段加载。 */
      const st = cfg.publicStats;
      const fmt = (n) => {
        const v = Number(n);
        return Number.isFinite(v) ? v.toLocaleString('zh-CN') : '—';
      };
      if (st && typeof st === 'object') {
        document.querySelectorAll('[data-stat-users]').forEach((el) => { el.textContent = fmt(st.users); });
        document.querySelectorAll('[data-stat-domains]').forEach((el) => { el.textContent = fmt(st.domains); });
        /* HOT = 真实已开通最多的后缀，与「是否暂停新申请」无关 */
        HOTTEST = String(st.hottest || '').trim().toLowerCase();
        renderBreakdown(st.roots, fmt);
        renderHottest(HOTTEST);
      }
      /* Z.55：首页价格标记跟 /api/config 的 nlFlatPrice 走（后台可改），
         与注册页 / 支付页同源；不新增任何请求，也不写死 10。 */
      const feokPrice = document.getElementById('feokPrice');
      const feokLine = document.getElementById('feokPriceLine');
      const feokNote = document.getElementById('feokPriceNote');
      /* 价格行只在拿到真实配置后显示：免费 / NL 价二选一，
         配置缺失或请求失败时整行隐藏，不留空缺数字。 */
      if (feokPrice && feokLine && cfg.freeRegister) {
        feokPrice.textContent = '免费';
        if (feokNote) feokNote.textContent = ' / 个 · AI 自动审核即时开通';
        feokLine.hidden = false;
      } else if (feokPrice && feokLine && cfg.nlFlatEnabled && Number(cfg.nlFlatPrice) > 0) {
        feokPrice.textContent = Number(cfg.nlFlatPrice) + ' NL';
        if (feokNote) feokNote.textContent = ' / 个 · NodeLoc 能量支付';
        feokLine.hidden = false;
      }
      const expiry = cfg.expiry || {};
      renderSuffix(ROOTS, expiry);
      /* 四张特性卡的「有效期」也跟站点设置走，不再写「长期有效」误导用户 */
      const fact = document.getElementById('factValidDays');
      if (fact && Number.isFinite(Number(expiry.validDays))) {
        fact.textContent = `${Number(expiry.validDays)} 天`;
      }
      renderTags();
      try {
        const h = location.origin;
        if (h && h !== 'null') {
          document.getElementById('apiHost').textContent = h;
          document.querySelectorAll('.c-str').forEach(() => {});
        }
      } catch {}
    } catch {}
  })();
  
  /* ---------- 域名查询：一次查全部后缀 ---------- */
  const STATE = {
    free: '可用', available: '可用',
    pending: '审核中', registered: '已注册', taken: '已注册', approved: '已注册',
    rejected: '已驳回', suspended: '已停用', reserved: '系统保留',
  };
  document.getElementById('searchForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const label = document.getElementById('qName').value.trim();
    const box = document.getElementById('results');
    if (!label) { box.innerHTML = '<div class="nk-res-empty">请输入域名前缀</div>'; return; }
    box.innerHTML = '<div class="nk-res-empty rv-loading">查询中… <span class="rv-dots"><i></i><i></i><i></i></span></div>';
  
    const sel = document.getElementById('qRoot') as HTMLSelectElement | null;
    const picked = (sel && sel.value && ROOTS.indexOf(sel.value) >= 0) ? sel.value : ROOTS[0];
    if (!picked) { box.innerHTML = '<div class="nk-res-empty" data-en="No suffix available">当前没有可申请的后缀</div>'; return; }
    const jobs = (picked ? [picked] : ROOTS).map((root) =>
      api.get('/api/whois?name=' + encodeURIComponent(label + '.' + root))
        .then((d) => ({ root, data: d.result || d, err: null }))
        .catch((err) => ({ root, data: null, err: err.message || '查询失败' }))
    );
    const rs = await Promise.all(jobs);
    box.innerHTML = rs.map(({ root, data, err }) => {
      if (err) return `<div class="card nk-res err"><div class="nk-res-name mono">${esc(label + '.' + root)}</div><div class="nk-res-state">${esc(err)}</div></div>`;
      /* 两种响应形状必须一起认：
         · 本站 /api/whois：status:'available' + available:true
         · 合作方 WHOIS（fj.kg / awa.bz，走 Zerexa 公开 WHOIS）：
           没有注册状态标量，registered:false + available:true 才是「可注册」；
           它的 status 是 WHOIS 状态数组（如 ['active']），绝不能当注册状态读，
           否则首页会把实际可注册的合作域名显示成「域名不可用」。 */
      const st = typeof data.status === 'string' ? (data.state || data.status) : (data.state || '');
      const free = data.available === true || data.registered === false
        || st === 'available' || st === 'free';
      const taken = data.registered === true || ['registered', 'taken', 'approved'].includes(st);
      /* 对方端点抖动 / 未配置：registered:null + error，不能冒充「已注册」
         也不说成「域名不可用」，给一条去注册页查名的活路（/check 是另一条链路）。 */
      const unknown = data.registered === null && !!(data.error || data.partnerUnavailable);
      const txt = free ? '可用' : taken ? '已注册'
        : unknown ? '状态暂不可用'
          : (STATE[st] || (typeof data.status === 'string' ? data.status : '') || data.statusText || '未知');
      const paused = PAUSED_ROOTS.indexOf(String(root).toLowerCase()) >= 0;
      const regLink = `/register?label=${encodeURIComponent(label)}&root=${encodeURIComponent(root)}`;
      return `<div class="card nk-res ${free ? 'ok' : 'no'}">
        <div class="nk-res-name mono">${esc((label + '.' + root).toUpperCase())}</div>
        <div class="nk-res-state">${esc(txt)}</div>
        <div class="nk-res-act">${free && paused
          ? `<span class="nk-res-dim" data-en="Applications paused for this suffix">该后缀已暂停新申请</span>`
          : free
          ? `<a class="btn sm primary" href="${regLink}">立即注册 ${svgIcon('arrow', 15)}</a>`
          : unknown
          ? `<span class="nk-res-dim">状态暂不可用</span> <a class="btn sm" href="${regLink}">到注册页查名 →</a>`
          : `<span class="nk-res-dim">域名不可用</span>`}</div>
      </div>`;
    }).join('');
  });
  
}
