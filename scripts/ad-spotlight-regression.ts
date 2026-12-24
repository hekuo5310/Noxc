/**
 * Z.107 · 全站进站广告轮播浮层专项回归
 *
 * 站长口径：「广告可以在每个地方 或者改成进入站点 显示一会广告这样
 *   只要有人投广告 有多个广告以上 轮流 就是10秒一个一个」。
 *
 * A 静态契约（10 秒 / 一轮自动收起 / 会话只弹一次 / React 之外 / 全站）
 * B 数据契约（/api/ads/active 多条、到期过滤、publicAd 字段、链接与 logo 安全）
 * C 安全与降级（esc、SVG、javascript:、续期弹窗让位、reduced motion）
 * D 反向对照
 * 浏览器级轮播真跑在 scripts/ad-spotlight-render.py（esbuild + Chromium 假时钟）。
 */
import fs from 'node:fs';
import { AD_SPOT_INTERVAL_MS, AD_SPOT_AUTO_SHOW_MS } from '../src/app/lib/adSpotlight.js';
import { publicAd, safeLink, safeLogo, AD_PERIOD_MS } from '../src/lib/ads.js';

const read = (p: string) => fs.readFileSync(p, 'utf8');
const ok: string[] = [];
const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));

const lib = read('src/app/lib/adSpotlight.ts');
const main = read('src/app/main.tsx');
const route = read('src/routes/ads.ts');
const runtime = read('src/app/lib/runtime.ts');
const ci = read('.github/workflows/deploy.yml');

/* ── A. 静态契约 ── */
check(AD_SPOT_INTERVAL_MS === 10 * 1000 && /AD_SPOT_INTERVAL_MS = 10 \* 1000/.test(lib),
  'A1 每条广告正好 10 秒');
check(AD_SPOT_AUTO_SHOW_MS === 60 * 1000 &&
  /Math\.min\(state\.items\.length \* AD_SPOT_INTERVAL_MS, AD_SPOT_AUTO_SHOW_MS\)/.test(lib),
  'A2 进站显示「一会」= 轮完一轮自动收起，广告很多时封顶 60 秒');
