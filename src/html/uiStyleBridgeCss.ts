/**
 * Z.95 · 外观风格桥接层（修「个人资料 → 外观风格点了没效果」）
 *
 * 根因：Z.77 的五套风格（柔和 / 深邃 / 石墨 / 极地 / 摩卡）定义在
 * glisseSkinCss §16，靠 html[data-theme-style] 覆盖 --fur-*；但 Z.87 的
 * PFS 门户皮肤层**最后注入**，用 @layer noxc-pfs-portal + !important 把
 * --fur-* / --m3-* 全部重映射到 --pfs-*，而且组件规则直接读 --pfs-*。
 * 于是无论 data-theme-style 切到哪套，最终渲染的都是同一套纯黑 Vercel 口径。
 *
 * 修法（不推翻任何既有层、不动 5 层样式契约）：在 PFS 层之后再注入这一层，
 * 按 data-theme-style 覆盖 --pfs-* 令牌。级联上是 unlayered normal 声明，
 * 优先于 @layer 里的 normal 声明；而 @layer 里那些 !important 的
 * --fur-*: var(--pfs-xxx) 别名与 background: var(--pfs-background) 会在
 * 运行时解析到这里的**新值**，所以组件、卡片、按钮、顶栏一起跟着变。
 *
 * 默认 soft 不写任何覆盖 = 保持线上 Z.87 口径（纯黑 / #141414 / 白主按钮），
 * 既有实拍与巡检零回退。配色沿用 Z.77 §16 的五套值，一一映射到 PFS 语义。
 * 形状（980px 窄容器 / 8px 圆角 / 32px 按钮）与 BUG-GUARD 三条硬约束一字不动。
 */
export const uiStyleBridgeCss = String.raw`
/* 外观风格 → PFS 令牌。只改颜色令牌，不改任何布局 / 形状 / 尺寸规则。 */
html[data-theme-style="deep"],
html[data-theme-style="deep"] body {
  --pfs-background: #06080b;
  --pfs-foreground: #f4f6fa;
  --pfs-card: #0f1218;
  --pfs-card-foreground: #f4f6fa;
  --pfs-popover: #181c24;
  --pfs-secondary: #1f242e;
  --pfs-muted: #1c212a;
  --pfs-muted-foreground: #a7b0bf;
  --pfs-border: #1c212a;
  --pfs-input: #2b3340;
  --pfs-primary: #8fb8ff;
  --pfs-primary-foreground: #061226;
  --pfs-destructive: #e5484d;
}
html[data-theme-style="graphite"],
html[data-theme-style="graphite"] body {
  --pfs-background: #23262c;
  --pfs-foreground: #f0f2f5;
  --pfs-card: #2f333b;
  --pfs-card-foreground: #f0f2f5;
  --pfs-popover: #3a3f49;
  --pfs-secondary: #444a56;
  --pfs-muted: #414752;
  --pfs-muted-foreground: #b8bec9;
  --pfs-border: #414752;
  --pfs-input: #525a68;
  --pfs-primary: #a6c8ff;
  --pfs-primary-foreground: #0a1a33;
  --pfs-destructive: #e5484d;
}
html[data-theme-style="nord"],
html[data-theme-style="nord"] body {
  --pfs-background: #2e3440;
  --pfs-foreground: #eceff4;
  --pfs-card: #3b4252;
  --pfs-card-foreground: #eceff4;
  --pfs-popover: #434c5e;
  --pfs-secondary: #4c566a;
  --pfs-muted: #434c5e;
  --pfs-muted-foreground: #d8dee9;
  --pfs-border: #434c5e;
  --pfs-input: #4c566a;
  --pfs-primary: #88c0d0;
  --pfs-primary-foreground: #10222a;
  --pfs-destructive: #bf616a;
}
html[data-theme-style="mocha"],
html[data-theme-style="mocha"] body {
  --pfs-background: #181825;
  --pfs-foreground: #cdd6f4;
  --pfs-card: #1e1e2e;
  --pfs-card-foreground: #cdd6f4;
  --pfs-popover: #2a2a3c;
  --pfs-secondary: #313244;
  --pfs-muted: #313244;
  --pfs-muted-foreground: #a6adc8;
  --pfs-border: #313244;
  --pfs-input: #45475a;
  --pfs-primary: #89b4fa;
  --pfs-primary-foreground: #111527;
  --pfs-destructive: #f38ba8;
}

@layer noxc-pfs-portal {
/* PFS 层把 sticky 顶栏写死成半透明黑：跟着风格换成同系半透明，
   否则石墨 / 极地这种亮底风格上会顶着一条黑带。important 声明的层顺序反转，
   unlayered important **压不过** @layer 里的 important，所以这几条必须写进
   同名 @layer noxc-pfs-portal（同层内后注入 + 更高特异性即可胜出）。 */
html[data-theme-style="deep"] body .topbar,
html[data-theme-style="deep"] body .mobile-bar,
html[data-theme-style="deep"] body header.site-nav {
  background: rgba(6,8,11,.90) !important;
}
html[data-theme-style="graphite"] body .topbar,
html[data-theme-style="graphite"] body .mobile-bar,
html[data-theme-style="graphite"] body header.site-nav {
  background: rgba(35,38,44,.92) !important;
}
html[data-theme-style="nord"] body .topbar,
html[data-theme-style="nord"] body .mobile-bar,
html[data-theme-style="nord"] body header.site-nav {
  background: rgba(46,52,64,.92) !important;
}
html[data-theme-style="mocha"] body .topbar,
html[data-theme-style="mocha"] body .mobile-bar,
html[data-theme-style="mocha"] body header.site-nav {
  background: rgba(24,24,37,.92) !important;
}

/* 选择卡本身：PFS 层的 html body button 通用规则会把五张卡全刷成
   --pfs-primary（亮蓝/白底），文字压成低对比，切到彩色风格后尤其看不清。
   这里收回「卡面 = 卡片色、文字 = 前景色」，让选择卡也跟着风格变且始终可读。 */
html body button.ui-style-opt {
  background-color: var(--pfs-card) !important;
  color: var(--pfs-foreground) !important;
  box-shadow: none !important;
}
html body button.ui-style-opt .us-name,
html body button.ui-style-opt .us-desc {
  color: var(--pfs-foreground) !important;
  opacity: 1 !important;
}
html body button.ui-style-opt .us-desc { color: var(--pfs-muted-foreground) !important; }
/* 选择卡预览块的颜色由 React 内联 style 给定，不随令牌漂移；
   这里只保证选中态描边能跟着风格的 primary 走。 */
html[data-theme-style] body .ui-style-opt.on {
  border-color: var(--pfs-primary) !important;
}

}
`;
