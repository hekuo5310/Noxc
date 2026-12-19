/**
 * Z.93 · 自托管等宽字体 + 纯几何点阵纹理（设计仓库适配评估的「零风险」项）
 *
 * 素材来源（均为可自托管的纯静态资产，零外链、零 JS）：
 *   · Mona Sans Mono VF —— github/mona-sans，OFL-1.1，可变等宽 woff2（39 KB）。
 *     原文件 fonts/webfonts/variable/MonaSansMonoVF[wght].woff2，原样复制为
 *     public/fonts/MonaSansMonoVF.woff2；只作用于 ASCII 数字 / 代码位，
 *     中文仍由既有字体链兜底，不碰 Inter + Noto Sans SC 主字体。
 *   · 点阵思路取自 megh-bari/pattern-craft（MIT）的 grid/dot 几何图案，
 *     这里用内联 SVG 圆点重写：纯几何、零渐变、零玻璃、零投影，
 *     颜色继承 currentColor，本站零颜色字面量；只铺在控制台终端面板。
 *
 * 与既有契约：用注入而非 import，main.tsx 仍是 5 层样式、形态层最后加载。
 * 删掉这一段即可整体回滚，页面功能不受影响。
 */
export const selfHostFontCss = String.raw`
@font-face {
  font-family: "Noxc Mono";
  src: url("/fonts/MonaSansMonoVF.woff2") format("woff2-variations");
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}
html[data-page="api-console"] .ak-keyval,
html[data-page="api-console"] .ak-num,
html[data-page="api-console"] .ak-term,
html[data-page="api-console"] .ak-ep code,
html[data-page="api-console"] .ak-mono {
  font-family: "Noxc Mono", var(--zx-mono, ui-monospace, monospace) !important;
  font-variant-ligatures: none;
}
html[data-page="api-console"] .ak-term {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 18 18'%3E%3Ccircle cx='2' cy='2' r='1' fill='currentColor' opacity='.14'/%3E%3C/svg%3E");
  background-size: 18px 18px;
}
@media (prefers-reduced-motion: reduce) {
  html[data-page="api-console"] .ak-term { background-image: none; }
}
`;
