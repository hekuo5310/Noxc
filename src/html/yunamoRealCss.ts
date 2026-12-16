/**
 * yunamo.com 首页真源样式（Z.58 · 1:1 照抄，不凭感觉重写）
 *
 * 来源：镜像 sites-mirror.zip 里的
 *   yunamo.com/assets/index-BgcICWjj.css   —— :root 令牌 / body 字体 / 所需 Tailwind 原子规则
 *   yunamo.com/assets/Home-BCdsfolD.css   —— 首页专属样式全文（122 条规则，含 data-v 属性选择器）
 *
 * 除以下两处工程接线外，全部是真源原文，未改色值、未改类名、未改关键帧：
 *   1. body 字体规则改成 .noxc-yunamo 作用域，避免污染其它页面；
 *   2. 提取出的 Tailwind 原子规则统一加 .noxc-yunamo 前缀做作用域隔离。
 * 末尾另有一小段「本站接线层」，把真源 .motion-running / .orbit-active 的
 * 开关语义映射到既有 #ynMotion 的 data-motion，以及价格行 / 结果区样式。
 *
 * 沿用注入式 <style>，不新增 CSS import；5 层样式顺序与形态层最后加载的
 * 契约一字不动。删掉 main.tsx 的注入段即可整体回滚。
 */
