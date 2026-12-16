/**
 * 首页 Hero 排版皮肤（Z.55 / Z.56 收口，参考 lezi-fun/feok-sub 的 web-next 首页）
 *
 * 参考前端 `app/globals.css` 的 `.hero-grid` 双栏、`.search-frame` 四列网格、
 * `.hero-visual` 预览、`.capabilities` 数据带与移动端按钮换行。
 *
 * 沿用既有做法：同源字符串注入 <style>，**不新增 CSS import** ——
 * health-check 锁死「样式入口恰好 5 层、形态层最后加载」，契约一字不动。
 *
 * Z.56：首版只叠了一层，被旧 store 皮肤的 `html body.page-home.page-store`
 * 玻璃卡片 / `html body.page-store .rv-ask` 竖排 / 云壁纸压过去，两套样式打架。
 * 现在全部改用 `html.page-store body.page-home.page-store` 前缀（特异性不低于
 * 旧规则 + 注入在后），并把冲突属性逐条反向写清，不靠猜顺序。
 *
 * 只借排版关系，不抄配色与资产：
 *   - 色值全部走 --zx-* 令牌 / color-mix，零十六进制字面量，明暗主题自动跟随；
 *   - 星球地平线是纯 CSS 渐变，不引入对方的 planet-horizon 品牌图片；
 *   - 旧 id / data-* / class 一个不改，仅新增 .feok-* 元素。
 * 删掉 main.tsx 里的注入段即可整体回滚。
 */