check(/setInterval\(\(\) => \{[\s\S]{0,200}AD_SPOT_INTERVAL_MS\)/.test(lib) &&
  /state\.idx \+= 1/.test(lib) && /state\.idx = \(\(state\.idx % n\) \+ n\) % n/.test(lib),
  'A3 多条广告轮流且循环回第一条，不是只播一次');
check(/SESSION_KEY/.test(lib) && /sessionStorage\.getItem\(SESSION_KEY\)/.test(lib) &&
  /sessionStorage\.setItem\(SESSION_KEY, '1'\)/.test(lib),
  'A4 一次进站只自动弹一次，主动收起后写会话标记');
check(/document\.body\.appendChild\(el\)/.test(lib) &&
  /document\.body\.appendChild\(m\)/.test(lib),
  'A5 浮层与角标都挂在 body 上（React 之外），SPA 切页不卸载 → 每个地方都在');
/* Z.115：站长「我不要现在的所有元素在」，进站广告浮层不再挂主入口；源码留仓 */
check(!main.includes('void mountAdSpotlight()') && !main.includes("from './lib/adSpotlight'")
  && /export function mountAdSpotlight/.test(lib),
  'A6 · Z.115 主入口不再挂进站广告浮层，源码留仓可一键回滚');
check(/if \(!state\.items\.length \|\| d\?\.enabled === false\) return;/.test(lib) &&
  /fetch\('\/api\/ads\/active'/.test(lib),
  'A7 只有真有人投广告才挂 DOM；0 条 / 后台关掉时零节点');
check(/state\.mini\.dataset\.hidden = '0'/.test(lib) && /m\.addEventListener\('click', \(\) => expand\(false\)\)/.test(lib),
  'A8 收起后角标常驻，点开继续轮播（每个页面都能看广告）');
check(/GATE_ID = 'noxc-ad-renewal-overlay'/.test(lib) &&
  /MutationObserver/.test(lib) && /blocked \? 'hidden' : ''/.test(lib),
  'A9 广告主到期续期弹窗（不可关闭）在场时让位隐藏，消失恢复');
check(/if \(document\.getElementById\(GATE_ID\)\) return;/.test(lib),
  'A10 续期弹窗在场时暂停轮换，不抢二选一的注意力');
check(ci.includes('ad-spotlight-render.py') && ci.includes('ad-spotlight-regression.ts'),
  'A11 CI 真跑静态回归 + Chromium 轮播实拍');
check(!/setTimeout\(\(\) => collapse\(false\), \d+\)/.test(lib),
  'A12 自动收起时长由投放条数算出，不写死一个随便的秒数');
check(/prefers-reduced-motion/.test(lib), 'A13 减弱动效偏好下进度条不做动画');
check(/@media \(max-width:600px\)/.test(lib) && /min-height:28px/.test(lib),
  'A14 手机 390 适配与按钮最小可点尺寸');

/* ── B. 数据契约 ── */
check(/ORDER BY created_at DESC LIMIT 100/.test(route) &&
  /status = 'active' AND expires_at > \? AND decision_pending = 0/.test(route),
  'B1 /api/ads/active 返回多条有效投放，到期与待决策的不出现');
check(/items: \(results \|\| \[\]\)\.map\(\(r: any\) => publicAd\(r as AdRow\)\)/.test(route),
  'B2 展示字段走 publicAd，不下发归属 / 钱包 / 审计信息');
const ad = publicAd({ id: 3, logo_url: '/api/ads/logo/ad-3-c.png', title: '第三家',
  copy: '社区', link: 'https://x.example.com', expires_at: Date.now() + AD_PERIOD_MS } as any);
check('logoUrl' in ad && 'title' in ad && 'copy' in ad && 'link' in ad && !('user_id' in ad),
  'B3 publicAd 恰好给出浮层所需 4 个展示字段');
check(/sweepExpiredAds\(c\.env\)/.test(route) && /await adsEnabled\(c\.env\)/.test(route),
  'B4 拉取时先落到期状态并尊重后台开关');
check(!/fetch\('\/api\/ads\/active'/.test(runtime),
  'B5 首页旧推广位卡不重复发请求（浮层与首页卡共用同一接口，各挂一次）');

/* ── C. 安全与降级 ── */
check(/function safeHref/.test(lib) && /function safeImg/.test(lib) &&
  lib.includes('http') && lib.includes('svg') && /esc\(href\)/.test(lib),
  'C1 前端二次校验 href 与 logo（服务端已挡过一轮）');
check(safeLink('javascript:alert(1)') === '' && safeLink('data:text/html,x') === '' &&
  safeLink('https://x.example.com') === 'https://x.example.com' &&
  safeLink('/ads') === '/ads', 'C2 safeLink 真跑：挡协议注入，放行 http(s) 与站内路径');
check(safeLogo('https://x/a.svg') === '' && safeLogo('/api/ads/logo/ad-1-a.png') !== '',
  'C3 safeLogo 真跑：拒 SVG、放行站内上传路径');
check(/const esc = /.test(lib) && /\$\{esc\(a\.title\)\}/.test(lib) && /\$\{esc\(a\.copy\)\}/.test(lib),
  'C4 标题 / 文案 / 地址全部转义，不注入 HTML');
check(/\.catch\(\(\) => \{ \/\* 接口挂了不破坏任何页面 \*\/ \}\)/.test(lib),
  'C5 接口失败静默降级，不影响任何页面');
check(/resetAdSpotlightForTest/.test(lib), 'C6 提供回归重置入口，不污染生产单例');

/* ── D. 反向对照 ── */
const brokenInterval = lib.replace('AD_SPOT_INTERVAL_MS = 10 * 1000', 'AD_SPOT_INTERVAL_MS = 3 * 1000');
check(brokenInterval !== lib && !/AD_SPOT_INTERVAL_MS = 10 \* 1000/.test(brokenInterval),
  'D1 反向：把 10 秒改掉会被 A1 抓到');
const brokenBody = lib.replace('document.body.appendChild(el)', 'document.getElementById("root").appendChild(el)');
check(brokenBody !== lib && !/document\.body\.appendChild\(el\)/.test(brokenBody),
  'D2 反向：挂回 React 里会被 A5 抓到（切页就丢）');
const brokenEmpty = lib.replace(
  "if (!state.items.length || d?.enabled === false) return;", '/* removed */');
check(brokenEmpty !== lib && !/if \(!state\.items\.length/.test(brokenEmpty),
  'D3 反向：没广告也挂节点会被 A7 抓到');
const brokenRotate = lib.replace('state.idx += 1;', '/* no rotate */');
check(brokenRotate !== lib && !/state\.idx \+= 1/.test(brokenRotate),
  'D4 反向：不轮换会被 A3 抓到');
const brokenGate = lib.replace("const blocked = !!document.getElementById(GATE_ID);", 'const blocked = false;');
check(brokenGate !== lib && !/const blocked = !!document\.getElementById\(GATE_ID\)/.test(brokenGate),
  'D5 反向：不让位续期弹窗会被 A9 抓到');

for (const m of bad) console.log('  ✗ ' + m);
console.log(`Z.107 全站广告轮播回归：${ok.length} 通过，${bad.length} 失败`);
if (bad.length) process.exit(1);
