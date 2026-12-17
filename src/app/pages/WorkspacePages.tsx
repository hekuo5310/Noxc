import { useEffect, useRef, useState, type ReactNode } from 'react';
import { api, refreshRuntime, cleanupPage } from '../lib/runtime';

/**
 * Z.64 · 工作区补齐四页（电脑 / iPad 界面按 yunamo 工作区实机截图）
 *
 * 站长给的 iPad 横屏实机截图里有「控制台 / 域名管理 / 订单 / 余额 / 优惠券 /
 * 邀请」六个工作区页面，本站此前只有控制台与分散在别处的入口。这轮把
 * 订单 / 余额 / 优惠券 / 邀请做成独立直达页，全部只读**本站真实 API**：
 *   /orders    GET /api/energy/orders    （能量订单流水）
 *   /balance   GET /api/energy/debt + /api/energy/orders
 *   /coupons   GET /api/redeem/mine      （已兑换的券）
 *   /invite    无邀请接口 → 只展示本站注册链接，不编造奖励数字
 *
 * DOM 复用 .welcome / .stat-row / .card / .tablewrap 这些既有类名，
 * 电脑 / iPad 由 desktopWorkspaceCss 排成宽幅工作台，手机由 Z.62 层自动
 * 变成固定顶栏 + 单列大卡 + 行卡，不需要第二套页面。
 */
export function Frame({ crumb, kicker, title, sub, action, children }: {
  crumb: string; kicker: string; title: string; sub: string; action?: ReactNode; children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    document.body.className = '';
    document.documentElement.setAttribute('data-skin', 'doc');
    (window as any).MEOY_PUBLIC_PAGE = false;
    try { refreshRuntime(); } catch { /* 首屏 GET 结束后统一放行 */ }
    return () => { cleanupPage(); };
  }, []);
  return (
    <div className="page-root" ref={ref} data-ready="0">
      <div id="bg"></div>
      <header className="topbar" id="topbar"></header>
      <aside className="sidebar" id="sidebar"></aside>
      <main className="main"><div className="main-in"><div className="wrap td-wrap">
        <div className="td-crumbbar">
          <div className="td-crumb">工作区 <span>/</span> <b>{crumb}</b></div>
        </div>
        {action && <div className="ws-page-actions">{action}</div>}
        <div className="welcome td-pagehead" style={{ '--ws-kicker': `'${kicker}'` } as any}>
          <img className="w-av" src="/img/avatar/miku-headset.webp" alt="" />
          <div className="w-txt">
            <div className="w-hi">{title}</div>
            <div className="w-sub">{sub}</div>
          </div>
        </div>
        {children}
      </div></div></main>
      <div id="toast"></div>
    </div>
  );
}

const STATUS_TEXT: Record<string, string> = {
  pending: '待支付', completed: '已支付', cancelled: '已取消', expired: '已过期',
  refunded: '已退款', failed: '失败',
};
const KIND_TEXT: Record<string, string> = {
  in: '能量充值', reserved: '域名兑换', withdraw: '能量转出', refund: '退款',
};
const TYPE_TEXT: Record<string, string> = {
  quota: '域名额度增加', perpetual: '域名永久化', discount: '百分比折扣', points: '积分（已停用）',
};

function when(ms: any): string {
  const n = Number(ms);
  if (!Number.isFinite(n) || n <= 0) return '—';
  try { return new Date(n).toLocaleString('zh-CN', { hour12: false }); } catch { return '—'; }
}
function nl(v: any): string {
  const n = Number(v);
  return Number.isFinite(n) ? `${n.toFixed(2)} NL` : '—';
}
function emptyRow(cols: number, text: string) {
  return <tr><td colSpan={cols} className="empty">{text}</td></tr>;
}

