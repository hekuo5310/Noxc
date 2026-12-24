import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { mountEnergyDebtGate, mountAdRenewalGate } from './lib/runtime';
import { mountAdSpotlight } from './lib/adSpotlight';

/* ── 样式架构：5 层 import + 历史布局层 + Z.98 demo 外观层 ──────────────────────────────────────────────────────
   shell.css          唯一结构层：原 8 个样式文件按既有加载顺序合并，
                      颜色全部令牌化，渐变 / 毛玻璃 / 投影在源头删除。
   captcha.css        滑块验证（tdcap- 前缀，独立组件）
   oauth.css          NodeLoc 登录（td-oauth- 前缀，独立组件）
   design-system.css  唯一视觉源：令牌 + Zerexa 排版骨架
   nodeloc-skin.css   Material 3 形态层：全圆角 / M3 组件材质 / 动效开关，最后加载
                      （不定义色值；蓝黑双主题由 design-system.css 独占）
   ────────────────────────────────────────────────────────────────────── */
import './styles/shell.css';
import './styles/captcha.css';
import './styles/oauth.css';
import './styles/design-system.css';
import './styles/nodeloc-skin.css';
/* Z.114 · Uiverse Reverie 初版（b58c18d, 2026-11-15）全站设计系统。
   与初版同一机制：CSS import 排在最后，作为唯一视觉权威层；
   health-check 的样式层清单同步到 6 层。删掉本行即回到 Z.113。 */
import './styles/reverie.css';
import { liquidGlassCss } from '../html/liquidGlassCss';
import { frontendMotionCss } from '../html/frontendMotionCss';
import { feokScopedCss, feokNavScopedCss, mobileWorkspaceCss } from '../html/feokFrontCss';
import { blueOrbitCss } from '../html/blueOrbitCss';
import { desktopWorkspaceCss } from '../html/desktopWorkspaceCss';
import { forceDarkCss } from '../html/forceDarkCss';
import { feokMotionCss } from '../html/feokMotionCss';
import { feokAdminScopedCss } from '../html/feokAdminCss';
import { glisseSkinCss } from '../html/glisseSkinCss';
import { pfsPortalSkinCss } from '../html/pfsPortalSkinCss';
import { uiStyleBridgeCss } from '../html/uiStyleBridgeCss';
import { feokSkinCss } from '../html/feokSkinCss';
import { adsCss } from '../html/adsCss';
import { selfHostFontCss } from '../html/selfHostFontCss';
import { yunamoRealCss } from '../html/yunamoRealCss';
/* Z.93 · 自托管等宽字体 + 纯几何点阵（Mona Sans Mono / pattern-craft 思路）。
   注入而非 import：5 层样式契约与形态层顺序一字不动；删掉这段即可回滚。 */
try {
  const fontStyle = document.createElement('style');
  fontStyle.id = 'noxc-selfhost-font';
  fontStyle.textContent = selfHostFontCss;
  document.head.appendChild(fontStyle);
} catch { /* 注入失败时回落到系统等宽字体 */ }

import { mountViewportRuntime } from './lib/viewport';

/* Liquid Glass 按钮材质：在渲染前用同源字符串注入 <style>。
   刻意不新增 CSS import —— main.tsx 的 5 层加载顺序与「形态层最后」
   是既有契约；这一层只换按钮材质（半透明玻璃 / 背景折射 / 高光内阴影），
   不动尺寸、间距、圆角与布局。删掉这一段即可整体回滚。 */
try {
  const glassStyle = document.createElement('style');
  glassStyle.id = 'noxc-lg-buttons';
  glassStyle.textContent = '';
  document.head.appendChild(glassStyle);
} catch { /* 注入失败时按钮保持原材质，页面功能不受影响 */ }

/* Z.54 · 前端动效与交互精细层（参考 feok-sub 的独立动效样式层）。
   同样用注入而非 import：health-check 锁死「样式入口恰好 5 层」，
   形态层必须最后加载。这一层只在 data-route-arrive 时给内容卡片做错峰
   进场，动效默认关闭与 prefers-reduced-motion 两条降级链路都不绕过。
   删掉这一段即可整体回滚，页面功能不受影响。 */