export const yunamoRealCss = String.raw`[data-theme=yunamo-light]{color-scheme:light;--p: 53.023% .106971 166.514907;--pc: 100% 0 0;--s: 95.1293% .003988 106.475025;--sc: 14.9339% .004614 264.473503;--a: 57.7613% .117044 166.421404;--ac: 100% 0 0;--n: 14.9339% .004614 264.473503;--nc: 94.6105% 0 0;--b1: 97.2589% .002645 106.448459;--b2: 100% 0 0;--b3: 93.8952% .005333 106.50175;--bc: 14.9339% .004614 264.473503;--in: 54.9496% .168869 256.330199;--inc: 100% 0 0;--su: 53.023% .106971 166.514907;--suc: 100% 0 0;--wa: 62.635% .124794 70.449794;--wac: 100% 0 0;--er: 58.8122% .19708 27.875822;--erc: 100% 0 0;--rounded-box: 16px;--rounded-btn: 10px;--rounded-badge: 9999px;--animation-btn: .15s;--animation-input: .15s;--btn-focus-scale: 1;--border-btn: 1px;--tab-border: 1px;--tab-radius: 8px}
:root,[data-theme=yunamo]{--y-bg: 10 11 13;--y-surface: 17 19 22;--y-surface-2: 26 29 33;--y-line: 34 38 43;--y-line-strong: 42 46 53;--y-text: 237 237 237;--y-muted: 154 160 168;--y-faint: 128 134 142;--y-mint: 62 230 180;--y-mint-hover: 143 242 211;--y-mint-text: 62 230 180;--y-on-mint: 4 17 12;--y-mint-deep: 11 143 106;--y-node: 62 230 180;--y-ember: 255 138 92;--y-danger: 255 90 82;--y-danger-text: 255 138 132;--y-warn: 242 193 78;--y-info: 122 184 255;--y-dot: 255 255 255;--y-dot-alpha: .07}
[data-theme=yunamo-light]{--y-bg: 246 246 244;--y-surface: 255 255 255;--y-surface-2: 239 239 236;--y-line: 227 227 223;--y-line-strong: 211 211 206;--y-text: 10 11 13;--y-muted: 79 85 93;--y-faint: 107 113 121;--y-mint: 10 127 94;--y-mint-hover: 11 143 106;--y-mint-text: 10 122 90;--y-on-mint: 255 255 255;--y-mint-deep: 11 143 106;--y-node: 11 143 106;--y-ember: 214 92 44;--y-danger: 217 58 50;--y-danger-text: 190 40 34;--y-warn: 160 104 20;--y-info: 31 111 209;--y-dot: 10 11 13;--y-dot-alpha: .08}

.noxc-yunamo{--tw-bg-opacity: 1;background-color:rgb(var(--y-bg) / var(--tw-bg-opacity, 1));font-family:Geist,PingFang SC,HarmonyOS Sans SC,Hiragino Sans GB,Microsoft YaHei UI,Microsoft YaHei,Source Han Sans SC,Noto Sans CJK SC,Noto Sans SC,system-ui,-apple-system,Segoe UI,sans-serif;--tw-text-opacity: 1;color:rgb(var(--y-text) / var(--tw-text-opacity, 1));-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;font-feature-settings:"ss01","cv11";text-rendering:optimizeLegibility}

.home-orbit[data-v-124d8496]{position:absolute;top:0;right:0;bottom:0;left:0;overflow:hidden;pointer-events:none}.orbit-map[data-v-124d8496]{width:100%;height:100%;opacity:.7}.orbit-signal[data-v-124d8496]{stroke-width:2;stroke-dasharray:2 998;animation:orbit-travel-124d8496 16s linear infinite;animation-play-state:paused;opacity:.85}.signal-two[data-v-124d8496]{animation-duration:22s;animation-delay:-9s}.signal-three[data-v-124d8496]{animation-duration:19s;animation-delay:-4s}.orbit-star[data-v-124d8496]{animation:star-breathe-124d8496 6s ease-in-out infinite;animation-delay:var(--star-delay);animation-play-state:paused;opacity:.35}.horizon-halo[data-v-124d8496]{position:absolute;width:38%;height:12%;left:60%;top:58%;border-radius:50%;background:radial-gradient(ellipse,rgb(62 230 180 / .12),transparent 70%);animation:horizon-breathe-124d8496 8s ease-in-out infinite alternate;animation-play-state:paused}.orbit-active .orbit-signal[data-v-124d8496],.orbit-active .orbit-star[data-v-124d8496],.orbit-active .horizon-halo[data-v-124d8496]{animation-play-state:running}@keyframes orbit-travel-124d8496{to{stroke-dashoffset:-1000}}@keyframes star-breathe-124d8496{50%{opacity:.9}}@keyframes horizon-breathe-124d8496{to{opacity:.4;transform:scale(1.2)}}@media(max-width:640px){.orbit-map[data-v-124d8496]{opacity:.4}.signal-three[data-v-124d8496]{display:none}}@media(prefers-reduced-motion:reduce){.orbit-signal[data-v-124d8496],.orbit-star[data-v-124d8496],.horizon-halo[data-v-124d8496]{animation:none!important}}.energy-art[data-v-8f6dc419]{position:relative;width:100%;aspect-ratio:1 / 1;min-width:0}.energy-art canvas[data-v-8f6dc419],.crystal-fallback[data-v-8f6dc419]{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%}.power-source-panel[data-v-7dd306c5]{position:relative;display:grid;grid-template-columns:1fr 1fr;align-items:center;overflow:hidden;border:1px solid #263b35;border-radius:22px;background:radial-gradient(ellipse at 23% 44%,#10221c 0,#0d1512 38%,#0d1012 75%);color:#ededed}.power-visual[data-v-7dd306c5]{min-width:0;position:relative;padding:30px 0 48px}.power-art[data-v-7dd306c5]{position:relative;isolation:isolate}.power-motion-toggle[data-v-7dd306c5]{position:absolute;top:16px;left:20px;display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:0 12px;color:#9ab6ac;font-family:Geist Mono,monospace;font-size:10px;border-radius:999px;border:1px solid rgb(136 197 177 / .15);background:#0a110f4d;transition:color .2s,border-color .2s}.power-motion-toggle[data-v-7dd306c5]:hover:not(:disabled){color:#bfffe9;border-color:#3ee6b466}.power-motion-toggle[data-v-7dd306c5]:disabled{cursor:default}.power-caption[data-v-7dd306c5]{position:absolute;bottom:39px;left:16px;right:16px;display:flex;align-items:center;justify-content:center;gap:9px;font-family:Geist Mono,monospace;font-size:9px;letter-spacing:.08em;text-transform:uppercase;color:#91b2a5}.power-caption>span[data-v-7dd306c5]{width:4px;height:4px;background:#75edc5;border-radius:50%}.power-copy[data-v-7dd306c5]{display:flex;flex-direction:column;align-items:flex-start;gap:22px;padding:64px 52px 64px 20px;min-width:0}.power-title[data-v-7dd306c5]{font-weight:800;text-transform:uppercase;font-size:clamp(2rem,3.3vw,3.125rem);letter-spacing:-.045em;line-height:1.04}.power-title em[data-v-7dd306c5]{font-style:normal;color:rgb(var(--y-mint))}.power-description[data-v-7dd306c5]{font-size:16px;line-height:1.8;color:#b4c4be;max-width:420px}.power-detail[data-v-7dd306c5]{color:#8fa89d;font-size:14px;line-height:1.8;max-width:395px}.power-actions[data-v-7dd306c5]{display:flex;flex-wrap:wrap;gap:12px;margin-top:5px}.power-claim[data-v-7dd306c5]{min-height:46px;padding-inline:20px}.power-docs[data-v-7dd306c5]{min-height:46px;padding-inline:18px;border-color:#385046;color:#c0d8ca}.power-docs[data-v-7dd306c5]:hover{border-color:rgb(var(--y-mint));background:rgb(var(--y-mint) / .09);color:#e9fff2}.power-claim>svg[data-v-7dd306c5]:last-child{transition:transform .2s}.power-claim:hover>svg[data-v-7dd306c5]:last-child{transform:translate(2px,-2px)}.power-signature[data-v-7dd306c5]{font-family:Geist Mono,monospace;color:#789589;font-size:11px}@media(max-width:767px){.power-source-panel[data-v-7dd306c5]{grid-template-columns:1fr;border-radius:17px}.power-visual[data-v-7dd306c5]{padding:24px 12px 30px;max-width:470px;width:100%;margin-inline:auto}.power-motion-toggle[data-v-7dd306c5]{left:16px;top:16px}.power-caption[data-v-7dd306c5]{bottom:28px;font-size:8px;letter-spacing:.035em}.power-copy[data-v-7dd306c5]{padding:12px 26px 40px;gap:20px}.power-title[data-v-7dd306c5]{font-size:clamp(2rem,7.8vw,3.1rem)}.power-description[data-v-7dd306c5]{font-size:15px}}@media(prefers-reduced-motion:reduce){.power-source-panel[data-v-7dd306c5] *{transition:none!important}}.home-hero[data-v-14cfb57f]{--hero-edge: 24px}.hero-planet[data-v-14cfb57f]{transform:scale(1.035);animation:planet-drift-14cfb57f 36s ease-in-out infinite alternate;animation-play-state:paused}.motion-running .hero-planet[data-v-14cfb57f]{animation-play-state:running}.motion-toggle[data-v-14cfb57f]{position:absolute;z-index:2;top:var(--hero-edge);right:var(--hero-edge);display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;padding:0 13px;border:1px solid rgb(255 255 255 / .14);border-radius:999px;background:#0a0b0d80;color:#c2cdc9;font-family:Geist Mono,monospace;font-size:10px;transition:color .2s,border-color .2s,background .2s}.motion-toggle[data-v-14cfb57f]:hover:not(:disabled){color:#ededed;border-color:#3ee6b480;background:#0a0b0dcc}.motion-toggle[data-v-14cfb57f]:disabled{cursor:default}.brand-signal[data-v-14cfb57f]{width:6px;height:6px;flex-shrink:0;border-radius:50%;background:#3ee6b4;box-shadow:0 0 14px #3ee6b473}.motion-enabled .hero-enter[data-v-14cfb57f]{animation:hero-arrive-14cfb57f .85s cubic-bezier(.16,1,.3,1) both;animation-delay:var(--enter-delay, 0ms)}.search-panel[data-v-14cfb57f]{border:1px solid rgb(255 255 255 / .14);border-radius:18px;padding:26px;background:linear-gradient(135deg,#111918db,#0a0b0dbd);box-shadow:0 16px 80px #00000038,inset 0 1px #ffffff0a;-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}.domain-preview[data-v-14cfb57f]{border-bottom:1px solid rgb(255 255 255 / .1);padding-bottom:19px;margin-bottom:3px}.preview-eyebrow[data-v-14cfb57f]{font-size:12px;color:#b1bdb8;margin-bottom:15px}.preview-domain[data-v-14cfb57f]{display:flex;align-items:center;gap:11px;width:100%;min-height:44px;text-align:left}.preview-address[data-v-14cfb57f]{min-width:0;display:flex;align-items:baseline;overflow:hidden;font-family:Geist Mono,monospace;font-size:clamp(14px,1.45vw,20px);white-space:nowrap;letter-spacing:-.045em}.preview-name[data-v-14cfb57f]{display:inline-block;color:#ededed}.preview-domain>svg[data-v-14cfb57f]:last-child{transition:transform .2s,color .2s}.preview-domain:hover>svg[data-v-14cfb57f]:last-child{transform:translate(2px,-2px);color:#3ee6b4}.preview-hint[data-v-14cfb57f]{padding-left:30px;color:#8a9e95;font-family:Geist Mono,monospace;font-size:10px;margin-top:5px}.domain-input[data-v-14cfb57f]{transition:border-color .2s,box-shadow .2s}.domain-input[data-v-14cfb57f]:focus-within{box-shadow:0 0 0 3px #3ee6b41a}.search-submit[data-v-14cfb57f]{position:relative;overflow:hidden;transition:background .2s,box-shadow .2s}.search-submit[data-v-14cfb57f]:after{content:"";position:absolute;top:0;right:0;bottom:0;left:0;background:linear-gradient(110deg,transparent 25%,rgb(62 230 180 / .22) 50%,transparent 75%);transform:translate(-110%)}.search-submit[data-v-14cfb57f]:hover:not(:disabled):after{transform:translate(110%);transition:transform .7s ease}.search-submit svg[data-v-14cfb57f]{transition:transform .2s}.search-submit:hover:not(:disabled) svg[data-v-14cfb57f]{transform:translate(3px)}.example-chips[data-v-14cfb57f]{display:flex;flex-wrap:wrap;align-items:center;gap:2px 6px;color:#9aa8a2;font-size:11px}.example-chips button[data-v-14cfb57f]{display:inline-flex;align-items:center;gap:4px;min-height:32px;padding:3px 7px;border:1px solid transparent;border-radius:5px;font-family:Geist Mono,monospace;color:#b7c7bf;transition:border-color .2s,background .2s,color .2s}.example-chips button[data-v-14cfb57f]:hover{color:#3ee6b4;border-color:#3ee6b433;background:#3ee6b40f}.explore-link[data-v-14cfb57f]{position:absolute;bottom:25px;left:max(24px,calc((100% - 1160px)/2 + 24px));display:flex;align-items:center;gap:10px;min-height:44px;font-family:Geist Mono,monospace;font-size:10px;color:#b2c0ba;transition:color .2s}.explore-link[data-v-14cfb57f]:hover{color:#3ee6b4}.scroll-track[data-v-14cfb57f]{display:inline-block;position:relative;width:13px;height:21px;border:1px solid rgb(186 210 199 / .45);border-radius:8px}.scroll-track span[data-v-14cfb57f]{position:absolute;top:4px;left:5px;height:4px;width:1px;background:#3ee6b4;animation:scroll-hint-14cfb57f 2.5s ease-in-out infinite;animation-play-state:paused}.motion-running .scroll-track span[data-v-14cfb57f]{animation-play-state:running}#home-features[data-v-14cfb57f]{scroll-margin-top:80px}[data-reveal][data-v-14cfb57f]{transition:opacity .7s ease,transform .7s cubic-bezier(.16,1,.3,1),border-color .25s;transition-delay:var(--reveal-delay, 0ms)}.motion-observed.motion-enabled [data-reveal][data-v-14cfb57f]:not(.is-revealed){opacity:0;transform:translateY(24px)}.feature-card[data-v-14cfb57f]{position:relative}@media(hover:hover)and (pointer:fine){.feature-card[data-v-14cfb57f]:hover,.cta-card[data-v-14cfb57f]:hover{border-color:rgb(var(--y-mint) / .35);background-image:radial-gradient(380px circle at var(--spot-x, 50%) var(--spot-y, 50%),rgb(var(--y-mint) / .065),transparent 75%)}.motion-enabled .feature-card.is-revealed[data-v-14cfb57f]:hover{transform:translateY(-5px);transition-delay:0ms}}.motion-enabled .dns-card.is-revealed .dns-records>div[data-v-14cfb57f]{animation:record-arrive-14cfb57f .6s ease both}.motion-enabled .dns-card.is-revealed .dns-records>div[data-v-14cfb57f]:nth-child(2){animation-delay:.2s}.motion-enabled .dns-card.is-revealed .dns-records>div[data-v-14cfb57f]:nth-child(3){animation-delay:.4s}.motion-enabled .dns-card.is-revealed .dns-records>div[data-v-14cfb57f]:nth-child(4){animation-delay:.7s}.launch-steps>li[data-v-14cfb57f]{position:relative}.launch-steps>li[data-v-14cfb57f]:before{content:"";position:absolute;top:-1px;left:0;width:100%;height:1px;background:linear-gradient(90deg,rgb(var(--y-mint)),rgb(var(--y-mint) / .15));transform-origin:left}.motion-enabled .launch-steps.is-revealed>li[data-v-14cfb57f]:before{animation:connect-step-14cfb57f .8s ease both}.motion-enabled .launch-steps.is-revealed>li[data-v-14cfb57f]:nth-child(2):before{animation-delay:.3s}.motion-enabled .launch-steps.is-revealed>li[data-v-14cfb57f]:nth-child(3):before{animation-delay:.6s}.motion-enabled .y-faq details[open]>p[data-v-14cfb57f]{animation:record-arrive-14cfb57f .25s ease}.domain-swap-enter-active[data-v-14cfb57f],.domain-swap-leave-active[data-v-14cfb57f]{transition:opacity .25s ease,transform .25s ease}.domain-swap-enter-from[data-v-14cfb57f]{opacity:0;transform:translateY(9px)}.domain-swap-leave-to[data-v-14cfb57f]{opacity:0;transform:translateY(-9px)}@keyframes hero-arrive-14cfb57f{0%{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}@keyframes planet-drift-14cfb57f{0%{transform:scale(1.035) translateY(3px)}to{transform:scale(1.06) translateY(-7px)}}@keyframes scroll-hint-14cfb57f{0%,to{transform:translateY(0);opacity:.35}50%{transform:translateY(6px);opacity:1}}@keyframes record-arrive-14cfb57f{0%{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}@keyframes connect-step-14cfb57f{0%{transform:scaleX(0)}to{transform:scaleX(1)}}@media(max-width:639px){.home-hero[data-v-14cfb57f]{min-height:900px;align-items:flex-start}.home-hero>.y-container[data-v-14cfb57f]{padding-top:96px;padding-bottom:130px;row-gap:32px}.home-hero .hero-copy[data-v-14cfb57f]{gap:20px}.home-hero h1[data-v-14cfb57f]{font-size:clamp(2.5rem,9vw,3.5rem)}.search-panel[data-v-14cfb57f]{padding:20px;border-radius:14px}.preview-address[data-v-14cfb57f]{font-size:clamp(12px,3.7vw,18px)}.example-chips[data-v-14cfb57f]{gap:0 2px}.example-chips button[data-v-14cfb57f]{font-size:10px;padding:3px 5px}.explore-link[data-v-14cfb57f]{bottom:73px;left:24px}.home-hero>a[data-v-14cfb57f]:last-child{bottom:22px;right:20px}}@media(prefers-reduced-motion:reduce){.home-page[data-v-14cfb57f] *,.home-page[data-v-14cfb57f] *:before,.home-page[data-v-14cfb57f] *:after{animation:none!important;transition:none!important}[data-reveal][data-v-14cfb57f]{opacity:1!important;transform:none!important}}.home-page[data-v-14cfb57f]:not(.motion-enabled) *,.home-page[data-v-14cfb57f]:not(.motion-enabled) *:before,.home-page[data-v-14cfb57f]:not(.motion-enabled) *:after{animation-play-state:paused!important}.home-page:not(.motion-enabled) .domain-swap-enter-active[data-v-14cfb57f],.home-page:not(.motion-enabled) .domain-swap-leave-active[data-v-14cfb57f]{transition:none}.result-enter-active[data-v-14cfb57f]{transition:all .25s cubic-bezier(.2,.8,.2,1)}.result-leave-active[data-v-14cfb57f]{transition:all .15s ease}.result-enter-from[data-v-14cfb57f],.result-leave-to[data-v-14cfb57f]{opacity:0;transform:translateY(-6px)}


.noxc-yunamo .card.bordered{border-width:1px;--tw-border-opacity: 1;border-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-border-opacity)))}
.noxc-yunamo .y-container{margin-left:auto;margin-right:auto;width:100%;max-width:1160px;padding-left:1.25rem;padding-right:1.25rem}
@media (min-width:640px){.noxc-yunamo .y-container{padding-left:1.5rem;padding-right:1.5rem}}
.noxc-yunamo .y-eyebrow{font-family:Geist Mono,ui-monospace,SFMono-Regular,Menlo,Consolas,PingFang SC,Microsoft YaHei UI,Microsoft YaHei,Noto Sans CJK SC,Noto Sans SC,monospace;font-size:.75rem;line-height:1rem;letter-spacing:.08em;text-transform:uppercase;--tw-text-opacity: 1;color:rgb(var(--y-mint-text) / var(--tw-text-opacity, 1))}
.noxc-yunamo .y-headline{font-weight:900;text-transform:uppercase;--tw-text-opacity: 1;color:rgb(var(--y-text) / var(--tw-text-opacity, 1));letter-spacing:-.045em;line-height:.92}
.noxc-yunamo .y-headline em, .noxc-yunamo .y-accent{font-style:normal;--tw-text-opacity: 1;color:rgb(var(--y-mint-text) / var(--tw-text-opacity, 1))}
.noxc-yunamo .y-btn-ink-block{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;border-radius:9999px;--tw-bg-opacity: 1;background-color:rgb(var(--y-text) / var(--tw-bg-opacity, 1));padding-left:1.25rem;padding-right:1.25rem;font-size:.875rem;line-height:1.25rem;font-weight:700;--tw-text-opacity: 1;color:rgb(var(--y-bg) / var(--tw-text-opacity, 1));transition-property:box-shadow;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s;min-height:2.5rem}
.noxc-yunamo .y-btn-ink-block:hover{box-shadow:0 0 0 4px rgb(var(--y-mint) / .25)}
.noxc-yunamo .y-btn-ink-block{width:100%;border-radius:10px;min-height:3.25rem}
.noxc-yunamo .pointer-events-none{pointer-events:none}
.noxc-yunamo .absolute{position:absolute}
.noxc-yunamo .relative{position:relative}
.noxc-yunamo .inset-0{top:0;right:0;bottom:0;left:0}
.noxc-yunamo .bottom-6{bottom:1.5rem}
.noxc-yunamo .right-3{right:.75rem}
.noxc-yunamo .right-6{right:1.5rem}
.noxc-yunamo .isolate{isolation:isolate}
.noxc-yunamo .z-10{z-index:10}
.noxc-yunamo .-mt-2{margin-top:-.5rem}
.noxc-yunamo .ml-auto{margin-left:auto}
.noxc-yunamo .flex{display:flex}
.noxc-yunamo .inline-flex{display:inline-flex}
.noxc-yunamo .h-\[26px\]{height:26px}
.noxc-yunamo .h-\[52px\]{height:52px}
.noxc-yunamo .h-full{height:100%}
.noxc-yunamo .min-h-\[720px\]{min-height:720px}
.noxc-yunamo .w-\[26px\]{width:26px}
.noxc-yunamo .w-full{width:100%}
.noxc-yunamo .min-w-0{min-width:0px}
.noxc-yunamo .max-w-\[11rem\]{max-width:11rem}
.noxc-yunamo .max-w-\[500px\]{max-width:500px}
.noxc-yunamo .flex-1{flex:1 1 0%}
.noxc-yunamo .flex-\[0_1_5\.5rem\]{flex:0 1 5.5rem}
.noxc-yunamo .flex-\[0_1_7\.5rem\]{flex:0 1 7.5rem}
.noxc-yunamo .flex-\[0_1_7rem\]{flex:0 1 7rem}
.noxc-yunamo .flex-\[1_1_20rem\]{flex:1 1 20rem}
.noxc-yunamo .flex-\[1_1_8\.75rem\]{flex:1 1 8.75rem}
.noxc-yunamo .flex-\[3_1_15rem\]{flex:3 1 15rem}
.noxc-yunamo .flex-shrink{flex-shrink:1}
.noxc-yunamo .shrink-0{flex-shrink:0}
.noxc-yunamo .border-collapse{border-collapse:collapse}
.noxc-yunamo .cursor-pointer{cursor:pointer}
.noxc-yunamo .appearance-none{-webkit-appearance:none;-moz-appearance:none;appearance:none}
.noxc-yunamo .flex-col{flex-direction:column}
.noxc-yunamo .flex-col-reverse{flex-direction:column-reverse}
.noxc-yunamo .flex-wrap{flex-wrap:wrap}
.noxc-yunamo .flex-nowrap{flex-wrap:nowrap}
.noxc-yunamo .items-center{align-items:center}
.noxc-yunamo .items-stretch{align-items:stretch}
.noxc-yunamo .justify-center{justify-content:center}
.noxc-yunamo .gap-2\.5{gap:.625rem}
.noxc-yunamo .gap-3\.5{gap:.875rem}
.noxc-yunamo .gap-4{gap:1rem}
.noxc-yunamo .gap-6{gap:1.5rem}
.noxc-yunamo .gap-x-16{-moz-column-gap:4rem;column-gap:4rem}
.noxc-yunamo .gap-y-12{row-gap:3rem}
.noxc-yunamo .overflow-hidden{overflow:hidden}
.noxc-yunamo .rounded-full{border-radius:9999px}
.noxc-yunamo .rounded-md{border-radius:10px}
.noxc-yunamo .border{border-width:1px}
.noxc-yunamo .border-0{border-width:0px}
.noxc-yunamo .border-b{border-bottom-width:1px}
.noxc-yunamo .border-b-2{border-bottom-width:2px}
.noxc-yunamo .border-l{border-left-width:1px}
.noxc-yunamo .border-r{border-right-width:1px}
.noxc-yunamo .border-t{border-top-width:1px}
.noxc-yunamo .border-t-0{border-top-width:0px}
.noxc-yunamo .border-dashed{border-style:dashed}
.noxc-yunamo .border-transparent{border-color:transparent}
.noxc-yunamo .border-y-danger-text\/70{border-color:rgb(var(--y-danger-text) / .7)}
.noxc-yunamo .border-y-danger\/40{border-color:rgb(var(--y-danger) / .4)}
.noxc-yunamo .border-y-line{--tw-border-opacity: 1;border-color:rgb(var(--y-line) / var(--tw-border-opacity, 1))}
.noxc-yunamo .border-y-line-strong{--tw-border-opacity: 1;border-color:rgb(var(--y-line-strong) / var(--tw-border-opacity, 1))}
.noxc-yunamo .border-y-line-strong\/70{border-color:rgb(var(--y-line-strong) / .7)}
.noxc-yunamo .border-y-mint{--tw-border-opacity: 1;border-color:rgb(var(--y-mint) / var(--tw-border-opacity, 1))}
.noxc-yunamo .border-y-mint\/25{border-color:rgb(var(--y-mint) / .25)}
.noxc-yunamo .border-y-mint\/40{border-color:rgb(var(--y-mint) / .4)}
.noxc-yunamo .border-y-warn\/40{border-color:rgb(var(--y-warn) / .4)}
.noxc-yunamo .bg-transparent{background-color:transparent}
.noxc-yunamo .bg-y-bg{--tw-bg-opacity: 1;background-color:rgb(var(--y-bg) / var(--tw-bg-opacity, 1))}
.noxc-yunamo .bg-y-bg\/40{background-color:rgb(var(--y-bg) / .4)}
.noxc-yunamo .bg-y-bg\/80{background-color:rgb(var(--y-bg) / .8)}
.noxc-yunamo .bg-y-bg\/85{background-color:rgb(var(--y-bg) / .85)}
.noxc-yunamo .bg-y-bg\/95{background-color:rgb(var(--y-bg) / .95)}
.noxc-yunamo .bg-y-surface{--tw-bg-opacity: 1;background-color:rgb(var(--y-surface) / var(--tw-bg-opacity, 1))}
.noxc-yunamo .bg-y-surface-2{--tw-bg-opacity: 1;background-color:rgb(var(--y-surface-2) / var(--tw-bg-opacity, 1))}
.noxc-yunamo .bg-y-surface\/90{background-color:rgb(var(--y-surface) / .9)}
.noxc-yunamo .bg-y-text{--tw-bg-opacity: 1;background-color:rgb(var(--y-text) / var(--tw-bg-opacity, 1))}
.noxc-yunamo .object-cover{-o-object-fit:cover;object-fit:cover}
.noxc-yunamo .object-\[50\%_80\%\]{-o-object-position:50% 80%;object-position:50% 80%}
.noxc-yunamo .px-4{padding-left:1rem;padding-right:1rem}
.noxc-yunamo .py-2\.5{padding-top:.625rem;padding-bottom:.625rem}
.noxc-yunamo .py-20{padding-top:5rem;padding-bottom:5rem}
.noxc-yunamo .pl-3{padding-left:.75rem}
.noxc-yunamo .pl-3\.5{padding-left:.875rem}
.noxc-yunamo .pr-4{padding-right:1rem}
.noxc-yunamo .pr-8{padding-right:2rem}
.noxc-yunamo .font-mono{font-family:Geist Mono,ui-monospace,SFMono-Regular,Menlo,Consolas,PingFang SC,Microsoft YaHei UI,Microsoft YaHei,Noto Sans CJK SC,Noto Sans SC,monospace}
.noxc-yunamo .text-\[12px\]{font-size:12px}
.noxc-yunamo .text-\[15px\]{font-size:15px}
.noxc-yunamo .text-\[clamp\(2\.5rem\, .noxc-yunamo 4\.6vw\, .noxc-yunamo 4rem\)\]{font-size:clamp(2.5rem,4.6vw,4rem)}
.noxc-yunamo .text-base{font-size:1rem;line-height:1.5rem}
.noxc-yunamo .text-lead, .noxc-yunamo .text-lg{font-size:1.125rem;line-height:1.75rem}
.noxc-yunamo .text-sm{font-size:.875rem;line-height:1.25rem}
.noxc-yunamo .font-bold{font-weight:700}
.noxc-yunamo .font-medium{font-weight:500}
.noxc-yunamo .font-semibold{font-weight:600}
.noxc-yunamo .uppercase{text-transform:uppercase}
.noxc-yunamo .leading-4{line-height:1rem}
.noxc-yunamo .tracking-\[0\.12em\]{letter-spacing:.12em}
.noxc-yunamo .tracking-\[0\.1em\]{letter-spacing:.1em}
.noxc-yunamo .text-y-bg{--tw-text-opacity: 1;color:rgb(var(--y-bg) / var(--tw-text-opacity, 1))}
.noxc-yunamo .text-y-faint{--tw-text-opacity: 1;color:rgb(var(--y-faint) / var(--tw-text-opacity, 1))}
.noxc-yunamo .text-y-mint{--tw-text-opacity: 1;color:rgb(var(--y-mint) / var(--tw-text-opacity, 1))}
.noxc-yunamo .text-y-mint-text{--tw-text-opacity: 1;color:rgb(var(--y-mint-text) / var(--tw-text-opacity, 1))}
.noxc-yunamo .text-y-muted{--tw-text-opacity: 1;color:rgb(var(--y-muted) / var(--tw-text-opacity, 1))}
.noxc-yunamo .text-y-text{--tw-text-opacity: 1;color:rgb(var(--y-text) / var(--tw-text-opacity, 1))}
.noxc-yunamo .text-y-text\/85{color:rgb(var(--y-text) / .85)}
.noxc-yunamo .outline-none{outline:2px solid transparent;outline-offset:2px}
.noxc-yunamo .backdrop-blur{--tw-backdrop-blur: blur(8px);-webkit-backdrop-filter:var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);backdrop-filter:var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia)}
.noxc-yunamo .backdrop-blur-md{--tw-backdrop-blur: blur(12px);-webkit-backdrop-filter:var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);backdrop-filter:var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia)}
.noxc-yunamo .transition-colors{transition-property:color,background-color,border-color,text-decoration-color,fill,stroke;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s}
.noxc-yunamo .transition-shadow{transition-property:box-shadow;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s}
.noxc-yunamo :lang(zh) .y-headline{font-weight:800;line-height:1.16;letter-spacing:.02em}
.noxc-yunamo :lang(zh) :is(.y-eyebrow, .noxc-yunamo .y-label){letter-spacing:.04em}
.noxc-yunamo :lang(zh) :is(.y-headline, .noxc-yunamo .y-title){line-break:strict;text-wrap:balance}
.noxc-yunamo .placeholder\:text-y-faint::-moz-placeholder{--tw-text-opacity: 1;color:rgb(var(--y-faint) / var(--tw-text-opacity, 1))}
.noxc-yunamo .placeholder\:text-y-faint::placeholder{--tw-text-opacity: 1;color:rgb(var(--y-faint) / var(--tw-text-opacity, 1))}
.noxc-yunamo .focus-within\:border-y-mint:focus-within{--tw-border-opacity: 1;border-color:rgb(var(--y-mint) / var(--tw-border-opacity, 1))}
.noxc-yunamo .focus-within\:border-y-mint\/70:focus-within{border-color:rgb(var(--y-mint) / .7)}
.noxc-yunamo .hover\:shadow-\[0_0_0_4px_rgb\(62_230_180_\/_0\.25\)\]:hover{--tw-shadow: 0 0 0 4px rgb(62 230 180 / .25);--tw-shadow-colored: 0 0 0 4px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow, 0 0 #0000),var(--tw-ring-shadow, 0 0 #0000),var(--tw-shadow)}
.noxc-yunamo .group:hover .group-hover\:text-y-mint-text{--tw-text-opacity: 1;color:rgb(var(--y-mint-text) / var(--tw-text-opacity, 1))}
.noxc-yunamo .group:hover .group-hover\:text-y-muted{--tw-text-opacity: 1;color:rgb(var(--y-muted) / var(--tw-text-opacity, 1))}
.noxc-yunamo .group:hover .group-hover\:text-y-text{--tw-text-opacity: 1;color:rgb(var(--y-text) / var(--tw-text-opacity, 1))}
.noxc-yunamo .group:hover .group-hover\:opacity-100{opacity:1}
@media (min-width:640px){.noxc-yunamo .sm\:min-h-\[840px\]{min-height:840px}.noxc-yunamo .sm\:max-w-none{max-width:none}.noxc-yunamo .sm\:py-24{padding-top:6rem;padding-bottom:6rem}}



/* ── 本站接线层（工程隔离，不改真源 CSS 本体） ───────────────────────
   真源用 .orbit-active / .motion-running 开动效，Home.tsx 外层已挂这两个
   class，因此星轨 / 光晕 / 星球漂浮 / 入场按真源规则直接运行，不再受本站
   全局「动效默认关闭」影响（用户明确要动态首页）。这里只补：
     1. 系统 prefers-reduced-motion 降级（真源那条带 data-v 属性选择器，
        本站外层无 data-v，需等价补一条）；
     2. 清掉本站首页的云壁纸 / 点阵，避免和 yunamo 的深色星球底打架；
     3. 顶栏与公告条按真源 --y-* 令牌深色化，视觉与 yunamo header 一致；
     4. 本站业务接线：价格行 / 查询结果容器。 */
@media (prefers-reduced-motion: reduce) {
  .noxc-yunamo .hero-planet,
  .noxc-yunamo .orbit-signal,
  .noxc-yunamo .orbit-star,
  .noxc-yunamo .horizon-halo,
  .noxc-yunamo .scroll-track span,
  .noxc-yunamo .hero-enter {
    animation: none !important;
    transition: none !important;
    opacity: 1 !important;
    transform: none !important;
  }
}
html.page-store body.page-home.page-store #bg,
html.page-store body.page-home.page-store #bg canvas,
html.page-store body.page-home.page-store #bg::before,
html.page-store body.page-home.page-store #bg::after {
  display: none !important;
  background-image: none !important;
}
html.page-store body.page-home.page-store,
html.page-store body.page-home.page-store .st-page,
html.page-store body.page-home.page-store .rv-main {
  background-image: none !important;
  background-color: rgb(var(--y-bg)) !important;
}
html.page-store body.page-home.page-store .rv-head,
html.page-store body.page-home.page-store .site-announcement {
  background: rgb(var(--y-surface)) !important;
  background-image: none !important;
  color: rgb(var(--y-text)) !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  box-shadow: none !important;
  border-color: rgb(var(--y-line)) !important;
}
html.page-store body.page-home.page-store .rv-head-in,
html.page-store body.page-home.page-store .st-nav {
  background: transparent !important;
  background-image: none !important;
  box-shadow: none !important;
  border-color: transparent !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
html.page-store body.page-home.page-store .rv-nav a,
html.page-store body.page-home.page-store .rv-brand b,
html.page-store body.page-home.page-store .st-lang,
html.page-store body.page-home.page-store .yn-motion {
  color: rgb(var(--y-muted)) !important;
}
html.page-store body.page-home.page-store .rv-nav a:hover {
  color: rgb(var(--y-text)) !important;
}
html.page-store body.page-home.page-store .site-announcement {
  color: rgb(var(--y-faint)) !important;
}
.noxc-yunamo.home-hero { width: 100%; }
.noxc-yunamo .y-container { position: relative; z-index: 1; }
.noxc-yunamo .noxc-price-line {
  font-family: Geist Mono, ui-monospace, monospace;
  font-size: .9rem;
  letter-spacing: .02em;
  color: rgb(var(--y-mint-text));
}
.noxc-yunamo .noxc-price-line b { font-size: 1.15rem; }
.noxc-yunamo .noxc-results {
  font-size: .82rem;
  color: rgb(var(--y-muted));
  margin-top: 10px;
}
.noxc-yunamo .noxc-results .card { margin-top: 8px; padding: 12px 14px; }

/* ── Z.59 · 本站全局控件规则隔离，让真源 CSS 本体接管 ─────────────────
   本站 5 层 CSS 与液态玻璃层对 button / input / select 有全局 !important
   （min-height:44px、border-radius:999px、font-family、玻璃底、墨色字），
   特异性高于真源原子规则，会把真源的小 chip / 方角提交按钮 / 透明输入框
   全拉成深墨色大胶囊。以下值逐项抄自 Home-BCdsfolD.css 与
   index-BgcICWjj.css 的对应规则，只作用于 .noxc-yunamo 舞台，
   本站其它页面的按钮形状与触控目标一概不受影响。
   注意：真源 root font-size 是 16px，本站是 13px，故真源里用 rem 的
   3.25rem / .875rem / 1.25rem 在这里按真源像素值写死为 52 / 14 / 20px，
   否则按钮会从 52px 缩到 42px。 */
html body .noxc-yunamo.home-page.orbit-active :is(button, input, select, textarea) {
  min-height: 0 !important;
  border: 0 !important;
  border-radius: 0 !important;
  background: transparent !important;
  background-image: none !important;
  box-shadow: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  filter: none !important;
  text-shadow: none !important;
  color: inherit !important;
  font-family: inherit !important;
}
/* .y-btn-ink-block（原子）+ .search-submit（Home CSS） */
html body .noxc-yunamo.home-page.orbit-active button.search-submit {
  min-height: 52px !important;
  padding-left: 20px !important;
  padding-right: 20px !important;
  line-height: 20px !important;
  border-radius: 10px !important;
  width: 100% !important;
  background: rgb(var(--y-text)) !important;
  color: rgb(var(--y-bg)) !important;
  font-family: Geist Mono, ui-monospace, monospace !important;
  font-size: 14px !important;
  font-weight: 700 !important;
  letter-spacing: .12em !important;
  text-transform: uppercase !important;
  gap: 10px !important;
}
/* .example-chips button（Home CSS） */
html body .noxc-yunamo.home-page.orbit-active .example-chips button {
  min-height: 32px !important;
  padding: 3px 7px !important;
  border: 1px solid transparent !important;
  border-radius: 5px !important;
  color: #b7c7bf !important;
  font-family: Geist Mono, monospace !important;
  font-size: 10px !important;
  gap: 4px !important;
}
/* .motion-toggle（Home CSS） */
html body .noxc-yunamo.home-page.orbit-active button.motion-toggle {
  min-height: 44px !important;
  padding: 0 13px !important;
  border: 1px solid rgb(255 255 255 / .14) !important;
  border-radius: 999px !important;
  background: #0a0b0d80 !important;
  color: #c2cdc9 !important;
  font-family: Geist Mono, monospace !important;
  font-size: 10px !important;
  gap: 7px !important;
}
/* .preview-domain（Home CSS）：本站 button 兜底会强制 inline-flex + 居中 */
/* shell.css 的 button:not(...)×6 兜底特异性 (0,6,1)，这里叠类名把
   特异性抬到 (0,6,3) 才能夺回 display:flex，且只作用于真源舞台。 */
html body .noxc-yunamo.noxc-yunamo.home-page.orbit-active.motion-enabled button.preview-domain {
  min-height: 44px !important;
  display: flex !important;
  text-align: left !important;
  gap: 11px !important;
}
/* 输入框 / 后缀下拉：本站液态玻璃把它们改成浅色内凹面 */
html body .noxc-yunamo.home-page.orbit-active input#qName {
  height: 52px !important;
  color: rgb(var(--y-text)) !important;
  font-family: Geist Mono, ui-monospace, monospace !important;
  font-size: 1rem !important;
  outline: none !important;
}
html body .noxc-yunamo.home-page.orbit-active select#qRoot {
  color: rgb(var(--y-text)) !important;
  font-family: Geist Mono, ui-monospace, monospace !important;
  font-size: 15px !important;
  outline: none !important;
}
`;