/** 订单：付费域名的订单和支付状态（本站真实能量订单流水） */
export function OrdersPage() {
  const [items, setItems] = useState<any[] | null>(null);
  useEffect(() => {
    let alive = true;
    api.get('/api/energy/orders')
      .then((d: any) => { if (alive) setItems(Array.isArray(d?.items) ? d.items : []); })
      .catch(() => { if (alive) setItems([]); });
    return () => { alive = false; };
  }, []);
  return <Frame crumb="订单" kicker="账单" title="订单" sub="付费域名的订单和支付状态。"
    action={<><a className="ws-ghost" href="/register">注册域名</a><a className="ws-primary" href="/energy">前往 NodeLoc 支付</a></>}>
    <div className="card">
      <div className="td-cardhead"><h2>全部订单</h2><span className="td-cardhint">NL ENERGY ORDERS</span></div>
      <div className="hint" style={{ marginBottom: 14 }}>本站域名按个计费、无年费，订单不设期限；下表只显示你账号最近 30 条能量订单。</div>
      <div className="tablewrap"><table>
        <thead><tr><th>域名</th><th>订单号</th><th>状态</th><th>类型</th><th>创建时间</th><th className="right">合计</th></tr></thead>
        <tbody>{items === null ? emptyRow(6, '加载中…') : items.length === 0
          ? emptyRow(6, '还没有订单') : items.map((o: any) => (
            <tr key={String(o.orderId)}>
              <td className="mono">{o.targetFqdn || o.targetLabel || '—'}</td>
              <td className="mono">{o.orderId || '—'}</td>
              <td><span className="badge ok">{STATUS_TEXT[o.status] || o.status || '—'}</span></td>
              <td>{KIND_TEXT[o.kind] || o.kind || '—'}</td>
              <td>{when(o.createdAt)}</td>
              <td className="right mono">{nl(o.amount)}</td>
            </tr>))}</tbody>
      </table></div>
    </div>
  </Frame>;
}

/** 余额：本站不持有 NodeLoc 能量余额，只展示真实充值 / 收支流水 */
export function BalancePage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [debt, setDebt] = useState<any>(null);
  useEffect(() => {
    let alive = true;
    Promise.all([
      api.get('/api/energy/orders').catch(() => ({ items: [] })),
      api.get('/api/energy/debt').catch(() => null),
    ]).then(([o, d]: any[]) => {
      if (!alive) return;
      setOrders(Array.isArray(o?.items) ? o.items : []);
      setDebt(d);
    });
    return () => { alive = false; };
  }, []);
  const blocked = !!(debt && debt.blocked);
  return <Frame crumb="余额" kicker="账单" title="余额"
    sub="用 NodeLoc 能量支付域名订单；本站不代管能量余额。"
    action={<><a className="ws-ghost" href="/orders">订单</a><a className="ws-primary" href="/energy">前往 NodeLoc 充值</a></>}>
    <div className="stat-row td-stats">
      <div className="stat-card sc-indigo"><span className="sc-ico"><svg viewBox="0 0 24 24"><path d="M12 1 3 5v6c0 5.6 3.8 10.7 9 12 5.2-1.3 9-6.4 9-12V5l-9-4Z" /></svg></span>
        <div><div className="sc-num">0 NL</div><div className="sc-lbl">可用余额</div></div></div>
      <div className="stat-card sc-blue"><span className="sc-ico"><svg viewBox="0 0 24 24"><path d="M4 4h16v5H4zM4 11h16v9H4z" /></svg></span>
        <div><div className="sc-num">{orders.length}</div><div className="sc-lbl">最近订单</div></div></div>
      <div className="stat-card sc-amber"><span className="sc-ico"><svg viewBox="0 0 24 24"><path d="M12 2v20M5 7h14M5 17h14" /></svg></span>
        <div><div className="sc-num">{blocked ? '有' : '无'}</div><div className="sc-lbl">待补付欠单</div></div></div>
      <div className="stat-card sc-pink"><span className="sc-ico"><svg viewBox="0 0 24 24"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" /></svg></span>
        <div><div className="sc-num">NL</div><div className="sc-lbl">结算币种</div></div></div>
    </div>
    <div className="card">
      <div className="td-cardhead"><h2>NodeLoc 充值</h2><span className="td-cardhint">TOP UP</span></div>
      <div className="hint">在能量支付页输入 NL 数量，跳到 NodeLoc 收银台付款；成功后订单会自动发货。本站不预存能量，充值按 1:1 结算。</div>
      <div className="row end" style={{ marginTop: 14 }}><a className="btn primary sm" href="/energy">前往 NodeLoc 支付 →</a></div>
    </div>
    <div className="card">
      <div className="td-cardhead"><h2>最近收支</h2><span className="td-cardhint">LEDGER</span></div>
      <div className="tablewrap"><table>
        <thead><tr><th>项目</th><th>订单号</th><th>时间</th><th className="right">金额</th></tr></thead>
        <tbody>{orders.length === 0 ? emptyRow(4, '暂无收支记录') : orders.slice(0, 20).map((o: any) => (
          <tr key={String(o.orderId)}>
            <td>{KIND_TEXT[o.kind] || '订单支付'}</td>
            <td className="mono">{o.orderId || '—'}</td>
            <td>{when(o.paidAt || o.createdAt)}</td>
            <td className="right mono">{o.status === 'refunded' ? '+' : '-'}{nl(o.amount)}</td>
          </tr>))}</tbody>
      </table></div>
    </div>
  </Frame>;
}

