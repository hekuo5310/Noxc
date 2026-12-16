/**
 * 前端动效与交互精细层（Z.54，参考 lezi-fun/feok-sub 的 web-next/app/motion.css）
 *
 * 参考前端把动效从全局样式里单独拆成 motion.css：只在导航提交时进场、
 * hover 只给真指针设备、移动端 focus 强制 16px 防 iOS 缩放、reduced-motion
 * 全量降级、内容卡片错峰入场。本站 health-check 锁死「样式入口恰好 5 层」，
 * 所以这里沿用液态玻璃的同款做法：同源字符串注入 <style>，不新增 CSS import，
 * 5 层加载顺序与「形态层最后」的契约一字不动。
 *
 * 本站动效默认关闭（main.tsx 给 html 标 data-motion="paused"），形态层里
 * html[data-motion="paused"] * 的 animation:none !important 优先级更高；
 * 这里再用 :not([data-motion="paused"]) 显式收口，双保险，不需要用户做任何设置。
 * 只有用户在首页点「恢复动效」、且系统未要求减少动效时，进场动画才生效。
 */
export const frontendMotionCss = String.raw`
/* ── Z.54 · 交互基线（与动效开关无关，始终生效） ───────────────────── */
:root { --ease-out: cubic-bezier(.19,.8,.24,1); }
html { scroll-padding-top: 80px; }
:where(a, button, input, select, summary) { -webkit-tap-highlight-color: transparent; }
:where(button, a, summary) { touch-action: manipulation; }
:where(.card, .form-stack, .page-root) :is(input, select, textarea):focus-visible {
  outline: 2px solid color-mix(in srgb, var(--accent, #2563eb) 68%, transparent);
  outline-offset: 2px;
}
@media (max-width: 640px) {
  /* iOS Safari 在 focus 时字号 <16px 会自动放大整页，表单编辑时最明显 */
  :where(.card, .form-stack, .page-root) :where(input:not([type="checkbox"],[type="radio"]), select, textarea):focus {
    font-size: 16px;
  }
}

/* ── 导航级进场：只在 pathname 变化时挂 data-route-arrive ───────────── */
@media (prefers-reduced-motion: no-preference) {
  html:not([data-motion="paused"])[data-route-arrive] .page-root .card,
  html:not([data-motion="paused"])[data-route-arrive] .page-root .panel,
  html:not([data-motion="paused"])[data-route-arrive] .page-root .stat-card {
    animation: noxc-content-in .3s var(--ease-out) backwards;
  }
  html:not([data-motion="paused"])[data-route-arrive] .page-root :is(.grid,.stat-grid,.cards) > :nth-child(2) {
    animation-delay: 45ms;
  }
  html:not([data-motion="paused"])[data-route-arrive] .page-root :is(.grid,.stat-grid,.cards) > :nth-child(3) {
    animation-delay: 90ms;
  }
  @keyframes noxc-content-in {
    from { opacity: 0; translate: 0 8px; }
    to { opacity: 1; translate: 0 0; }
  }
}
@media (prefers-reduced-motion: reduce) {
  html[data-route-arrive] .page-root :is(.card,.panel,.stat-card) { animation: none !important; }
}
`;
