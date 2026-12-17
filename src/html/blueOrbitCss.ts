/**
 * Z.63 / Z.64 / Z.66 · 蓝色动态星空 · 独立注入层（可整体回滚）
 *
 * 站长实拍反馈：「你的那个星空去哪了？而且我要是蓝色的，不是绿色」，
 * 之后又补一句「至于首页 你的星光要放在背景啊」。Z.60 换 feok 真源后，
 * 首页首屏只剩一张静态 planet-horizon 大图，之前 yunamo 那套星轨 / 光晕 /
 * 错峰呼吸的动效层被撤掉了；Z.63 曾把它叠在 .home-hero 内部，结果像一层
 * 贴在内容上的贴纸，而不是背景。这轮把星空**下沉到整页背景**：
 *   · .feok-stage::before / ::after 固定铺满视口，蓝色光晕 + 星点阵 +
 *     地平线弧光，四层错峰呼吸 / 漂浮，永远在所有内容之下
 *   · 星轨 SVG 同样固定铺满视口，不再被 hero-visual 裁切
 *   · 首屏面板 / 数据带 / 特性卡改半透明，让背景星空透出来
 *   · 手机端把巨大竖长图框限高 200px，星空铺满首屏
 *   · 所有青绿残留（--positive / .hero-visual button）覆盖成蓝色令牌
 *
 * Z.66：站长长按预览卡「储存至相片」存出来仍是青绿星球图，且预览框在 iPad
 * 上被压成一个空深蓝框。这轮把 public/brand + public/img 两份
 * planet-horizon-2880x1800.jpg 直接转成蓝色（色相 166° → 214°，白色星点保留），
 * 并撤掉预览卡的 blur / .48 透明度，让蓝色地平线弧光真正露出来。
 * 文件名不变，长按保存、真源 fixture、两份引用全部自动对齐。
 *
 * 只作用于 .feok-stage（首页真源舞台），不碰导航层、内页工作区与本站
 * 5 层 CSS 顺序。删掉 main.tsx 的注入段即可回到静态首页。
 */