/** 优惠券：已兑换的券（V 码永久化 / PE 码配额 / 折扣券） */
export function CouponsPage() {
  const [items, setItems] = useState<any[] | null>(null);
  useEffect(() => {
    let alive = true;
    api.get('/api/redeem/mine')
      .then((d: any) => { if (alive) setItems(Array.isArray(d?.items) ? d.items : []); })
      .catch(() => { if (alive) setItems([]); });
    return () => { alive = false; };
  }, []);
  return <Frame crumb="优惠券" kicker="优惠券" title="优惠券" sub="兑换优惠码来提升你的域名额度。"
    action={<><a className="ws-ghost" href="/rewards">域名永久化</a><a className="ws-primary" href="/rewards">兑换优惠码</a></>}>
    <div className="card">
      <div className="td-cardhead"><h2>已兑换的优惠码</h2><span className="td-cardhint">REDEEMED CODES</span></div>
      <div className="hint" style={{ marginBottom: 14 }}>此页只显示兑换记录；兑换请到「域名永久化」页，输入 V / PE / 折扣码。</div>
      <div className="tablewrap"><table>
        <thead><tr><th>优惠码</th><th>类型</th><th>优惠</th><th>关联域名</th><th>使用时间</th></tr></thead>
        <tbody>{items === null ? emptyRow(5, '加载中…') : items.length === 0
          ? emptyRow(5, '还没有兑换过优惠码') : items.map((r: any, i: number) => (
            <tr key={`${r.code}-${i}`}>
              <td className="mono">{r.code || '—'}</td>
              <td><span className="badge ok">{TYPE_TEXT[r.type] || r.type || '—'}</span></td>
              <td>{r.value != null ? String(r.value) : r.detail || '—'}</td>
              <td className="mono">{r.fqdn || '—'}</td>
              <td>{when(r.created_at)}</td>
            </tr>))}</tbody>
      </table></div>
    </div>
  </Frame>;
}

/** 邀请：本站没有邀请奖励接口，只给真实可用的注册链接，不编造奖励数字 */
export function InvitePage() {
  const [copied, setCopied] = useState(false);
  const url = typeof location !== 'undefined' ? `${location.origin}/register` : '/register';
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); } catch { setCopied(false); }
  };
  return <Frame crumb="邀请" kicker="邀请" title="邀请朋友" sub="分享本站注册链接，让朋友也能领一个自己的域名。"
    action={<><a className="ws-ghost" href="/register">注册域名</a><a className="ws-primary" href="/dashboard">控制台</a></>}>
    <div className="card">
      <div className="td-cardhead"><h2>邀请链接</h2><span className="td-cardhint">SHARE LINK</span></div>
      <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
        <input readOnly value={url} aria-label="邀请链接" className="mono" style={{ flex: '1', minWidth: 220 }} />
        <button className="btn primary sm" onClick={copy}>{copied ? '已复制' : '复制'}</button>
      </div>
      <div className="hint" style={{ marginTop: 12 }}>本站暂未开启邀请奖励，因此不展示邀请数、NL 奖励和邀请记录；链接可正常用于注册。</div>
    </div>
    <div className="card">
      <div className="td-cardhead"><h2>邀请记录</h2><span className="td-cardhint">INVITES</span></div>
      <div className="empty">本站暂未开启邀请奖励，暂无邀请记录。</div>
    </div>
  </Frame>;
}
