/**
 * 域名转移 · 72 小时限时转移码 页面控制器
 * 生成 / 撤销 / 核对 / 领取 / 我的转移码 / 转移记录，全部走 /api/transfer/*。
 */
import { api, esc, fmtTime, toast, copyText, loadBranding, applyBranding, mountShell } from '../lib/runtime';

export async function mountTransfer(_root: HTMLElement | null): Promise<void> {
  const $ = (id: string): any => document.getElementById(id);
  let lastGenerated = '';
  let inspecting: any = null;

  mountShell('transfer').then(async () => {
    applyBranding(await loadBranding());
    await Promise.all([loadNotice(), loadDomains(), loadCodes(), loadHistory()]);
  }).catch((e) => console.error('初始化失败', e));

  const statusText: Record<string, string> = {
    active: '待领取', used: '已领取', revoked: '已撤销', expired: '已过期',
  };

  async function loadNotice() {
    try {
      const d = await api.get('/api/transfer/notice');
      $('noticeList').innerHTML = `<ol>${d.lines.map((l: string) => `<li>${esc(l)}</li>`).join('')}</ol>`;
    } catch { $('noticeList').textContent = '须知加载失败，请刷新重试。'; }
  }

  async function loadDomains() {
    let items: any[] = [];
    try {
      const d = await api.get('/api/subdomains');
      items = (d.items || []).filter((x: any) => x.status === 'approved');
    } catch { items = []; }
    $('selDom').innerHTML = items.length
      ? items.map((x) => `<option value="${x.id}">${esc(x.fqdn)}</option>`).join('')
      : '<option value="">（无可转移的域名）</option>';
  }

  async function loadCodes() {
    const tb = $('codeList');
    try {
      const d = await api.get('/api/transfer/codes');
      const items = d.items || [];
      if (!items.length) { tb.innerHTML = '<tr><td colspan="4" class="empty">暂无转移码</td></tr>'; return; }
      tb.innerHTML = items.map((r: any) => `
        <tr>
          <td class="mono nowrap">${esc(r.code)}</td>
          <td class="fqdn">${esc(r.fqdn)}</td>
          <td style="color:var(--muted)">${statusText[r.status] || esc(r.status)}<br>${fmtTime(r.expiresAt)} 到期</td>
          <td class="nowrap">
            <button class="btn sm" type="button" data-copy="${esc(r.code)}">复制</button>
            ${r.status === 'active'
              ? `<button class="btn sm" type="button" data-revoke="${esc(r.code)}">撤销</button>` : ''}
          </td>
        </tr>`).join('');
      tb.querySelectorAll('[data-copy]').forEach((b: any) => {
        b.onclick = () => copyText(b.dataset.copy);
      });
      tb.querySelectorAll('[data-revoke]').forEach((b: any) => {
        b.onclick = async () => {
          if (!confirm('确定撤销这个转移码？撤销后对方无法再凭它领取。')) return;
          try {
            await api.post('/api/transfer/revoke', { code: b.dataset.revoke });
            toast('已撤销');
            if (lastGenerated && b.dataset.revoke === lastGenerated) { $('genBox').style.display = 'none'; lastGenerated = ''; }
            await loadCodes();
          } catch (e: any) { toast(e?.message || '撤销失败', 'err'); }
        };
      });
    } catch { tb.innerHTML = '<tr><td colspan="4" class="empty">加载失败</td></tr>'; }
  }

  async function loadHistory() {
    const tb = $('hisList');
    try {
      const d = await api.get('/api/transfer/mine');
      const items = d.items || [];
      if (!items.length) { tb.innerHTML = '<tr><td colspan="3" class="empty">暂无转移记录</td></tr>'; return; }
      tb.innerHTML = items.map((t: any) => `
        <tr>
          <td class="fqdn">${esc(t.fqdn)}</td>
          <td style="color:var(--muted)">${esc(t.to_email)}</td>
          <td class="nowrap" style="color:var(--muted)">${fmtTime(t.created_at)}</td>
        </tr>`).join('');
    } catch { tb.innerHTML = '<tr><td colspan="3" class="empty">加载失败</td></tr>'; }
  }

  /* ---------- 生成 ---------- */
  $('btnGen').onclick = async () => {
    const sid = Number($('selDom').value);
    if (!sid) return toast('请选择要转移的域名', 'err');
    const btn = $('btnGen'); btn.disabled = true;
    try {
      const d = await api.post('/api/transfer/create', { subdomainId: sid });
      lastGenerated = d.code;
      $('genCode').textContent = d.code;
      $('genMeta').innerHTML = `域名 <b>${esc(d.fqdn)}</b> · 有效期 ${d.ttlHours} 小时 · ${fmtTime(d.expiresAt)} 到期`;
      $('genBox').style.display = '';
      toast('转移码已生成，请复制给对方');
      await loadCodes();
    } catch (e: any) { toast(e?.message || '生成失败', 'err'); }
    btn.disabled = false;
  };
  $('btnCopyGen').onclick = () => {
    if (!lastGenerated) return;
    copyText(lastGenerated);
  };
  $('btnRevokeGen').onclick = async () => {
    if (!lastGenerated) return;
    if (!confirm('确定撤销这个转移码？')) return;
    try {
      await api.post('/api/transfer/revoke', { code: lastGenerated });
      toast('已撤销');
      $('genBox').style.display = 'none';
      lastGenerated = '';
      await loadCodes();
    } catch (e: any) { toast(e?.message || '撤销失败', 'err'); }
  };

  /* ---------- 核对 ---------- */
  $('btnCheck').onclick = async () => {
    const code = String($('inpCode').value || '').trim();
    if (!code) return toast('请填写转移码', 'err');
    const btn = $('btnCheck'); btn.disabled = true;
    $('chkInfo').innerHTML = '<div class="k">核对中…</div>';
    try {
      const d = await api.post('/api/transfer/check', { code });
      inspecting = d;
      $('chkInfo').innerHTML = `
        <div class="k">待领取域名</div><div class="mono">${esc(d.fqdn)}</div>
        <div class="k">剩余有效时间</div><div>约 ${d.remainingHours} 小时（${fmtTime(d.expiresAt)} 到期）</div>
        <div class="k">DNS 记录</div><div>${d.recordCount} 条（一并转移）</div>`;
    } catch (e: any) {
      inspecting = null;
      $('chkInfo').innerHTML = `<div class="k" style="color:var(--danger)">${esc(e?.message || '核对失败')}</div>`;
    }
    btn.disabled = false;
  };

  /* ---------- 领取 ---------- */
  $('btnRedeem').onclick = async () => {
    const code = String($('inpCode').value || '').trim();
    if (!code) return toast('请填写转移码', 'err');
    if (!inspecting) return toast('请先核对转移码', 'err');
    if (!$('agReceive').checked) return toast('请先勾选确认项', 'err');
    if (!confirm(`确定领取 ${inspecting.fqdn}？领取后不可撤销。`)) return;
    const btn = $('btnRedeem'); btn.disabled = true;
    try {
      const d = await api.post('/api/transfer/commit', { code, agreed: true });
      toast(`已领取 ${d.fqdn}`);
      inspecting = null;
      $('inpCode').value = '';
      $('agReceive').checked = false;
      $('chkInfo').innerHTML = '';
      await Promise.all([loadDomains(), loadCodes(), loadHistory()]);
    } catch (e: any) { toast(e?.message || '领取失败', 'err'); }
    btn.disabled = false;
  };
}