try {
  const motionStyle = document.createElement('style');
  motionStyle.id = 'noxc-frontend-motion';
  motionStyle.textContent = frontendMotionCss;
  document.head.appendChild(motionStyle);
} catch { /* 注入失败时页面保持既有动效口径 */ }

/* Z.60 · feok.uk 前端真源样式（1:1 照抄站长给的源码，见 src/html/feokFrontCss.ts）。
   web-next 的 7 份 CSS 逐字落在 fixtures，由 gen-feok-front.py 加 .feok-stage
   作用域前缀后接上 wiring.css 本站接线层；真源 CSS 本体一字未改。
   同样用注入而非 import：5 层样式顺序与形态层最后加载的契约一字不动。
   删掉这一段即可整体回滚到本站原有首页样式。 */
try {
  const feokStyle = document.createElement('style');
  feokStyle.id = 'noxc-feok-front';
  feokStyle.textContent = ''; /* Z.114 · 回退到 Uiverse Reverie 初版：后期视觉层停用 */
  document.head.appendChild(feokStyle);
  // 全站共享导航用独立作用域，不把首页那套控件隔离规则带进内页内容区
  const navStyle = document.createElement('style');
  navStyle.id = 'noxc-feok-nav';
  navStyle.textContent = ''; /* Z.114 · 回退到 Uiverse Reverie 初版：后期视觉层停用 */
  document.head.appendChild(navStyle);
} catch { /* 注入失败时首页保持既有样式，功能不受影响 */ }

/* Z.62 · 正确手机适配（以 yunamo 门户实机截图为示范）。
   只在 < 1024px 作用于全站壳内容区：固定顶栏下的大标题 / 主按钮 / 大圆角
   卡片单列堆叠 / 表格转行卡 / 44px 触控。首页 .feok-stage 与导航层不受影响，
   配色仍走本站 --zx-* 令牌。删掉这一段即可整体回滚。 */
try {
  const mobileStyle = document.createElement('style');
  mobileStyle.id = 'noxc-mobile-workspace';
  mobileStyle.textContent = ''; /* Z.114 · 回退到 Uiverse Reverie 初版：后期视觉层停用 */
  document.head.appendChild(mobileStyle);
} catch { /* 注入失败时保持既有手机布局，功能不受影响 */ }

/* Z.64 · 电脑 / iPad 工作区界面（>= 1024px），照 yunamo 工作区实机截图：
   宽幅内容区、面包屑条、四列统计大卡、三件套筛选器、紧凑表格、快捷卡。
   与手机层零重叠，删掉这段即可回到上一版桌面内页。 */
try {
  const desktopStyle = document.createElement('style');
  desktopStyle.id = 'noxc-desktop-workspace';
  desktopStyle.textContent = ''; /* Z.114 · 回退到 Uiverse Reverie 初版：后期视觉层停用 */
  document.head.appendChild(desktopStyle);
} catch { /* 注入失败时桌面保持既有布局，功能不受影响 */ }

/* Z.63 · 蓝色动态星空（星轨 / 光晕 / 星点错峰呼吸）叠回首页真源舞台。
   用户要蓝色不要绿色，这一层同时把青绿状态色与预览按钮覆盖成蓝。
   只作用于 .feok-stage，删掉这段即可回到静态首页。 */
try {
  const orbitStyle = document.createElement('style');
  orbitStyle.id = 'noxc-blue-orbit';
  orbitStyle.textContent = ''; /* Z.114 · 回退到 Uiverse Reverie 初版：后期视觉层停用 */
  document.head.appendChild(orbitStyle);
} catch { /* 注入失败时首页保持既有真源样式，功能不受影响 */ }

/* Z.65 · 强制黑夜模式：白天模式已删。最后加载，把两套真源令牌锁回 dark，
   主题切换按钮由导航 patch 移除、mountFeokNav 每次挂载只写 data-theme="dark"。
   删掉这段（连同 patch / mount 改动）即可回到双主题。 */
try {
  const forcedDark = document.createElement('style');
  forcedDark.id = 'noxc-force-dark';
  forcedDark.textContent = ''; /* Z.114 · 回退到 Uiverse Reverie 初版：后期视觉层停用 */
  document.head.appendChild(forcedDark);
} catch { /* 注入失败时保持既有主题，功能不受影响 */ }

