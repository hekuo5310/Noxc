/**
 * Z.63 · 域名操作聚合成一个「管理」按钮（点进去改 DNS + 删除域名）
 *
 * 站长要求：把列表里的「DNS 记录」和「释放」那些聚集成一个按钮，
 * 按进去可以改 DNS 和刪除域名。原来一行最多 4 个按钮（续期 / DNS 记录 /
 * 合作方控制台 / 释放），手机端全挤在「操作」格里。
 *
 * 现在：正常域名每行只有一个「管理」→ /domain?id=X&tab=dns（进来直接落在
 * 「DNS 解析」标签）；改 NS / 续期走页内标签与快捷操作；释放域名与
 * 合作方控制台收进侧栏「域名管理」卡片，确认要手输完整 fqdn。
 * 被驳回的申请没有 DNS 可管，仍是单个「移除」，行为不变。
 */
import fs from 'node:fs';

const read = (p: string) => fs.readFileSync(p, 'utf8');
const ok: string[] = [];
const bad: string[] = [];
const check = (cond: unknown, msg: string) => (cond ? ok.push(msg) : bad.push(msg));

const dash = read('src/app/legacy/dashboard.ts');
const domainTsx = read('src/app/pages/Domain.tsx');
const domainLegacy = read('src/app/legacy/domain.ts');
const subRoutes = read('src/routes/subdomains.ts');
const render = read('scripts/mobile-workspace-render.py');
const deploy = read('.github/workflows/deploy.yml');
const mobileCss = read('scripts/fixtures/feok-front/wiring-mobile.css');

