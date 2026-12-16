/**
 * 业务接线（非视觉改写）：把 feok 前端接回 Noxc 自己的运行时。
 * 每条都显式列出、可逐条核对；视觉类名与真源结构一律原样保留。
 */
export const FEOK_FRONT_PATCH: Array<{ from: RegExp; to: string; why: string }> = [
  { from: /乐子Domain/g, to: 'Noxc', why: '品牌名本站化（其余文案照抄源码）' },
  { from: /\.feok\.uk/g, to: '.noxc.uk', why: '示例与预览后缀换成本站主推后缀' },
  { from: /id="home-domain"/g, to: 'id="qName"', why: 'label for 与 mountHome 的 #qName 对齐' },
  { from: /for="home-domain"/g, to: 'for="qName"', why: 'label 跟随 input id' },
  { from: /https:\/\/github\.com\/lezi-fun\/feok-sub/g, to: 'https://github.com/wcvjk8tnz8-create/Noxc', why: '仓库外链换成本站仓库' },
  { from: /support@lezi\.chat/g, to: 'https://t.me/+cTDEQy_0HqcxZDVl', why: '联系入口换成本站 Telegram 群' },
  { from: /href="\/pages\/documentation"/g, to: 'href="/docs"', why: '文档入口接本站 /docs' },
  { from: /(<ul class="container">[\s\S]*?<\/ul>)/g,
    to: '$1\n<div class="noxc-extras" id="siteStats" aria-label="站点数据"><div class="noxc-price-line"><b id="feokPrice">10 NL</b> / 个 · NodeLoc 能量支付</div></div>',
    why: '本站价格行接在真源 capabilities 之后，值由 /api/config 的 nlFlatPrice 覆盖' },
];

/** 应用接线后返回可直接注入的前端 HTML；原文常量本身永不改写。 */
export function buildFeokFront(): string {
  let html = feokFrontHtml;
  for (const p of FEOK_FRONT_PATCH) html = html.replace(p.from, p.to);
  return html;
}
