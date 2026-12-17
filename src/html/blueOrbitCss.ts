/**
 * Z.63 · 蓝色动态星空（独立注入层，可整体回滚）
 *
 * 站长实拍反馈：「你的那个星空去哪了？而且我要是蓝色的，不是绿色」。
 * Z.60 换 feok 真源后，首页首屏只剩一张静态 planet-horizon 大图，之前
 * yunamo 那套星轨 / 光晕 / 错峰呼吸的动效层被撤掉了；且真源预览按钮与
 * positive 状态色偏青绿。这一层把星空以「蓝色」版本叠回 .feok-stage：
 *   · 蓝色径向光晕 + 星点阵 + 贝塞尔星轨 + 信号点，四层错峰呼吸 / 漂浮
 *   · 手机端把巨大竖长图框限高 200px，星空铺满首屏
 *   · 所有青绿残留（--positive / .hero-visual button）覆盖成蓝色令牌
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

/* ── 星空舞台：真源 hero 本身不变，只叠背景动画 ─────────────────────── */
.feok-stage .home-hero { position: relative; isolation: isolate; }
.feok-stage .home-hero::before,
.feok-stage .home-hero::after {
  content: '';
  position: absolute;
  inset: -10% -6%;
  z-index: -1;
  pointer-events: none;
}
/* 光晕层：蓝色地平线呼吸 */
.feok-stage .home-hero::before {
  background:
    radial-gradient(ellipse 68% 46% at 78% 92%, rgba(122, 184, 255, .26), transparent 68%),
    radial-gradient(ellipse 54% 40% at 18% 8%, rgba(131, 181, 255, .13), transparent 72%),
    radial-gradient(circle at 50% 120%, rgba(58, 110, 200, .22), transparent 60%);
  animation: orbitHalo 9s ease-in-out infinite alternate;
}
/* 星点 + 星轨层：缓慢漂浮，信号点错峰闪烁 */
.feok-stage .home-hero::after {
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
/* 星轨信号点：一条蓝色贝塞尔轨道，沿轨道缓慢推移 */
.feok-stage .home-hero .noxc-orbit-track {
  position: absolute;
  inset: 0;
  z-index: -1;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: visible;
  animation: orbitDrift 28s linear infinite alternate-reverse;
}
.feok-stage .home-hero .noxc-orbit-track path {
  fill: none;
  stroke: rgba(122, 184, 255, .42);
  stroke-width: 1.1;
}
.feok-stage .home-hero .noxc-orbit-track circle {
  fill: #cfe4ff;
  filter: drop-shadow(0 0 5px rgba(122, 184, 255, .9));
  animation: orbitPulse 3.2s ease-in-out infinite;
}
.feok-stage .home-hero .noxc-orbit-track circle:nth-of-type(2) { animation-delay: -1.1s; }
.feok-stage .home-hero .noxc-orbit-track circle:nth-of-type(3) { animation-delay: -2.2s; }
@keyframes orbitPulse {
  0%, 100% { opacity: .35; r: 1.6; }
  50%      { opacity: 1; r: 2.4; }
}

/* 首屏内容错峰入场（与星空一起回来） */
.feok-stage .home-hero > * { position: relative; z-index: 1; }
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
    opacity: .82 !important;
  }
  .feok-stage .home-hero .hero-visual figcaption { padding-top: 18px !important; }
}
@media (prefers-reduced-motion: reduce) {
  .feok-stage .home-hero::before,
  .feok-stage .home-hero::after,
  .feok-stage .home-hero .noxc-orbit-track,
  .feok-stage .home-hero .noxc-orbit-track circle,
  .feok-stage .home-hero .hero-copy,
  .feok-stage .home-hero .hero-visual { animation: none !important; }
}
`;
