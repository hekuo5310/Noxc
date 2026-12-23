import { useEffect, useRef } from 'react';
import { mountAdmin } from '../legacy/admin';
import { refreshRuntime, cleanupPage, navigate, readUserCache, authProbe } from '../lib/runtime';
import { buildFeokAdminPortal } from '../../html/feokAdminPortalHtml';
import { mountFeokAdminPortal } from '../lib/adminPortal';

/** Admin —— 由 admin.html 迁移，页面结构与交互逻辑 100% 保留 */
export default function AdminPage() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    document.body.className = "";
    document.documentElement.setAttribute('data-skin', 'doc');
    (window as any).MEOY_PUBLIC_PAGE = false;
    let alive = true;
    /* Z.68：先挂 feok 后台门户的交互（纯 DOM），再跑经典控制台控制器；
       两者用不同 id/class，门户在经典控制台之前，旧 12 tab 功能一行未动。 */
    const unmountPortal = mountFeokAdminPortal(ref.current);
    (async () => {
      /* Z.84 · 先进后台前确认登录态（带一次重试）：以前 mountShell 拿不到用户时
         会直接 location.href='/login'，表现为「一进后台就变未登录」。 */
      let who = readUserCache();
      if (!who || !who.id) {
        for (let k = 0; k < 2 && (!who || !who.id); k++) {
          try { who = await authProbe(); } catch { who = null; }
        }
      }
      if (!who || !who.id) {
        const w = ref.current?.querySelector('.wrap');
        if (w) w.innerHTML = '<div class="card"><div class="alert">登录状态已失效，请重新登录。</div><a class="btn primary" href="/login">去登录 →</a></div>';
        return;
      }
      try { await mountAdmin(ref.current); } catch (e) { console.error('[admin] 页面初始化失败', e); }
      if (alive) refreshRuntime();
    })();
    return () => { alive = false; unmountPortal(); cleanupPage(); };
  }, []);
  return (
    <div className="page-root" ref={ref}>
      <div id="bg"></div>
      <header className="topbar" id="topbar"></header>
      <aside className="sidebar" id="sidebar"></aside>
      
      <main className="main"><div className="main-in"><div className="wrap">
        {/* Z.68：照抄 feok.uk/console/admin.html 的后台门户（1:1 结构 + 显式接线），
            真实数据由 mountFeokAdminPortal 填；下方经典控制台与 12 个 tab 原样保留。 */}
        <div dangerouslySetInnerHTML={{ __html: buildFeokAdminPortal() }} />
        <h1><span data-site-name>Noxc</span> · 管理后台</h1>
        <div className="sub" id="envTip"></div>
      
        <div className="stat-grid" id="stats" style={{marginBottom: "16px"}}></div>
      
        <div className="tabs">
          <button className="tab active" data-tab="pending">待审核</button>
          <button className="tab" data-tab="subs">全部子域名</button>
          <button className="tab" data-tab="users">用户</button>
          <button className="tab" data-tab="locks">验证锁定</button>
          <button className="tab" data-tab="ips">同 IP 账号</button>
          <button className="tab" data-tab="emailreq">邮箱申请</button>
          <button className="tab" data-tab="quotareq">配额申请</button>
          <button className="tab" data-tab="settings">站点设置</button>
          <button className="tab" data-tab="partner">合作方接入</button>
          <button className="tab" data-tab="backup">数据备份</button>
          <button className="tab" data-tab="ads">广告管理</button>
          <button className="tab" data-tab="audit">审计日志</button>
        </div>
        <div style={{margin: "-6px 0 14px"}}><a className="btn sm ghost" href="/report">举报滥用 · 处理入口 →</a></div>
      
        <div className="card">
          <div className="tablewrap"><table>
            <thead id="thead"></thead>
            <tbody id="tbody"><tr><td className="empty">加载中…</td></tr></tbody>
          </table></div>
        </div>
      </div></div></main>
      
      <div className="modal" id="modal"><div className="box"></div></div>
      <div id="toast"></div>
    </div>
  );
}