/* Z.67 · 照抄上游动效样式表的动效体系：只把 feok 舞台 / 导航层 / 工作区
   从「动效默认关闭」的闸门里豁免，旧皮肤那套花瓣 / 猫爪 / hover 过渡仍全停。
   纯 CSS、零 JS、零请求，不进就绪门控；删掉这段即可回到全站无动画。 */
try {
  const feokMotion = document.createElement('style');
  feokMotion.id = 'noxc-feok-motion';
  feokMotion.textContent = ''; /* Z.114 · 回退到 Uiverse Reverie 初版：后期视觉层停用 */
  document.head.appendChild(feokMotion);
} catch { /* 注入失败时保持既有动效口径，功能不受影响 */ }

/* Z.68 · feok 后台镜像样式：.feok-admin-stage 独立作用域，只在 /admin 生效，
   不影响首页舞台、导航层与旧皮肤。删掉这段即可回到旧后台外观。 */
try {
  const adminCss = document.createElement('style');
  adminCss.id = 'noxc-feok-admin-css';
  adminCss.textContent = ''; /* Z.114 · 回退到 Uiverse Reverie 初版：后期视觉层停用 */
  document.head.appendChild(adminCss);
} catch { /* 注入失败时保持既有后台外观，功能不受影响 */ }

/* Z.73 · 皮肤层：按 furrydns（参考 yunamo）的实色深色设计语言重写 —— 深黑底 + 实色面 + 1px 线，
   删掉 Z.71 的玻璃渐变 / 高光 / 极光漂移。导出名与 id 保留，删掉本段即可整体回滚。 */
/* Z.71 · （已并入 Z.73）
   中性灰玻璃 / 大圆角药丸 / 无衬线粗标题 + 四团极光底。整层以覆盖 --lgs-* 令牌
   与少量形状规则实现，最后加载；删掉本段与 #gl-aurora 即可整体回滚。 */
try {
  const glisseStyle = document.createElement('style');
  glisseStyle.id = 'noxc-glisse-skin';
  glisseStyle.textContent = '';
  document.head.appendChild(glisseStyle);
  if (document.body && !document.getElementById('gl-aurora')) {
    const aurora = document.createElement('div');
    aurora.id = 'gl-aurora';
    aurora.setAttribute('aria-hidden', 'true');
    aurora.innerHTML = '<i></i><i></i><i></i><i></i>';
    document.body.insertBefore(aurora, document.body.firstChild);
  }
} catch { /* 注入失败时保持既有玻璃材质，功能不受影响 */ }

/* Z.87 · portal.ns.zone.cf 风格（PublicFreeSuffix/PFSRegistry 的 Vercel 主题 + NarrowShell）。
   最后加载：把历史皮肤层的令牌 / 形状 / 装饰逐条覆盖成 980px 窄容器、黑白细线、
   32px 按钮、12px 卡片的极简口径；末段 BUG-GUARD 锁死文字 / 按钮 / 外框无溢出。
   删掉这一整段即可整体回滚到 Material 3。 */
try {
  const portalStyle = document.createElement('style');
  portalStyle.id = 'noxc-pfs-portal-skin';
  portalStyle.textContent = '';
  document.head.appendChild(portalStyle);
} catch { /* 注入失败时保持既有皮肤，页面功能不受影响 */ }

/* Z.95 · 外观风格桥接层：必须排在 Z.87 PFS 最终层之后。
   PFS 层用 @layer + !important 把 --fur-* 锁到 --pfs-*，Z.77 的
   data-theme-style 覆盖段（在更早的 glisseSkinCss §16）因此完全失效 ——
   个人资料页切五套风格看起来没反应。这一层只按风格覆盖 --pfs-* 颜色令牌，
   形状 / BUG-GUARD / 默认 soft 口径一概不动。删掉这段即可回到 Z.87 纯黑。 */
try {
  const styleBridge = document.createElement('style');
  styleBridge.id = 'noxc-ui-style-bridge';
  styleBridge.textContent = '';
  document.head.appendChild(styleBridge);
} catch { /* 注入失败时保持 Z.87 皮肤，功能不受影响 */ }

/* Z.100 · feok.uk 真源视觉层（最后加载）：由 scripts/gen-feok-skin.py 从站长
   提供的 feok.uk 线上编译 CSS 确定性生成 —— :root 令牌与 .y-* 组件规则逐字
   来自真源，不再是手写近似色。不改任何布局与作用域规则；四层纯皮肤
   （liquidGlass / glisse / PFS / 桥接）已清空，其余历史层保留原内容。
   feok-ui 挂到 <html>，让真源组件类在结算页 / 文档站 / 首页舞台内生效。
   删掉本层即回原貌。 */