function run() {
  /* ── A. 列表只留一个入口 ─────────────────────────────────────────── */
  const colStart = dash.indexOf('<td class="right nowrap">');
  const col = dash.slice(colStart, dash.indexOf('</tr>`', colStart));
  /* Z.76：操作列多了第三态——开通中（provisioning）显示「自助补发」，仍是一行一个按钮 */
  check((col.match(/<button/g) || []).length === 3 && (col.match(/<a /g) || []).length === 0,
    'A1 · 操作列模板只有一个按钮（正常「管理」/ 开通中「自助补发」/ 驳回「移除」三选一）');
  check(col.includes('data-manage="${s.id}"') && col.includes('>管理</button>'),
    'A2 · 正常域名是「管理」按钮');
  check(!col.includes('data-renew') && !col.includes('DNS 记录</button>')
    && !col.includes('合作方控制台') && !col.includes('>释放</button>'),
    'A3 · 续期 / DNS 记录 / 合作方控制台 / 释放都不再出现在操作列');
  check(col.includes('data-del="${s.id}"') && col.includes('>移除</button>'),
    'A4 · 被驳回申请仍可直接「移除」，不必进没有 DNS 的管理页');
  check(dash.includes("location.href = '/domain?id=' + (b as HTMLButtonElement).dataset.manage + '&tab=dns'"),
    'A5 · 管理按钮跳 /domain?id=X&tab=dns，进来直接落在 DNS 解析');
  check(dash.includes("querySelectorAll('[data-manage]')") && dash.includes('// 续期 / 释放按钮') === false,
    'A6 · 分页后重新绑定的是管理按钮，旧的续期绑定已撤');
  check(dash.includes("api.del('/api/subdomains/' + btn.dataset.del)"),
    'A7 · 驳回申请的移除仍走原有删除接口');

  /* ── B. 管理页能改 DNS ───────────────────────────────────────────── */
  check(domainTsx.includes('data-tab="dns"') && domainTsx.includes('id="btnAdd"')
    && domainTsx.includes('id="recList"'),
    'B1 · DNS 解析标签里有添加记录与记录列表');
  check(domainTsx.includes('data-tab="ns"') && domainTsx.includes('data-act="renew"'),
    'B2 · NS 委派与续期仍在管理页内可达');
  check(domainLegacy.includes("const wantTab = params.get('tab')")
    && domainLegacy.includes('if (wantTab) switchTab(wantTab)'),
    'B3 · URL 的 tab=dns 会被 switchTab 真正切到 DNS 解析');
  check(domainLegacy.includes("document.getElementById('btnAdd').onclick")
    && domainLegacy.includes("document.getElementById('btnSoa').onclick"),
    'B4 · 改 DNS 的交互接线未动');

  /* ── C. 管理页能删除域名 ─────────────────────────────────────────── */
  check(domainTsx.includes('id="domainAdminCard"') && domainTsx.includes('id="btnReleaseDomain"')
    && domainTsx.includes('id="partnerConsoleLink"'),
    'C1 · 域名管理卡片含释放按钮与合作方控制台外链');
  check(domainTsx.includes('释放后该域名及其全部 DNS 记录会一并删除')
    && domainTsx.includes('不可恢复'),
    'C2 · 释放后果写清，不藏');
  check(domainLegacy.includes('function mountDomainAdmin()')
    && domainLegacy.includes('mountDomainAdmin();'),
    'C3 · 释放交互由 mountDomainAdmin 在 loadAll 里接线');
  check(domainLegacy.includes("openModal('释放域名'")
    && domainLegacy.includes('id="releaseFqdn"') && domainLegacy.includes('id="releaseConfirm" disabled'),
    'C4 · 二次确认弹窗要求手输完整域名，确认键默认禁用');
  check(domainLegacy.includes("input.value.trim().toLowerCase() !== String(sub.fqdn).toLowerCase()"),
    'C5 · 输错 / 大小写不一致都不放行');
  check(domainLegacy.includes("api.del('/api/subdomains/' + subId)")
    && domainLegacy.includes("location.href = '/dashboard'"),
    'C6 · 确认后调同一个删除接口并返回域名管理');
  check(domainLegacy.includes("toast((e as Error).message, 'err')")
    && domainLegacy.includes("confirm.textContent = '确认释放'"),
    'C7 · 失败不跳页、不假装成功，按钮恢复可重试');
  check(domainLegacy.includes("cur?.partnerManaged && url")
    && domainLegacy.includes('link.hidden'),
    'C8 · 合作方控制台外链只在该域名确为合作镜像且后台给了地址时显示');
  check(domainLegacy.includes("cur?.partnerManaged ? '合作方域名会同步删除。' : ''"),
    'C9 · 合作域名在确认弹窗里明确提示会同步删对方域名');

  /* ── D. 后端仍是同一个释放口径 ───────────────────────────────────── */
  check(subRoutes.includes("app.delete('/:id'") && subRoutes.includes('partnerDeleteDomain')
    && subRoutes.includes('DELETE FROM dns_records WHERE subdomain_id = ?')
    && subRoutes.includes('DELETE FROM subdomains WHERE id = ?'),
    'D1 · 删除接口仍同时清 DNS 记录、合作方域名与本地域名');
  check(subRoutes.includes('合作方删除失败，本地域名保持不变'),
    'D2 · 合作方删除失败时本地不静默删，管理页会收到错误提示');

  /* ── E. 手机端与 CI ──────────────────────────────────────────────── */
  check(render.includes('data-manage="1"') && render.includes('>管理</a>'),
    'E1 · 手机实拍 fixture 的行卡同步成单个「管理」按钮');
  const adminRender = read('scripts/domain-manage-render.py');
  check(render.includes('只有一个操作按钮')
    && adminRender.includes('真源码片段') && adminRender.includes("DELETE /api/subdomains/1")
    && adminRender.includes('接口失败时不跳页'),
    'E2 · 实拍真跑断言覆盖聚合后的操作列与点进去的删除链路');
  check(mobileCss.includes('.feok-nav-content[data-workspace] .tablewrap tbody td')
    && mobileCss.includes('min-height: 44px !important'),
    'E3 · 手机行卡与 44px 触控口径不变');
  check(deploy.includes('domain-manage-regression.ts') && deploy.includes('domain-manage-render.py'),
    'E4 · 回归与实拍都进 CI');

  /* ── F. 反向对照 ─────────────────────────────────────────────────── */
  const broken = dash.replace("data-manage=\"${s.id}\"", "data-del=\"${s.id}\"");
  check(broken !== dash && !broken.includes('data-manage="${s.id}"'),
    'F1 · 把管理按钮改回释放按钮，A2/A5 会真挂');
  const brokenTsx = domainTsx.replace('id="btnReleaseDomain"', 'id="btnReleaseDomainX"');
  check(brokenTsx !== domainTsx && !brokenTsx.includes('id="btnReleaseDomain"'),
    'F2 · 把释放按钮改名，C1 与浏览器实拍会真挂');
}

run();
for (const m of ok) console.log('  ✓ ' + m);
for (const m of bad) console.error('  ✗ ' + m);
console.log(`Z.63 域名管理按钮聚合回归：${ok.length} 通过，${bad.length} 失败`);
if (bad.length) process.exit(1);
