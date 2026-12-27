import { useCallback, useEffect, useState } from 'react';
import { api, refreshRuntime, cleanupPage } from '../lib/runtime';
import { Frame } from './WorkspacePages';
import { adsCss } from '../../html/adsCss';

/**
 * Z.104 · 广告推广位
 *
 * 站长需求：每月 500 能量，需上传 logo / 标题 / 文案 / 跳转链接，
 * 参考 NodeLoc 论坛「新广告推广位」的紧凑贴列表形态。
 *
 * 到期的强制续期弹窗不在这个页面里 —— 它是挂在 React 之外的全站闸门
 * （adRenewalGate.ts + 服务端 403 ADS_RENEWAL_REQUIRED），任何页面都躲不掉。
 * 本页只负责展示位、开通表单与「我的广告」管理。
 */
type Ad = {
  id: number; logoUrl: string; title: string; copy: string; link: string;
  expiresAt: number; status?: string; decisionPending?: boolean;
  startedAt?: number;
};
type Mine = {
  items: Ad[]; priceNL: number; periodDays: number; balance: number; enabled: boolean;
};

const INIT_FORM = { logoUrl: '', title: '', copy: '', link: '' };
const when = (ms: any) => {
  const n = Number(ms);
  if (!Number.isFinite(n) || n <= 0) return '—';
  try { return new Date(n).toLocaleString('zh-CN', { hour12: false }); } catch { return '—'; }
};