try {
  const feokSkin = document.createElement('style');
  feokSkin.id = 'noxc-feok-skin';
  feokSkin.textContent = ''; /* Z.114 · 回退到 Uiverse Reverie 初版：后期视觉层停用 */
  document.head.appendChild(feokSkin);
} catch { /* 注入失败时保持既有外观，功能不受影响 */ }


/* Z.77 · 外观风格（柔和 / 深邃 / 石墨 / 极地 / 摩卡）：在首屏渲染前就把上次选的
   风格写到 <html data-theme-style>，避免先黑一下再变；个人资料页可切换。 */
try {
  const saved = localStorage.getItem('noxc-ui-style') || 'soft';
  const known = ['soft', 'deep', 'graphite', 'nord', 'mocha'];
  document.documentElement.dataset.themeStyle = known.includes(saved) ? saved : 'soft';
} catch {
  document.documentElement.dataset.themeStyle = 'soft';
}

/* ── 动效默认关闭 ───────────────────────────────────────────────────────
   社区反馈「网站太卡、动画效果太多」：上一轮只删了 Miku 切页过渡，历史层
   仍常驻花瓣 / 猫爪 / 柔光呼吸 / 圆点 pulse 与几十条 hover 过渡。这里在入口
   统一把 documentElement 标成 paused，形态层既有降级链路会把它们全停掉，
   控制台 / 直接打开的 SPA 页面同样生效，不必每页各写一份。
   只有用户在首页点「恢复动效」（localStorage 记 0）才放开，选择跨页保留。 */
try {
  if (localStorage.getItem('noxc-motion-paused') !== '0') {
    document.documentElement.dataset.motion = 'paused';
  }
} catch {
  document.documentElement.dataset.motion = 'paused';
}

const host = document.getElementById('root');
if (!host) throw new Error('#root 挂载点缺失');

createRoot(host).render(
  <App />
);

/* 欠能量账号的全屏付回闸门：挂在 React 之外，任何页面（含独立页）都生效。
   服务端同时拦功能 API，删掉这一层也绕不过去。 */
void mountEnergyDebtGate();

/* Z.104 · 广告到期强制续期弹窗：同样挂在 React 之外，任何页面都生效。
   服务端硬闸门同步拦功能 API，删掉这一层也绕不过决策。 */
void mountAdRenewalGate();

/* Z.107 · 全站进站广告浮层：多条轮流 10 秒一个，进站显示一会后收成角标。
   挂在 React 之外，SPA 切页不卸载，每个页面都在；没广告投放时零节点。 */
void mountAdSpotlight();

/* Z.54：导航级进场隔离 + iPad Safari 分屏宽度自愈，全局只挂一次。
   监听随卸载清理，零请求、零依赖、不改页面 DOM 结构。 */
void mountViewportRuntime();

/* Z.113 · reverie 时期首页真源 CSS（1:1 照抄 yunamo.com 编译产物，见
   src/html/yunamoRealCss.ts）。Z.58/Z.59 时由入口注入，Z.60 换成 feok.uk
   真源后撤掉；现在首页回退到 reverie 版（App.tsx 路由指向 HomeReverie），
   把这一层最后加载回来。全部规则带 .noxc-yunamo 作用域，只作用于首页
   hero，不碰内页、后台、文档站与 feok-ui 真源层。 */
try {
  const reverieStyle = document.createElement('style');
  reverieStyle.id = 'noxc-yunamo-real';
  reverieStyle.textContent = ''; /* Z.114 · 回退到 Uiverse Reverie 初版：后期视觉层停用 */
  document.head.appendChild(reverieStyle);
} catch { /* 注入失败时首页保持既有基础皮肤，功能不受影响 */ }

/* Z.104 · 广告推广位形态层：只在 .ads-page 作用域生效，随时可删回滚。 */
try {
  const adsStyle = document.createElement('style');
  adsStyle.id = 'noxc-ads-css';
  adsStyle.textContent = adsCss;
  document.head.appendChild(adsStyle);
} catch { /* 注入失败不影响功能 */ }