export const blueOrbitCss = String.raw`

/* ── 蓝色口径：把真源里的青绿状态色 / 预览按钮统一成蓝 ─────────────── */
.feok-stage {
  --positive: #83b5ff;
  --orbit-blue: #7ab8ff;
  --orbit-blue-soft: #83b5ff;
  --orbit-deep: #0a1730;
}
html body .feok-stage .hero-visual button {
  border: 1px solid #4a6ea8 !important;
  background: #0d1a33ed !important;
  color: #eaf2ff !important;
}
html body .feok-stage .hero-visual button em { color: var(--orbit-blue) !important; }
/* 真源 capabilities / kicker 的青绿小圆点同样归蓝 */
html body .feok-stage .capabilities .positive,
html body .feok-stage .status.positive { color: var(--orbit-blue) !important; }

/* ── 星空是背景：舞台本身透明，两层伪元素固定铺满视口且沉到内容之下 ── */
html body .feok-stage {
  position: relative;
  z-index: 0;
  background: transparent !important;
  background-color: transparent !important;
}
.feok-stage::before,
.feok-stage::after {
  content: '';
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
}
/* 光晕层：蓝色地平线弧光 + 呼吸 */
.feok-stage::before {
  background:
    radial-gradient(ellipse 120% 3px at 52% 88%, rgba(122, 184, 255, .75), transparent 72%),
    radial-gradient(ellipse 105% 40% at 52% 106%, rgba(90, 150, 245, .30), transparent 70%),
    radial-gradient(ellipse 68% 46% at 78% 92%, rgba(122, 184, 255, .20), transparent 68%),
    radial-gradient(ellipse 54% 40% at 18% 8%, rgba(131, 181, 255, .10), transparent 72%);
  animation: orbitHalo 9s ease-in-out infinite alternate;
}
/* 星点层：闪烁 + 缓慢漂浮 */
.feok-stage::after {
  background-image:
    radial-gradient(1.5px 1.5px at 12% 22%, rgba(190, 220, 255, .95), transparent 100%),
    radial-gradient(1.5px 1.5px at 27% 61%, rgba(122, 184, 255, .8), transparent 100%),
    radial-gradient(2px 2px at 41% 14%, rgba(230, 242, 255, .9), transparent 100%),
    radial-gradient(1.5px 1.5px at 58% 78%, rgba(122, 184, 255, .75), transparent 100%),
    radial-gradient(2px 2px at 71% 33%, rgba(190, 220, 255, .85), transparent 100%),
    radial-gradient(1.5px 1.5px at 84% 55%, rgba(230, 242, 255, .9), transparent 100%),
    radial-gradient(1.5px 1.5px at 93% 17%, rgba(122, 184, 255, .7), transparent 100%),
    radial-gradient(1.5px 1.5px at 6% 84%, rgba(190, 220, 255, .8), transparent 100%),
    radial-gradient(circle at 1px 1px, rgba(131, 181, 255, .22) 1px, transparent 1.6px);
  background-size: auto, auto, auto, auto, auto, auto, auto, auto, 46px 46px;
  opacity: .9;
  animation: orbitDrift 36s linear infinite alternate, orbitTwinkle 6s ease-in-out infinite;
}
@keyframes orbitHalo {
  0%   { opacity: .7; transform: scale(1) translateY(0); }
  100% { opacity: 1;  transform: scale(1.14) translateY(-1.5%); }
}
@keyframes orbitDrift {
  0%   { transform: translate3d(0, 0, 0); }
  100% { transform: translate3d(-2.5%, -1.5%, 0); }
}
@keyframes orbitTwinkle {
  0%, 100% { opacity: .62; }
  50%      { opacity: 1; }
}
/* 星轨信号点：固定铺满视口，与光晕 / 星点同属背景层 */
.feok-stage .noxc-orbit-track {
  position: fixed !important;
  inset: 0 !important;
  z-index: -1 !important;
  width: 100vw !important;
  height: 100vh !important;
  pointer-events: none;
  overflow: visible;
  animation: orbitDrift 28s linear infinite alternate-reverse;
}
.feok-stage .noxc-orbit-track path {
  fill: none;
  stroke: rgba(122, 184, 255, .42);
  stroke-width: 1.1;
}
.feok-stage .noxc-orbit-track circle {
  fill: #cfe4ff;
  filter: drop-shadow(0 0 5px rgba(122, 184, 255, .9));
  animation: orbitPulse 3.2s ease-in-out infinite;
}
.feok-stage .noxc-orbit-track circle:nth-of-type(2) { animation-delay: -1.1s; }
.feok-stage .noxc-orbit-track circle:nth-of-type(3) { animation-delay: -2.2s; }
@keyframes orbitPulse {
  0%, 100% { opacity: .35; r: 1.6; }
  50%      { opacity: 1; r: 2.4; }
}

/* ── 内容浮在背景上：首屏面板半透明，星空能透出来 ─────────────────── */
.feok-stage .home-hero { background: transparent !important; }
.feok-stage .capabilities { background: rgba(8, 11, 20, .55) !important; }
.feok-stage .home-features .panel,
.feok-stage .noxc-extras .noxc-results .feedback { background: rgba(14, 20, 35, .72) !important; }
/* Z.66：预览卡里的蓝色星球图必须看得见。之前叠了深蓝底 + blur + .48 透明度，
   在 iPad 上就成了「一个空的深蓝圆角框」；长按存下来的还是青绿原图。
   现在图本身已换成蓝色（见 public/brand/planet-horizon-2880x1800.jpg），
   卡只留一层极淡底与细边，星球弧光直接露出来；整页星光仍在 .feok-stage 背景层。 */
.feok-stage .hero-visual {
  background: rgba(10, 23, 48, .18) !important;
  border-color: #2e4d80 !important;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}
/* 真源给 img 只写了 object-fit / object-position，静态化后没有 width/height，
   浏览器会按 2880x1800 原尺寸布局：框里只露出左上角黑星空，弧光被裁掉、
   figcaption 还被 1800px 高的 img 挤出框外 —— 这就是 iPad 上那个「空蓝框」。
   这里补上尺寸让 cover 真正生效，蓝色地平线弧光与预览按钮一起回到卡里。 */
.feok-stage .hero-visual img {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  opacity: .95 !important;
}
.feok-stage .hero-visual figcaption { color: #c8d8f0 !important; }
.feok-stage .site-footer { background: rgba(8, 11, 20, .45) !important; }

/* 首屏内容错峰入场 */
.feok-stage .site-content { position: relative; z-index: 1; }
@media (prefers-reduced-motion: no-preference) {
  .feok-stage .home-hero .hero-copy,
  .feok-stage .home-hero .hero-visual {
    animation: orbitEnter .85s cubic-bezier(.16, 1, .3, 1) both;
  }
  .feok-stage .home-hero .hero-visual { animation-delay: .18s; }
}
@keyframes orbitEnter {
  from { opacity: 0; transform: translateY(14px); }
  to   { opacity: 1; transform: none; }
}

/* ── 手机：不再是一张 900px 竖长黑图，星空铺满首屏 ─────────────────── */
@media (max-width: 925px) {
  .feok-stage .home-hero .hero-visual {
    min-height: 190px !important;
    max-height: 220px !important;
    overflow: hidden !important;
  }
  .feok-stage .home-hero .hero-visual img {
    object-fit: cover !important;
    object-position: 58% 75% !important;
    opacity: .95 !important;
  }
  .feok-stage .home-hero .hero-visual figcaption { padding-top: 18px !important; }
}
@media (prefers-reduced-motion: reduce) {
  .feok-stage::before,
  .feok-stage::after,
  .feok-stage .noxc-orbit-track,
  .feok-stage .noxc-orbit-track circle,
  .feok-stage .home-hero .hero-copy,
  .feok-stage .home-hero .hero-visual { animation: none !important; }
}
`;