export default function AdsPage() {
  const [active, setActive] = useState<Ad[]>([]);
  const [mine, setMine] = useState<Mine | null>(null);
  const [priceNL, setPriceNL] = useState(500);
  const [periodDays, setPeriodDays] = useState(30);
  const [enabled, setEnabled] = useState(true);
  const [form, setForm] = useState(INIT_FORM);
  const [editing, setEditing] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [logoMsg, setLogoMsg] = useState('');
  const [fileName, setFileName] = useState('');

  const load = useCallback(async () => {
    const a = await api.get('/api/ads/active').catch(() => null) as any;
    if (a?.success) {
      setActive(a.items || []); setPriceNL(Number(a.priceNL || 500));
      setPeriodDays(Number(a.periodDays || 30)); setEnabled(a.enabled !== false);
    }
    const m = await api.get('/api/ads/mine').catch(() => null) as any;
    setMine(m?.success ? m : null);
  }, []);

  useEffect(() => {
    document.body.className = '';
    document.documentElement.setAttribute('data-skin', 'doc');
    (window as any).MEOY_PUBLIC_PAGE = true;  /* 未登录也能看推广位 */
    void load();
    try { refreshRuntime(); } catch { /* 不影响页面 */ }
    return () => { cleanupPage(); };
  }, [load]);

  const upload = async (file: File) => {
    setBusy(true); setLogoMsg('正在上传 Logo…'); setMsg('');
    setFileName(file.name);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/ads/logo', { method: 'POST', body: fd, credentials: 'same-origin' });
      const d: any = await res.json().catch(() => ({}));
      if (!d.success) {
        /* R2 未绑定等：明确引导到下面的「Logo 地址」，不让用户卡在「哪里是 logo」 */
        setLogoMsg((d.message || '上传失败') + '，可在下方粘贴图片地址');
        return;
      }
      setForm((f) => ({ ...f, logoUrl: d.url }));
      setLogoMsg('Logo 已上传 ✓');
    } catch { setLogoMsg('上传失败，请稍后重试，或直接在下方粘贴图片地址'); }
    finally { setBusy(false); }
  };

  const submit = async () => {
    /* 前端先拦一次：没 Logo 就地提示并聚焦上传区，不等服务端报红字 */
    if (!String(form.logoUrl || '').trim()) {
      setLogoMsg('请先选择图片上传，或在下方粘贴 Logo 图片地址');
      document.getElementById('adLogoFile')?.focus();
      return;
    }
    setBusy(true); setMsg('');
    try {
      const r: any = editing
        ? await api.patch(`/api/ads/${editing}`, form)
        : await api.post('/api/ads', form);
      setMsg(r?.message || (editing ? '素材已更新' : `已开通，扣 ${priceNL} NL`));
      if (r?.success) {
        setForm(INIT_FORM); setEditing(null); setShowForm(false); setLogoMsg(''); setFileName('');
        await load();
      }
    } catch (e: any) { setMsg(e?.message || '提交失败'); }
    finally { setBusy(false); }
  };

  const act = async (id: number, kind: 'renew' | 'off' | 'decline') => {
    setBusy(true); setMsg('');
    try {
      const r: any = await api.post(`/api/ads/${id}/${kind}`, {});
      setMsg(r?.message || '操作完成');
      await load();
    } catch (e: any) { setMsg(e?.message || '操作失败'); }
    finally { setBusy(false); }
  };

  const beginEdit = (a: Ad) => {
    setForm({ logoUrl: a.logoUrl, title: a.title, copy: a.copy, link: a.link });
    setEditing(a.id); setShowForm(true); setMsg(''); setLogoMsg(''); setFileName('');
  };

  const stateLabel = (s?: string) => s === 'active' ? '展示中'
    : s === 'expired' ? '已到期' : s === 'off' ? '已下架' : s || '';

  return (
    <Frame crumb="广告推广" kicker="PROMOTE" title="广告推广位"
      sub={`每月 ${priceNL} 能量（NL），${periodDays} 天一期 · 上传 Logo 与文案即可上线`}>
      <div className="ads-page">
        <style>{adsCss}</style>
        <div className="ads-hero">
          <div>
            <h3>新广告推广位</h3>
            <p>你的广告会出现在推广位列表、首页推广卡与全站进站浮层上，带「广告推广」标识。<br />
              多条广告每 10 秒轮流展示，进入站点展示一轮后收成常驻角标，随时可点开；<br />
              到期自动暂停展示，弹窗要求续期；选择不续期即下架。</p>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="ads-price"><b>{priceNL}</b> NL / {periodDays} 天</div>
            <button className="ads-btn" disabled={!enabled || busy}
              onClick={() => { setEditing(null); setForm(INIT_FORM); setShowForm((v) => !v); setMsg(''); setLogoMsg(''); setFileName(''); }}>
              {showForm ? '收起表单' : '开通广告位 →'}
            </button>
          </div>
        </div>

        {!enabled && <div className="ads-empty" style={{ marginBottom: 12 }}>推广位暂未开放</div>}

        <div className="ads-head">推广位列表 <span className="ads-count">{active.length} 条在投</span></div>
        <div className="ads-list">
          {active.length === 0 && <div className="ads-empty">还没有广告，抢第一个位置吧</div>}
          {active.map((a) => {
            const inner = <>
              <img className="ads-logo" src={a.logoUrl} alt="" />
              <div className="ads-main">
                <div className="ads-title">{a.title}</div>
                <div className="ads-copy">{a.copy}</div>
              </div>
              <span className="ads-tag">广告推广</span>
              {a.link && <span className="ads-go">访问 →</span>}
            </>;
            return a.link
              ? <a key={a.id} className="ads-row" href={a.link} target="_blank" rel="noopener noreferrer">{inner}</a>
              : <div key={a.id} className="ads-row">{inner}</div>;
          })}
        </div>

        {showForm && (
          <>
            <div className="ads-head">{editing ? '编辑广告素材' : '开通推广位'}</div>
            <div className="ads-form">
              <div className="ads-field ads-wide ads-logo-field">
                <span className="ads-logo-label">① 上传 Logo <b className="ads-req">必填</b>
                  <em>PNG / JPG / GIF / WebP，≤512 KB</em></span>
                <div className="ads-logo-row">
                  <div className="ads-logo-preview" aria-label="Logo 预览">
                    {form.logoUrl
                      ? <img src={form.logoUrl} alt="Logo 预览" />
                      : <span className="ads-logo-ph">LOGO</span>}
                  </div>
                  <div className="ads-logo-pick">
                    <label className="ads-btn ads-file-label" htmlFor="adLogoFile">选择图片…</label>
                    <input id="adLogoFile" className="ads-file" type="file"
                      accept="image/png,image/jpeg,image/gif,image/webp"
                      onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(f); }} />
                    <span className="ads-logo-name">{fileName || '未选择文件'}</span>
                  </div>
                </div>
                <div className="ads-logo-url">
                  <span>或粘贴 Logo 图片地址（上传成功会自动填入）</span>
                  <input value={form.logoUrl} placeholder="/api/ads/logo/ad-... 或 https://..."
                    onChange={(e) => { setForm({ ...form, logoUrl: e.target.value }); setLogoMsg(''); }} />
                </div>
                {logoMsg && <span className="ads-logo-warn">{logoMsg}</span>}
                {!form.logoUrl && !logoMsg &&
                  <span className="ads-logo-warn">还没有 Logo：选一张图片或粘贴地址后才能开通</span>}
              </div>
              <div className="ads-field"><span>② 广告标题（≤60 字）</span>
                <input value={form.title} maxLength={60} placeholder="例如：我的小站上线啦"
                  onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
              <div className="ads-field"><span>③ 文案（≤160 字）</span>
                <input value={form.copy} maxLength={160} placeholder="一句话说清你提供什么"
                  onChange={(e) => setForm({ ...form, copy: e.target.value })} /></div>
              <div className="ads-field ads-wide"><span>④ 跳转链接（http(s) 或站内路径，可留空）</span>
                <input value={form.link} placeholder="https://example.com"
                  onChange={(e) => setForm({ ...form, link: e.target.value })} /></div>
              <div className="ads-preview">
                {form.logoUrl && <img src={form.logoUrl} alt="" />}
                <span style={{ fontSize: 11.5, color: 'var(--muted,#a5b2c9)' }}>
                  {editing ? '改素材不影响有效期' : `开通即扣 ${priceNL} NL，余额 ${mine?.balance ?? 0} NL`}
                </span>
                {!editing && (mine?.balance ?? 0) < priceNL &&
                  <a href="/balance" style={{ fontSize: 11.5, color: '#8bb6ff' }}>去充值 →</a>}
              </div>
              <div className="ads-actions">
                <button className="ads-btn" disabled={busy || !String(form.logoUrl || '').trim()}
                  title={!form.logoUrl ? '请先上传 Logo 或粘贴图片地址' : ''}
                  onClick={() => void submit()}>
                  {editing ? '保存素材' : `支付 ${priceNL} NL 并上线`}
                </button>
                <button className="ads-btn ghost" onClick={() => { setShowForm(false); setEditing(null); setMsg(''); }}>取消</button>
                {msg && <span style={{ fontSize: 12, color: '#f0b4b4' }}>{msg}</span>}
              </div>
              <div className="ads-hint">
                需上传 Logo、标题、文案；到期后全站会弹出无法关闭的续期弹窗，
                续期 {priceNL} NL / {periodDays} 天，或选择不续期立即下架。
              </div>
            </div>
          </>
        )}

        {mine && (
          <>
            <div className="ads-head">我的广告 <span className="ads-count">余额 {mine.balance} NL</span></div>
            <div className="ads-list">
              {mine.items.length === 0 && <div className="ads-empty">你还没有投放广告</div>}
              {mine.items.map((a) => (
                <div key={a.id} className="ads-mine-row">
                  <img className="ads-logo" src={a.logoUrl} alt="" />
                  <div className="ads-main">
                    <div className="ads-title">{a.title}</div>
                    <div className="ads-copy">到期 {when(a.expiresAt)}</div>
                  </div>
                  <span className={`ads-state ${a.status || ''}`}>{stateLabel(a.status)}</span>
                  {a.status === 'active' && <>
                    <button className="ads-btn ghost" disabled={busy} onClick={() => beginEdit(a)}>改素材</button>
                    <button className="ads-btn" disabled={busy} onClick={() => void act(a.id, 'renew')}>提前续期</button>
                    <button className="ads-btn ghost" disabled={busy} onClick={() => void act(a.id, 'off')}>下架</button>
                  </>}
                  {a.status === 'expired' && <>
                    <button className="ads-btn" disabled={busy} onClick={() => void act(a.id, 'renew')}>续期</button>
                    <button className="ads-btn ghost" disabled={busy} onClick={() => void act(a.id, 'decline')}>不续期，下架</button>
                  </>}
                </div>
              ))}
            </div>
            {msg && !showForm && <div className="ads-hint" style={{ marginTop: 10 }}>{msg}</div>}
          </>
        )}
      </div>
    </Frame>
  );
}