export const feokHeroCss = String.raw`
/* ── Z.56 · 先把整页底收干净：云壁纸 / 点阵 / 玻璃残影全部清掉 ─── */
html.page-store, html.page-store body.page-home.page-store,
html.page-store body.page-home.page-store .st-page,
html.page-store body.page-home.page-store .rv-main {
  background-image: none !important;
}
html.page-store body.page-home.page-store { background-color: var(--zx-paper) !important; }
html.page-store body.page-home.page-store #bg,
html.page-store body.page-home.page-store #bg canvas,
html.page-store body.page-home.page-store #bg::before,
html.page-store body.page-home.page-store #bg::after,
html.page-store body.page-home.page-store .rv-hero.cloud-bg::before,
html.page-store body.page-home.page-store .rv-hero.cloud-bg::after {
  display: none !important;
  background-image: none !important;
}
html.page-store body.page-home.page-store .rv-hero {
  background: transparent !important;
  background-image: none !important;
  min-height: 0 !important;
}
/* 顶栏：白底细线，不再浮在云上 */
html.page-store body.page-home.page-store .rv-head {
  background: var(--zx-paper) !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}
html.page-store body.page-home.page-store .site-announcement {
  background: var(--zx-paper-2) !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}

/* ── Hero 双栏：左文案 + 查询框，右预览 ─────────────────────────── */
html.page-store body.page-home.page-store .yn-hero-grid {
  display: grid !important;
  grid-template-columns: minmax(0, 1.02fr) minmax(0, 1fr) !important;
  grid-template-areas: "copy visual" "panel visual" !important;
  align-items: start !important;
  gap: clamp(12px, 1.8vw, 22px) clamp(30px, 4.5vw, 64px) !important;
  padding-block: clamp(34px, 4vw, 64px) clamp(28px, 3vw, 48px) !important;
}
html.page-store body.page-home.page-store .yn-hero-copy { grid-area: copy !important; }
html.page-store body.page-home.page-store .yn-hero-panel { grid-area: panel !important; min-width: 0 !important; }
html.page-store body.page-home.page-store .feok-visual { grid-area: visual !important; align-self: stretch !important; }

/* 左列：撤掉旧玻璃卡片，恢复干净纯文字（Z.56 关键收口） */
html.page-store body.page-home.page-store .yn-hero-copy {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  border: 0 !important;
  border-radius: 0 !important;
  padding: 0 !important;
  box-shadow: none !important;
}
html.page-store body.page-home.page-store .yn-hero-copy .yn-title:lang(zh) {
  line-height: 1.2 !important;
  letter-spacing: -.042em !important;
  font-size: clamp(2rem, 4vw, 3.5rem) !important;
}
html.page-store body.page-home.page-store .yn-hero-copy .st-lede { max-width: 48ch !important; margin-top: 12px !important; }
html.page-store body.page-home.page-store .yn-hero-copy .st-tagline { margin-top: 8px !important; }
html.page-store body.page-home.page-store .yn-hero-copy .rv-actions { margin-top: 16px !important; }
html.page-store body.page-home.page-store .yn-hero-copy .rv-stats { margin-top: 18px !important; gap: 16px !important; }
html.page-store body.page-home.page-store .feok-price-line {
  display: inline-flex !important; align-items: baseline !important; gap: 8px !important;
  margin-top: 12px !important; color: var(--zx-body) !important; font-size: .86rem !important;
}
html.page-store body.page-home.page-store .feok-price {
  font: 600 1.12rem/1 var(--zx-mono, ui-monospace, monospace) !important;
  color: var(--zx-blue) !important;
}

/* 查询卡：连外层带内框一起撤掉，只留一行 search-frame */
html.page-store body.page-home.page-store .yn-hero-panel .yn-panel {
  display: block !important;
  padding: 0 !important; margin: 0 !important;
  border: 0 !important; border-radius: 0 !important;
  background: transparent !important; background-image: none !important;
  box-shadow: none !important; max-width: none !important;
  -webkit-backdrop-filter: none !important; backdrop-filter: none !important;
}
html.page-store body.page-home.page-store .yn-hero-panel .yn-panel::before,
html.page-store body.page-home.page-store .yn-hero-panel .yn-panel::after { display: none !important; }
/* 冗余的标题 / 示例条 / 分隔线 / 说明整组隐藏，不再出现第二份预览域名 */
html.page-store body.page-home.page-store .yn-hero-panel .st-finder-title,
html.page-store body.page-home.page-store .yn-hero-panel .st-finder-sub,
html.page-store body.page-home.page-store .yn-hero-panel .yn-sample,
html.page-store body.page-home.page-store .yn-hero-panel .yn-sample-hint,
html.page-store body.page-home.page-store .yn-hero-panel .yn-rule,
html.page-store body.page-home.page-store .yn-hero-panel .yn-panel-label,
html.page-store body.page-home.page-store .yn-hero-panel .yn-panel-foot {
  display: none !important;
}
/* [hidden] 兜底：旧皮肤大量 display:flex !important，光靠属性压不住 */
html.page-store body.page-home.page-store .yn-hero-panel [hidden] { display: none !important; }

/* search-frame：放大镜 / 输入框 / 后缀 / 按钮 四列一体 + focus-within 光环 */
html.page-store body.page-home.page-store .rv-ask {
  display: grid !important;
  grid-template-columns: auto minmax(0, 1fr) auto auto !important;
  align-items: stretch !important;
  gap: 0 !important;
  min-height: 62px !important;
  width: 100% !important; max-width: none !important;
  padding: 6px !important;
  border: 1px solid var(--zx-hair) !important;
  border-radius: 15px !important;
  background: var(--zx-paper) !important;
  background-image: none !important;
  box-shadow: none !important;
}
html.page-store body.page-home.page-store .rv-ask:focus-within {
  border-color: var(--zx-blue) !important;
  box-shadow: 0 0 0 3px var(--zx-blue-a16) !important;
}
html.page-store body.page-home.page-store .rv-ask-ico {
  display: inline-flex !important; align-items: center !important;
  align-self: center !important; margin-inline: 10px !important;
  color: var(--zx-muted) !important;
  font-family: var(--zx-mono, ui-monospace, monospace) !important;
}
html.page-store body.page-home.page-store .rv-ask #qName {
  min-width: 0 !important; width: 100% !important;
  padding-inline: 0 6px !important;
  border: 0 !important; background: transparent !important; border-radius: 0 !important;
  font-family: var(--zx-mono, ui-monospace, monospace) !important;
  font-size: 1rem !important; color: var(--zx-ink) !important;
  box-shadow: none !important;
}
html.page-store body.page-home.page-store .rv-ask #qName:focus { outline: none !important; }
html.page-store body.page-home.page-store .rv-ask #qName::placeholder { color: var(--zx-muted) !important; }
html.page-store body.page-home.page-store .rv-root-wrap {
  display: flex !important; align-items: center !important;
  position: relative !important;
  border-left: 1px solid var(--zx-hair) !important;
  font-family: var(--zx-mono, ui-monospace, monospace) !important; font-size: .81rem !important;
  padding: 0 6px !important;
}
html.page-store body.page-home.page-store .rv-root-wrap #qRoot {
  width: auto !important; max-width: clamp(102px, 13vw, 145px) !important;
  min-width: 0 !important;
  border: 0 !important; background: transparent !important;
  box-shadow: none !important; border-radius: 0 !important; padding: 0 4px !important;
  font: inherit !important; color: var(--zx-ink) !important;
}
html.page-store body.page-home.page-store .rv-root-wrap .td-ico { display: none !important; }
html.page-store body.page-home.page-store .rv-ask .rv-ask-btn {
  width: auto !important; min-width: 0 !important;
  white-space: nowrap !important; align-self: stretch !important;
  border-radius: 10px !important; padding: .6rem 1rem !important;
  background-image: none !important;
}
html.page-store body.page-home.page-store .yn-try {
  display: flex !important; flex-wrap: wrap !important; align-items: center !important;
  gap: 6px !important; margin-top: 9px !important; color: var(--zx-muted) !important; font-size: .8rem !important;
}
html.page-store body.page-home.page-store .yn-try button {
  display: inline-flex !important; align-items: center !important; gap: 4px !important;
  min-height: 34px !important; padding-inline: 8px !important;
  border: 1px solid var(--zx-hair) !important; border-radius: 7px !important;
  background: transparent !important;
  font: .75rem var(--zx-mono, ui-monospace, monospace) !important;
}
html.page-store body.page-home.page-store .yn-try button:hover { border-color: var(--zx-blue) !important; color: var(--zx-blue) !important; }
html.page-store body.page-home.page-store .zx-results { margin-top: 10px !important; }

/* ── 星球预览：纯 CSS 地平线，零外部图片 / 零十六进制 ────────────── */
html.page-store body.page-home.page-store .feok-visual {
  position: relative !important; isolation: isolate !important; overflow: hidden !important;
  min-height: 360px !important; aspect-ratio: auto !important;
  border: 1px solid var(--zx-hair) !important; border-radius: 24px !important;
  background: var(--zx-ink) !important; color: var(--zx-paper) !important;
  margin: 0 !important;
}
html[data-theme="dark"].page-store body.page-home.page-store .feok-visual {
  background: var(--zx-blue-soft) !important; color: var(--zx-ink) !important;
}
/* 地平线弧光：一枚超大椭圆的顶缘，只露出细亮边 */
html.page-store body.page-home.page-store .feok-visual::before {
  content: "" !important; position: absolute !important; z-index: -1 !important;
  left: -18% !important; right: -18% !important; top: 74% !important; height: 100% !important;
  border-radius: 50% 50% 0 0 / 18% 18% 0 0 !important;
  background: radial-gradient(ellipse at 50% 0%,
    color-mix(in srgb, var(--zx-blue) 72%, var(--zx-paper)) 0%,
    color-mix(in srgb, var(--zx-blue) 30%, transparent) 12%,
    transparent 42%) !important;
  box-shadow: 0 -3px 22px color-mix(in srgb, var(--zx-blue) 48%, transparent) !important;
}
html.page-store body.page-home.page-store .feok-visual::after {
  content: "" !important; position: absolute !important; z-index: -1 !important; inset: 0 0 26% !important;
  background-image:
    radial-gradient(circle, color-mix(in srgb, var(--zx-paper) 55%, transparent) 1px, transparent 1.4px),
    radial-gradient(circle, color-mix(in srgb, var(--zx-paper) 32%, transparent) 1px, transparent 1.4px) !important;
  background-size: 97px 83px, 143px 127px !important;
  background-position: 12px 18px, 64px 47px !important;
  opacity: .5 !important;
}
html.page-store body.page-home.page-store .feok-visual figcaption {
  position: relative !important; z-index: 1 !important;
  padding: clamp(22px, 3vw, 38px) !important; padding-top: clamp(30px, 5vw, 56px) !important;
  font-size: .82rem !important; opacity: .9 !important; margin: 0 !important;
}
html.page-store body.page-home.page-store .feok-visual figcaption p { margin-bottom: 9px !important; }
html.page-store body.page-home.page-store .feok-preview {
  display: inline-flex !important; align-items: center !important; gap: 12px !important;
  max-width: 100% !important; min-height: 54px !important; padding: 8px 15px !important;
  border: 1px solid color-mix(in srgb, var(--zx-blue) 46%, transparent) !important;
  border-radius: 12px !important;
  background: color-mix(in srgb, var(--zx-ink) 76%, transparent) !important;
  color: inherit !important;
  font: clamp(.8rem, 1.6vw, 1.2rem)/1.2 var(--zx-mono, ui-monospace, monospace) !important;
  text-align: left !important;
}
html[data-theme="dark"].page-store body.page-home.page-store .feok-preview {
  background: color-mix(in srgb, var(--zx-paper-2) 82%, transparent) !important;
}
html.page-store body.page-home.page-store .feok-preview span { min-width: 0 !important; overflow-wrap: anywhere !important; }
html.page-store body.page-home.page-store .feok-preview em { color: var(--zx-blue) !important; font-style: normal !important; }
html.page-store body.page-home.page-store .feok-preview .feok-arrow { flex: none !important; }
html.page-store body.page-home.page-store .feok-preview:hover { border-color: var(--zx-blue) !important; }

/* ── capabilities：四张特性条收成横向数据带 ──────────────────────── */
html.page-store body.page-home.page-store .zx-facts {
  display: flex !important; flex-wrap: wrap !important; align-items: center !important;
  gap: 10px 27px !important;
  border-block: 1px solid var(--zx-hair) !important;
  background: var(--zx-paper-2) !important;
  padding-block: 21px !important;
}
html.page-store body.page-home.page-store .zx-fact {
  display: inline-flex !important; align-items: baseline !important; gap: 8px !important;
  border: 0 !important; background: transparent !important; box-shadow: none !important;
  padding: 0 !important; color: var(--zx-body) !important; font-size: .88rem !important;
}
html.page-store body.page-home.page-store .zx-fact-v {
  font-family: var(--zx-mono, ui-monospace, monospace) !important;
  color: var(--zx-ink) !important; font-weight: 600 !important;
}

/* ── 响应式：960 单栏 / 640 按钮落第二行 ─────────────────────────── */
@media (max-width: 960px) {
  html.page-store body.page-home.page-store .yn-hero-grid {
    grid-template-columns: minmax(0, 1fr) !important;
    grid-template-areas: "copy" "visual" "panel" !important;
  }
  html.page-store body.page-home.page-store .feok-visual { min-height: 260px !important; }
}
@media (max-width: 640px) {
  html.page-store body.page-home.page-store .rv-ask { grid-template-columns: auto minmax(0, 1fr) auto !important; }
  html.page-store body.page-home.page-store .rv-ask .rv-ask-btn { grid-column: 1 / -1 !important; margin-top: 4px !important; }
  html.page-store body.page-home.page-store .feok-visual { min-height: 200px !important; border-radius: 17px !important; }
  html.page-store body.page-home.page-store .feok-visual figcaption { padding: 22px !important; padding-top: 26px !important; }
  html.page-store body.page-home.page-store .feok-preview { min-height: 45px !important; }
  html.page-store body.page-home.page-store .zx-facts { gap: 7px 16px !important; }
}
`;
