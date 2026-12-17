/**
 * feok.uk 前端真源样式（Z.60 · 1:1 照抄源码，不凭感觉重写）
 *
 * 来源：站长提供的 feok-sub-main.zip → web-next/ 的 7 份 CSS，逐字落在
 * scripts/fixtures/feok-front/。feokSourceCss 是这 7 份原文的逐字拼接，
 * 回归直接做 includes(fixture) 比对；feokScopedCss 由 gen-feok-front.py
 * 确定性加 `.feok-stage` 作用域前缀，再接上 wiring.css 的本站接线层。
 *
 * 真源 CSS 本体一字未改；前缀、字体 @font-face、本站全局控件规则隔离都在
 * 生成脚本与 wiring.css 里显式可查。删掉 main.tsx 的注入段即可整体回滚。
 */
export const feokSourceCss = String.raw`@font-face { font-family: Geist; src: url(/fonts/Geist-Regular.ttf) format("truetype"); font-weight: 400; font-display: swap; }
@font-face { font-family: Geist; src: url(/fonts/Geist-Medium.ttf) format("truetype"); font-weight: 500; font-display: swap; }
@font-face { font-family: Geist; src: url(/fonts/Geist-SemiBold.ttf) format("truetype"); font-weight: 600; font-display: swap; }
@font-face { font-family: Geist; src: url(/fonts/Geist-Bold.ttf) format("truetype"); font-weight: 700; font-display: swap; }
@font-face { font-family: Geist; src: url(/fonts/Geist-Black.ttf) format("truetype"); font-weight: 800 900; font-display: swap; }
@font-face { font-family: "Geist Mono"; src: url(/fonts/GeistMono-Regular.ttf) format("truetype"); font-weight: 400; font-display: swap; }
@font-face { font-family: "Geist Mono"; src: url(/fonts/GeistMono-Medium.ttf) format("truetype"); font-weight: 500; font-display: swap; }
@font-face { font-family: "Geist Mono"; src: url(/fonts/GeistMono-SemiBold.ttf) format("truetype"); font-weight: 600 700; font-display: swap; }

@tailwind base;
@tailwind components;
@tailwind utilities;

/* Brand tokens (space-separated RGB so Tailwind can apply alpha). */
/* Material 3 blue-black (dark): blue primary on near-black blue-tinted surfaces. */
:root,
[data-theme="dark"] {
  --y-bg: 6 9 18;
  --y-surface: 13 19 34;
  --y-surface-2: 21 30 50;
  --y-line: 33 45 70;
  --y-line-strong: 48 64 96;
  --y-text: 232 238 250;
  --y-muted: 164 178 201;
  --y-faint: 130 146 173;
  --y-mint: 127 179 255;
  --y-mint-hover: 168 199 250;
  --y-mint-text: 127 179 255;
  --y-on-mint: 6 34 77;
  --y-mint-deep: 11 87 208;
  --y-node: 127 179 255;
  --y-ember: 255 170 120;
  --y-danger: 255 110 100;
  --y-danger-text: 255 150 140;
  --y-warn: 242 193 78;
  --y-info: 127 179 255;
  --y-dot: 168 199 250;
  --y-dot-alpha: 0.09;
  --y-shadow: 0 1px 2px rgb(0 0 0 / 0.35), 0 8px 24px -12px rgb(0 0 0 / 0.55);
}

/* Material 3 blue (light): blue primary on pale blue surfaces. */
[data-theme="light"] {
  --y-bg: 238 244 255;
  --y-surface: 255 255 255;
  --y-surface-2: 222 233 255;
  --y-line: 205 219 245;
  --y-line-strong: 175 197 235;
  --y-text: 10 22 45;
  --y-muted: 66 84 115;
  --y-faint: 96 114 145;
  --y-mint: 11 87 208;
  --y-mint-hover: 8 66 160;
  --y-mint-text: 11 87 208;
  --y-on-mint: 255 255 255;
  --y-mint-deep: 8 66 160;
  --y-node: 11 87 208;
  --y-ember: 200 90 40;
  --y-danger: 200 45 40;
  --y-danger-text: 180 35 30;
  --y-warn: 150 98 16;
  --y-info: 11 87 208;
  --y-dot: 11 87 208;
  --y-dot-alpha: 0.10;
  --y-shadow: 0 1px 2px rgb(11 45 110 / 0.08), 0 10px 28px -14px rgb(11 45 110 / 0.22);
}

@layer base {
  html {
    -webkit-text-size-adjust: 100%;
  }
  body {
    @apply bg-y-bg text-y-text font-sans antialiased;
    font-feature-settings: "ss01", "cv11";
    text-rendering: optimizeLegibility;
  }
  ::selection {
    background: rgb(var(--y-mint) / 0.28);
  }
  :focus-visible {
    outline: 2px solid rgb(var(--y-mint));
    outline-offset: 2px;
  }
  code, kbd, samp, pre {
    @apply font-mono;
  }
}

@layer components {
  /* ---------- Layout ---------- */
  .y-container {
    @apply mx-auto w-full max-w-content px-5 sm:px-6;
  }
  /* Flex gap instead of space-y: fixed-position modals placed inside a page must not pick up a top margin. */
  .y-page {
    @apply y-container flex flex-col gap-8 py-8 sm:py-10;
  }

  /* ---------- Type ---------- */
  .y-eyebrow {
    @apply font-mono text-eyebrow uppercase text-y-mint-text;
  }
  .y-label {
    @apply font-mono text-eyebrow uppercase text-y-faint;
  }
  .y-display {
    @apply text-display text-y-text;
  }
  .y-h1 {
    @apply text-h1 text-y-text;
  }
  .y-h2 {
    @apply text-h2 text-y-text;
  }
  .y-h3 {
    @apply text-h3 text-y-text;
  }
  .y-lead {
    @apply text-lead text-y-muted;
  }
  .y-headline {
    @apply font-black uppercase text-y-text;
    letter-spacing: -0.045em;
    line-height: 0.92;
  }
  .y-headline em,
  .y-accent {
    @apply not-italic text-y-mint-text;
  }
  .y-domain {
    @apply font-mono font-medium text-y-text break-all;
  }

  /* ---------- Surfaces ---------- */
  .y-panel {
    @apply rounded-lg border border-y-line bg-y-surface;
    box-shadow: var(--y-shadow);
  }
  .y-tile {
    @apply rounded-xl border border-y-line bg-y-surface;
    box-shadow: var(--y-shadow);
  }
  .y-inset {
    @apply rounded-md border border-y-line bg-y-bg;
  }
  .y-panel-header {
    @apply flex flex-wrap items-center justify-between gap-3 border-b border-y-line px-5 py-4;
  }
  .y-divider {
    @apply border-t border-y-line;
  }
  .y-link-tile {
    @apply y-panel block transition-colors duration-150 hover:border-y-line-strong hover:bg-y-surface-2;
  }

  /* ---------- Small elements ---------- */
  .y-chip {
    @apply inline-flex items-center gap-1.5 rounded-full border border-y-line bg-y-surface-2 px-2.5 py-0.5 text-xs text-y-muted;
  }
  .y-chip-mint {
    @apply inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium text-y-mint-text;
    background: rgb(var(--y-mint) / 0.1);
    border-color: rgb(var(--y-mint) / 0.35);
  }
  .y-chip-danger {
    @apply inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium text-y-danger-text;
    background: rgb(var(--y-danger) / 0.1);
    border-color: rgb(var(--y-danger) / 0.35);
  }
  .y-chip-warn {
    @apply inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium text-y-warn;
    background: rgb(var(--y-warn) / 0.1);
    border-color: rgb(var(--y-warn) / 0.35);
  }
  .y-chip-info {
    @apply inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium text-y-info;
    background: rgb(var(--y-info) / 0.1);
    border-color: rgb(var(--y-info) / 0.35);
  }
  :is(button, a).y-chip,
  :is(button, a).y-chip-mint,
  :is(button, a).y-chip-danger,
  :is(button, a).y-chip-warn,
  :is(button, a).y-chip-info {
    @apply transition-colors duration-150 hover:border-y-line-strong;
  }
  .y-tag {
    @apply inline-flex items-center rounded-sm border border-y-line bg-y-surface-2 px-1.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wide text-y-mint-text;
  }
  .y-icon-tile {
    @apply inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-y-line bg-y-surface-2 text-y-mint-text;
  }
  .y-dot {
    @apply inline-block h-2 w-2 shrink-0 rounded-full;
  }
  .y-mint-soft {
    background: rgb(var(--y-mint) / 0.1);
    border-color: rgb(var(--y-mint) / 0.35);
  }
  .y-danger-soft {
    background: rgb(var(--y-danger) / 0.08);
    border-color: rgb(var(--y-danger) / 0.35);
  }
  .y-info-soft {
    background: rgb(var(--y-info) / 0.08);
    border-color: rgb(var(--y-info) / 0.35);
  }
  .y-warn-soft {
    background: rgb(var(--y-warn) / 0.08);
    border-color: rgb(var(--y-warn) / 0.35);
  }

  /* ---------- Data tables ---------- */
  .y-table {
    @apply w-full text-left text-sm;
  }
  .y-table thead th {
    @apply border-b border-y-line px-4 py-3 font-mono text-[11px] font-normal uppercase tracking-[0.08em] text-y-faint whitespace-nowrap;
  }
  .y-table tbody td {
    @apply border-b border-y-line px-4 py-3 align-middle text-y-text;
  }
  .y-table tbody tr:last-child td {
    @apply border-b-0;
  }
  .y-table tbody tr {
    @apply transition-colors duration-100;
  }
  .y-table tbody tr:hover {
    background: rgb(var(--y-surface-2) / 0.6);
  }

  /* ---------- Forms ---------- */
  .y-field {
    @apply flex flex-col gap-1.5;
  }
  .y-field-label {
    @apply text-sm font-medium text-y-text;
  }
  .y-field-hint {
    @apply text-xs text-y-faint;
  }

  /* ---------- Graphic motifs ---------- */
  .y-dot-grid {
    background-image: radial-gradient(rgb(var(--y-dot) / var(--y-dot-alpha)) 1px, transparent 1px);
    background-size: 24px 24px;
    -webkit-mask-image: radial-gradient(ellipse at center, #000 35%, transparent 78%);
    mask-image: radial-gradient(ellipse at center, #000 35%, transparent 78%);
  }
  .y-glow {
    background: radial-gradient(closest-side, rgb(var(--y-mint) / 0.16), transparent);
  }
}

/* ---------- DaisyUI refinements: Material 3 pills, filled fields, soft elevation ---------- */
@layer components {
  .btn {
    @apply rounded-full font-semibold normal-case tracking-normal shadow-none;
    min-height: 2.75rem;
    height: 2.75rem;
  }
  .btn-sm {
    min-height: 2.125rem;
    height: 2.125rem;
  }
  .btn-xs {
    min-height: 1.625rem;
    height: 1.625rem;
  }
  .btn-lg {
    min-height: 3.25rem;
    height: 3.25rem;
  }
  .btn-primary:hover {
    background-color: rgb(var(--y-mint-hover));
    border-color: rgb(var(--y-mint-hover));
  }
  .btn:disabled,
  .btn.btn-disabled {
    background-color: rgb(var(--y-surface-2) / 0.6);
    border-color: transparent;
    color: rgb(var(--y-faint) / 0.8);
  }
  .btn-ghost:disabled,
  .btn-ghost.btn-disabled {
    background-color: transparent;
  }
  .btn-primary:disabled,
  .btn-primary.btn-disabled {
    background-color: rgb(var(--y-mint) / 0.22);
    border-color: transparent;
    color: rgb(var(--y-text) / 0.55);
  }
  .btn-ghost {
    @apply text-y-text;
  }
  .btn-outline {
    border-color: rgb(var(--y-line-strong));
    color: rgb(var(--y-text));
  }
  /* DaisyUI inverts the text to the page colour on hover; keep it readable on the surface tint. */
  .btn-outline:hover {
    background-color: rgb(var(--y-surface-2));
    border-color: rgb(var(--y-mint) / 0.45);
    color: rgb(var(--y-text));
  }
  .btn-secondary {
    border-color: rgb(var(--y-line-strong));
  }
  .card {
    box-shadow: var(--y-shadow);
  }
  .input,
  .select,
  .textarea,
  .file-input {
    border-radius: 16px;
    background-color: rgb(var(--y-surface-2) / 0.55);
    border-color: rgb(var(--y-line-strong));
    color: rgb(var(--y-text));
  }
  .input-bordered,
  .select-bordered,
  .textarea-bordered {
    border-color: rgb(var(--y-line-strong));
  }
  .input:focus,
  .input:focus-within,
  .select:focus,
  .textarea:focus {
    outline: 2px solid rgb(var(--y-mint) / 0.45);
    outline-offset: 0;
    border-color: rgb(var(--y-mint) / 0.7);
  }
  .input::placeholder,
  .textarea::placeholder {
    color: rgb(var(--y-faint));
  }
  .dropdown-content,
  .modal-box {
    @apply border border-y-line;
    border-radius: 20px;
    box-shadow: var(--y-shadow);
    background-color: rgb(var(--y-surface));
  }
  .modal-box {
    border-radius: 28px;
    box-shadow: var(--y-shadow);
  }
  .modal-backdrop,
  .modal {
    background-color: rgb(4 5 6 / 0.6);
  }
  .menu li > *:not(ul, .menu-title, details, .btn):active,
  .menu li > *:not(ul, .menu-title, details, .btn).active {
    background-color: rgb(var(--y-surface-2));
    color: rgb(var(--y-text));
  }
  .menu-title {
    @apply font-mono text-[11px] font-normal uppercase tracking-[0.08em] text-y-faint;
  }
  .toggle:checked,
  .checkbox:checked {
    --chkbg: rgb(var(--y-mint));
    --chkfg: rgb(var(--y-on-mint));
  }
  .tabs-boxed {
    @apply rounded-full border border-y-line bg-y-surface p-1;
  }
  .tabs-boxed .tab { border-radius: 9999px; }
  .tabs-boxed .tab-active:not(.tab-disabled):not([disabled]) {
    background-color: rgb(var(--y-surface-2));
    color: rgb(var(--y-text));
  }
  .alert {
    @apply rounded-lg border border-y-line bg-y-surface text-y-text shadow-none;
  }
  .alert-success {
    color: rgb(var(--y-text));
    background: rgb(var(--y-mint) / 0.1);
    border-color: rgb(var(--y-mint) / 0.35);
  }
  .alert-error {
    color: rgb(var(--y-danger-text));
    background: rgb(var(--y-danger) / 0.08);
    border-color: rgb(var(--y-danger) / 0.35);
  }
  .alert-warning {
    color: rgb(var(--y-warn));
    background: rgb(var(--y-warn) / 0.08);
    border-color: rgb(var(--y-warn) / 0.35);
  }
  .alert-info {
    color: rgb(var(--y-info));
    background: rgb(var(--y-info) / 0.08);
    border-color: rgb(var(--y-info) / 0.35);
  }
  .badge {
    @apply font-medium;
  }
  .table :where(thead, tfoot) {
    @apply font-mono text-[11px] font-normal uppercase tracking-[0.08em] text-y-faint;
  }
  .table :where(th, td) {
    border-color: rgb(var(--y-line));
  }
  .loading {
    color: rgb(var(--y-mint));
  }
}

/* DaisyUI sets prose colours on ":root .prose", which outranks the typography plugin config. */
:root .prose {
  --tw-prose-body: rgb(var(--y-muted));
  --tw-prose-headings: rgb(var(--y-text));
  --tw-prose-links: rgb(var(--y-mint-text));
  --tw-prose-bold: rgb(var(--y-text));
  --tw-prose-counters: rgb(var(--y-faint));
  --tw-prose-bullets: rgb(var(--y-faint));
  --tw-prose-hr: rgb(var(--y-line));
  --tw-prose-quotes: rgb(var(--y-text));
  --tw-prose-quote-borders: rgb(var(--y-mint));
  --tw-prose-captions: rgb(var(--y-faint));
  --tw-prose-code: rgb(var(--y-text));
  --tw-prose-pre-code: rgb(var(--y-text));
  --tw-prose-pre-bg: rgb(var(--y-surface-2));
  --tw-prose-th-borders: rgb(var(--y-line-strong));
  --tw-prose-td-borders: rgb(var(--y-line));
}
:root .prose a {
  text-decoration-color: rgb(var(--y-mint-text) / 0.4);
  text-underline-offset: 3px;
}

/* ---------- Website reference additions ---------- */
@layer components {
  .y-page-wide {
    @apply mx-auto flex w-full max-w-[1280px] flex-col gap-8 px-5 py-8 sm:px-6 sm:py-10;
  }
  /* Full-width band separated by a hairline, as used between landing sections. */
  .y-band {
    @apply border-t border-y-line;
  }
  .y-band-inner {
    @apply y-container py-20 sm:py-28;
  }
  /* Section headline: heavy uppercase, smaller than y-headline. */
  .y-title {
    @apply font-extrabold uppercase text-y-text;
    font-size: clamp(2rem, 4.5vw, 3rem);
    line-height: 1.02;
    letter-spacing: -0.035em;
  }
  .y-title em {
    @apply not-italic text-y-mint-text;
  }
  /* Ink pill: the reference's light CTA in the nav ("Get started"). Inverts with the theme. */
  .y-btn-ink {
    @apply inline-flex items-center justify-center gap-2 rounded-full bg-y-text px-5 text-sm font-bold text-y-bg transition-shadow duration-150;
    min-height: 2.5rem;
  }
  .y-btn-ink:hover {
    box-shadow: 0 0 0 4px rgb(var(--y-mint) / 0.25);
  }
  .y-btn-ink-block {
    @apply y-btn-ink w-full rounded-full;
    min-height: 3.25rem;
  }
  /* Small mono badge next to the logo on sub-sites ("docs", "status"). */
  .y-site-badge {
    @apply inline-flex items-center rounded-sm border px-2 py-0.5 font-mono text-xs text-y-mint-text;
    border-color: rgb(var(--y-mint) / 0.4);
    background: rgb(var(--y-mint) / 0.06);
  }
  /* Segmented control (e.g. "Feok DNS / Custom NS", "30 days / 90 days"). */
  .y-seg {
    @apply inline-flex gap-0.5 rounded-full border border-y-line bg-y-surface p-1;
  }
  .y-seg > button,
  .y-seg > a {
    @apply min-h-[2.25rem] rounded-full px-4 text-[13px] font-medium text-y-muted transition-colors duration-150 hover:text-y-text;
  }
  .y-seg > .is-active,
  .y-seg > [aria-pressed="true"] {
    @apply bg-y-line text-y-text;
  }
  /* Card that lifts its border/background on hover (bento tiles, choice cards). */
  .y-card {
    @apply rounded-xl border border-y-line bg-y-surface transition-all duration-200;
    box-shadow: var(--y-shadow);
  }
  a.y-card:hover,
  button.y-card:hover,
  .y-card.is-hoverable:hover {
    @apply border-y-line-strong bg-y-surface-2;
    transform: translateY(-2px);
  }
  /* Selectable option card (radio-like). */
  .y-choice {
    @apply flex flex-col gap-1 rounded-lg border border-y-line bg-y-surface p-3.5 text-left transition-colors duration-150 hover:border-y-line-strong;
  }
  .y-choice.is-active,
  .y-choice[aria-pressed="true"],
  .y-choice[aria-checked="true"] {
    border-color: rgb(var(--y-mint) / 0.6);
    background: rgb(var(--y-mint) / 0.06);
  }
  .y-kbd {
    @apply inline-flex items-center rounded-[6px] border border-y-line-strong px-1.5 font-mono text-[11px] leading-5 text-y-faint;
  }
  /* Numbered step bullet (docs steps, "what happens next"). */
  .y-step-num {
    @apply inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-y-mint font-mono text-[13px] font-semibold text-y-on-mint;
  }
  .y-step-num-muted {
    @apply inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-y-surface-2 font-mono text-[13px] font-semibold text-y-muted;
  }
  /* Accordion rows (FAQ). */
  .y-faq details {
    @apply border-b border-y-line py-5;
  }
  .y-faq summary {
    @apply flex cursor-pointer list-none items-start justify-between gap-4 text-[17px] font-medium leading-[26px] text-y-text;
  }
  .y-faq summary::-webkit-details-marker {
    display: none;
  }
  .y-faq summary .y-faq-plus {
    @apply text-[22px] leading-[26px] text-y-mint-text transition-transform duration-200;
  }
  .y-faq details[open] .y-faq-plus {
    transform: rotate(45deg);
  }
  /* Glowing status dot. */
  .y-dot-live {
    @apply inline-block h-2 w-2 shrink-0 rounded-full bg-y-mint;
    box-shadow: 0 0 10px rgb(var(--y-mint) / 0.7);
  }
}
/* ---------- Chinese typography ----------
   Han glyphs fill the whole em box and have no ascenders, case or kerning, so the Latin
   display settings (line-height under 1, negative tracking) make Chinese lines collide. */
:lang(zh) .y-headline {
  font-weight: 800;
  line-height: 1.16;
  letter-spacing: 0.02em;
}
:lang(zh) :is(.y-title, .text-display, .text-h1, .text-h2) {
  line-height: 1.28;
  letter-spacing: 0.01em;
}
:lang(zh) :is(h1, h2, h3)[class*="leading-[1.0"],
:lang(zh) :is(h1, h2, h3)[class*="leading-none"] {
  line-height: 1.28;
}
:lang(zh) [class*="tracking-[-"] {
  letter-spacing: 0;
}
:lang(zh) :is(.y-eyebrow, .y-label) {
  letter-spacing: 0.04em;
}
:lang(zh) :is(.y-lead, .y-faq details > p) {
  line-height: 1.8;
}
:lang(zh) :is(.y-headline, .y-title) {
  line-break: strict;
  text-wrap: balance;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
  }
}



.doc-section {
  display: flex;
  flex-direction: column;
  gap: 14px;
  border-top: 1px solid rgb(var(--y-line));
  padding: 32px 0;
  line-height: 26px;
}
.doc-h2 {
  margin: 0;
  display: flex;
  align-items: baseline;
  gap: 14px;
  font-size: 24px;
  line-height: 32px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: rgb(var(--y-text));
}
.doc-h2 span {
  font-family: 'Geist Mono', ui-monospace, monospace;
  font-size: 14px;
  font-weight: 500;
  color: rgb(var(--y-mint-text));
}
.doc-p {
  margin: 0;
  color: rgb(var(--y-muted));
}
.doc-list {
  margin: 0;
  padding-left: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: rgb(var(--y-muted));
}
.doc-list li::marker {
  color: rgb(var(--y-mint-text));
}
.doc-link {
  color: rgb(var(--y-mint-text));
  text-decoration: underline;
  text-decoration-color: rgb(var(--y-mint-text) / 0.4);
  text-underline-offset: 3px;
}
.doc-link:hover {
  color: rgb(var(--y-mint-hover));
}


/* The global focus style paints inputs mint, which would hide a field the server rejected. */
.input-error,
.input-error:focus,
.select-error,
.select-error:focus,
.textarea-error,
.textarea-error:focus {
  border-color: rgb(var(--y-danger) / 0.8);
  outline-color: rgb(var(--y-danger) / 0.4);
}


.partner-msg-collapsed {
  max-height: 9rem;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(to bottom, #000 60%, transparent);
  mask-image: linear-gradient(to bottom, #000 60%, transparent);
}


.docs-body {
  counter-reset: docs-h2;
  font-size: 15px;
  line-height: 26px;
}
.docs-body h1 {
  margin: 32px 0 0;
  font-size: 22px;
  font-weight: 700;
  line-height: 30px;
  letter-spacing: -0.015em;
  color: rgb(var(--y-text));
  scroll-margin-top: 96px;
}
.docs-body h2 {
  counter-increment: docs-h2;
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 40px 0 0;
  font-size: 26px;
  font-weight: 700;
  line-height: 32px;
  letter-spacing: -0.02em;
  color: rgb(var(--y-text));
  scroll-margin-top: 96px;
}
.docs-body h2::before {
  content: counter(docs-h2);
  display: inline-flex;
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  background: rgb(var(--y-mint));
  color: rgb(var(--y-on-mint));
  font-family: 'Geist Mono', ui-monospace, monospace;
  font-size: 14px;
  font-weight: 500;
}
.docs-body h3 {
  margin: 28px 0 0;
  font-size: 19px;
  font-weight: 600;
  line-height: 26px;
  letter-spacing: -0.01em;
  color: rgb(var(--y-text));
  scroll-margin-top: 96px;
}
.docs-body p,
.docs-body ul,
.docs-body ol {
  margin: 16px 0 0;
}
.docs-body li {
  margin-top: 6px;
}
.docs-body ul > li::marker {
  color: rgb(var(--y-mint));
}
.docs-body ol > li::marker {
  color: rgb(var(--y-mint-text));
  font-family: 'Geist Mono', ui-monospace, monospace;
}
.docs-body a {
  color: rgb(var(--y-mint-text));
}
.docs-body hr {
  margin: 32px 0;
  border-color: rgb(var(--y-line));
}
.docs-body code {
  font-size: 0.875em;
}
.docs-body code::before,
.docs-body code::after {
  content: none;
}

/* Code blocks: recessed card with a copy button. */
.docs-body .docs-pre {
  position: relative;
  margin: 20px 0 0;
}
.docs-body .docs-pre pre {
  margin: 0;
  border: 1px solid rgb(var(--y-line));
  border-radius: 12px;
  background: rgb(var(--y-bg));
  padding: 14px 16px;
  padding-right: 72px;
  font-size: 14px;
  line-height: 22px;
  overflow-x: auto;
}
.docs-body .docs-copy {
  position: absolute;
  top: 10px;
  right: 10px;
  min-height: 30px;
  cursor: pointer;
  border: 1px solid rgb(var(--y-line-strong));
  border-radius: 6px;
  background: transparent;
  padding: 4px 10px;
  font-family: 'Geist Mono', ui-monospace, monospace;
  font-size: 12px;
  font-weight: 500;
  line-height: 16px;
  color: rgb(var(--y-muted));
  transition: background-color 150ms, color 150ms;
}
.docs-body .docs-copy:hover {
  background: rgb(var(--y-surface-2));
  color: rgb(var(--y-text));
}
.docs-body .docs-copy.is-copied {
  color: rgb(var(--y-mint-text));
  border-color: rgb(var(--y-mint) / 0.5);
}

/* Tables: card with a copy header row. */
.docs-body .docs-table-card {
  margin: 20px 0 0;
  overflow: hidden;
  border: 1px solid rgb(var(--y-line));
  border-radius: 12px;
  background: rgb(var(--y-surface));
}
.docs-body .docs-table-head {
  position: relative;
  display: flex;
  min-height: 46px;
  align-items: center;
  justify-content: flex-end;
  border-bottom: 1px solid rgb(var(--y-line));
  padding: 8px;
}
.docs-body .docs-table-head .docs-copy {
  position: static;
}
.docs-body .docs-table-scroll {
  overflow-x: auto;
}
.docs-body .docs-table-card table {
  width: 100%;
  margin: 0;
  border-collapse: collapse;
  font-family: 'Geist Mono', ui-monospace, monospace;
  font-size: 14px;
  line-height: 20px;
}
.docs-body .docs-table-card thead th {
  border: 0;
  padding: 12px 16px;
  text-align: left;
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: rgb(var(--y-faint));
  white-space: nowrap;
}
.docs-body .docs-table-card tbody td {
  border: 0;
  border-top: 1px solid rgb(var(--y-line));
  padding: 12px 16px;
  color: rgb(var(--y-text));
}
.docs-body .docs-table-card tbody td:first-child {
  color: rgb(var(--y-mint-text));
}
.docs-body .docs-table-card thead {
  border: 0;
}

/* Blockquotes become callouts. */
.docs-body blockquote {
  margin: 20px 0 0;
  border: 1px solid;
  border-radius: 12px;
  padding: 14px 16px;
  font-style: normal;
  font-weight: 400;
}
.docs-body blockquote.docs-quote-info {
  background: rgb(var(--y-mint) / 0.07);
  border-color: rgb(var(--y-mint) / 0.3);
}
.docs-body blockquote.docs-quote-warn {
  background: rgb(var(--y-warn) / 0.08);
  border-color: rgb(var(--y-warn) / 0.35);
}
.docs-body blockquote p {
  margin: 0;
  color: rgb(var(--y-text));
}
.docs-body blockquote p::before,
.docs-body blockquote p::after {
  content: none;
}
.docs-body blockquote p + p {
  margin-top: 8px;
}

.docs-pn {
  flex: 1 1 240px;
  border: 1px solid rgb(var(--y-line));
  border-radius: 12px;
  padding: 16px 20px;
  transition: border-color 150ms;
}
.docs-pn:hover {
  border-color: rgb(var(--y-line-strong));
}


.whois-row {
  @apply grid gap-1 px-5 py-3.5 sm:grid-cols-[11rem_1fr] sm:items-center sm:gap-4;
}


.docs-search-input {
  outline: none;
  transition: border-color 150ms;
}
.docs-search-input:focus {
  border-color: rgb(var(--y-mint) / 0.7);
}
.docs-search-input::-webkit-search-cancel-button {
  display: none;
}


.docs-side-link {
  position: relative;
  display: block;
  border-radius: 8px;
  padding: 6px 12px;
  color: rgb(var(--y-muted));
  transition: color 150ms, background-color 150ms;
}
.docs-side-link:hover {
  color: rgb(var(--y-text));
  background: rgb(var(--y-surface));
}
.docs-side-link.is-active {
  color: rgb(var(--y-text));
  background: rgb(var(--y-surface));
}
.docs-side-link.is-active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 6px;
  bottom: 6px;
  width: 2px;
  border-radius: 2px;
  background: rgb(var(--y-mint));
}


.y-field-error {
  margin: 0;
  font-size: 0.8125rem;
  line-height: 1.25rem;
  color: rgb(var(--y-danger-text));
}
/* The global focus style paints inputs mint, which would hide a field that failed validation. */
.input-error,
.input-error:focus,
.textarea-error,
.textarea-error:focus {
  border-color: rgb(var(--y-danger) / 0.8);
  outline-color: rgb(var(--y-danger) / 0.4);
}
.partner-choice:focus-within {
  outline: 2px solid rgb(var(--y-mint) / 0.6);
  outline-offset: 2px;
}
.partner-choice-error:not(.is-active) {
  border-color: rgb(var(--y-danger) / 0.5);
}
.partner-hp {
  position: absolute;
  left: -10000px;
  top: auto;
  width: 1px;
  height: 1px;
  overflow: hidden;
}


.sponsor-monogram {
  background: rgb(var(--y-mint) / 0.08);
  border-color: rgb(var(--y-mint) / 0.3);
}


:root {
  color-scheme: dark;
  --bg: #080b14;
  --surface: #0e1423;
  --raised: #141d30;
  --line: #22304a;
  --line-strong: #324563;
  --ink: #e8eefb;
  --muted: #a5b2c9;
  --faint: #8a9ab8;
  --accent: #83b5ff;
  --button: #83b5ff;
  --button-hover: #a9cbff;
  --on-button: #071b39;
  --positive: #a5e9dd;
  --danger: #ffafb2;
  --radius: 16px;
  --gutter: clamp(20px, 4vw, 40px);
}
:root[data-theme="light"] {
  color-scheme: light;
  --bg: #f7f9fd;
  --surface: #fff;
  --raised: #eef3fb;
  --line: #d9e2f0;
  --line-strong: #bdcbe1;
  --ink: #131e32;
  --muted: #445778;
  --faint: #576b8f;
  --accent: #205dad;
  --button: #245eb2;
  --button-hover: #194886;
  --on-button: #fff;
  --positive: #17695c;
  --danger: #96363a;
}
*, *::before, *::after { box-sizing: border-box; }
html { width: 100%; max-width: 100%; }
body { margin: 0; width: 100%; min-height: 100vh; display: flex; flex-direction: column; overflow-x: clip; background: var(--bg); color: var(--ink); font: 400 15px/1.6 var(--geist), system-ui, sans-serif; }
main { flex: 1; min-width: 0; width: 100%; }
.site-content { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.site-footer { width: 100%; }
h1, h2, h3, p, ul, figure { margin: 0; }
h1, h2, h3 { line-height: 1.22; letter-spacing: -.035em; }
a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; text-underline-offset: 3px; }
button, input, textarea { font: inherit; color: inherit; }
button { cursor: pointer; }
button:disabled, input:disabled { cursor: default; opacity: .65; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
[hidden] { display: none !important; }
/* Avoid min(100% - var()) width: WebKit can keep the old computed width
   after an iPad window resize, leaving the page stuck at the narrow width. */
.container { width: 100%; max-width: calc(1112px + 2 * var(--gutter)); margin-inline: auto; padding-inline: var(--gutter); }
.mono { font-family: var(--geist-mono), ui-monospace, monospace; }
.break-word { overflow-wrap: anywhere; }
.muted { color: var(--muted); }
.accent { color: var(--accent); }
.positive { color: var(--positive); }
.fine-print { font-size: .86rem; color: var(--muted); }
.full-width { width: 100%; }

.footer-inner { display: flex; align-items: center; gap: 22px; justify-content: space-between; }
.brand { display: inline-flex; align-items: center; gap: 8px; min-width: 0; color: var(--ink); font-weight: 800; letter-spacing: -.04em; white-space: nowrap; }
.brand span { overflow: hidden; text-overflow: ellipsis; }
.brand img { border-radius: 8px; }
.footer-inner nav { display: flex; align-items: center; gap: 19px; }
.footer-inner a:not(.brand), .docs-link { display: inline-flex; align-items: center; gap: 5px; color: var(--muted); font-weight: 600; }
.footer-inner a:hover, .docs-link:hover { color: var(--ink); }
.icon-button { display: inline-flex; justify-content: center; align-items: center; gap: 4px; min-width: 36px; min-height: 40px; border: 0; border-radius: 9px; background: transparent; color: var(--muted); }
.icon-button:hover { background: var(--raised); color: var(--ink); }
.skip-link { position: fixed; top: 0; left: var(--gutter); z-index: 55; transform: translateY(-150%); padding: 8px 12px; background: var(--surface); }
.skip-link:focus { transform: translateY(6px); }
.site-footer { margin-top: 32px; border-top: 1px solid var(--line); color: var(--muted); }
.footer-inner { min-height: 90px; flex-wrap: wrap; padding-block: 16px; }
.button { display: inline-flex; min-height: 42px; padding: 8px 15px; align-items: center; justify-content: center; gap: 7px; border: 1px solid transparent; border-radius: 10px; font-size: .89rem; font-weight: 600; text-decoration: none; }
.button:hover { text-decoration: none; }
.button-primary { background: var(--button); color: var(--on-button); }
.button-primary:hover:not(:disabled) { background: var(--button-hover); }
.button-quiet { border-color: var(--line-strong); background: var(--surface); color: var(--ink); }
.button-quiet:hover:not(:disabled) { background: var(--raised); }
.button-danger { border-color: var(--line-strong); background: var(--surface); color: var(--danger); }
.text-button { padding: 0; border: 0; background: none; color: var(--accent); text-decoration: underline; text-underline-offset: 3px; font-weight: 600; }
.panel { padding: clamp(16px, 3vw, 28px); border: 1px solid var(--line); border-radius: var(--radius); background: var(--surface); }
.form-stack { display: grid; gap: 12px; }
.form-stack label { color: var(--ink); font-weight: 600; }
.form-stack label:not([for]) { display: grid; gap: 6px; }
.form-stack input, .form-stack .choice-select, .form-stack textarea, .field { width: 100%; min-width: 0; min-height: 43px; padding: 8px 11px; border: 1px solid var(--line-strong); border-radius: 9px; background: var(--bg); font-weight: 400; }
.form-stack input[type="checkbox"] { width: 18px; min-height: unset; accent-color: var(--accent); }
.feedback { padding: 11px 14px; border: 1px solid var(--line-strong); border-radius: 10px; background: var(--surface); overflow-wrap: anywhere; }
.error { color: var(--danger); }
.stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }
.row { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }

.home-hero { background: radial-gradient(ellipse at 83% 4%, color-mix(in srgb, var(--accent) 8%, transparent), transparent 62%); }
.hero-grid { display: grid; grid-template-columns: minmax(0, 1.02fr) minmax(0, 1fr); align-items: center; gap: clamp(30px, 4.5vw, 64px); padding-block: clamp(56px, 6vw, 88px) 56px; }
.kicker { display: flex; gap: 8px; align-items: center; color: var(--accent); font-size: .9rem; font-weight: 600; }
.hero-copy h1 { margin-top: 23px; font-size: clamp(2.6rem, 5vw, 4.55rem); font-weight: 800; line-height: 1.11; letter-spacing: -.06em; }
.hero-copy h1:lang(zh) { font-size: clamp(2.2rem, 4.65vw, 4.2rem); line-height: 1.23; letter-spacing: -.042em; }
.hero-copy h1 em { color: var(--accent); font-style: normal; }
.intro { max-width: 34rem; margin-top: 23px; color: var(--muted); font-size: 1.02rem; }
.domain-search { margin-top: 29px; gap: 10px; }
.search-frame { display: grid; grid-template-columns: auto minmax(0, 1fr) auto auto; align-items: stretch; padding: 6px; min-height: 62px; border: 1px solid var(--line-strong); border-radius: 15px; background: var(--surface); }
.search-frame:focus-within { border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 15%, transparent); }
.search-frame input, .search-frame .choice-select { border: 0; background: transparent; border-radius: 0; font-family: var(--geist-mono), monospace; }
.search-frame input { padding-inline: 0 6px; min-width: 0; font-size: 1rem; }
.search-frame input:focus { outline: none; }
.search-frame input::placeholder { color: var(--faint); }
.search-frame .choice-select { max-width: clamp(102px, 13vw, 145px); border-left: 1px solid var(--line); font-size: .81rem; padding-right: 6px; }
.search-frame option { background: var(--surface); }
.search-frame .button { white-space: nowrap; }
.search-icon { align-self: center; margin-inline: 10px; color: var(--faint); }
.examples { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; color: var(--muted); font-size: .8rem; }
.examples button { display: inline-flex; align-items: center; gap: 4px; min-height: 34px; padding-inline: 8px; border: 1px solid var(--line); border-radius: 7px; background: transparent; font: .75rem var(--geist-mono), monospace; }
.examples button:hover:not(:disabled) { border-color: var(--accent); color: var(--accent); }
.docs-link { margin-top: 15px; min-height: 44px; font-size: .9rem; }
.search-result { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
.hero-visual { position: relative; isolation: isolate; min-width: 0; width: 100%; aspect-ratio: 1.2; min-height: 390px; overflow: hidden; border-radius: 24px; border: 1px solid var(--line-strong); background: #0a1519; }
.hero-visual img { object-fit: cover; object-position: 58% 75%; }
.hero-visual figcaption { position: relative; z-index: 1; padding: clamp(24px, 4vw, 49px); padding-top: clamp(52px, 8vw, 108px); color: #bed0d2; font-size: .82rem; }
.hero-visual button { display: inline-flex; align-items: center; justify-content: flex-start; max-width: 100%; gap: 12px; min-height: 58px; margin-block: 9px; padding: 8px 15px; border: 1px solid #4d7774; border-radius: 12px; background: #102225ed; color: #f2fffc; font: clamp(.8rem, 1.6vw, 1.2rem) var(--geist-mono), monospace; text-align: left; }
.hero-visual button span { min-width: 0; overflow-wrap: anywhere; }
.hero-visual button svg { flex: none; }
.hero-visual button:hover:not(:disabled) { border-color: #a5e9dd; }
.hero-visual em, .hero-visual button svg:first-child { color: #a5e9dd; font-style: normal; }
.capabilities { border-block: 1px solid var(--line); background: color-mix(in srgb, var(--surface) 65%, var(--bg)); }
.capabilities ul { display: flex; flex-wrap: wrap; gap: 10px 27px; list-style: none; padding-block: 21px; color: var(--muted); }
.capabilities b { font-family: var(--geist-mono), monospace; color: var(--ink); font-weight: 400; }
.home-features { padding-block: 70px 45px; }
.home-features h2, .page-title h1 { font-size: clamp(1.9rem, 4vw, 3.1rem); }
.feature-grid, .stat-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin-top: 22px; }
.feature { display: grid; gap: 8px; }
.feature svg { color: var(--accent); }
.feature p { color: var(--muted); }
.account-shell { display: grid; grid-template-columns: minmax(0, 1fr); min-height: calc(100svh - 190px); place-items: center; padding-block: clamp(32px, 8vw, 100px); }
.account-card { display: grid; grid-template-columns: minmax(0, 1fr); text-align: center; padding: clamp(22px, 5vw, 36px); gap: 17px; width: min(100%, 440px); }
.account-card form { text-align: start; }
.account-card > svg { box-sizing: content-box; padding: 13px; background: var(--raised); border-radius: 16px; justify-self: center; }
.account-card h1 { overflow-wrap: anywhere; font-size: clamp(1.65rem, 4vw, 2.2rem); }

@media (max-width: 925px) {
  .hero-grid { grid-template-columns: minmax(0, 1fr); gap: 28px; padding-block: 48px 36px; }
  .hero-visual { min-height: 285px; max-height: 365px; aspect-ratio: auto; }
  .hero-visual figcaption { padding-top: 50px; }
}
@media (max-width: 550px) {
  .hero-grid { padding-top: 38px; }
  .hero-visual { min-height: 240px; border-radius: 17px; }
  .search-frame { grid-template-columns: auto minmax(0, 1fr) auto; }
  .search-frame .button { grid-column: 1 / -1; margin-top: 4px; }
  .capabilities ul { gap: 7px 16px; }
  .feature-grid { grid-template-columns: 1fr; }
  .home-features { padding-block: 45px 30px; }
}

.workspace-page { display: grid; grid-template-columns: minmax(0, 1fr); gap: 22px; padding-block: 28px 55px; }
.page-title, .section-heading { display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 12px; min-width: 0; }
.page-title h1 { overflow-wrap: anywhere; }
.page-title p, .section-heading p { margin-top: 5px; }
.stat-grid { margin-top: 0; }
.stat { display: grid; gap: 7px; }
.stat span, .stat small { color: var(--muted); }
.stat strong { font-size: 2rem; font-family: var(--geist-mono), monospace; }
.stat small { font-size: 1rem; }
.recent-domain { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding-block: 11px 3px; border-top: 1px solid var(--line); }
.empty-state { display: grid; place-items: center; gap: 14px; padding-block: 38px; }
.domain-workbench { min-width: 0; display: grid; grid-template-columns: minmax(195px, .9fr) minmax(0, 2.6fr); gap: 18px; align-items: start; }
.domain-sidebar { padding: 12px; }
.domain-filter { position: relative; display: block; }
.domain-filter svg { position: absolute; top: 13px; left: 10px; color: var(--faint); }
.domain-filter .field { padding-left: 34px; }
.domain-list { display: grid; gap: 4px; margin-top: 12px; }
.domain-list a { display: flex; justify-content: space-between; gap: 4px; align-items: center; padding: 8px 9px; border: 1px solid transparent; border-radius: 8px; font-size: .85rem; color: var(--ink); }
.domain-list a:hover, .domain-list a[aria-current] { background: var(--raised); border-color: var(--line); text-decoration: none; }
.status { display: inline-flex; align-items: center; gap: 5px; font-size: .76rem; font-weight: 600; white-space: nowrap; }
.status::before { content: ""; height: 6px; width: 6px; border-radius: 50%; background: currentColor; }
.domain-detail { min-width: 0; }
.domain-summary h2 { font-size: clamp(1.18rem, 3vw, 1.65rem); }
.domain-meta { color: var(--muted); font-size: .89rem; }
.domain-meta b { margin-inline: 3px 9px; color: var(--ink); }
.legacy-link { display: inline-flex; align-items: center; gap: 5px; width: fit-content; }
.record-table { overflow: auto; }
.record-table table { width: 100%; min-width: 555px; table-layout: fixed; border-collapse: collapse; text-align: left; }
.record-table th, .record-table td { padding: 10px 8px; border-bottom: 1px solid var(--line); vertical-align: middle; }
.record-table th { color: var(--muted); font-size: .83rem; font-weight: 600; }
.record-table th:nth-child(1) { width: 20%; }
.record-table th:nth-child(3) { width: 12%; }
.record-table th:nth-child(4), .record-table th:nth-child(5) { width: 16%; }
.record-table td { font-size: .85rem; }
.record-type { display: inline-block; margin-right: 6px; padding: 1px 5px; border: 1px solid var(--line-strong); border-radius: 5px; background: var(--raised); color: var(--accent); }
.record-filter { max-width: 300px; }
.record-form { padding: 14px; border: 1px solid var(--line-strong); border-radius: 12px; background: var(--raised); }
.record-fields { display: grid; grid-template-columns: minmax(84px, .7fr) minmax(100px, 1.35fr) repeat(2, minmax(72px, .7fr)); gap: 10px; }
.sync-button { justify-self: start; }
.ds-record { padding: 9px 10px; border-radius: 8px; background: var(--bg); }
@media (max-width: 1023px) {
  .mobile-brand span { overflow: hidden; text-overflow: ellipsis; }
  .mobile-sheet .icon-button { min-width: 44px; min-height: 44px; }
}
@media (max-width: 800px) {
  .domain-workbench { grid-template-columns: minmax(0, 1fr); }
  .domain-list { max-height: 220px; overflow: auto; }
}
@media (max-width: 550px) {
  .record-fields { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .workspace-page { gap: 16px; padding-block: 22px 28px; }
  .page-title h1 { font-size: 1.55rem; }
  .stat-grid { gap: 7px; }
  .stat { align-content: space-between; padding: 14px 9px; border-radius: 12px; font-size: .8rem; }
  .stat strong { font-size: 1.3rem; line-height: 1.3; overflow-wrap: anywhere; }
  .stat small { font-size: .76rem; }
  .footer-inner nav { flex-wrap: wrap; gap: 10px 16px; }
  .record-filter { max-width: none; }
  .domain-list { max-height: 150px; }
  .field, .form-stack input, .form-stack .choice-select { font-size: 16px; }
}
@media (max-width: 680px) {
  .record-table table, .record-table tbody { display: block; min-width: 0; }
  .record-table thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .record-table tr {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 7px 10px;
    padding-block: 14px 4px;
    border-top: 1px solid var(--line);
    align-items: center;
  }
  .record-table td { border: 0; padding: 0; }
  .record-table td:nth-child(2) { grid-column: 1 / -1; }
  .record-table td:nth-child(3) { color: var(--muted); font-size: .78rem; }
  .record-table td:nth-child(3)::before { content: "TTL "; }
  .record-table td:nth-child(4) { grid-area: 1 / 2; justify-self: end; max-width: 34vw; }
  .record-table td:last-child .text-button { min-height: 44px; }
}

/* Page hierarchy and shared application surfaces */
.view-loader, .view-empty {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 10px;
  padding: clamp(36px, 6vw, 72px) 22px;
  text-align: center;
  color: var(--muted);
  font-size: 14px;
}
.view-loader svg { color: var(--accent); }
.view-empty > div:first-child { padding: 14px; border-radius: 16px; color: var(--accent); background: var(--raised); }
.view-empty h3 { color: var(--ink); font-size: 18px; }
.view-empty p { max-width: 31rem; }
.view-empty .btn { margin-top: 8px; }
.view-heading { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; }
.view-heading > div { min-width: 0; }
.view-heading h1 { margin-block: 4px; font-size: clamp(24px, 2.7vw, 32px); font-weight: 650; overflow-wrap: anywhere; }
.view-description { color: var(--muted); max-width: 45rem; font-size: 14px; }
.view-actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.view-toast {
  position: fixed; z-index: 100; bottom: max(26px, env(safe-area-inset-bottom)); left: 50%; transform: translateX(-50%);
  width: max-content; max-width: min(90vw, 480px); overflow-wrap: anywhere; text-align: center;
  border: 1px solid var(--line-strong); border-radius: 14px; background: var(--raised); padding: 12px 18px;
  color: var(--ink); box-shadow: 0 6px 28px #04091833;
}
.view-toast[data-tone="error"] { color: var(--danger); }
.portal { color: var(--ink); background: transparent; min-width: 0; }
.portal .workspace-page :is(.y-page,.y-page-wide) { padding: 0; }
.portal :is(.y-page,.y-page-wide) { gap: 24px; min-width: 0; }
.portal .y-page > *, .portal .y-page-wide > * { min-width: 0; }
.portal :is(.y-panel,.y-tile,.y-link-tile) { border-radius: 16px; }
.portal :is(.btn,.input,.select,.textarea) { border-radius: 10px; }
.portal .btn-circle { border-radius: 50%; }
.portal a.btn:hover, .portal a.y-link-tile:hover, .mobile-brand:hover { text-decoration: none; }
.portal .btn { min-height: 42px; height: auto; }
.portal .btn-sm { min-height: 35px; }
.portal .btn-xs { min-height: 28px; }
.portal .modal-box { max-height: 88dvh; border-radius: 18px; }
.portal .modal { z-index: 60; }
.docs-frame { display: grid; grid-template-columns: 218px minmax(0, 1fr); gap: 26px; align-items: start; }
.docs-frame > aside {
  position: sticky; top: 20px; max-height: calc(100dvh - 40px); overflow: auto; scrollbar-width: thin;
  scrollbar-color: var(--line-strong) transparent; padding: 4px 12px 8px 0;
}
.admin-content { min-width: 0; margin-inline: auto; max-width: 1240px; padding: 0 var(--gutter); }
.admin-content .y-page { padding-inline: 0; }
.admin-content .view-heading .y-eyebrow { display: none; }
.admin-grid, .admin-metrics { display: grid; gap: 14px; grid-template-columns: repeat(3, minmax(0, 1fr)); }
.admin-grid .y-link-tile { min-width: 0; display: flex; align-items: center; }
.admin-grid .y-link-tile:hover { border-color: var(--accent); }
.admin-grid .y-icon-tile { border-radius: 12px; background: var(--raised); color: var(--accent); }
.metric-card {
  padding: clamp(15px, 2.1vw, 25px);
  border-radius: 16px;
  border: 1px solid var(--line);
  background: var(--surface);
  display: grid;
  align-content: start;
  gap: 7px;
  min-width: 0;
}
.metric-card .y-label { color: var(--muted); font-size: 14px; font-weight: 500; }
.metric-card svg { color: var(--accent); }
.metric-card:nth-child(2) svg { color: var(--positive); }
.metric-card:nth-child(3) svg { color: #cf9a5a; }
.metric-card > p { overflow-wrap: anywhere; }
.docs-frame > aside { display: grid; gap: 24px; padding-top: 16px; }
.docs-frame > aside > div:first-child { z-index: 2; }
.docs-fold { display: none; }
@media (prefers-reduced-motion: no-preference) {
  .view-loader svg { animation: oauth-spin .95s linear infinite; }
  .admin-grid .y-link-tile { transition: background .2s, border-color .2s, transform .2s; }
  .admin-grid .y-link-tile:hover { transform: translateY(-2px); }
  .portal .modal-box { transition: opacity .18s, transform .22s; }
}
@media (max-width: 1179px) {
  .admin-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 1023px) {
  .docs-frame { grid-template-columns: minmax(0, 1fr); gap: 0; }
  .docs-index { display: none; }
  .docs-frame > aside { position: relative; top: auto; overflow: visible; max-height: none; gap: 12px; padding-right: 0; }
  .docs-fold { display: block; }
  .docs-fold summary { padding-block: 7px; color: var(--muted); }
  .portal[data-path="/domains"] .y-page-wide aside { display: grid; grid-template-columns: 1fr auto; gap: 12px; }
  .portal[data-path="/domains"] aside > div { min-width: 0; grid-column: 1 / -1; }
  .portal[data-path="/domains"] aside > a.btn { grid-area: 1 / 2; min-height: 36px; padding: 5px 10px; }
  .portal[data-path="/domains"] aside [role=list] { max-height: 160px; overflow: auto; }
  .portal[data-path="/domains"] aside [role=tablist] { display: flex; overflow: auto; }
  .portal[data-path="/domains"] aside .tab { min-width: max-content; }
}
@media (max-width: 640px) {
  :root { --gutter: 16px; }
  .portal .y-page, .portal .y-page-wide { padding-block: 22px; gap: 18px; }
  .portal .y-panel-header { padding: 15px; }
  .portal .y-page :is(input,textarea,.choice-select) { max-width: 100%; }
  .portal .view-heading { gap: 12px; }
  .portal .view-actions { width: 100%; }
  .admin-grid { grid-template-columns: minmax(0, 1fr); gap: 9px; }
  .admin-grid .y-link-tile { padding: 12px; }
  .admin-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .metric-card { gap: 6px; }
  .metric-card > p:nth-child(2) { font-size: 22px; line-height: 1.35; }
  .metric-card:last-child { grid-column: 1 / -1; grid-template-columns: 1fr auto; align-items: center; }
  .metric-card:last-child > p:nth-child(2) { grid-area: 1 / 2 / 3; }
  .metric-card:last-child svg { display: none; }
  .portal .modal { padding: 10px; }
  .portal .modal-box { width: 100%; padding: 18px; }
}

/* Keep data dense on large screens and read rows vertically on narrow ones. */
.portal .y-table .y-domain { min-width: 10rem; overflow-wrap: anywhere; }
.portal .y-table th { white-space: nowrap; }
.order-filters { max-width: 100%; overflow-x: auto; scrollbar-width: thin; }
.order-filters .tabs { width: 100%; display: flex; }
.order-filters .tab { flex: 1; min-width: max-content; padding-inline: 9px; }
@media (max-width: 760px) {
  .portal table[data-responsive="rows"], .portal table[data-responsive="rows"] tbody {
    display: block;
    min-width: 0;
    width: 100%;
  }
  .portal table[data-responsive="rows"] thead {
    position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%);
  }
  .portal table[data-responsive="rows"] tbody tr {
    display: grid;
    grid-template-columns: minmax(0,1fr);
    gap: 9px; padding: 16px;
    border-bottom: 1px solid var(--line);
  }
  .portal table[data-responsive="rows"] tbody tr:last-child { border: none; }
  .portal table[data-responsive="rows"] td {
    display: grid;
    grid-template-columns: minmax(0, 30%) minmax(0, 1fr);
    gap: 10px; align-items: center;
    padding: 0; border: 0;
    width: auto; white-space: normal;
    font-size: 13px;
    overflow-wrap: anywhere;
    text-align: start;
  }
  .portal table[data-responsive="rows"] td > * { min-width: 0; max-width: 100%; }
  .portal table[data-responsive="rows"] td > .flex { flex-wrap: wrap; justify-content: flex-start; }
  .portal table[data-responsive="rows"] td > :nth-child(n+2) { grid-column: 2; }
  .portal table[data-responsive="rows"] td::before {
    content: attr(data-label);
    align-self: center; font: 400 12px/1.55 system-ui,sans-serif; color: var(--muted);
  }
  .portal .domain-filters { display: flex; flex-wrap: wrap; gap: 8px; }
  .portal .domain-filters button { display: flex; flex: 1 0 auto; align-items: center; justify-content: center; gap: 7px; min-height: 44px; border-radius: 12px; padding: 9px; }
  .portal .domain-filters button > span:last-child { margin: 0; font-size: 14px; line-height: 1.4; }
  .portal .domain-filters button[aria-pressed="true"] .y-label { color: var(--accent); }
}

/* The landing page and sign-in flow share the brand mark and blue horizon. */
.account-shell {
  position: relative;
  isolation: isolate;
  padding-block: 42px;
}
.account-shell::before {
  content: ""; position: absolute; inset: 0; z-index: -1;
  background: radial-gradient(ellipse at 50% 42%, color-mix(in srgb, var(--accent) 13%, transparent), transparent 64%);
}
.account-card { gap: 18px; border-radius: 22px; box-shadow: 0 12px 52px #02153b12; }
.account-card img { justify-self: center; border-radius: 15px; }
.account-card h1 { font-weight: 650; font-size: clamp(24px, 3vw, 29px); }
.account-card h1 + p { margin-top: -10px; font-size: 14px; }
.account-card .button-primary { min-height: 46px; }
.account-card .fine-print a { color: var(--muted); }
.search-frame .choice-select { width: clamp(112px, 14vw, 154px); max-width: none; padding-inline: 10px 4px; }
.hero-visual figcaption { padding-top: clamp(35px, 7vw, 85px); }
.hero-visual button { max-width: 100%; }
.dashboard-welcome { align-items: center; }
.dashboard-welcome h1, .recent-domains h2, .domain-detail h2 { font-weight: 650; }
.dashboard-welcome h1 { font-size: clamp(25px, 3vw, 32px); }
.dashboard-welcome p { font-size: 14px; }
.stat > span { display: flex; align-items: center; gap: 8px; }
.stat svg { color: var(--accent); }
.stat:nth-child(2) svg { color: var(--positive); }
.stat:nth-child(3) svg { color: #ad98da; }
.recent-domains { gap: 0; padding-block: 6px; }
.recent-domains h2, .domain-detail h2 { font-size: 18px; }
.recent-domains .section-heading { padding-block: 14px; align-items: center; }
.recent-domains .section-heading a { display: inline-flex; align-items: center; gap: 4px; font-size: 13px; }
.recent-domain { padding-block: 14px; }
.recent-domain strong { flex: 1; font-weight: 500; color: var(--ink); }
.recent-domain:hover { text-decoration: none; }
.recent-domain:hover strong { color: var(--accent); }
.domain-symbol { display: grid; flex: none; place-items: center; height: 34px; width: 34px; border-radius: 11px; background: var(--raised); }
@media (max-width: 550px) {
  .hero-grid { padding-top: 30px; gap: 22px; }
  .hero-copy h1 { margin-top: 15px; }
  .hero-copy .intro { margin-top: 14px; font-size: 15px; }
  .domain-search { margin-top: 21px; }
  .hero-visual { min-height: 192px; }
  .hero-visual figcaption { padding: 22px; }
  .hero-visual button { min-height: 45px; }
  .examples { gap: 5px; }
  .examples button { padding-inline: 6px; }
  .dashboard-welcome { display: grid; grid-template-columns: minmax(0, 1fr) auto; }
  .dashboard-welcome p { display: none; }
  .dashboard-welcome .button { font-size: 13px; padding: 8px 10px; min-height: 38px; }
  .stat { padding: 15px 10px; }
  .stat > span { display: grid; gap: 10px; }
  .stat strong { font-size: 1.45rem; }
  .recent-domain strong { font-size: 13px; }
  .footer-inner { font-size: 13px; gap: 10px; }
}

.syncing { display: inline-flex; align-items: center; gap: 5px; color: var(--muted); white-space: nowrap; }
.spin { animation: feok-spin 1s linear infinite; }
@keyframes feok-spin { to { transform: rotate(360deg); } }
.loading-shell { display: grid; place-items: center; min-height: 46vh; }
.l-loader { filter: drop-shadow(0 0 10px rgb(46 155 255 / .55)) drop-shadow(0 0 18px rgb(46 230 168 / .35)); }
.l-loader-track { stroke: rgb(127 179 255 / .18); }
.l-loader-stroke { stroke-dasharray: 74; stroke-dashoffset: 74; animation: feok-l-draw 1.4s ease-in-out infinite; }
@keyframes feok-l-draw {
  0% { stroke-dashoffset: 74; opacity: .35; }
  55% { stroke-dashoffset: 0; opacity: 1; }
  100% { stroke-dashoffset: 0; opacity: .25; }
}
@media (prefers-reduced-motion: reduce) {
  .spin, .l-loader-stroke { animation: none; }
  .l-loader-stroke { stroke-dashoffset: 0; opacity: 1; }
}

/* Apex CNAME / DNSSEC requirement dialog (Material 3 style) */
.dnssec-hint {
  display: flex; gap: 8px; align-items: flex-start;
  padding: 11px 14px; border-radius: 12px; font-size: .9rem; line-height: 1.55;
  color: var(--ink);
  background: color-mix(in srgb, var(--danger) 10%, var(--surface));
  border: 1px solid color-mix(in srgb, var(--danger) 35%, var(--line));
}
.dnssec-hint svg { flex: none; margin-top: 2px; color: var(--danger); }
.dnssec-dialog-scrim {
  position: fixed; inset: 0; z-index: 80;
  display: grid; place-items: center; padding: 20px;
  background: rgb(3 7 18 / .56);
  animation: dnssec-scrim-in .18s ease-out;
}
.dnssec-dialog {
  width: min(460px, 100%); max-height: 88dvh; overflow: auto;
  display: grid; gap: 14px; padding: 26px 26px 20px;
  border-radius: 28px; border: 1px solid var(--line);
  background: var(--surface); color: var(--ink);
  box-shadow: 0 24px 64px rgb(2 6 18 / .45), 0 4px 16px rgb(2 6 18 / .25);
  animation: dnssec-dialog-in .22s cubic-bezier(.2, 0, 0, 1);
}
.dnssec-dialog-icon {
  display: grid; place-items: center; width: 52px; height: 52px; border-radius: 50%;
  color: var(--danger);
  background: color-mix(in srgb, var(--danger) 12%, var(--surface));
}
.dnssec-dialog h3 { font-size: 1.22rem; font-weight: 700; letter-spacing: -.02em; }
.dnssec-dialog p { color: var(--muted); line-height: 1.65; font-size: .95rem; }
.dnssec-dialog-actions { display: flex; justify-content: flex-end; gap: 10px; flex-wrap: wrap; margin-top: 4px; }
.dnssec-dialog-actions .button { border-radius: 999px; padding-inline: 18px; min-height: 44px; }
@keyframes dnssec-scrim-in { from { opacity: 0; } }
@keyframes dnssec-dialog-in { from { opacity: 0; transform: translateY(10px) scale(.97); } }
@media (max-width: 520px) {
  .dnssec-dialog { padding: 22px 20px 16px; border-radius: 24px; }
  .dnssec-dialog-actions { flex-direction: column-reverse; }
  .dnssec-dialog-actions .button { width: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  .dnssec-dialog-scrim, .dnssec-dialog { animation: none; }
}


.dashboard-entry {
  display: inline-flex;
  flex: none;
  min-height: 44px;
  align-items: center;
  gap: 6px;
  padding-inline: 5px;
  color: var(--muted);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  text-decoration: none;
}
.dashboard-entry:hover, .dashboard-entry:focus-visible {
  color: var(--ink);
  text-decoration: none;
}

.mobile-bar {
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  gap: 8px;
  height: calc(60px + env(safe-area-inset-top));
  padding: env(safe-area-inset-top) 16px 0 10px;
  border-bottom: 1px solid var(--line);
  background: var(--surface);
}
.mobile-brand {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  color: var(--ink);
  font-size: 15px;
  font-weight: 800;
  white-space: nowrap;
  text-decoration: none;
}
.mobile-brand img { flex: none; border-radius: 25%; }
.mobile-bar > .dashboard-entry, .mobile-bar > .mobile-signin { margin-left: auto; }
.mobile-signin { color: var(--accent); font-weight: 600; font-size: 14px; padding: 10px 4px; }
.menu-trigger {
  display: grid;
  flex: none;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: none;
  border-radius: 12px;
  color: var(--ink);
  background: transparent;
  cursor: pointer;
}
.menu-trigger:active, .menu-trigger:hover { background: var(--raised); }
html:has(.mobile-sheet[open]) { overflow: hidden; }
.mobile-sheet {
  position: fixed;
  inset: 0 auto 0 0;
  margin: 0;
  width: min(330px, 86vw);
  max-width: 100%;
  height: 100dvh;
  max-height: 100%;
  padding: 0;
  border: 0;
  border-right: 1px solid var(--line);
  color: var(--ink);
  background: var(--surface);
  overflow: hidden;
}
.mobile-sheet::backdrop { background: rgb(1 6 16 / 58%); }
.sheet-body {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding-top: env(safe-area-inset-top);
}
.sheet-top, .sheet-tools {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.sheet-top { padding: 8px 10px 8px 20px; border-bottom: 1px solid var(--line); }
.sheet-tools {
  padding: 10px 16px max(env(safe-area-inset-bottom), 12px);
  border-top: 1px solid var(--line);
}
.sheet-controls { display: flex; gap: 6px; }
.sheet-controls > .dropdown > .dropdown-content { top: auto; bottom: 100%; right: auto; left: 0; }
.sheet-scroll { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 8px 12px 22px; }
.sheet-heading { margin: 17px 12px 6px; color: var(--muted); font-size: 12px; font-weight: 500; }
.sheet-link, .sheet-logout {
  display: flex;
  gap: 12px;
  align-items: center;
  min-height: 44px;
  padding: 8px 12px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--ink);
  text-decoration: none;
  font-size: 15px;
  font-weight: 500;
}
.sheet-link svg, .sheet-logout { color: var(--muted); }
.sheet-link:hover, .sheet-link[aria-current="page"], .sheet-logout:hover {
  background: var(--raised);
  text-decoration: none;
}
.sheet-link[aria-current="page"], .sheet-link[aria-current="page"] svg { color: var(--accent); }

@media (min-width: 1024px) {
  .mobile-bar { display: none; }
}

@media (prefers-reduced-motion: no-preference) {
  .mobile-sheet {
    transform: translateX(-100%);
    transition: transform 230ms ease, display 230ms allow-discrete, overlay 230ms allow-discrete;
  }
  .mobile-sheet[open] { transform: translateX(0); }
  .mobile-sheet::backdrop {
    opacity: 0;
    transition: opacity 210ms ease, display 210ms allow-discrete, overlay 210ms allow-discrete;
  }
  .mobile-sheet[open]::backdrop { opacity: 1; }
  @starting-style {
    .mobile-sheet[open] { transform: translateX(-100%); }
    .mobile-sheet[open]::backdrop { opacity: 0; }
  }
  .dashboard-entry, .menu-trigger, .sheet-link { transition: color 150ms, background-color 150ms; }
}

.oauth-stage {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  align-items: center;
  justify-items: center;
  overflow: auto;
  padding: 24px 18px;
  background: radial-gradient(ellipse at 50% 32%, color-mix(in srgb, var(--accent) 9%, transparent), transparent 65%), var(--bg);
}
.oauth-panel {
  display: grid;
  justify-items: center;
  gap: 12px;
  width: min(100%, 390px);
  padding: 38px 22px 30px;
  border: 1px solid var(--line);
  border-radius: 22px;
  background: var(--surface);
  text-align: center;
  box-shadow: 0 18px 64px rgb(0 10 35 / 8%);
}
.oauth-panel h1 { margin: 0; color: var(--ink); font: 600 21px/1.4 system-ui, sans-serif; }
.oauth-panel p { margin: 0; color: var(--muted); font: 400 14px/1.65 system-ui, sans-serif; }
.oauth-panel a { color: var(--accent); padding: 10px; font-size: 14px; }
.oauth-indicator {
  position: relative;
  display: grid;
  place-items: center;
  margin-bottom: 8px;
  width: 62px;
  height: 62px;
  color: var(--accent);
  border-radius: 50%;
  background: var(--raised);
}
.oauth-indicator::after {
  content: "";
  position: absolute;
  inset: -2px;
  border-radius: 50%;
  border: 2px solid var(--line);
  border-top-color: currentColor;
}
.oauth-indicator.failed { color: var(--danger); }
.oauth-indicator.failed::after { display: none; }
@media (prefers-reduced-motion: no-preference) {
  .oauth-indicator::after { animation: oauth-spin .9s linear infinite; }
  @keyframes oauth-spin { to { transform: rotate(360deg); } }
}
/* Fixed overlays must stay relative to the viewport during a page transition. */
.page-arrival:has(.oauth-stage) { animation: none; }
body:has(.oauth-stage) { overflow: hidden; }

/* The desktop rail stays mounted outside the animated page. */
.desktop-sidebar { display: none; }
@media (min-width: 1024px) {
  html { scroll-padding-top: 20px; scrollbar-gutter: stable; background: var(--bg); }
  body { flex-direction: row; }
  .desktop-sidebar {
    --rail-width: clamp(222px, 18vw, 248px);
    display: flex; flex-direction: column; flex: none; align-self: flex-start;
    position: sticky; top: 0; z-index: 5;
    width: var(--rail-width); height: 100vh; height: 100dvh;
    background: var(--surface); border-right: 1px solid var(--line);
  }
  .sidebar-top, .sidebar-user, .sidebar-tools {
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
  }
  .sidebar-top { flex: none; min-height: 72px; padding: 0 14px 0 22px; }
  .sidebar-top .brand { font-size: 17px; letter-spacing: -.035em; gap: 9px; }
  .sidebar-top .brand:hover, .sidebar-identity:hover { text-decoration: none; }
  .sidebar-top img, .desktop-sidebar svg { flex: none; }
  .desktop-sidebar .icon-button { flex: none; min-width: 36px; min-height: 36px; }
  .sidebar-menu {
    flex: 1; min-height: 0; overflow-x: hidden; overflow-y: auto;
    padding: 8px 13px 18px; overscroll-behavior-y: contain; overflow-anchor: none;
    scrollbar-width: thin; scrollbar-color: var(--line-strong) transparent;
  }
  .sidebar-menu .sheet-link {
    position: relative; padding: 7px 13px; gap: 12px; min-height: 40px;
    color: var(--muted); font-size: 14px; line-height: 1.4; white-space: nowrap;
  }
  .sidebar-menu .sheet-link + .sheet-link { margin-top: 2px; }
  .sidebar-menu .sheet-link svg { color: currentColor; }
  .sidebar-menu .nav-arrow { margin-left: auto; }
  .sidebar-menu .sheet-link:hover { color: var(--ink); }
  .sidebar-menu .sheet-link[aria-current], .sidebar-signin[aria-current] {
    background: color-mix(in srgb, var(--accent) 12%, var(--surface));
    color: var(--accent); font-weight: 600;
  }
  .sidebar-menu .sheet-link[aria-current]::before {
    content: ""; position: absolute; left: 0; width: 3px; height: 18px;
    background: currentColor; border-radius: 0 3px 3px 0;
  }
  .sidebar-menu .sheet-heading {
    margin: 17px 12px 6px; color: var(--faint); font-size: 12px;
    font-weight: 500; letter-spacing: .045em; line-height: 18px;
  }
  .sidebar-bottom { flex: none; padding: 10px 13px 14px; border-top: 1px solid var(--line); }
  .sidebar-tools { padding-inline: 3px; }
  .sidebar-tools .language-button { gap: 8px; font-size: 13px; padding-inline: 9px; }
  .sidebar-user, .sidebar-signin { margin-top: 7px; }
  .sidebar-signin { width: 100%; min-height: 40px; }
  .sidebar-user { padding-right: 3px; }
  .sidebar-identity {
    display: flex; flex: 1; min-width: 0; align-items: center; gap: 10px;
    padding: 7px 9px; border-radius: 10px; color: var(--ink); line-height: 1.4;
  }
  .sidebar-identity:hover { background: var(--raised); }
  .sidebar-identity svg { color: var(--accent); }
  .sidebar-identity span { min-width: 0; }
  .sidebar-identity strong, .sidebar-identity small {
    display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .sidebar-identity strong { font-size: 14px; font-weight: 600; }
  .sidebar-identity small { font-size: 12px; color: var(--muted); }
  .desktop-sidebar[data-compact="true"] { width: 76px; }
  .desktop-sidebar[data-compact="true"] .sidebar-top { justify-content: center; padding: 0; }
  .desktop-sidebar[data-compact="true"] .brand,
  .desktop-sidebar[data-compact="true"] .nav-arrow { display: none; }
  .desktop-sidebar[data-compact="true"] :is(.sheet-link, .sidebar-identity, .sidebar-signin, .language-button) span {
    position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%);
  }
  .desktop-sidebar[data-compact="true"] .sheet-heading {
    margin: 12px 8px; height: 1px; overflow: hidden; color: transparent; background: var(--line);
  }
  .desktop-sidebar[data-compact="true"] :is(.sidebar-user,.sidebar-tools) {
    flex-direction: column; padding: 0; gap: 3px;
  }
  .desktop-sidebar[data-compact="true"] :is(.sheet-link,.sidebar-signin,.sidebar-identity) {
    justify-content: center; padding-inline: 0;
  }
  .desktop-sidebar[data-compact="true"] .sidebar-menu { padding-inline: 12px; }
  .desktop-sidebar[data-compact="true"] .sidebar-identity { width: 100%; }
  @media (prefers-reduced-motion: no-preference) {
    .desktop-sidebar { transition: width .23s var(--ease-out); }
    .desktop-sidebar[data-compact="false"] :is(.sheet-link span, .brand, .sidebar-bottom span) {
      animation: reveal .17s ease-out .065s backwards;
    }
  }
}
@media (min-width: 1024px) and (max-height: 820px) {
  .sidebar-top { min-height: 61px; }
  .sidebar-menu { padding-block: 3px 9px; }
  .sidebar-menu .sheet-heading { margin-block: 11px 5px; }
  .sidebar-menu .sheet-link { min-height: 35px; }
  .sidebar-bottom { padding-block: 7px 9px; }
}
@media (min-width: 1024px) and (max-width: 1279px) {
  :root { --gutter: 24px; }
  .hero-grid { gap: 26px; padding-top: 50px; }
  .hero-copy h1:lang(zh) { font-size: 4.05vw; }
  .hero-copy h1:lang(en) { font-size: 3.6vw; }
  .hero-visual { min-height: 336px; }
  .hero-visual figcaption { padding-inline: 22px; }
  .search-frame .choice-select { width: 110px; }
  .search-frame .button { padding-inline: 10px; }
  .search-frame .button svg { display: none; }
  .portal[data-path="/domains"] [role="tablist"] { height: auto; }
  .portal[data-path="/domains"] [role="tab"] { height: auto; min-height: 28px; padding: 4px; line-height: 1.3; }
  .portal[data-path="/domains"] .y-page-wide aside { width: 248px; }
  .portal[data-path="/domains"] .y-page-wide main { gap: 20px; }
}


.choice-select {
  display: inline-flex; align-items: center; justify-content: space-between;
  min-width: 0; gap: 8px; text-align: start; line-height: 1.4;
  background-image: none; color: var(--ink);
}
.choice-select.select { background-image: none; padding-right: 12px; }
.choice-select > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.choice-select svg { flex: none; color: var(--muted); }
.choice-select[aria-expanded="true"] svg { rotate: 180deg; color: var(--accent); }
.choice-select[aria-expanded="true"]:not(.suffix-choice) { border-color: var(--accent); }
.choice-select.suffix-choice { max-width: min(45vw, 15rem); }
.choice-popup {
  position: fixed; z-index: 200; display: flex; flex-direction: column;
  width: max-content; max-width: calc(100vw - 20px); overflow: hidden;
  padding: 5px; border-radius: 14px; background: var(--surface); color: var(--ink);
  border: 1px solid var(--line-strong);
  box-shadow: 0 6px 18px rgb(0 10 30 / .10), 0 16px 42px rgb(0 10 30 / .12);
  font: 400 14px/1.45 var(--geist), system-ui, sans-serif;
  transform-origin: center top;
}
.choice-popup[data-side="top"] { transform-origin: center bottom; }
.choice-list {
  min-height: 0; overflow-y: auto; overscroll-behavior: contain;
  scrollbar-width: thin; scrollbar-color: var(--line-strong) transparent;
}
.choice-option, .choice-search {
  display: flex; align-items: center; gap: 10px; min-height: 38px; padding: 8px 11px;
}
.choice-option { justify-content: space-between; border-radius: 9px; cursor: pointer; user-select: none; }
.choice-option span { overflow-wrap: anywhere; }
.choice-option svg, .choice-search svg { flex: none; }
.choice-option[aria-selected="true"] { color: var(--accent); font-weight: 600; }
.choice-option[data-active="true"] { background: color-mix(in srgb, var(--accent) 11%, var(--surface)); }
.choice-search { flex: none; color: var(--muted); margin-bottom: 4px; border-bottom: 1px solid var(--line); }
.choice-search:focus-within { color: var(--accent); border-color: var(--accent); }
.choice-search input {
  min-width: 0; width: 100%; padding: 0; border: 0; outline: none;
  color: var(--ink); background: transparent;
}
.choice-search input::placeholder, .choice-empty { color: var(--muted); }
.choice-empty { padding: 12px; text-align: center; }
@media (hover: hover) {
  .choice-option:hover { background: var(--raised); }
  .choice-select:hover:not(:disabled) svg { color: var(--accent); }
}
@media (max-width: 640px), (pointer: coarse) {
  .choice-option { min-height: 44px; font-size: 15px; }
  .choice-search input { font-size: 16px; }
}
@media (prefers-reduced-motion: no-preference) {
  .choice-select > svg { transition: rotate .18s var(--ease-out), color .16s; }
  .choice-popup { animation: choice-open .15s var(--ease-out); }
  @keyframes choice-open { from { opacity: .4; scale: .985; } }
}


.lifetime-label {
  display: inline-flex; align-items: center; gap: 5px; vertical-align: middle;
  border-radius: 6px; padding: 2px 7px; font-size: 12px; font-weight: 550;
  white-space: nowrap; color: var(--positive); background: color-mix(in srgb, var(--positive) 10%, transparent);
}
body:has(.create-domain[open]) { overflow: hidden; }
.create-domain {
  position: fixed; inset: 0; margin: auto; padding: 0; width: min(480px, calc(100vw - 28px));
  max-width: none; max-height: calc(100dvh - 32px); color: var(--ink); background: var(--surface);
  border-radius: 22px; border: 1px solid var(--line-strong); box-shadow: 0 24px 90px rgb(0 5 18 / .25);
  --pad: 24px;
}
.create-domain::backdrop { background: rgb(2 7 20 / .63); }
.create-domain form { display: flex; flex-direction: column; max-height: calc(100dvh - 36px); }
.create-domain header, .create-domain footer { display: flex; align-items: center; gap: 11px; flex: none; }
.create-domain header { padding: 19px var(--pad) 16px; border-bottom: 1px solid var(--line); }
.create-domain header h2 { font-size: 19px; font-weight: 650; letter-spacing: -.02em; }
.create-domain header button { margin-left: auto; }
.create-icon, .owner-initial {
  flex: none; width: 36px; height: 36px; display: grid; place-items: center; color: var(--accent);
  border-radius: 11px; background: color-mix(in srgb, var(--accent) 11%, transparent);
}
.create-domain footer { justify-content: flex-end; border-top: 1px solid var(--line); padding: 16px var(--pad); }
.create-domain footer .button { min-height: 44px; }
.create-fields {
  min-width: 0; min-height: 0; overflow-y: auto; overscroll-behavior: contain;
  display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px; margin: 0; border: 0; padding: 21px var(--pad);
}
.create-field { min-width: 0; display: grid; grid-template-columns: minmax(0,1fr); gap: 7px; }
.create-field > :is(label,span) { font-size: 14px; font-weight: 550; }
.owner-search { position: relative; }
.owner-search > svg { position: absolute; left: 13px; top: 15px; color: var(--muted); }
.owner-search input, .domain-compose, .term-detail .choice-select, .owner-choice {
  background: var(--bg); border: 1px solid var(--line-strong); border-radius: 11px; min-width: 0;
}
.owner-search input { width: 100%; padding: 0 12px 0 39px; height: 46px; }
.owner-options {
  position: absolute; top: calc(100% + 5px); z-index: 2; max-height: min(204px, 32dvh); overflow-y: auto;
  width: 100%; border-radius: 12px; border: 1px solid var(--line-strong); background: var(--surface);
  box-shadow: 0 8px 22px rgb(0 5 16 / .18);
}
.owner-choice, .owner-options button, .owner-options p {
  display: flex; align-items: center; gap: 10px; text-align: left; font-size: 14px; padding: 10px 13px; width: 100%;
}
.owner-options button:is(:hover,:focus-visible) { outline-offset: -3px; background: var(--raised); }
.owner-options p { color: var(--muted); }
.owner-choice { min-height: 58px; padding-block: 7px; }
.owner-initial { width: 32px; height: 32px; border-radius: 50%; font-weight: 600; }
.owner-info { display: grid; flex: 1; min-width: 0; }
.owner-info > * { white-space: nowrap; text-overflow: ellipsis; overflow: hidden; }
.owner-info small { font-size: 12px; color: var(--muted); }
.domain-compose { display: flex; align-items: center; height: 46px; font-family: var(--geist-mono), monospace; }
.domain-compose input, .domain-compose .choice-select { min-width: 0; height: 100%; border: 0; background: transparent; padding: 0 11px; }
.domain-compose input { flex: 1; width: 0; }
.domain-compose .choice-select { max-width: 55%; color: var(--accent); border-left: 1px solid var(--line); }
.domain-compose:focus-within, .owner-search input:focus, .term-detail .choice-select:focus {
  border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent);
}
.portal .create-domain :is(input,.choice-select):focus-visible { outline: none; }
.domain-terms { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
.domain-terms button {
  min-width: 0; display: flex; align-items: center; justify-content: center; gap: 7px;
  font-size: 14px; font-weight: 550; min-height: 44px; border-radius: 11px;
  color: var(--muted); border: 1px solid var(--line-strong); background: var(--bg);
}
.domain-terms button:disabled { opacity: .55; cursor: not-allowed; }
.domain-terms button[aria-pressed="true"] {
  color: var(--accent); border-color: var(--accent); background: color-mix(in srgb, var(--accent) 9%, transparent);
}
.term-detail, .domain-review {
  display: flex; justify-content: space-between; align-items: center; gap: 12px;
  font-size: 14px; color: var(--muted); min-height: 44px;
}
.term-detail .choice-select { padding: 6px 12px; min-width: 100px; height: 40px; color: var(--ink); }
.domain-review { padding: 12px 14px; background: var(--raised); border-radius: 11px; }
.domain-review span { overflow-wrap: anywhere; color: var(--ink); font-size: 13px; }
.domain-review strong { color: var(--accent); flex: none; font-weight: 550; }
.create-fields .error { font-size: 13px; }
@media (max-width: 550px) {
  .create-domain { margin: auto 0 0; width: 100%; border-radius: 23px 23px 0 0; --pad: 18px; }
  .create-domain header { padding-block: 13px; }
  .create-domain footer { padding: 12px var(--pad) max(15px, env(safe-area-inset-bottom)); }
  .create-domain footer .button-primary { flex: 1; }
  .create-domain :is(input,.choice-select) { font-size: 16px; }
  .create-fields { gap: 14px; padding-block: 16px; }
  .domain-terms button { gap: 5px; }
  .recent-domain .lifetime-label { padding-inline: 4px; font-size: 11px; }
}
@media (prefers-reduced-motion: no-preference) {
  .create-domain[open] { animation: settle .26s var(--ease-out); }
  .create-domain[open]::backdrop { animation: reveal .18s ease-out; }
  .create-domain[open][data-closing] { animation: dismiss-dialog .16s ease-in both; }
  .create-domain[open][data-closing]::backdrop { animation: reveal .16s ease-in reverse both; }
  @keyframes dismiss-dialog { to { opacity: 0; translate: 0 14px; } }
  .owner-options, .owner-choice, .term-detail { animation: content-in .2s var(--ease-out); }
  @media (max-width: 550px) {
    .create-domain[open] { animation: sheet-rise .32s var(--ease-out); }
    @keyframes sheet-rise { from { translate: 0 50px; opacity: 0; } }
  }
}


:root {
  --ease-out: cubic-bezier(.19,.8,.24,1);
  --ease-press: cubic-bezier(.2,.6,.35,1);
}
@media (max-width: 1023px) { html { scroll-padding-top: 80px; } }
.mobile-brand span { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.domain-heading {
  display: grid; grid-template-columns: minmax(0,1fr) auto;
  gap: 6px 12px; align-items: center;
}
.domain-heading .y-domain { min-width: 0; overflow-wrap: anywhere; }
.domain-heading p { grid-column: 1 / -1; line-height: 1.8; }
.domain-heading .dropdown > [role="button"] { width: 38px; height: 38px; background: var(--raised); }
.domain-heading .dropdown-content { max-width: calc(100vw - 40px); }
.dashboard-welcome h1 { overflow-wrap: anywhere; }
.view-toast { display: flex; gap: 10px; align-items: center; padding: 7px 8px 7px 15px; text-align: start; }
.view-toast > svg { flex: none; }
.view-toast[data-tone="success"] > svg { color: var(--positive); }
.view-toast[data-tone="warning"] > svg { color: #e7a34e; }
.view-toast .icon-button { min-height: 34px; }
.portal table[data-responsive] .btn-square { min-width: 34px; min-height: 34px; }
:where(a, button, input, select, summary) { -webkit-tap-highlight-color: transparent; }
:where(button, a, summary) { touch-action: manipulation; }
:where(.portal, .form-stack) :is(.input, .select, .textarea, input, select, textarea):focus-visible {
  outline: 2px solid color-mix(in srgb, var(--accent) 68%, transparent);
  outline-offset: 2px;
}
@media (hover: hover) {
  .feature:hover, .admin-grid a:hover, .portal a.y-link-tile:hover {
    border-color: color-mix(in srgb, var(--accent) 42%, var(--line));
  }
  .recent-domain:hover .domain-symbol { background: color-mix(in srgb, var(--accent) 16%, var(--raised)); }
  .portal .y-table tbody tr:hover { background-color: color-mix(in srgb, var(--accent) 4%, transparent); }
  .dashboard-entry:hover, .button-quiet:hover { color: var(--accent); }
}
@media (max-width: 640px) {
  .portal table[data-responsive] .btn-square { min-width: 40px; min-height: 40px; }
  .recent-domain { gap: 7px; }
  .recent-domain strong { min-width: 0; }
  .portal :where(input:not([type="checkbox"],[type="radio"]), select, textarea):focus { font-size: 16px; }
  .view-toast { max-width: calc(100vw - 26px); }
}
@media (prefers-reduced-motion: no-preference) {
  /* Keep site navigation anchored while the old page yields to its replacement. */
  ::view-transition { pointer-events: none; }
  ::view-transition-old(root), ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
  ::view-transition-old(root) { opacity: 0; }
  ::view-transition-group(feok-page) { animation: none; }
  ::view-transition-old(feok-page), ::view-transition-new(feok-page) {
    object-fit: none; object-position: center top; mix-blend-mode: normal;
    transform-origin: center 12vh;
  }
  ::view-transition-old(feok-page) { animation: page-leave 155ms ease-in both; }
  ::view-transition-new(feok-page) { animation: page-arrive 315ms var(--ease-out) 45ms both; }
  @keyframes page-leave {
    to { opacity: 0; transform: translateY(-7px) scale(.994); }
  }
  @keyframes page-arrive {
    from { opacity: 0; transform: translateY(14px) scale(.995); }
    to { opacity: 1; transform: none; }
  }
  .page-arrival[data-arrive]:not(:has(.oauth-stage)) { animation: page-arrive 285ms var(--ease-out); }

  :root[data-theme-shift]::view-transition-old(root) { opacity: 1; }
  :root[data-theme-shift]::view-transition-new(root) { animation: color-reveal .42s cubic-bezier(.25,.66,.35,1) both; }
  @keyframes color-reveal {
    from { clip-path: circle(0 at var(--theme-x) var(--theme-y)); }
    to { clip-path: circle(var(--theme-radius) at var(--theme-x) var(--theme-y)); }
  }
  @supports not (view-transition-name: none) {
    body, .panel, .mobile-bar, .mobile-sheet, .desktop-sidebar, .portal .y-panel {
      transition: background-color .22s, color .18s, border-color .2s;
    }
  }

  /* Data can arrive after the navigation snapshot. Animate independent sections once. */
  @keyframes content-in {
    from { opacity: 0; translate: 0 8px; }
    to { opacity: 1; translate: 0 0; }
  }
  @keyframes settle {
    from { opacity: 0; scale: .975; translate: 0 6px; }
    to { opacity: 1; scale: 1; translate: 0 0; }
  }
  @keyframes reveal { from { opacity: 0; } to { opacity: 1; } }
  .account-card, .oauth-panel, .view-empty, .view-toast, .portal .modal-open .modal-box {
    animation: settle .24s var(--ease-out) backwards;
  }
  .search-result, .feedback, .domain-detail, .recent-domains, .docs-body,
  .stat-grid > *, .feature-grid > *, .portal:not([data-path^="/admin"]) .y-link-tile,
  .portal .workspace-page .y-panel {
    animation: content-in .3s var(--ease-out) backwards;
  }
  :is(.stat-grid,.feature-grid) > :nth-child(2) { animation-delay: 45ms; }
  :is(.stat-grid,.feature-grid) > :nth-child(3) { animation-delay: 90ms; }
  .recent-domains { animation-delay: .1s; }
  .admin-content { animation: admin-enter .18s var(--ease-out); }
  @keyframes admin-enter {
    from { opacity: .91; translate: 0 4px; }
    to { opacity: 1; translate: none; }
  }
  .portal:not([data-path^="/admin"]) .y-table tbody, .record-table tbody { animation: reveal .2s ease-out; }
  .view-loader, .loading-shell { animation: reveal .16s ease-out .1s backwards; }
  .portal .modal-box { transition: opacity .15s, transform .24s var(--ease-out); }
  .portal .dropdown:focus-within > .dropdown-content { animation: settle .18s var(--ease-out); transform-origin: top; }
  .recent-domain svg, .recent-domain strong, .domain-symbol, .section-heading svg,
  .theme-button svg, .button svg:not(.spin), .docs-side-link, .y-table tr {
    transition: translate .2s var(--ease-out), rotate .25s, background-color .18s, color .18s;
  }
  .button, .btn, .menu-trigger, .icon-button, .sidebar-identity,
  .examples button, .sheet-link, .domain-filters button, .domain-terms button, .hero-visual button,
  .portal .tab, .portal .y-link-tile, .feature {
    transition: scale .16s var(--ease-press), translate .22s var(--ease-out),
      background-color .18s, border-color .18s, box-shadow .18s, color .18s;
  }
  :is(.search-frame,.form-stack input,.portal .input,.portal .select,.portal .textarea,.field) {
    transition: border-color .16s, box-shadow .16s, outline-color .16s, background-color .16s;
  }
  :is(.button,.btn,.icon-button,.menu-trigger,.examples button,.sheet-link,
    .domain-filters button,.domain-terms button,.hero-visual button):not(:disabled):active {
    scale: .965; transition-duration: 80ms;
  }
  @media (hover: hover) {
    .button-primary:not(:disabled):hover, .examples button:hover, .portal a.y-link-tile:hover, .feature:hover { translate: 0 -2px; }
    .button-primary:not(:disabled):hover { box-shadow: 0 5px 16px color-mix(in srgb, var(--accent) 20%, transparent); }
    .theme-button:hover svg { rotate: 22deg; }
    .recent-domain:hover > svg:last-child, .section-heading a:hover svg { translate: 3px 0; }
  }
  @supports (interpolate-size: allow-keywords) {
    :is(.docs-fold,.y-faq details,details.collapse)::details-content {
      interpolate-size: allow-keywords; overflow: clip; block-size: 0; opacity: 0;
      transition: block-size .24s var(--ease-out), opacity .18s, content-visibility .24s allow-discrete;
    }
    :is(.docs-fold,.y-faq details,details.collapse)[open]::details-content { block-size: auto; opacity: 1; }
  }
}
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) {
    animation: none !important;
  }
  html { scroll-behavior: auto; }
}
`;

export const feokScopedCss = String.raw`@font-face { font-family: Geist; src: url(/fonts/Geist-Regular.ttf) format("truetype"); font-weight: 400; font-display: swap; }
@font-face { font-family: Geist; src: url(/fonts/Geist-Medium.ttf) format("truetype"); font-weight: 500; font-display: swap; }
@font-face { font-family: Geist; src: url(/fonts/Geist-SemiBold.ttf) format("truetype"); font-weight: 600; font-display: swap; }
@font-face { font-family: Geist; src: url(/fonts/Geist-Bold.ttf) format("truetype"); font-weight: 700; font-display: swap; }
@font-face { font-family: Geist; src: url(/fonts/Geist-Black.ttf) format("truetype"); font-weight: 800 900; font-display: swap; }
@font-face { font-family: "Geist Mono"; src: url(/fonts/GeistMono-Regular.ttf) format("truetype"); font-weight: 400; font-display: swap; }
@font-face { font-family: "Geist Mono"; src: url(/fonts/GeistMono-Medium.ttf) format("truetype"); font-weight: 500; font-display: swap; }
@font-face { font-family: "Geist Mono"; src: url(/fonts/GeistMono-SemiBold.ttf) format("truetype"); font-weight: 600 700; font-display: swap; }
@tailwind base;
@tailwind components;
@tailwind utilities;



:root,
[data-theme="dark"]{}
.feok-stage [data-theme="light"]{
  --y-bg: 238 244 255;
  --y-surface: 255 255 255;
  --y-surface-2: 222 233 255;
  --y-line: 205 219 245;
  --y-line-strong: 175 197 235;
  --y-text: 10 22 45;
  --y-muted: 66 84 115;
  --y-faint: 96 114 145;
  --y-mint: 11 87 208;
  --y-mint-hover: 8 66 160;
  --y-mint-text: 11 87 208;
  --y-on-mint: 255 255 255;
  --y-mint-deep: 8 66 160;
  --y-node: 11 87 208;
  --y-ember: 200 90 40;
  --y-danger: 200 45 40;
  --y-danger-text: 180 35 30;
  --y-warn: 150 98 16;
  --y-info: 11 87 208;
  --y-dot: 11 87 208;
  --y-dot-alpha: 0.10;
  --y-shadow: 0 1px 2px rgb(11 45 110 / 0.08), 0 10px 28px -14px rgb(11 45 110 / 0.22);
}
@layer base{.feok-stage{
    -webkit-text-size-adjust: 100%;
  }.feok-stage{
    @apply bg-y-bg text-y-text font-sans antialiased;
    font-feature-settings: "ss01", "cv11";
    text-rendering: optimizeLegibility;
  }.feok-stage ::selection{
    background: rgb(var(--y-mint) / 0.28);
  }.feok-stage :focus-visible{
    outline: 2px solid rgb(var(--y-mint));
    outline-offset: 2px;
  }.feok-stage code, .feok-stage kbd, .feok-stage samp, .feok-stage pre{
    @apply font-mono;
  }}
@layer components{.feok-stage .y-container{
    @apply mx-auto w-full max-w-content px-5 sm:px-6;
  }.feok-stage .y-page{
    @apply y-container flex flex-col gap-8 py-8 sm:py-10;
  }.feok-stage .y-eyebrow{
    @apply font-mono text-eyebrow uppercase text-y-mint-text;
  }.feok-stage .y-label{
    @apply font-mono text-eyebrow uppercase text-y-faint;
  }.feok-stage .y-display{
    @apply text-display text-y-text;
  }.feok-stage .y-h1{
    @apply text-h1 text-y-text;
  }.feok-stage .y-h2{
    @apply text-h2 text-y-text;
  }.feok-stage .y-h3{
    @apply text-h3 text-y-text;
  }.feok-stage .y-lead{
    @apply text-lead text-y-muted;
  }.feok-stage .y-headline{
    @apply font-black uppercase text-y-text;
    letter-spacing: -0.045em;
    line-height: 0.92;
  }.feok-stage .y-headline em, .feok-stage .y-accent{
    @apply not-italic text-y-mint-text;
  }.feok-stage .y-domain{
    @apply font-mono font-medium text-y-text break-all;
  }.feok-stage .y-panel{
    @apply rounded-lg border border-y-line bg-y-surface;
    box-shadow: var(--y-shadow);
  }.feok-stage .y-tile{
    @apply rounded-xl border border-y-line bg-y-surface;
    box-shadow: var(--y-shadow);
  }.feok-stage .y-inset{
    @apply rounded-md border border-y-line bg-y-bg;
  }.feok-stage .y-panel-header{
    @apply flex flex-wrap items-center justify-between gap-3 border-b border-y-line px-5 py-4;
  }.feok-stage .y-divider{
    @apply border-t border-y-line;
  }.feok-stage .y-link-tile{
    @apply y-panel block transition-colors duration-150 hover:border-y-line-strong hover:bg-y-surface-2;
  }.feok-stage .y-chip{
    @apply inline-flex items-center gap-1.5 rounded-full border border-y-line bg-y-surface-2 px-2.5 py-0.5 text-xs text-y-muted;
  }.feok-stage .y-chip-mint{
    @apply inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium text-y-mint-text;
    background: rgb(var(--y-mint) / 0.1);
    border-color: rgb(var(--y-mint) / 0.35);
  }.feok-stage .y-chip-danger{
    @apply inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium text-y-danger-text;
    background: rgb(var(--y-danger) / 0.1);
    border-color: rgb(var(--y-danger) / 0.35);
  }.feok-stage .y-chip-warn{
    @apply inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium text-y-warn;
    background: rgb(var(--y-warn) / 0.1);
    border-color: rgb(var(--y-warn) / 0.35);
  }.feok-stage .y-chip-info{
    @apply inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium text-y-info;
    background: rgb(var(--y-info) / 0.1);
    border-color: rgb(var(--y-info) / 0.35);
  }.feok-stage :is(button, .feok-stage a).y-chip, .feok-stage :is(button, .feok-stage a).y-chip-mint, .feok-stage :is(button, .feok-stage a).y-chip-danger, .feok-stage :is(button, .feok-stage a).y-chip-warn, .feok-stage :is(button, .feok-stage a).y-chip-info{
    @apply transition-colors duration-150 hover:border-y-line-strong;
  }.feok-stage .y-tag{
    @apply inline-flex items-center rounded-sm border border-y-line bg-y-surface-2 px-1.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wide text-y-mint-text;
  }.feok-stage .y-icon-tile{
    @apply inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-y-line bg-y-surface-2 text-y-mint-text;
  }.feok-stage .y-dot{
    @apply inline-block h-2 w-2 shrink-0 rounded-full;
  }.feok-stage .y-mint-soft{
    background: rgb(var(--y-mint) / 0.1);
    border-color: rgb(var(--y-mint) / 0.35);
  }.feok-stage .y-danger-soft{
    background: rgb(var(--y-danger) / 0.08);
    border-color: rgb(var(--y-danger) / 0.35);
  }.feok-stage .y-info-soft{
    background: rgb(var(--y-info) / 0.08);
    border-color: rgb(var(--y-info) / 0.35);
  }.feok-stage .y-warn-soft{
    background: rgb(var(--y-warn) / 0.08);
    border-color: rgb(var(--y-warn) / 0.35);
  }.feok-stage .y-table{
    @apply w-full text-left text-sm;
  }.feok-stage .y-table thead th{
    @apply border-b border-y-line px-4 py-3 font-mono text-[11px] font-normal uppercase tracking-[0.08em] text-y-faint whitespace-nowrap;
  }.feok-stage .y-table tbody td{
    @apply border-b border-y-line px-4 py-3 align-middle text-y-text;
  }.feok-stage .y-table tbody tr:last-child td{
    @apply border-b-0;
  }.feok-stage .y-table tbody tr{
    @apply transition-colors duration-100;
  }.feok-stage .y-table tbody tr:hover{
    background: rgb(var(--y-surface-2) / 0.6);
  }.feok-stage .y-field{
    @apply flex flex-col gap-1.5;
  }.feok-stage .y-field-label{
    @apply text-sm font-medium text-y-text;
  }.feok-stage .y-field-hint{
    @apply text-xs text-y-faint;
  }.feok-stage .y-dot-grid{
    background-image: radial-gradient(rgb(var(--y-dot) / var(--y-dot-alpha)) 1px, transparent 1px);
    background-size: 24px 24px;
    -webkit-mask-image: radial-gradient(ellipse at center, #000 35%, transparent 78%);
    mask-image: radial-gradient(ellipse at center, #000 35%, transparent 78%);
  }.feok-stage .y-glow{
    background: radial-gradient(closest-side, rgb(var(--y-mint) / 0.16), transparent);
  }}
@layer components{.feok-stage .btn{
    @apply rounded-full font-semibold normal-case tracking-normal shadow-none;
    min-height: 2.75rem;
    height: 2.75rem;
  }.feok-stage .btn-sm{
    min-height: 2.125rem;
    height: 2.125rem;
  }.feok-stage .btn-xs{
    min-height: 1.625rem;
    height: 1.625rem;
  }.feok-stage .btn-lg{
    min-height: 3.25rem;
    height: 3.25rem;
  }.feok-stage .btn-primary:hover{
    background-color: rgb(var(--y-mint-hover));
    border-color: rgb(var(--y-mint-hover));
  }.feok-stage .btn:disabled, .feok-stage .btn.btn-disabled{
    background-color: rgb(var(--y-surface-2) / 0.6);
    border-color: transparent;
    color: rgb(var(--y-faint) / 0.8);
  }.feok-stage .btn-ghost:disabled, .feok-stage .btn-ghost.btn-disabled{
    background-color: transparent;
  }.feok-stage .btn-primary:disabled, .feok-stage .btn-primary.btn-disabled{
    background-color: rgb(var(--y-mint) / 0.22);
    border-color: transparent;
    color: rgb(var(--y-text) / 0.55);
  }.feok-stage .btn-ghost{
    @apply text-y-text;
  }.feok-stage .btn-outline{
    border-color: rgb(var(--y-line-strong));
    color: rgb(var(--y-text));
  }.feok-stage .btn-outline:hover{
    background-color: rgb(var(--y-surface-2));
    border-color: rgb(var(--y-mint) / 0.45);
    color: rgb(var(--y-text));
  }.feok-stage .btn-secondary{
    border-color: rgb(var(--y-line-strong));
  }.feok-stage .card{
    box-shadow: var(--y-shadow);
  }.feok-stage .input, .feok-stage .select, .feok-stage .textarea, .feok-stage .file-input{
    border-radius: 16px;
    background-color: rgb(var(--y-surface-2) / 0.55);
    border-color: rgb(var(--y-line-strong));
    color: rgb(var(--y-text));
  }.feok-stage .input-bordered, .feok-stage .select-bordered, .feok-stage .textarea-bordered{
    border-color: rgb(var(--y-line-strong));
  }.feok-stage .input:focus, .feok-stage .input:focus-within, .feok-stage .select:focus, .feok-stage .textarea:focus{
    outline: 2px solid rgb(var(--y-mint) / 0.45);
    outline-offset: 0;
    border-color: rgb(var(--y-mint) / 0.7);
  }.feok-stage .input::placeholder, .feok-stage .textarea::placeholder{
    color: rgb(var(--y-faint));
  }.feok-stage .dropdown-content, .feok-stage .modal-box{
    @apply border border-y-line;
    border-radius: 20px;
    box-shadow: var(--y-shadow);
    background-color: rgb(var(--y-surface));
  }.feok-stage .modal-box{
    border-radius: 28px;
    box-shadow: var(--y-shadow);
  }.feok-stage .modal-backdrop, .feok-stage .modal{
    background-color: rgb(4 5 6 / 0.6);
  }.feok-stage .menu li > *:not(ul, .feok-stage .menu-title, .feok-stage details, .feok-stage .btn):active, .feok-stage .menu li > *:not(ul, .feok-stage .menu-title, .feok-stage details, .feok-stage .btn).active{
    background-color: rgb(var(--y-surface-2));
    color: rgb(var(--y-text));
  }.feok-stage .menu-title{
    @apply font-mono text-[11px] font-normal uppercase tracking-[0.08em] text-y-faint;
  }.feok-stage .toggle:checked, .feok-stage .checkbox:checked{
    --chkbg: rgb(var(--y-mint));
    --chkfg: rgb(var(--y-on-mint));
  }.feok-stage .tabs-boxed{
    @apply rounded-full border border-y-line bg-y-surface p-1;
  }.feok-stage .tabs-boxed .tab{ border-radius: 9999px; }.feok-stage .tabs-boxed .tab-active:not(.tab-disabled):not([disabled]){
    background-color: rgb(var(--y-surface-2));
    color: rgb(var(--y-text));
  }.feok-stage .alert{
    @apply rounded-lg border border-y-line bg-y-surface text-y-text shadow-none;
  }.feok-stage .alert-success{
    color: rgb(var(--y-text));
    background: rgb(var(--y-mint) / 0.1);
    border-color: rgb(var(--y-mint) / 0.35);
  }.feok-stage .alert-error{
    color: rgb(var(--y-danger-text));
    background: rgb(var(--y-danger) / 0.08);
    border-color: rgb(var(--y-danger) / 0.35);
  }.feok-stage .alert-warning{
    color: rgb(var(--y-warn));
    background: rgb(var(--y-warn) / 0.08);
    border-color: rgb(var(--y-warn) / 0.35);
  }.feok-stage .alert-info{
    color: rgb(var(--y-info));
    background: rgb(var(--y-info) / 0.08);
    border-color: rgb(var(--y-info) / 0.35);
  }.feok-stage .badge{
    @apply font-medium;
  }.feok-stage .table :where(thead, .feok-stage tfoot){
    @apply font-mono text-[11px] font-normal uppercase tracking-[0.08em] text-y-faint;
  }.feok-stage .table :where(th, .feok-stage td){
    border-color: rgb(var(--y-line));
  }.feok-stage .loading{
    color: rgb(var(--y-mint));
  }}
.feok-stage :root .prose{
  --tw-prose-body: rgb(var(--y-muted));
  --tw-prose-headings: rgb(var(--y-text));
  --tw-prose-links: rgb(var(--y-mint-text));
  --tw-prose-bold: rgb(var(--y-text));
  --tw-prose-counters: rgb(var(--y-faint));
  --tw-prose-bullets: rgb(var(--y-faint));
  --tw-prose-hr: rgb(var(--y-line));
  --tw-prose-quotes: rgb(var(--y-text));
  --tw-prose-quote-borders: rgb(var(--y-mint));
  --tw-prose-captions: rgb(var(--y-faint));
  --tw-prose-code: rgb(var(--y-text));
  --tw-prose-pre-code: rgb(var(--y-text));
  --tw-prose-pre-bg: rgb(var(--y-surface-2));
  --tw-prose-th-borders: rgb(var(--y-line-strong));
  --tw-prose-td-borders: rgb(var(--y-line));
}
.feok-stage :root .prose a{
  text-decoration-color: rgb(var(--y-mint-text) / 0.4);
  text-underline-offset: 3px;
}
@layer components{.feok-stage .y-page-wide{
    @apply mx-auto flex w-full max-w-[1280px] flex-col gap-8 px-5 py-8 sm:px-6 sm:py-10;
  }.feok-stage .y-band{
    @apply border-t border-y-line;
  }.feok-stage .y-band-inner{
    @apply y-container py-20 sm:py-28;
  }.feok-stage .y-title{
    @apply font-extrabold uppercase text-y-text;
    font-size: clamp(2rem, 4.5vw, 3rem);
    line-height: 1.02;
    letter-spacing: -0.035em;
  }.feok-stage .y-title em{
    @apply not-italic text-y-mint-text;
  }.feok-stage .y-btn-ink{
    @apply inline-flex items-center justify-center gap-2 rounded-full bg-y-text px-5 text-sm font-bold text-y-bg transition-shadow duration-150;
    min-height: 2.5rem;
  }.feok-stage .y-btn-ink:hover{
    box-shadow: 0 0 0 4px rgb(var(--y-mint) / 0.25);
  }.feok-stage .y-btn-ink-block{
    @apply y-btn-ink w-full rounded-full;
    min-height: 3.25rem;
  }.feok-stage .y-site-badge{
    @apply inline-flex items-center rounded-sm border px-2 py-0.5 font-mono text-xs text-y-mint-text;
    border-color: rgb(var(--y-mint) / 0.4);
    background: rgb(var(--y-mint) / 0.06);
  }.feok-stage .y-seg{
    @apply inline-flex gap-0.5 rounded-full border border-y-line bg-y-surface p-1;
  }.feok-stage .y-seg > button, .feok-stage .y-seg > a{
    @apply min-h-[2.25rem] rounded-full px-4 text-[13px] font-medium text-y-muted transition-colors duration-150 hover:text-y-text;
  }.feok-stage .y-seg > .is-active, .feok-stage .y-seg > [aria-pressed="true"]{
    @apply bg-y-line text-y-text;
  }.feok-stage .y-card{
    @apply rounded-xl border border-y-line bg-y-surface transition-all duration-200;
    box-shadow: var(--y-shadow);
  }.feok-stage a.y-card:hover, .feok-stage button.y-card:hover, .feok-stage .y-card.is-hoverable:hover{
    @apply border-y-line-strong bg-y-surface-2;
    transform: translateY(-2px);
  }.feok-stage .y-choice{
    @apply flex flex-col gap-1 rounded-lg border border-y-line bg-y-surface p-3.5 text-left transition-colors duration-150 hover:border-y-line-strong;
  }.feok-stage .y-choice.is-active, .feok-stage .y-choice[aria-pressed="true"], .feok-stage .y-choice[aria-checked="true"]{
    border-color: rgb(var(--y-mint) / 0.6);
    background: rgb(var(--y-mint) / 0.06);
  }.feok-stage .y-kbd{
    @apply inline-flex items-center rounded-[6px] border border-y-line-strong px-1.5 font-mono text-[11px] leading-5 text-y-faint;
  }.feok-stage .y-step-num{
    @apply inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-y-mint font-mono text-[13px] font-semibold text-y-on-mint;
  }.feok-stage .y-step-num-muted{
    @apply inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-y-surface-2 font-mono text-[13px] font-semibold text-y-muted;
  }.feok-stage .y-faq details{
    @apply border-b border-y-line py-5;
  }.feok-stage .y-faq summary{
    @apply flex cursor-pointer list-none items-start justify-between gap-4 text-[17px] font-medium leading-[26px] text-y-text;
  }.feok-stage .y-faq summary::-webkit-details-marker{
    display: none;
  }.feok-stage .y-faq summary .y-faq-plus{
    @apply text-[22px] leading-[26px] text-y-mint-text transition-transform duration-200;
  }.feok-stage .y-faq details[open] .y-faq-plus{
    transform: rotate(45deg);
  }.feok-stage .y-dot-live{
    @apply inline-block h-2 w-2 shrink-0 rounded-full bg-y-mint;
    box-shadow: 0 0 10px rgb(var(--y-mint) / 0.7);
  }}
.feok-stage :lang(zh) .y-headline{
  font-weight: 800;
  line-height: 1.16;
  letter-spacing: 0.02em;
}
.feok-stage :lang(zh) :is(.y-title, .feok-stage .text-display, .feok-stage .text-h1, .feok-stage .text-h2){
  line-height: 1.28;
  letter-spacing: 0.01em;
}
.feok-stage :lang(zh) :is(h1, .feok-stage h2, .feok-stage h3)[class*="leading-[1.0"], .feok-stage :lang(zh) :is(h1, .feok-stage h2, .feok-stage h3)[class*="leading-none"]{
  line-height: 1.28;
}
.feok-stage :lang(zh) [class*="tracking-[-"]{
  letter-spacing: 0;
}
.feok-stage :lang(zh) :is(.y-eyebrow, .feok-stage .y-label){
  letter-spacing: 0.04em;
}
.feok-stage :lang(zh) :is(.y-lead, .feok-stage .y-faq details > p){
  line-height: 1.8;
}
.feok-stage :lang(zh) :is(.y-headline, .feok-stage .y-title){
  line-break: strict;
  text-wrap: balance;
}
@media (prefers-reduced-motion: reduce){.feok-stage *, .feok-stage *::before, .feok-stage *::after{
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
  }}
.feok-stage .doc-section{
  display: flex;
  flex-direction: column;
  gap: 14px;
  border-top: 1px solid rgb(var(--y-line));
  padding: 32px 0;
  line-height: 26px;
}
.feok-stage .doc-h2{
  margin: 0;
  display: flex;
  align-items: baseline;
  gap: 14px;
  font-size: 24px;
  line-height: 32px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: rgb(var(--y-text));
}
.feok-stage .doc-h2 span{
  font-family: 'Geist Mono', ui-monospace, monospace;
  font-size: 14px;
  font-weight: 500;
  color: rgb(var(--y-mint-text));
}
.feok-stage .doc-p{
  margin: 0;
  color: rgb(var(--y-muted));
}
.feok-stage .doc-list{
  margin: 0;
  padding-left: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: rgb(var(--y-muted));
}
.feok-stage .doc-list li::marker{
  color: rgb(var(--y-mint-text));
}
.feok-stage .doc-link{
  color: rgb(var(--y-mint-text));
  text-decoration: underline;
  text-decoration-color: rgb(var(--y-mint-text) / 0.4);
  text-underline-offset: 3px;
}
.feok-stage .doc-link:hover{
  color: rgb(var(--y-mint-hover));
}
.feok-stage .input-error, .feok-stage .input-error:focus, .feok-stage .select-error, .feok-stage .select-error:focus, .feok-stage .textarea-error, .feok-stage .textarea-error:focus{
  border-color: rgb(var(--y-danger) / 0.8);
  outline-color: rgb(var(--y-danger) / 0.4);
}
.feok-stage .partner-msg-collapsed{
  max-height: 9rem;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(to bottom, #000 60%, transparent);
  mask-image: linear-gradient(to bottom, #000 60%, transparent);
}
.feok-stage .docs-body{
  counter-reset: docs-h2;
  font-size: 15px;
  line-height: 26px;
}
.feok-stage .docs-body h1{
  margin: 32px 0 0;
  font-size: 22px;
  font-weight: 700;
  line-height: 30px;
  letter-spacing: -0.015em;
  color: rgb(var(--y-text));
  scroll-margin-top: 96px;
}
.feok-stage .docs-body h2{
  counter-increment: docs-h2;
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 40px 0 0;
  font-size: 26px;
  font-weight: 700;
  line-height: 32px;
  letter-spacing: -0.02em;
  color: rgb(var(--y-text));
  scroll-margin-top: 96px;
}
.feok-stage .docs-body h2::before{
  content: counter(docs-h2);
  display: inline-flex;
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  background: rgb(var(--y-mint));
  color: rgb(var(--y-on-mint));
  font-family: 'Geist Mono', ui-monospace, monospace;
  font-size: 14px;
  font-weight: 500;
}
.feok-stage .docs-body h3{
  margin: 28px 0 0;
  font-size: 19px;
  font-weight: 600;
  line-height: 26px;
  letter-spacing: -0.01em;
  color: rgb(var(--y-text));
  scroll-margin-top: 96px;
}
.feok-stage .docs-body p, .feok-stage .docs-body ul, .feok-stage .docs-body ol{
  margin: 16px 0 0;
}
.feok-stage .docs-body li{
  margin-top: 6px;
}
.feok-stage .docs-body ul > li::marker{
  color: rgb(var(--y-mint));
}
.feok-stage .docs-body ol > li::marker{
  color: rgb(var(--y-mint-text));
  font-family: 'Geist Mono', ui-monospace, monospace;
}
.feok-stage .docs-body a{
  color: rgb(var(--y-mint-text));
}
.feok-stage .docs-body hr{
  margin: 32px 0;
  border-color: rgb(var(--y-line));
}
.feok-stage .docs-body code{
  font-size: 0.875em;
}
.feok-stage .docs-body code::before, .feok-stage .docs-body code::after{
  content: none;
}
.feok-stage .docs-body .docs-pre{
  position: relative;
  margin: 20px 0 0;
}
.feok-stage .docs-body .docs-pre pre{
  margin: 0;
  border: 1px solid rgb(var(--y-line));
  border-radius: 12px;
  background: rgb(var(--y-bg));
  padding: 14px 16px;
  padding-right: 72px;
  font-size: 14px;
  line-height: 22px;
  overflow-x: auto;
}
.feok-stage .docs-body .docs-copy{
  position: absolute;
  top: 10px;
  right: 10px;
  min-height: 30px;
  cursor: pointer;
  border: 1px solid rgb(var(--y-line-strong));
  border-radius: 6px;
  background: transparent;
  padding: 4px 10px;
  font-family: 'Geist Mono', ui-monospace, monospace;
  font-size: 12px;
  font-weight: 500;
  line-height: 16px;
  color: rgb(var(--y-muted));
  transition: background-color 150ms, color 150ms;
}
.feok-stage .docs-body .docs-copy:hover{
  background: rgb(var(--y-surface-2));
  color: rgb(var(--y-text));
}
.feok-stage .docs-body .docs-copy.is-copied{
  color: rgb(var(--y-mint-text));
  border-color: rgb(var(--y-mint) / 0.5);
}
.feok-stage .docs-body .docs-table-card{
  margin: 20px 0 0;
  overflow: hidden;
  border: 1px solid rgb(var(--y-line));
  border-radius: 12px;
  background: rgb(var(--y-surface));
}
.feok-stage .docs-body .docs-table-head{
  position: relative;
  display: flex;
  min-height: 46px;
  align-items: center;
  justify-content: flex-end;
  border-bottom: 1px solid rgb(var(--y-line));
  padding: 8px;
}
.feok-stage .docs-body .docs-table-head .docs-copy{
  position: static;
}
.feok-stage .docs-body .docs-table-scroll{
  overflow-x: auto;
}
.feok-stage .docs-body .docs-table-card table{
  width: 100%;
  margin: 0;
  border-collapse: collapse;
  font-family: 'Geist Mono', ui-monospace, monospace;
  font-size: 14px;
  line-height: 20px;
}
.feok-stage .docs-body .docs-table-card thead th{
  border: 0;
  padding: 12px 16px;
  text-align: left;
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: rgb(var(--y-faint));
  white-space: nowrap;
}
.feok-stage .docs-body .docs-table-card tbody td{
  border: 0;
  border-top: 1px solid rgb(var(--y-line));
  padding: 12px 16px;
  color: rgb(var(--y-text));
}
.feok-stage .docs-body .docs-table-card tbody td:first-child{
  color: rgb(var(--y-mint-text));
}
.feok-stage .docs-body .docs-table-card thead{
  border: 0;
}
.feok-stage .docs-body blockquote{
  margin: 20px 0 0;
  border: 1px solid;
  border-radius: 12px;
  padding: 14px 16px;
  font-style: normal;
  font-weight: 400;
}
.feok-stage .docs-body blockquote.docs-quote-info{
  background: rgb(var(--y-mint) / 0.07);
  border-color: rgb(var(--y-mint) / 0.3);
}
.feok-stage .docs-body blockquote.docs-quote-warn{
  background: rgb(var(--y-warn) / 0.08);
  border-color: rgb(var(--y-warn) / 0.35);
}
.feok-stage .docs-body blockquote p{
  margin: 0;
  color: rgb(var(--y-text));
}
.feok-stage .docs-body blockquote p::before, .feok-stage .docs-body blockquote p::after{
  content: none;
}
.feok-stage .docs-body blockquote p + p{
  margin-top: 8px;
}
.feok-stage .docs-pn{
  flex: 1 1 240px;
  border: 1px solid rgb(var(--y-line));
  border-radius: 12px;
  padding: 16px 20px;
  transition: border-color 150ms;
}
.feok-stage .docs-pn:hover{
  border-color: rgb(var(--y-line-strong));
}
.feok-stage .whois-row{
  @apply grid gap-1 px-5 py-3.5 sm:grid-cols-[11rem_1fr] sm:items-center sm:gap-4;
}
.feok-stage .docs-search-input{
  outline: none;
  transition: border-color 150ms;
}
.feok-stage .docs-search-input:focus{
  border-color: rgb(var(--y-mint) / 0.7);
}
.feok-stage .docs-search-input::-webkit-search-cancel-button{
  display: none;
}
.feok-stage .docs-side-link{
  position: relative;
  display: block;
  border-radius: 8px;
  padding: 6px 12px;
  color: rgb(var(--y-muted));
  transition: color 150ms, background-color 150ms;
}
.feok-stage .docs-side-link:hover{
  color: rgb(var(--y-text));
  background: rgb(var(--y-surface));
}
.feok-stage .docs-side-link.is-active{
  color: rgb(var(--y-text));
  background: rgb(var(--y-surface));
}
.feok-stage .docs-side-link.is-active::before{
  content: '';
  position: absolute;
  left: 0;
  top: 6px;
  bottom: 6px;
  width: 2px;
  border-radius: 2px;
  background: rgb(var(--y-mint));
}
.feok-stage .y-field-error{
  margin: 0;
  font-size: 0.8125rem;
  line-height: 1.25rem;
  color: rgb(var(--y-danger-text));
}
.feok-stage .input-error, .feok-stage .input-error:focus, .feok-stage .textarea-error, .feok-stage .textarea-error:focus{
  border-color: rgb(var(--y-danger) / 0.8);
  outline-color: rgb(var(--y-danger) / 0.4);
}
.feok-stage .partner-choice:focus-within{
  outline: 2px solid rgb(var(--y-mint) / 0.6);
  outline-offset: 2px;
}
.feok-stage .partner-choice-error:not(.is-active){
  border-color: rgb(var(--y-danger) / 0.5);
}
.feok-stage .partner-hp{
  position: absolute;
  left: -10000px;
  top: auto;
  width: 1px;
  height: 1px;
  overflow: hidden;
}
.feok-stage .sponsor-monogram{
  background: rgb(var(--y-mint) / 0.08);
  border-color: rgb(var(--y-mint) / 0.3);
}
.feok-stage{
  color-scheme: dark;
  --bg: #080b14;
  --surface: #0e1423;
  --raised: #141d30;
  --line: #22304a;
  --line-strong: #324563;
  --ink: #e8eefb;
  --muted: #a5b2c9;
  --faint: #8a9ab8;
  --accent: #83b5ff;
  --button: #83b5ff;
  --button-hover: #a9cbff;
  --on-button: #071b39;
  --positive: #a5e9dd;
  --danger: #ffafb2;
  --radius: 16px;
  --gutter: clamp(20px, 4vw, 40px);
}
.feok-stage[data-theme="light"]{
  color-scheme: light;
  --bg: #f7f9fd;
  --surface: #fff;
  --raised: #eef3fb;
  --line: #d9e2f0;
  --line-strong: #bdcbe1;
  --ink: #131e32;
  --muted: #445778;
  --faint: #576b8f;
  --accent: #205dad;
  --button: #245eb2;
  --button-hover: #194886;
  --on-button: #fff;
  --positive: #17695c;
  --danger: #96363a;
}
.feok-stage *, .feok-stage *::before, .feok-stage *::after{ box-sizing: border-box; }
.feok-stage{ width: 100%; max-width: 100%; }
.feok-stage{ margin: 0; width: 100%; min-height: 100vh; display: flex; flex-direction: column; overflow-x: clip; background: var(--bg); color: var(--ink); font: 400 15px/1.6 var(--geist), system-ui, sans-serif; }
.feok-stage main{ flex: 1; min-width: 0; width: 100%; }
.feok-stage .site-content{ flex: 1; min-width: 0; display: flex; flex-direction: column; }
.feok-stage .site-footer{ width: 100%; }
.feok-stage h1, .feok-stage h2, .feok-stage h3, .feok-stage p, .feok-stage ul, .feok-stage figure{ margin: 0; }
.feok-stage h1, .feok-stage h2, .feok-stage h3{ line-height: 1.22; letter-spacing: -.035em; }
.feok-stage a{ color: var(--accent); text-decoration: none; }
.feok-stage a:hover{ text-decoration: underline; text-underline-offset: 3px; }
.feok-stage button, .feok-stage input, .feok-stage textarea{ font: inherit; color: inherit; }
.feok-stage button{ cursor: pointer; }
.feok-stage button:disabled, .feok-stage input:disabled{ cursor: default; opacity: .65; }
.feok-stage :focus-visible{ outline: 2px solid var(--accent); outline-offset: 3px; }
.feok-stage [hidden]{ display: none !important; }
.feok-stage .container{ width: 100%; max-width: calc(1112px + 2 * var(--gutter)); margin-inline: auto; padding-inline: var(--gutter); }
.feok-stage .mono{ font-family: var(--geist-mono), ui-monospace, monospace; }
.feok-stage .break-word{ overflow-wrap: anywhere; }
.feok-stage .muted{ color: var(--muted); }
.feok-stage .accent{ color: var(--accent); }
.feok-stage .positive{ color: var(--positive); }
.feok-stage .fine-print{ font-size: .86rem; color: var(--muted); }
.feok-stage .full-width{ width: 100%; }
.feok-stage .footer-inner{ display: flex; align-items: center; gap: 22px; justify-content: space-between; }
.feok-stage .brand{ display: inline-flex; align-items: center; gap: 8px; min-width: 0; color: var(--ink); font-weight: 800; letter-spacing: -.04em; white-space: nowrap; }
.feok-stage .brand span{ overflow: hidden; text-overflow: ellipsis; }
.feok-stage .brand img{ border-radius: 8px; }
.feok-stage .footer-inner nav{ display: flex; align-items: center; gap: 19px; }
.feok-stage .footer-inner a:not(.brand), .feok-stage .docs-link{ display: inline-flex; align-items: center; gap: 5px; color: var(--muted); font-weight: 600; }
.feok-stage .footer-inner a:hover, .feok-stage .docs-link:hover{ color: var(--ink); }
.feok-stage .icon-button{ display: inline-flex; justify-content: center; align-items: center; gap: 4px; min-width: 36px; min-height: 40px; border: 0; border-radius: 9px; background: transparent; color: var(--muted); }
.feok-stage .icon-button:hover{ background: var(--raised); color: var(--ink); }
.feok-stage .skip-link{ position: fixed; top: 0; left: var(--gutter); z-index: 55; transform: translateY(-150%); padding: 8px 12px; background: var(--surface); }
.feok-stage .skip-link:focus{ transform: translateY(6px); }
.feok-stage .site-footer{ margin-top: 32px; border-top: 1px solid var(--line); color: var(--muted); }
.feok-stage .footer-inner{ min-height: 90px; flex-wrap: wrap; padding-block: 16px; }
.feok-stage .button{ display: inline-flex; min-height: 42px; padding: 8px 15px; align-items: center; justify-content: center; gap: 7px; border: 1px solid transparent; border-radius: 10px; font-size: .89rem; font-weight: 600; text-decoration: none; }
.feok-stage .button:hover{ text-decoration: none; }
.feok-stage .button-primary{ background: var(--button); color: var(--on-button); }
.feok-stage .button-primary:hover:not(:disabled){ background: var(--button-hover); }
.feok-stage .button-quiet{ border-color: var(--line-strong); background: var(--surface); color: var(--ink); }
.feok-stage .button-quiet:hover:not(:disabled){ background: var(--raised); }
.feok-stage .button-danger{ border-color: var(--line-strong); background: var(--surface); color: var(--danger); }
.feok-stage .text-button{ padding: 0; border: 0; background: none; color: var(--accent); text-decoration: underline; text-underline-offset: 3px; font-weight: 600; }
.feok-stage .panel{ padding: clamp(16px, 3vw, 28px); border: 1px solid var(--line); border-radius: var(--radius); background: var(--surface); }
.feok-stage .form-stack{ display: grid; gap: 12px; }
.feok-stage .form-stack label{ color: var(--ink); font-weight: 600; }
.feok-stage .form-stack label:not([for]){ display: grid; gap: 6px; }
.feok-stage .form-stack input, .feok-stage .form-stack .choice-select, .feok-stage .form-stack textarea, .feok-stage .field{ width: 100%; min-width: 0; min-height: 43px; padding: 8px 11px; border: 1px solid var(--line-strong); border-radius: 9px; background: var(--bg); font-weight: 400; }
.feok-stage .form-stack input[type="checkbox"]{ width: 18px; min-height: unset; accent-color: var(--accent); }
.feok-stage .feedback{ padding: 11px 14px; border: 1px solid var(--line-strong); border-radius: 10px; background: var(--surface); overflow-wrap: anywhere; }
.feok-stage .error{ color: var(--danger); }
.feok-stage .stack{ display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }
.feok-stage .row{ display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
.feok-stage .home-hero{ background: radial-gradient(ellipse at 83% 4%, color-mix(in srgb, var(--accent) 8%, transparent), transparent 62%); }
.feok-stage .hero-grid{ display: grid; grid-template-columns: minmax(0, 1.02fr) minmax(0, 1fr); align-items: center; gap: clamp(30px, 4.5vw, 64px); padding-block: clamp(56px, 6vw, 88px) 56px; }
.feok-stage .kicker{ display: flex; gap: 8px; align-items: center; color: var(--accent); font-size: .9rem; font-weight: 600; }
.feok-stage .hero-copy h1{ margin-top: 23px; font-size: clamp(2.6rem, 5vw, 4.55rem); font-weight: 800; line-height: 1.11; letter-spacing: -.06em; }
.feok-stage .hero-copy h1:lang(zh){ font-size: clamp(2.2rem, 4.65vw, 4.2rem); line-height: 1.23; letter-spacing: -.042em; }
.feok-stage .hero-copy h1 em{ color: var(--accent); font-style: normal; }
.feok-stage .intro{ max-width: 34rem; margin-top: 23px; color: var(--muted); font-size: 1.02rem; }
.feok-stage .domain-search{ margin-top: 29px; gap: 10px; }
.feok-stage .search-frame{ display: grid; grid-template-columns: auto minmax(0, 1fr) auto auto; align-items: stretch; padding: 6px; min-height: 62px; border: 1px solid var(--line-strong); border-radius: 15px; background: var(--surface); }
.feok-stage .search-frame:focus-within{ border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 15%, transparent); }
.feok-stage .search-frame input, .feok-stage .search-frame .choice-select{ border: 0; background: transparent; border-radius: 0; font-family: var(--geist-mono), monospace; }
.feok-stage .search-frame input{ padding-inline: 0 6px; min-width: 0; font-size: 1rem; }
.feok-stage .search-frame input:focus{ outline: none; }
.feok-stage .search-frame input::placeholder{ color: var(--faint); }
.feok-stage .search-frame .choice-select{ max-width: clamp(102px, 13vw, 145px); border-left: 1px solid var(--line); font-size: .81rem; padding-right: 6px; }
.feok-stage .search-frame option{ background: var(--surface); }
.feok-stage .search-frame .button{ white-space: nowrap; }
.feok-stage .search-icon{ align-self: center; margin-inline: 10px; color: var(--faint); }
.feok-stage .examples{ display: flex; align-items: center; flex-wrap: wrap; gap: 6px; color: var(--muted); font-size: .8rem; }
.feok-stage .examples button{ display: inline-flex; align-items: center; gap: 4px; min-height: 34px; padding-inline: 8px; border: 1px solid var(--line); border-radius: 7px; background: transparent; font: .75rem var(--geist-mono), monospace; }
.feok-stage .examples button:hover:not(:disabled){ border-color: var(--accent); color: var(--accent); }
.feok-stage .docs-link{ margin-top: 15px; min-height: 44px; font-size: .9rem; }
.feok-stage .search-result{ display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
.feok-stage .hero-visual{ position: relative; isolation: isolate; min-width: 0; width: 100%; aspect-ratio: 1.2; min-height: 390px; overflow: hidden; border-radius: 24px; border: 1px solid var(--line-strong); background: #0a1519; }
.feok-stage .hero-visual img{ object-fit: cover; object-position: 58% 75%; }
.feok-stage .hero-visual figcaption{ position: relative; z-index: 1; padding: clamp(24px, 4vw, 49px); padding-top: clamp(52px, 8vw, 108px); color: #bed0d2; font-size: .82rem; }
.feok-stage .hero-visual button{ display: inline-flex; align-items: center; justify-content: flex-start; max-width: 100%; gap: 12px; min-height: 58px; margin-block: 9px; padding: 8px 15px; border: 1px solid #4d7774; border-radius: 12px; background: #102225ed; color: #f2fffc; font: clamp(.8rem, 1.6vw, 1.2rem) var(--geist-mono), monospace; text-align: left; }
.feok-stage .hero-visual button span{ min-width: 0; overflow-wrap: anywhere; }
.feok-stage .hero-visual button svg{ flex: none; }
.feok-stage .hero-visual button:hover:not(:disabled){ border-color: #a5e9dd; }
.feok-stage .hero-visual em, .feok-stage .hero-visual button svg:first-child{ color: #a5e9dd; font-style: normal; }
.feok-stage .capabilities{ border-block: 1px solid var(--line); background: color-mix(in srgb, var(--surface) 65%, var(--bg)); }
.feok-stage .capabilities ul{ display: flex; flex-wrap: wrap; gap: 10px 27px; list-style: none; padding-block: 21px; color: var(--muted); }
.feok-stage .capabilities b{ font-family: var(--geist-mono), monospace; color: var(--ink); font-weight: 400; }
.feok-stage .home-features{ padding-block: 70px 45px; }
.feok-stage .home-features h2, .feok-stage .page-title h1{ font-size: clamp(1.9rem, 4vw, 3.1rem); }
.feok-stage .feature-grid, .feok-stage .stat-grid{ display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin-top: 22px; }
.feok-stage .feature{ display: grid; gap: 8px; }
.feok-stage .feature svg{ color: var(--accent); }
.feok-stage .feature p{ color: var(--muted); }
.feok-stage .account-shell{ display: grid; grid-template-columns: minmax(0, 1fr); min-height: calc(100svh - 190px); place-items: center; padding-block: clamp(32px, 8vw, 100px); }
.feok-stage .account-card{ display: grid; grid-template-columns: minmax(0, 1fr); text-align: center; padding: clamp(22px, 5vw, 36px); gap: 17px; width: min(100%, 440px); }
.feok-stage .account-card form{ text-align: start; }
.feok-stage .account-card > svg{ box-sizing: content-box; padding: 13px; background: var(--raised); border-radius: 16px; justify-self: center; }
.feok-stage .account-card h1{ overflow-wrap: anywhere; font-size: clamp(1.65rem, 4vw, 2.2rem); }
@media (max-width: 925px){.feok-stage .hero-grid{ grid-template-columns: minmax(0, 1fr); gap: 28px; padding-block: 48px 36px; }.feok-stage .hero-visual{ min-height: 285px; max-height: 365px; aspect-ratio: auto; }.feok-stage .hero-visual figcaption{ padding-top: 50px; }}
@media (max-width: 550px){.feok-stage .hero-grid{ padding-top: 38px; }.feok-stage .hero-visual{ min-height: 240px; border-radius: 17px; }.feok-stage .search-frame{ grid-template-columns: auto minmax(0, 1fr) auto; }.feok-stage .search-frame .button{ grid-column: 1 / -1; margin-top: 4px; }.feok-stage .capabilities ul{ gap: 7px 16px; }.feok-stage .feature-grid{ grid-template-columns: 1fr; }.feok-stage .home-features{ padding-block: 45px 30px; }}
.feok-stage .workspace-page{ display: grid; grid-template-columns: minmax(0, 1fr); gap: 22px; padding-block: 28px 55px; }
.feok-stage .page-title, .feok-stage .section-heading{ display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 12px; min-width: 0; }
.feok-stage .page-title h1{ overflow-wrap: anywhere; }
.feok-stage .page-title p, .feok-stage .section-heading p{ margin-top: 5px; }
.feok-stage .stat-grid{ margin-top: 0; }
.feok-stage .stat{ display: grid; gap: 7px; }
.feok-stage .stat span, .feok-stage .stat small{ color: var(--muted); }
.feok-stage .stat strong{ font-size: 2rem; font-family: var(--geist-mono), monospace; }
.feok-stage .stat small{ font-size: 1rem; }
.feok-stage .recent-domain{ display: flex; justify-content: space-between; align-items: center; gap: 10px; padding-block: 11px 3px; border-top: 1px solid var(--line); }
.feok-stage .empty-state{ display: grid; place-items: center; gap: 14px; padding-block: 38px; }
.feok-stage .domain-workbench{ min-width: 0; display: grid; grid-template-columns: minmax(195px, .9fr) minmax(0, 2.6fr); gap: 18px; align-items: start; }
.feok-stage .domain-sidebar{ padding: 12px; }
.feok-stage .domain-filter{ position: relative; display: block; }
.feok-stage .domain-filter svg{ position: absolute; top: 13px; left: 10px; color: var(--faint); }
.feok-stage .domain-filter .field{ padding-left: 34px; }
.feok-stage .domain-list{ display: grid; gap: 4px; margin-top: 12px; }
.feok-stage .domain-list a{ display: flex; justify-content: space-between; gap: 4px; align-items: center; padding: 8px 9px; border: 1px solid transparent; border-radius: 8px; font-size: .85rem; color: var(--ink); }
.feok-stage .domain-list a:hover, .feok-stage .domain-list a[aria-current]{ background: var(--raised); border-color: var(--line); text-decoration: none; }
.feok-stage .status{ display: inline-flex; align-items: center; gap: 5px; font-size: .76rem; font-weight: 600; white-space: nowrap; }
.feok-stage .status::before{ content: ""; height: 6px; width: 6px; border-radius: 50%; background: currentColor; }
.feok-stage .domain-detail{ min-width: 0; }
.feok-stage .domain-summary h2{ font-size: clamp(1.18rem, 3vw, 1.65rem); }
.feok-stage .domain-meta{ color: var(--muted); font-size: .89rem; }
.feok-stage .domain-meta b{ margin-inline: 3px 9px; color: var(--ink); }
.feok-stage .legacy-link{ display: inline-flex; align-items: center; gap: 5px; width: fit-content; }
.feok-stage .record-table{ overflow: auto; }
.feok-stage .record-table table{ width: 100%; min-width: 555px; table-layout: fixed; border-collapse: collapse; text-align: left; }
.feok-stage .record-table th, .feok-stage .record-table td{ padding: 10px 8px; border-bottom: 1px solid var(--line); vertical-align: middle; }
.feok-stage .record-table th{ color: var(--muted); font-size: .83rem; font-weight: 600; }
.feok-stage .record-table th:nth-child(1){ width: 20%; }
.feok-stage .record-table th:nth-child(3){ width: 12%; }
.feok-stage .record-table th:nth-child(4), .feok-stage .record-table th:nth-child(5){ width: 16%; }
.feok-stage .record-table td{ font-size: .85rem; }
.feok-stage .record-type{ display: inline-block; margin-right: 6px; padding: 1px 5px; border: 1px solid var(--line-strong); border-radius: 5px; background: var(--raised); color: var(--accent); }
.feok-stage .record-filter{ max-width: 300px; }
.feok-stage .record-form{ padding: 14px; border: 1px solid var(--line-strong); border-radius: 12px; background: var(--raised); }
.feok-stage .record-fields{ display: grid; grid-template-columns: minmax(84px, .7fr) minmax(100px, 1.35fr) repeat(2, minmax(72px, .7fr)); gap: 10px; }
.feok-stage .sync-button{ justify-self: start; }
.feok-stage .ds-record{ padding: 9px 10px; border-radius: 8px; background: var(--bg); }
@media (max-width: 1023px){.feok-stage .mobile-brand span{ overflow: hidden; text-overflow: ellipsis; }.feok-stage .mobile-sheet .icon-button{ min-width: 44px; min-height: 44px; }}
@media (max-width: 800px){.feok-stage .domain-workbench{ grid-template-columns: minmax(0, 1fr); }.feok-stage .domain-list{ max-height: 220px; overflow: auto; }}
@media (max-width: 550px){.feok-stage .record-fields{ grid-template-columns: repeat(2, minmax(0, 1fr)); }.feok-stage .workspace-page{ gap: 16px; padding-block: 22px 28px; }.feok-stage .page-title h1{ font-size: 1.55rem; }.feok-stage .stat-grid{ gap: 7px; }.feok-stage .stat{ align-content: space-between; padding: 14px 9px; border-radius: 12px; font-size: .8rem; }.feok-stage .stat strong{ font-size: 1.3rem; line-height: 1.3; overflow-wrap: anywhere; }.feok-stage .stat small{ font-size: .76rem; }.feok-stage .footer-inner nav{ flex-wrap: wrap; gap: 10px 16px; }.feok-stage .record-filter{ max-width: none; }.feok-stage .domain-list{ max-height: 150px; }.feok-stage .field, .feok-stage .form-stack input, .feok-stage .form-stack .choice-select{ font-size: 16px; }}
@media (max-width: 680px){.feok-stage .record-table table, .feok-stage .record-table tbody{ display: block; min-width: 0; }.feok-stage .record-table thead{ position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }.feok-stage .record-table tr{
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 7px 10px;
    padding-block: 14px 4px;
    border-top: 1px solid var(--line);
    align-items: center;
  }.feok-stage .record-table td{ border: 0; padding: 0; }.feok-stage .record-table td:nth-child(2){ grid-column: 1 / -1; }.feok-stage .record-table td:nth-child(3){ color: var(--muted); font-size: .78rem; }.feok-stage .record-table td:nth-child(3)::before{ content: "TTL "; }.feok-stage .record-table td:nth-child(4){ grid-area: 1 / 2; justify-self: end; max-width: 34vw; }.feok-stage .record-table td:last-child .text-button{ min-height: 44px; }}
.feok-stage .view-loader, .feok-stage .view-empty{
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 10px;
  padding: clamp(36px, 6vw, 72px) 22px;
  text-align: center;
  color: var(--muted);
  font-size: 14px;
}
.feok-stage .view-loader svg{ color: var(--accent); }
.feok-stage .view-empty > div:first-child{ padding: 14px; border-radius: 16px; color: var(--accent); background: var(--raised); }
.feok-stage .view-empty h3{ color: var(--ink); font-size: 18px; }
.feok-stage .view-empty p{ max-width: 31rem; }
.feok-stage .view-empty .btn{ margin-top: 8px; }
.feok-stage .view-heading{ display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; }
.feok-stage .view-heading > div{ min-width: 0; }
.feok-stage .view-heading h1{ margin-block: 4px; font-size: clamp(24px, 2.7vw, 32px); font-weight: 650; overflow-wrap: anywhere; }
.feok-stage .view-description{ color: var(--muted); max-width: 45rem; font-size: 14px; }
.feok-stage .view-actions{ display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.feok-stage .view-toast{
  position: fixed; z-index: 100; bottom: max(26px, env(safe-area-inset-bottom)); left: 50%; transform: translateX(-50%);
  width: max-content; max-width: min(90vw, 480px); overflow-wrap: anywhere; text-align: center;
  border: 1px solid var(--line-strong); border-radius: 14px; background: var(--raised); padding: 12px 18px;
  color: var(--ink); box-shadow: 0 6px 28px #04091833;
}
.feok-stage .view-toast[data-tone="error"]{ color: var(--danger); }
.feok-stage .portal{ color: var(--ink); background: transparent; min-width: 0; }
.feok-stage .portal .workspace-page :is(.y-page, .feok-stage .y-page-wide){ padding: 0; }
.feok-stage .portal :is(.y-page, .feok-stage .y-page-wide){ gap: 24px; min-width: 0; }
.feok-stage .portal .y-page > *, .feok-stage .portal .y-page-wide > *{ min-width: 0; }
.feok-stage .portal :is(.y-panel, .feok-stage .y-tile, .feok-stage .y-link-tile){ border-radius: 16px; }
.feok-stage .portal :is(.btn, .feok-stage .input, .feok-stage .select, .feok-stage .textarea){ border-radius: 10px; }
.feok-stage .portal .btn-circle{ border-radius: 50%; }
.feok-stage .portal a.btn:hover, .feok-stage .portal a.y-link-tile:hover, .feok-stage .mobile-brand:hover{ text-decoration: none; }
.feok-stage .portal .btn{ min-height: 42px; height: auto; }
.feok-stage .portal .btn-sm{ min-height: 35px; }
.feok-stage .portal .btn-xs{ min-height: 28px; }
.feok-stage .portal .modal-box{ max-height: 88dvh; border-radius: 18px; }
.feok-stage .portal .modal{ z-index: 60; }
.feok-stage .docs-frame{ display: grid; grid-template-columns: 218px minmax(0, 1fr); gap: 26px; align-items: start; }
.feok-stage .docs-frame > aside{
  position: sticky; top: 20px; max-height: calc(100dvh - 40px); overflow: auto; scrollbar-width: thin;
  scrollbar-color: var(--line-strong) transparent; padding: 4px 12px 8px 0;
}
.feok-stage .admin-content{ min-width: 0; margin-inline: auto; max-width: 1240px; padding: 0 var(--gutter); }
.feok-stage .admin-content .y-page{ padding-inline: 0; }
.feok-stage .admin-content .view-heading .y-eyebrow{ display: none; }
.feok-stage .admin-grid, .feok-stage .admin-metrics{ display: grid; gap: 14px; grid-template-columns: repeat(3, minmax(0, 1fr)); }
.feok-stage .admin-grid .y-link-tile{ min-width: 0; display: flex; align-items: center; }
.feok-stage .admin-grid .y-link-tile:hover{ border-color: var(--accent); }
.feok-stage .admin-grid .y-icon-tile{ border-radius: 12px; background: var(--raised); color: var(--accent); }
.feok-stage .metric-card{
  padding: clamp(15px, 2.1vw, 25px);
  border-radius: 16px;
  border: 1px solid var(--line);
  background: var(--surface);
  display: grid;
  align-content: start;
  gap: 7px;
  min-width: 0;
}
.feok-stage .metric-card .y-label{ color: var(--muted); font-size: 14px; font-weight: 500; }
.feok-stage .metric-card svg{ color: var(--accent); }
.feok-stage .metric-card:nth-child(2) svg{ color: var(--positive); }
.feok-stage .metric-card:nth-child(3) svg{ color: #cf9a5a; }
.feok-stage .metric-card > p{ overflow-wrap: anywhere; }
.feok-stage .docs-frame > aside{ display: grid; gap: 24px; padding-top: 16px; }
.feok-stage .docs-frame > aside > div:first-child{ z-index: 2; }
.feok-stage .docs-fold{ display: none; }
@media (prefers-reduced-motion: no-preference){.feok-stage .view-loader svg{ animation: oauth-spin .95s linear infinite; }.feok-stage .admin-grid .y-link-tile{ transition: background .2s, border-color .2s, transform .2s; }.feok-stage .admin-grid .y-link-tile:hover{ transform: translateY(-2px); }.feok-stage .portal .modal-box{ transition: opacity .18s, transform .22s; }}
@media (max-width: 1179px){.feok-stage .admin-grid{ grid-template-columns: repeat(2, minmax(0, 1fr)); }}
@media (max-width: 1023px){.feok-stage .docs-frame{ grid-template-columns: minmax(0, 1fr); gap: 0; }.feok-stage .docs-index{ display: none; }.feok-stage .docs-frame > aside{ position: relative; top: auto; overflow: visible; max-height: none; gap: 12px; padding-right: 0; }.feok-stage .docs-fold{ display: block; }.feok-stage .docs-fold summary{ padding-block: 7px; color: var(--muted); }.feok-stage .portal[data-path="/domains"] .y-page-wide aside{ display: grid; grid-template-columns: 1fr auto; gap: 12px; }.feok-stage .portal[data-path="/domains"] aside > div{ min-width: 0; grid-column: 1 / -1; }.feok-stage .portal[data-path="/domains"] aside > a.btn{ grid-area: 1 / 2; min-height: 36px; padding: 5px 10px; }.feok-stage .portal[data-path="/domains"] aside [role=list]{ max-height: 160px; overflow: auto; }.feok-stage .portal[data-path="/domains"] aside [role=tablist]{ display: flex; overflow: auto; }.feok-stage .portal[data-path="/domains"] aside .tab{ min-width: max-content; }}
@media (max-width: 640px){.feok-stage{ --gutter: 16px; }.feok-stage .portal .y-page, .feok-stage .portal .y-page-wide{ padding-block: 22px; gap: 18px; }.feok-stage .portal .y-panel-header{ padding: 15px; }.feok-stage .portal .y-page :is(input, .feok-stage textarea, .feok-stage .choice-select){ max-width: 100%; }.feok-stage .portal .view-heading{ gap: 12px; }.feok-stage .portal .view-actions{ width: 100%; }.feok-stage .admin-grid{ grid-template-columns: minmax(0, 1fr); gap: 9px; }.feok-stage .admin-grid .y-link-tile{ padding: 12px; }.feok-stage .admin-metrics{ grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }.feok-stage .metric-card{ gap: 6px; }.feok-stage .metric-card > p:nth-child(2){ font-size: 22px; line-height: 1.35; }.feok-stage .metric-card:last-child{ grid-column: 1 / -1; grid-template-columns: 1fr auto; align-items: center; }.feok-stage .metric-card:last-child > p:nth-child(2){ grid-area: 1 / 2 / 3; }.feok-stage .metric-card:last-child svg{ display: none; }.feok-stage .portal .modal{ padding: 10px; }.feok-stage .portal .modal-box{ width: 100%; padding: 18px; }}
.feok-stage .portal .y-table .y-domain{ min-width: 10rem; overflow-wrap: anywhere; }
.feok-stage .portal .y-table th{ white-space: nowrap; }
.feok-stage .order-filters{ max-width: 100%; overflow-x: auto; scrollbar-width: thin; }
.feok-stage .order-filters .tabs{ width: 100%; display: flex; }
.feok-stage .order-filters .tab{ flex: 1; min-width: max-content; padding-inline: 9px; }
@media (max-width: 760px){.feok-stage .portal table[data-responsive="rows"], .feok-stage .portal table[data-responsive="rows"] tbody{
    display: block;
    min-width: 0;
    width: 100%;
  }.feok-stage .portal table[data-responsive="rows"] thead{
    position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%);
  }.feok-stage .portal table[data-responsive="rows"] tbody tr{
    display: grid;
    grid-template-columns: minmax(0,1fr);
    gap: 9px; padding: 16px;
    border-bottom: 1px solid var(--line);
  }.feok-stage .portal table[data-responsive="rows"] tbody tr:last-child{ border: none; }.feok-stage .portal table[data-responsive="rows"] td{
    display: grid;
    grid-template-columns: minmax(0, 30%) minmax(0, 1fr);
    gap: 10px; align-items: center;
    padding: 0; border: 0;
    width: auto; white-space: normal;
    font-size: 13px;
    overflow-wrap: anywhere;
    text-align: start;
  }.feok-stage .portal table[data-responsive="rows"] td > *{ min-width: 0; max-width: 100%; }.feok-stage .portal table[data-responsive="rows"] td > .flex{ flex-wrap: wrap; justify-content: flex-start; }.feok-stage .portal table[data-responsive="rows"] td > :nth-child(n+2){ grid-column: 2; }.feok-stage .portal table[data-responsive="rows"] td::before{
    content: attr(data-label);
    align-self: center; font: 400 12px/1.55 system-ui,sans-serif; color: var(--muted);
  }.feok-stage .portal .domain-filters{ display: flex; flex-wrap: wrap; gap: 8px; }.feok-stage .portal .domain-filters button{ display: flex; flex: 1 0 auto; align-items: center; justify-content: center; gap: 7px; min-height: 44px; border-radius: 12px; padding: 9px; }.feok-stage .portal .domain-filters button > span:last-child{ margin: 0; font-size: 14px; line-height: 1.4; }.feok-stage .portal .domain-filters button[aria-pressed="true"] .y-label{ color: var(--accent); }}
.feok-stage .account-shell{
  position: relative;
  isolation: isolate;
  padding-block: 42px;
}
.feok-stage .account-shell::before{
  content: ""; position: absolute; inset: 0; z-index: -1;
  background: radial-gradient(ellipse at 50% 42%, color-mix(in srgb, var(--accent) 13%, transparent), transparent 64%);
}
.feok-stage .account-card{ gap: 18px; border-radius: 22px; box-shadow: 0 12px 52px #02153b12; }
.feok-stage .account-card img{ justify-self: center; border-radius: 15px; }
.feok-stage .account-card h1{ font-weight: 650; font-size: clamp(24px, 3vw, 29px); }
.feok-stage .account-card h1 + p{ margin-top: -10px; font-size: 14px; }
.feok-stage .account-card .button-primary{ min-height: 46px; }
.feok-stage .account-card .fine-print a{ color: var(--muted); }
.feok-stage .search-frame .choice-select{ width: clamp(112px, 14vw, 154px); max-width: none; padding-inline: 10px 4px; }
.feok-stage .hero-visual figcaption{ padding-top: clamp(35px, 7vw, 85px); }
.feok-stage .hero-visual button{ max-width: 100%; }
.feok-stage .dashboard-welcome{ align-items: center; }
.feok-stage .dashboard-welcome h1, .feok-stage .recent-domains h2, .feok-stage .domain-detail h2{ font-weight: 650; }
.feok-stage .dashboard-welcome h1{ font-size: clamp(25px, 3vw, 32px); }
.feok-stage .dashboard-welcome p{ font-size: 14px; }
.feok-stage .stat > span{ display: flex; align-items: center; gap: 8px; }
.feok-stage .stat svg{ color: var(--accent); }
.feok-stage .stat:nth-child(2) svg{ color: var(--positive); }
.feok-stage .stat:nth-child(3) svg{ color: #ad98da; }
.feok-stage .recent-domains{ gap: 0; padding-block: 6px; }
.feok-stage .recent-domains h2, .feok-stage .domain-detail h2{ font-size: 18px; }
.feok-stage .recent-domains .section-heading{ padding-block: 14px; align-items: center; }
.feok-stage .recent-domains .section-heading a{ display: inline-flex; align-items: center; gap: 4px; font-size: 13px; }
.feok-stage .recent-domain{ padding-block: 14px; }
.feok-stage .recent-domain strong{ flex: 1; font-weight: 500; color: var(--ink); }
.feok-stage .recent-domain:hover{ text-decoration: none; }
.feok-stage .recent-domain:hover strong{ color: var(--accent); }
.feok-stage .domain-symbol{ display: grid; flex: none; place-items: center; height: 34px; width: 34px; border-radius: 11px; background: var(--raised); }
@media (max-width: 550px){.feok-stage .hero-grid{ padding-top: 30px; gap: 22px; }.feok-stage .hero-copy h1{ margin-top: 15px; }.feok-stage .hero-copy .intro{ margin-top: 14px; font-size: 15px; }.feok-stage .domain-search{ margin-top: 21px; }.feok-stage .hero-visual{ min-height: 192px; }.feok-stage .hero-visual figcaption{ padding: 22px; }.feok-stage .hero-visual button{ min-height: 45px; }.feok-stage .examples{ gap: 5px; }.feok-stage .examples button{ padding-inline: 6px; }.feok-stage .dashboard-welcome{ display: grid; grid-template-columns: minmax(0, 1fr) auto; }.feok-stage .dashboard-welcome p{ display: none; }.feok-stage .dashboard-welcome .button{ font-size: 13px; padding: 8px 10px; min-height: 38px; }.feok-stage .stat{ padding: 15px 10px; }.feok-stage .stat > span{ display: grid; gap: 10px; }.feok-stage .stat strong{ font-size: 1.45rem; }.feok-stage .recent-domain strong{ font-size: 13px; }.feok-stage .footer-inner{ font-size: 13px; gap: 10px; }}
.feok-stage .syncing{ display: inline-flex; align-items: center; gap: 5px; color: var(--muted); white-space: nowrap; }
.feok-stage .spin{ animation: feok-spin 1s linear infinite; }
@keyframes feok-spin { to { transform: rotate(360deg); } }
.feok-stage .loading-shell{ display: grid; place-items: center; min-height: 46vh; }
.feok-stage .l-loader{ filter: drop-shadow(0 0 10px rgb(46 155 255 / .55)) drop-shadow(0 0 18px rgb(46 230 168 / .35)); }
.feok-stage .l-loader-track{ stroke: rgb(127 179 255 / .18); }
.feok-stage .l-loader-stroke{ stroke-dasharray: 74; stroke-dashoffset: 74; animation: feok-l-draw 1.4s ease-in-out infinite; }
@keyframes feok-l-draw {
  0% { stroke-dashoffset: 74; opacity: .35; }
  55% { stroke-dashoffset: 0; opacity: 1; }
  100% { stroke-dashoffset: 0; opacity: .25; }
}
@media (prefers-reduced-motion: reduce){.feok-stage .spin, .feok-stage .l-loader-stroke{ animation: none; }.feok-stage .l-loader-stroke{ stroke-dashoffset: 0; opacity: 1; }}
.feok-stage .dnssec-hint{
  display: flex; gap: 8px; align-items: flex-start;
  padding: 11px 14px; border-radius: 12px; font-size: .9rem; line-height: 1.55;
  color: var(--ink);
  background: color-mix(in srgb, var(--danger) 10%, var(--surface));
  border: 1px solid color-mix(in srgb, var(--danger) 35%, var(--line));
}
.feok-stage .dnssec-hint svg{ flex: none; margin-top: 2px; color: var(--danger); }
.feok-stage .dnssec-dialog-scrim{
  position: fixed; inset: 0; z-index: 80;
  display: grid; place-items: center; padding: 20px;
  background: rgb(3 7 18 / .56);
  animation: dnssec-scrim-in .18s ease-out;
}
.feok-stage .dnssec-dialog{
  width: min(460px, 100%); max-height: 88dvh; overflow: auto;
  display: grid; gap: 14px; padding: 26px 26px 20px;
  border-radius: 28px; border: 1px solid var(--line);
  background: var(--surface); color: var(--ink);
  box-shadow: 0 24px 64px rgb(2 6 18 / .45), 0 4px 16px rgb(2 6 18 / .25);
  animation: dnssec-dialog-in .22s cubic-bezier(.2, 0, 0, 1);
}
.feok-stage .dnssec-dialog-icon{
  display: grid; place-items: center; width: 52px; height: 52px; border-radius: 50%;
  color: var(--danger);
  background: color-mix(in srgb, var(--danger) 12%, var(--surface));
}
.feok-stage .dnssec-dialog h3{ font-size: 1.22rem; font-weight: 700; letter-spacing: -.02em; }
.feok-stage .dnssec-dialog p{ color: var(--muted); line-height: 1.65; font-size: .95rem; }
.feok-stage .dnssec-dialog-actions{ display: flex; justify-content: flex-end; gap: 10px; flex-wrap: wrap; margin-top: 4px; }
.feok-stage .dnssec-dialog-actions .button{ border-radius: 999px; padding-inline: 18px; min-height: 44px; }
@keyframes dnssec-scrim-in { from { opacity: 0; } }
@keyframes dnssec-dialog-in { from { opacity: 0; transform: translateY(10px) scale(.97); } }
@media (max-width: 520px){.feok-stage .dnssec-dialog{ padding: 22px 20px 16px; border-radius: 24px; }.feok-stage .dnssec-dialog-actions{ flex-direction: column-reverse; }.feok-stage .dnssec-dialog-actions .button{ width: 100%; }}
@media (prefers-reduced-motion: reduce){.feok-stage .dnssec-dialog-scrim, .feok-stage .dnssec-dialog{ animation: none; }}
.feok-stage .dashboard-entry{
  display: inline-flex;
  flex: none;
  min-height: 44px;
  align-items: center;
  gap: 6px;
  padding-inline: 5px;
  color: var(--muted);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  text-decoration: none;
}
.feok-stage .dashboard-entry:hover, .feok-stage .dashboard-entry:focus-visible{
  color: var(--ink);
  text-decoration: none;
}
.feok-stage .mobile-bar{
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  gap: 8px;
  height: calc(60px + env(safe-area-inset-top));
  padding: env(safe-area-inset-top) 16px 0 10px;
  border-bottom: 1px solid var(--line);
  background: var(--surface);
}
.feok-stage .mobile-brand{
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  color: var(--ink);
  font-size: 15px;
  font-weight: 800;
  white-space: nowrap;
  text-decoration: none;
}
.feok-stage .mobile-brand img{ flex: none; border-radius: 25%; }
.feok-stage .mobile-bar > .dashboard-entry, .feok-stage .mobile-bar > .mobile-signin{ margin-left: auto; }
.feok-stage .mobile-signin{ color: var(--accent); font-weight: 600; font-size: 14px; padding: 10px 4px; }
.feok-stage .menu-trigger{
  display: grid;
  flex: none;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: none;
  border-radius: 12px;
  color: var(--ink);
  background: transparent;
  cursor: pointer;
}
.feok-stage .menu-trigger:active, .feok-stage .menu-trigger:hover{ background: var(--raised); }
.feok-stage html:has(.mobile-sheet[open]){ overflow: hidden; }
.feok-stage .mobile-sheet{
  position: fixed;
  inset: 0 auto 0 0;
  margin: 0;
  width: min(330px, 86vw);
  max-width: 100%;
  height: 100dvh;
  max-height: 100%;
  padding: 0;
  border: 0;
  border-right: 1px solid var(--line);
  color: var(--ink);
  background: var(--surface);
  overflow: hidden;
}
.feok-stage .mobile-sheet::backdrop{ background: rgb(1 6 16 / 58%); }
.feok-stage .sheet-body{
  display: flex;
  flex-direction: column;
  height: 100%;
  padding-top: env(safe-area-inset-top);
}
.feok-stage .sheet-top, .feok-stage .sheet-tools{
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.feok-stage .sheet-top{ padding: 8px 10px 8px 20px; border-bottom: 1px solid var(--line); }
.feok-stage .sheet-tools{
  padding: 10px 16px max(env(safe-area-inset-bottom), 12px);
  border-top: 1px solid var(--line);
}
.feok-stage .sheet-controls{ display: flex; gap: 6px; }
.feok-stage .sheet-controls > .dropdown > .dropdown-content{ top: auto; bottom: 100%; right: auto; left: 0; }
.feok-stage .sheet-scroll{ flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 8px 12px 22px; }
.feok-stage .sheet-heading{ margin: 17px 12px 6px; color: var(--muted); font-size: 12px; font-weight: 500; }
.feok-stage .sheet-link, .feok-stage .sheet-logout{
  display: flex;
  gap: 12px;
  align-items: center;
  min-height: 44px;
  padding: 8px 12px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--ink);
  text-decoration: none;
  font-size: 15px;
  font-weight: 500;
}
.feok-stage .sheet-link svg, .feok-stage .sheet-logout{ color: var(--muted); }
.feok-stage .sheet-link:hover, .feok-stage .sheet-link[aria-current="page"], .feok-stage .sheet-logout:hover{
  background: var(--raised);
  text-decoration: none;
}
.feok-stage .sheet-link[aria-current="page"], .feok-stage .sheet-link[aria-current="page"] svg{ color: var(--accent); }
@media (min-width: 1024px){.feok-stage .mobile-bar{ display: none; }}
@media (prefers-reduced-motion: no-preference){.feok-stage .mobile-sheet{
    transform: translateX(-100%);
    transition: transform 230ms ease, display 230ms allow-discrete, overlay 230ms allow-discrete;
  }.feok-stage .mobile-sheet[open]{ transform: translateX(0); }.feok-stage .mobile-sheet::backdrop{
    opacity: 0;
    transition: opacity 210ms ease, display 210ms allow-discrete, overlay 210ms allow-discrete;
  }.feok-stage .mobile-sheet[open]::backdrop{ opacity: 1; }@starting-style{.feok-stage .mobile-sheet[open]{ transform: translateX(-100%); }.feok-stage .mobile-sheet[open]::backdrop{ opacity: 0; }}.feok-stage .dashboard-entry, .feok-stage .menu-trigger, .feok-stage .sheet-link{ transition: color 150ms, background-color 150ms; }}
.feok-stage .oauth-stage{
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  align-items: center;
  justify-items: center;
  overflow: auto;
  padding: 24px 18px;
  background: radial-gradient(ellipse at 50% 32%, color-mix(in srgb, var(--accent) 9%, transparent), transparent 65%), var(--bg);
}
.feok-stage .oauth-panel{
  display: grid;
  justify-items: center;
  gap: 12px;
  width: min(100%, 390px);
  padding: 38px 22px 30px;
  border: 1px solid var(--line);
  border-radius: 22px;
  background: var(--surface);
  text-align: center;
  box-shadow: 0 18px 64px rgb(0 10 35 / 8%);
}
.feok-stage .oauth-panel h1{ margin: 0; color: var(--ink); font: 600 21px/1.4 system-ui, sans-serif; }
.feok-stage .oauth-panel p{ margin: 0; color: var(--muted); font: 400 14px/1.65 system-ui, sans-serif; }
.feok-stage .oauth-panel a{ color: var(--accent); padding: 10px; font-size: 14px; }
.feok-stage .oauth-indicator{
  position: relative;
  display: grid;
  place-items: center;
  margin-bottom: 8px;
  width: 62px;
  height: 62px;
  color: var(--accent);
  border-radius: 50%;
  background: var(--raised);
}
.feok-stage .oauth-indicator::after{
  content: "";
  position: absolute;
  inset: -2px;
  border-radius: 50%;
  border: 2px solid var(--line);
  border-top-color: currentColor;
}
.feok-stage .oauth-indicator.failed{ color: var(--danger); }
.feok-stage .oauth-indicator.failed::after{ display: none; }
@media (prefers-reduced-motion: no-preference){.feok-stage .oauth-indicator::after{ animation: oauth-spin .9s linear infinite; }@keyframes oauth-spin { to { transform: rotate(360deg); } }}
.feok-stage .page-arrival:has(.oauth-stage){ animation: none; }
.feok-stage body:has(.oauth-stage){ overflow: hidden; }
.feok-stage .desktop-sidebar{ display: none; }
@media (min-width: 1024px){.feok-stage{ scroll-padding-top: 20px; scrollbar-gutter: stable; background: var(--bg); }.feok-stage{ flex-direction: row; }.feok-stage .desktop-sidebar{
    --rail-width: clamp(222px, 18vw, 248px);
    display: flex; flex-direction: column; flex: none; align-self: flex-start;
    position: sticky; top: 0; z-index: 5;
    width: var(--rail-width); height: 100vh; height: 100dvh;
    background: var(--surface); border-right: 1px solid var(--line);
  }.feok-stage .sidebar-top, .feok-stage .sidebar-user, .feok-stage .sidebar-tools{
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
  }.feok-stage .sidebar-top{ flex: none; min-height: 72px; padding: 0 14px 0 22px; }.feok-stage .sidebar-top .brand{ font-size: 17px; letter-spacing: -.035em; gap: 9px; }.feok-stage .sidebar-top .brand:hover, .feok-stage .sidebar-identity:hover{ text-decoration: none; }.feok-stage .sidebar-top img, .feok-stage .desktop-sidebar svg{ flex: none; }.feok-stage .desktop-sidebar .icon-button{ flex: none; min-width: 36px; min-height: 36px; }.feok-stage .sidebar-menu{
    flex: 1; min-height: 0; overflow-x: hidden; overflow-y: auto;
    padding: 8px 13px 18px; overscroll-behavior-y: contain; overflow-anchor: none;
    scrollbar-width: thin; scrollbar-color: var(--line-strong) transparent;
  }.feok-stage .sidebar-menu .sheet-link{
    position: relative; padding: 7px 13px; gap: 12px; min-height: 40px;
    color: var(--muted); font-size: 14px; line-height: 1.4; white-space: nowrap;
  }.feok-stage .sidebar-menu .sheet-link + .sheet-link{ margin-top: 2px; }.feok-stage .sidebar-menu .sheet-link svg{ color: currentColor; }.feok-stage .sidebar-menu .nav-arrow{ margin-left: auto; }.feok-stage .sidebar-menu .sheet-link:hover{ color: var(--ink); }.feok-stage .sidebar-menu .sheet-link[aria-current], .feok-stage .sidebar-signin[aria-current]{
    background: color-mix(in srgb, var(--accent) 12%, var(--surface));
    color: var(--accent); font-weight: 600;
  }.feok-stage .sidebar-menu .sheet-link[aria-current]::before{
    content: ""; position: absolute; left: 0; width: 3px; height: 18px;
    background: currentColor; border-radius: 0 3px 3px 0;
  }.feok-stage .sidebar-menu .sheet-heading{
    margin: 17px 12px 6px; color: var(--faint); font-size: 12px;
    font-weight: 500; letter-spacing: .045em; line-height: 18px;
  }.feok-stage .sidebar-bottom{ flex: none; padding: 10px 13px 14px; border-top: 1px solid var(--line); }.feok-stage .sidebar-tools{ padding-inline: 3px; }.feok-stage .sidebar-tools .language-button{ gap: 8px; font-size: 13px; padding-inline: 9px; }.feok-stage .sidebar-user, .feok-stage .sidebar-signin{ margin-top: 7px; }.feok-stage .sidebar-signin{ width: 100%; min-height: 40px; }.feok-stage .sidebar-user{ padding-right: 3px; }.feok-stage .sidebar-identity{
    display: flex; flex: 1; min-width: 0; align-items: center; gap: 10px;
    padding: 7px 9px; border-radius: 10px; color: var(--ink); line-height: 1.4;
  }.feok-stage .sidebar-identity:hover{ background: var(--raised); }.feok-stage .sidebar-identity svg{ color: var(--accent); }.feok-stage .sidebar-identity span{ min-width: 0; }.feok-stage .sidebar-identity strong, .feok-stage .sidebar-identity small{
    display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }.feok-stage .sidebar-identity strong{ font-size: 14px; font-weight: 600; }.feok-stage .sidebar-identity small{ font-size: 12px; color: var(--muted); }.feok-stage .desktop-sidebar[data-compact="true"]{ width: 76px; }.feok-stage .desktop-sidebar[data-compact="true"] .sidebar-top{ justify-content: center; padding: 0; }.feok-stage .desktop-sidebar[data-compact="true"] .brand, .feok-stage .desktop-sidebar[data-compact="true"] .nav-arrow{ display: none; }.feok-stage .desktop-sidebar[data-compact="true"] :is(.sheet-link, .feok-stage .sidebar-identity, .feok-stage .sidebar-signin, .feok-stage .language-button) span{
    position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%);
  }.feok-stage .desktop-sidebar[data-compact="true"] .sheet-heading{
    margin: 12px 8px; height: 1px; overflow: hidden; color: transparent; background: var(--line);
  }.feok-stage .desktop-sidebar[data-compact="true"] :is(.sidebar-user, .feok-stage .sidebar-tools){
    flex-direction: column; padding: 0; gap: 3px;
  }.feok-stage .desktop-sidebar[data-compact="true"] :is(.sheet-link, .feok-stage .sidebar-signin, .feok-stage .sidebar-identity){
    justify-content: center; padding-inline: 0;
  }.feok-stage .desktop-sidebar[data-compact="true"] .sidebar-menu{ padding-inline: 12px; }.feok-stage .desktop-sidebar[data-compact="true"] .sidebar-identity{ width: 100%; }@media (prefers-reduced-motion: no-preference){.feok-stage .desktop-sidebar{ transition: width .23s var(--ease-out); }.feok-stage .desktop-sidebar[data-compact="false"] :is(.sheet-link span, .feok-stage .brand, .feok-stage .sidebar-bottom span){
      animation: reveal .17s ease-out .065s backwards;
    }}}
@media (min-width: 1024px) and (max-height: 820px){.feok-stage .sidebar-top{ min-height: 61px; }.feok-stage .sidebar-menu{ padding-block: 3px 9px; }.feok-stage .sidebar-menu .sheet-heading{ margin-block: 11px 5px; }.feok-stage .sidebar-menu .sheet-link{ min-height: 35px; }.feok-stage .sidebar-bottom{ padding-block: 7px 9px; }}
@media (min-width: 1024px) and (max-width: 1279px){.feok-stage{ --gutter: 24px; }.feok-stage .hero-grid{ gap: 26px; padding-top: 50px; }.feok-stage .hero-copy h1:lang(zh){ font-size: 4.05vw; }.feok-stage .hero-copy h1:lang(en){ font-size: 3.6vw; }.feok-stage .hero-visual{ min-height: 336px; }.feok-stage .hero-visual figcaption{ padding-inline: 22px; }.feok-stage .search-frame .choice-select{ width: 110px; }.feok-stage .search-frame .button{ padding-inline: 10px; }.feok-stage .search-frame .button svg{ display: none; }.feok-stage .portal[data-path="/domains"] [role="tablist"]{ height: auto; }.feok-stage .portal[data-path="/domains"] [role="tab"]{ height: auto; min-height: 28px; padding: 4px; line-height: 1.3; }.feok-stage .portal[data-path="/domains"] .y-page-wide aside{ width: 248px; }.feok-stage .portal[data-path="/domains"] .y-page-wide main{ gap: 20px; }}
.feok-stage .choice-select{
  display: inline-flex; align-items: center; justify-content: space-between;
  min-width: 0; gap: 8px; text-align: start; line-height: 1.4;
  background-image: none; color: var(--ink);
}
.feok-stage .choice-select.select{ background-image: none; padding-right: 12px; }
.feok-stage .choice-select > span{ min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.feok-stage .choice-select svg{ flex: none; color: var(--muted); }
.feok-stage .choice-select[aria-expanded="true"] svg{ rotate: 180deg; color: var(--accent); }
.feok-stage .choice-select[aria-expanded="true"]:not(.suffix-choice){ border-color: var(--accent); }
.feok-stage .choice-select.suffix-choice{ max-width: min(45vw, 15rem); }
.feok-stage .choice-popup{
  position: fixed; z-index: 200; display: flex; flex-direction: column;
  width: max-content; max-width: calc(100vw - 20px); overflow: hidden;
  padding: 5px; border-radius: 14px; background: var(--surface); color: var(--ink);
  border: 1px solid var(--line-strong);
  box-shadow: 0 6px 18px rgb(0 10 30 / .10), 0 16px 42px rgb(0 10 30 / .12);
  font: 400 14px/1.45 var(--geist), system-ui, sans-serif;
  transform-origin: center top;
}
.feok-stage .choice-popup[data-side="top"]{ transform-origin: center bottom; }
.feok-stage .choice-list{
  min-height: 0; overflow-y: auto; overscroll-behavior: contain;
  scrollbar-width: thin; scrollbar-color: var(--line-strong) transparent;
}
.feok-stage .choice-option, .feok-stage .choice-search{
  display: flex; align-items: center; gap: 10px; min-height: 38px; padding: 8px 11px;
}
.feok-stage .choice-option{ justify-content: space-between; border-radius: 9px; cursor: pointer; user-select: none; }
.feok-stage .choice-option span{ overflow-wrap: anywhere; }
.feok-stage .choice-option svg, .feok-stage .choice-search svg{ flex: none; }
.feok-stage .choice-option[aria-selected="true"]{ color: var(--accent); font-weight: 600; }
.feok-stage .choice-option[data-active="true"]{ background: color-mix(in srgb, var(--accent) 11%, var(--surface)); }
.feok-stage .choice-search{ flex: none; color: var(--muted); margin-bottom: 4px; border-bottom: 1px solid var(--line); }
.feok-stage .choice-search:focus-within{ color: var(--accent); border-color: var(--accent); }
.feok-stage .choice-search input{
  min-width: 0; width: 100%; padding: 0; border: 0; outline: none;
  color: var(--ink); background: transparent;
}
.feok-stage .choice-search input::placeholder, .feok-stage .choice-empty{ color: var(--muted); }
.feok-stage .choice-empty{ padding: 12px; text-align: center; }
@media (hover: hover){.feok-stage .choice-option:hover{ background: var(--raised); }.feok-stage .choice-select:hover:not(:disabled) svg{ color: var(--accent); }}
@media (max-width: 640px), (pointer: coarse){.feok-stage .choice-option{ min-height: 44px; font-size: 15px; }.feok-stage .choice-search input{ font-size: 16px; }}
@media (prefers-reduced-motion: no-preference){.feok-stage .choice-select > svg{ transition: rotate .18s var(--ease-out), color .16s; }.feok-stage .choice-popup{ animation: choice-open .15s var(--ease-out); }@keyframes choice-open { from { opacity: .4; scale: .985; } }}
.feok-stage .lifetime-label{
  display: inline-flex; align-items: center; gap: 5px; vertical-align: middle;
  border-radius: 6px; padding: 2px 7px; font-size: 12px; font-weight: 550;
  white-space: nowrap; color: var(--positive); background: color-mix(in srgb, var(--positive) 10%, transparent);
}
.feok-stage body:has(.create-domain[open]){ overflow: hidden; }
.feok-stage .create-domain{
  position: fixed; inset: 0; margin: auto; padding: 0; width: min(480px, calc(100vw - 28px));
  max-width: none; max-height: calc(100dvh - 32px); color: var(--ink); background: var(--surface);
  border-radius: 22px; border: 1px solid var(--line-strong); box-shadow: 0 24px 90px rgb(0 5 18 / .25);
  --pad: 24px;
}
.feok-stage .create-domain::backdrop{ background: rgb(2 7 20 / .63); }
.feok-stage .create-domain form{ display: flex; flex-direction: column; max-height: calc(100dvh - 36px); }
.feok-stage .create-domain header, .feok-stage .create-domain footer{ display: flex; align-items: center; gap: 11px; flex: none; }
.feok-stage .create-domain header{ padding: 19px var(--pad) 16px; border-bottom: 1px solid var(--line); }
.feok-stage .create-domain header h2{ font-size: 19px; font-weight: 650; letter-spacing: -.02em; }
.feok-stage .create-domain header button{ margin-left: auto; }
.feok-stage .create-icon, .feok-stage .owner-initial{
  flex: none; width: 36px; height: 36px; display: grid; place-items: center; color: var(--accent);
  border-radius: 11px; background: color-mix(in srgb, var(--accent) 11%, transparent);
}
.feok-stage .create-domain footer{ justify-content: flex-end; border-top: 1px solid var(--line); padding: 16px var(--pad); }
.feok-stage .create-domain footer .button{ min-height: 44px; }
.feok-stage .create-fields{
  min-width: 0; min-height: 0; overflow-y: auto; overscroll-behavior: contain;
  display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px; margin: 0; border: 0; padding: 21px var(--pad);
}
.feok-stage .create-field{ min-width: 0; display: grid; grid-template-columns: minmax(0,1fr); gap: 7px; }
.feok-stage .create-field > :is(label, .feok-stage span){ font-size: 14px; font-weight: 550; }
.feok-stage .owner-search{ position: relative; }
.feok-stage .owner-search > svg{ position: absolute; left: 13px; top: 15px; color: var(--muted); }
.feok-stage .owner-search input, .feok-stage .domain-compose, .feok-stage .term-detail .choice-select, .feok-stage .owner-choice{
  background: var(--bg); border: 1px solid var(--line-strong); border-radius: 11px; min-width: 0;
}
.feok-stage .owner-search input{ width: 100%; padding: 0 12px 0 39px; height: 46px; }
.feok-stage .owner-options{
  position: absolute; top: calc(100% + 5px); z-index: 2; max-height: min(204px, 32dvh); overflow-y: auto;
  width: 100%; border-radius: 12px; border: 1px solid var(--line-strong); background: var(--surface);
  box-shadow: 0 8px 22px rgb(0 5 16 / .18);
}
.feok-stage .owner-choice, .feok-stage .owner-options button, .feok-stage .owner-options p{
  display: flex; align-items: center; gap: 10px; text-align: left; font-size: 14px; padding: 10px 13px; width: 100%;
}
.feok-stage .owner-options button:is(:hover, .feok-stage :focus-visible){ outline-offset: -3px; background: var(--raised); }
.feok-stage .owner-options p{ color: var(--muted); }
.feok-stage .owner-choice{ min-height: 58px; padding-block: 7px; }
.feok-stage .owner-initial{ width: 32px; height: 32px; border-radius: 50%; font-weight: 600; }
.feok-stage .owner-info{ display: grid; flex: 1; min-width: 0; }
.feok-stage .owner-info > *{ white-space: nowrap; text-overflow: ellipsis; overflow: hidden; }
.feok-stage .owner-info small{ font-size: 12px; color: var(--muted); }
.feok-stage .domain-compose{ display: flex; align-items: center; height: 46px; font-family: var(--geist-mono), monospace; }
.feok-stage .domain-compose input, .feok-stage .domain-compose .choice-select{ min-width: 0; height: 100%; border: 0; background: transparent; padding: 0 11px; }
.feok-stage .domain-compose input{ flex: 1; width: 0; }
.feok-stage .domain-compose .choice-select{ max-width: 55%; color: var(--accent); border-left: 1px solid var(--line); }
.feok-stage .domain-compose:focus-within, .feok-stage .owner-search input:focus, .feok-stage .term-detail .choice-select:focus{
  border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent);
}
.feok-stage .portal .create-domain :is(input, .feok-stage .choice-select):focus-visible{ outline: none; }
.feok-stage .domain-terms{ display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
.feok-stage .domain-terms button{
  min-width: 0; display: flex; align-items: center; justify-content: center; gap: 7px;
  font-size: 14px; font-weight: 550; min-height: 44px; border-radius: 11px;
  color: var(--muted); border: 1px solid var(--line-strong); background: var(--bg);
}
.feok-stage .domain-terms button:disabled{ opacity: .55; cursor: not-allowed; }
.feok-stage .domain-terms button[aria-pressed="true"]{
  color: var(--accent); border-color: var(--accent); background: color-mix(in srgb, var(--accent) 9%, transparent);
}
.feok-stage .term-detail, .feok-stage .domain-review{
  display: flex; justify-content: space-between; align-items: center; gap: 12px;
  font-size: 14px; color: var(--muted); min-height: 44px;
}
.feok-stage .term-detail .choice-select{ padding: 6px 12px; min-width: 100px; height: 40px; color: var(--ink); }
.feok-stage .domain-review{ padding: 12px 14px; background: var(--raised); border-radius: 11px; }
.feok-stage .domain-review span{ overflow-wrap: anywhere; color: var(--ink); font-size: 13px; }
.feok-stage .domain-review strong{ color: var(--accent); flex: none; font-weight: 550; }
.feok-stage .create-fields .error{ font-size: 13px; }
@media (max-width: 550px){.feok-stage .create-domain{ margin: auto 0 0; width: 100%; border-radius: 23px 23px 0 0; --pad: 18px; }.feok-stage .create-domain header{ padding-block: 13px; }.feok-stage .create-domain footer{ padding: 12px var(--pad) max(15px, env(safe-area-inset-bottom)); }.feok-stage .create-domain footer .button-primary{ flex: 1; }.feok-stage .create-domain :is(input, .feok-stage .choice-select){ font-size: 16px; }.feok-stage .create-fields{ gap: 14px; padding-block: 16px; }.feok-stage .domain-terms button{ gap: 5px; }.feok-stage .recent-domain .lifetime-label{ padding-inline: 4px; font-size: 11px; }}
@media (prefers-reduced-motion: no-preference){.feok-stage .create-domain[open]{ animation: settle .26s var(--ease-out); }.feok-stage .create-domain[open]::backdrop{ animation: reveal .18s ease-out; }.feok-stage .create-domain[open][data-closing]{ animation: dismiss-dialog .16s ease-in both; }.feok-stage .create-domain[open][data-closing]::backdrop{ animation: reveal .16s ease-in reverse both; }@keyframes dismiss-dialog { to { opacity: 0; translate: 0 14px; } }.feok-stage .owner-options, .feok-stage .owner-choice, .feok-stage .term-detail{ animation: content-in .2s var(--ease-out); }@media (max-width: 550px){.feok-stage .create-domain[open]{ animation: sheet-rise .32s var(--ease-out); }@keyframes sheet-rise { from { translate: 0 50px; opacity: 0; } }}}
.feok-stage{
  --ease-out: cubic-bezier(.19,.8,.24,1);
  --ease-press: cubic-bezier(.2,.6,.35,1);
}
@media (max-width: 1023px){.feok-stage{ scroll-padding-top: 80px; }}
.feok-stage .mobile-brand span{ min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.feok-stage .domain-heading{
  display: grid; grid-template-columns: minmax(0,1fr) auto;
  gap: 6px 12px; align-items: center;
}
.feok-stage .domain-heading .y-domain{ min-width: 0; overflow-wrap: anywhere; }
.feok-stage .domain-heading p{ grid-column: 1 / -1; line-height: 1.8; }
.feok-stage .domain-heading .dropdown > [role="button"]{ width: 38px; height: 38px; background: var(--raised); }
.feok-stage .domain-heading .dropdown-content{ max-width: calc(100vw - 40px); }
.feok-stage .dashboard-welcome h1{ overflow-wrap: anywhere; }
.feok-stage .view-toast{ display: flex; gap: 10px; align-items: center; padding: 7px 8px 7px 15px; text-align: start; }
.feok-stage .view-toast > svg{ flex: none; }
.feok-stage .view-toast[data-tone="success"] > svg{ color: var(--positive); }
.feok-stage .view-toast[data-tone="warning"] > svg{ color: #e7a34e; }
.feok-stage .view-toast .icon-button{ min-height: 34px; }
.feok-stage .portal table[data-responsive] .btn-square{ min-width: 34px; min-height: 34px; }
.feok-stage :where(a, .feok-stage button, .feok-stage input, .feok-stage select, .feok-stage summary){ -webkit-tap-highlight-color: transparent; }
.feok-stage :where(button, .feok-stage a, .feok-stage summary){ touch-action: manipulation; }
.feok-stage :where(.portal, .feok-stage .form-stack) :is(.input, .feok-stage .select, .feok-stage .textarea, .feok-stage input, .feok-stage select, .feok-stage textarea):focus-visible{
  outline: 2px solid color-mix(in srgb, var(--accent) 68%, transparent);
  outline-offset: 2px;
}
@media (hover: hover){.feok-stage .feature:hover, .feok-stage .admin-grid a:hover, .feok-stage .portal a.y-link-tile:hover{
    border-color: color-mix(in srgb, var(--accent) 42%, var(--line));
  }.feok-stage .recent-domain:hover .domain-symbol{ background: color-mix(in srgb, var(--accent) 16%, var(--raised)); }.feok-stage .portal .y-table tbody tr:hover{ background-color: color-mix(in srgb, var(--accent) 4%, transparent); }.feok-stage .dashboard-entry:hover, .feok-stage .button-quiet:hover{ color: var(--accent); }}
@media (max-width: 640px){.feok-stage .portal table[data-responsive] .btn-square{ min-width: 40px; min-height: 40px; }.feok-stage .recent-domain{ gap: 7px; }.feok-stage .recent-domain strong{ min-width: 0; }.feok-stage .portal :where(input:not([type="checkbox"], .feok-stage [type="radio"]), .feok-stage select, .feok-stage textarea):focus{ font-size: 16px; }.feok-stage .view-toast{ max-width: calc(100vw - 26px); }}
@media (prefers-reduced-motion: no-preference){::view-transition{ pointer-events: none; }::view-transition-old(root), ::view-transition-new(root){ animation: none; mix-blend-mode: normal; }::view-transition-old(root){ opacity: 0; }::view-transition-group(feok-page){ animation: none; }::view-transition-old(feok-page), ::view-transition-new(feok-page){
    object-fit: none; object-position: center top; mix-blend-mode: normal;
    transform-origin: center 12vh;
  }::view-transition-old(feok-page){ animation: page-leave 155ms ease-in both; }::view-transition-new(feok-page){ animation: page-arrive 315ms var(--ease-out) 45ms both; }@keyframes page-leave {
    to { opacity: 0; transform: translateY(-7px) scale(.994); }
  }@keyframes page-arrive {
    from { opacity: 0; transform: translateY(14px) scale(.995); }
    to { opacity: 1; transform: none; }
  }.feok-stage .page-arrival[data-arrive]:not(:has(.oauth-stage)){ animation: page-arrive 285ms var(--ease-out); }.feok-stage[data-theme-shift]::view-transition-old(root){ opacity: 1; }.feok-stage[data-theme-shift]::view-transition-new(root){ animation: color-reveal .42s cubic-bezier(.25,.66,.35,1) both; }@keyframes color-reveal {
    from { clip-path: circle(0 at var(--theme-x) var(--theme-y)); }
    to { clip-path: circle(var(--theme-radius) at var(--theme-x) var(--theme-y)); }
  }@supports not (view-transition-name: none){.feok-stage, .feok-stage .panel, .feok-stage .mobile-bar, .feok-stage .mobile-sheet, .feok-stage .desktop-sidebar, .feok-stage .portal .y-panel{
      transition: background-color .22s, color .18s, border-color .2s;
    }}/* Data can arrive after the navigation snapshot. Animate independent sections once. */
  @keyframes content-in {
    from { opacity: 0; translate: 0 8px; }
    to { opacity: 1; translate: 0 0; }
  }@keyframes settle {
    from { opacity: 0; scale: .975; translate: 0 6px; }
    to { opacity: 1; scale: 1; translate: 0 0; }
  }@keyframes reveal { from { opacity: 0; } to { opacity: 1; } }.feok-stage .account-card, .feok-stage .oauth-panel, .feok-stage .view-empty, .feok-stage .view-toast, .feok-stage .portal .modal-open .modal-box{
    animation: settle .24s var(--ease-out) backwards;
  }.feok-stage .search-result, .feok-stage .feedback, .feok-stage .domain-detail, .feok-stage .recent-domains, .feok-stage .docs-body, .feok-stage .stat-grid > *, .feok-stage .feature-grid > *, .feok-stage .portal:not([data-path^="/admin"]) .y-link-tile, .feok-stage .portal .workspace-page .y-panel{
    animation: content-in .3s var(--ease-out) backwards;
  }.feok-stage :is(.stat-grid, .feok-stage .feature-grid) > :nth-child(2){ animation-delay: 45ms; }.feok-stage :is(.stat-grid, .feok-stage .feature-grid) > :nth-child(3){ animation-delay: 90ms; }.feok-stage .recent-domains{ animation-delay: .1s; }.feok-stage .admin-content{ animation: admin-enter .18s var(--ease-out); }@keyframes admin-enter {
    from { opacity: .91; translate: 0 4px; }
    to { opacity: 1; translate: none; }
  }.feok-stage .portal:not([data-path^="/admin"]) .y-table tbody, .feok-stage .record-table tbody{ animation: reveal .2s ease-out; }.feok-stage .view-loader, .feok-stage .loading-shell{ animation: reveal .16s ease-out .1s backwards; }.feok-stage .portal .modal-box{ transition: opacity .15s, transform .24s var(--ease-out); }.feok-stage .portal .dropdown:focus-within > .dropdown-content{ animation: settle .18s var(--ease-out); transform-origin: top; }.feok-stage .recent-domain svg, .feok-stage .recent-domain strong, .feok-stage .domain-symbol, .feok-stage .section-heading svg, .feok-stage .theme-button svg, .feok-stage .button svg:not(.spin), .feok-stage .docs-side-link, .feok-stage .y-table tr{
    transition: translate .2s var(--ease-out), rotate .25s, background-color .18s, color .18s;
  }.feok-stage .button, .feok-stage .btn, .feok-stage .menu-trigger, .feok-stage .icon-button, .feok-stage .sidebar-identity, .feok-stage .examples button, .feok-stage .sheet-link, .feok-stage .domain-filters button, .feok-stage .domain-terms button, .feok-stage .hero-visual button, .feok-stage .portal .tab, .feok-stage .portal .y-link-tile, .feok-stage .feature{
    transition: scale .16s var(--ease-press), translate .22s var(--ease-out),
      background-color .18s, border-color .18s, box-shadow .18s, color .18s;
  }.feok-stage :is(.search-frame, .feok-stage .form-stack input, .feok-stage .portal .input, .feok-stage .portal .select, .feok-stage .portal .textarea, .feok-stage .field){
    transition: border-color .16s, box-shadow .16s, outline-color .16s, background-color .16s;
  }.feok-stage :is(.button, .feok-stage .btn, .feok-stage .icon-button, .feok-stage .menu-trigger, .feok-stage .examples button, .feok-stage .sheet-link, .feok-stage .domain-filters button, .feok-stage .domain-terms button, .feok-stage .hero-visual button):not(:disabled):active{
    scale: .965; transition-duration: 80ms;
  }@media (hover: hover){.feok-stage .button-primary:not(:disabled):hover, .feok-stage .examples button:hover, .feok-stage .portal a.y-link-tile:hover, .feok-stage .feature:hover{ translate: 0 -2px; }.feok-stage .button-primary:not(:disabled):hover{ box-shadow: 0 5px 16px color-mix(in srgb, var(--accent) 20%, transparent); }.feok-stage .theme-button:hover svg{ rotate: 22deg; }.feok-stage .recent-domain:hover > svg:last-child, .feok-stage .section-heading a:hover svg{ translate: 3px 0; }}@supports (interpolate-size: allow-keywords){.feok-stage :is(.docs-fold, .feok-stage .y-faq details, .feok-stage details.collapse)::details-content{
      interpolate-size: allow-keywords; overflow: clip; block-size: 0; opacity: 0;
      transition: block-size .24s var(--ease-out), opacity .18s, content-visibility .24s allow-discrete;
    }.feok-stage :is(.docs-fold, .feok-stage .y-faq details, .feok-stage details.collapse)[open]::details-content{ block-size: auto; opacity: 1; }}}
@media (prefers-reduced-motion: reduce){::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*){
    animation: none !important;
  }.feok-stage{ scroll-behavior: auto; }}

/* ── Z.60 · 本站接线层（工程隔离，不改 feok 真源 CSS 本体） ──────────────
   本站 5 层 CSS 与液态玻璃层对 button / input / select 有全局 !important
   （min-height:44px、border-radius:999px、font-family、玻璃底、墨色字），
   特异性高于真源语义规则。以下值逐项抄自 web-next/app/globals.css、
   navigation.css、choice-select.css，只作用于 .feok-stage 舞台，
   本站其它页面的按钮形状与触控目标一概不受影响。 */

@font-face {
  font-family: Geist;
  src: url('/fonts/Geist-Regular.ttf') format('truetype');
  font-weight: 400;
  font-display: swap;
}
@font-face {
  font-family: Geist;
  src: url('/fonts/Geist-SemiBold.ttf') format('truetype');
  font-weight: 600;
  font-display: swap;
}
@font-face {
  font-family: Geist;
  src: url('/fonts/Geist-Black.ttf') format('truetype');
  font-weight: 800 900;
  font-display: swap;
}
@font-face {
  font-family: Geist Mono;
  src: url('/fonts/GeistMono-Regular.ttf') format('truetype');
  font-weight: 400;
  font-display: swap;
}
.feok-stage {
  --geist: Geist, system-ui, sans-serif;
  --geist-mono: 'Geist Mono', ui-monospace, monospace;
}

/* 清掉本站首页的点阵壁纸 / 云层 / 玻璃顶栏，让真源 --bg 深色底生效 */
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
  background-color: #080b14 !important;
}
html.page-store body.page-home.page-store .lang-switch { display: none !important; }

/* 撤销本站全局控件 !important，再按真源值逐项写回 */
html body .feok-stage :is(button, input, select, textarea) {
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
  outline: none !important;
}
/* globals.css: .button / .button-primary */
html body .feok-stage :is(button.button, .examples button, button.icon-button, button.menu-trigger, .hero-visual button) {
  box-shadow: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
html body .feok-stage button.button {
  display: inline-flex !important;
  min-height: 42px !important;
  padding: 8px 15px !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 7px !important;
  border: 1px solid transparent !important;
  border-radius: 10px !important;
  font-size: .89rem !important;
  font-weight: 600 !important;
  text-decoration: none !important;
}
html body .feok-stage button.button-primary {
  background: var(--button) !important;
  color: var(--on-button) !important;
}
html body .feok-stage .search-frame .button { white-space: nowrap !important; }
/* globals.css: .examples button */
html body .feok-stage .examples button {
  display: inline-flex !important;
  align-items: center !important;
  gap: 4px !important;
  min-height: 34px !important;
  padding-inline: 8px !important;
  border: 1px solid var(--line) !important;
  border-radius: 7px !important;
  background: transparent !important;
  font: .75rem var(--geist-mono), monospace !important;
  color: var(--muted) !important;
}
/* globals.css: .hero-visual button（Z.63 青绿改蓝） */
html body .feok-stage .hero-visual button {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: flex-start !important;
  max-width: 100% !important;
  gap: 12px !important;
  min-height: 58px !important;
  margin-block: 9px !important;
  padding: 8px 15px !important;
  border: 1px solid #4a6ea8 !important;
  border-radius: 12px !important;
  background: #0d1a33ed !important;
  color: #eaf2ff !important;
  font: clamp(.8rem, 1.6vw, 1.2rem) var(--geist-mono), monospace !important;
  text-align: left !important;
}
/* globals.css: .icon-button */
html body .feok-stage button.icon-button {
  display: inline-flex !important;
  justify-content: center !important;
  align-items: center !important;
  gap: 4px !important;
  min-width: 36px !important;
  min-height: 40px !important;
  border: 0 !important;
  border-radius: 9px !important;
  background: transparent !important;
  color: var(--muted) !important;
}
/* navigation.css: .menu-trigger */
html body .feok-stage button.menu-trigger {
  display: grid !important;
  flex: none !important;
  place-items: center !important;
  width: 44px !important;
  height: 44px !important;
  padding: 0 !important;
  border: none !important;
  border-radius: 12px !important;
  color: var(--ink) !important;
  background: transparent !important;
  cursor: pointer !important;
}
/* globals.css: .search-frame input / .choice-select */
html body .feok-stage .search-frame input#qName {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  border: 0 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  padding: 8px 6px 8px 0 !important;
  min-width: 0 !important;
  font-size: 1rem !important;
  font-weight: 400 !important;
  font-family: var(--geist-mono), monospace !important;
  color: var(--ink) !important;
}
/* 带 #qRoot 提高特异性：本站 nodeloc-skin.css 的
   html body.page-store #qName/#qRoot (1,2,2) !important 会强加白底与圆角，
   逐项按真源 .search-frame .choice-select / 末尾段写回。 */
html body .feok-stage .search-frame select#qRoot.choice-select {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  border: 0 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  max-width: clamp(102px, 13vw, 145px) !important;
  border-left: 1px solid var(--line) !important;
  font-size: .81rem !important;
  font-weight: 400 !important;
  padding: 8px 4px 8px 10px !important;
  font-family: var(--geist-mono), monospace !important;
  color: var(--ink) !important;
  cursor: pointer !important;
}
html body .feok-stage .search-frame option { background: var(--surface) !important; }
html body .feok-stage :is(a, button, input, select, summary):focus-visible {
  outline: 2px solid var(--accent) !important;
  outline-offset: 3px !important;
}

/* 本站业务接线：价格行 / 查询结果 / 统计扩展区（沿用真源令牌） */
.feok-stage .noxc-extras {
  max-width: calc(1112px + 2 * var(--gutter));
  margin-inline: auto;
  padding-inline: var(--gutter);
}
.feok-stage .noxc-price-line {
  padding-block: 14px;
  font-family: var(--geist-mono), ui-monospace, monospace;
  font-size: .9rem;
  color: var(--accent);
}
.feok-stage .noxc-price-line b { font-size: 1.15rem; }
.feok-stage .noxc-results {
  font-size: .82rem;
  color: var(--muted);
  margin-top: 10px;
}
.feok-stage .noxc-results .feedback {
  padding: 11px 14px;
  border: 1px solid var(--line-strong);
  border-radius: 10px;
  background: var(--surface);
  margin-top: 8px;
}
`;


export const feokNavScopedCss = String.raw`@font-face { font-family: Geist; src: url(/fonts/Geist-Regular.ttf) format("truetype"); font-weight: 400; font-display: swap; }
@font-face { font-family: Geist; src: url(/fonts/Geist-Medium.ttf) format("truetype"); font-weight: 500; font-display: swap; }
@font-face { font-family: Geist; src: url(/fonts/Geist-SemiBold.ttf) format("truetype"); font-weight: 600; font-display: swap; }
@font-face { font-family: Geist; src: url(/fonts/Geist-Bold.ttf) format("truetype"); font-weight: 700; font-display: swap; }
@font-face { font-family: Geist; src: url(/fonts/Geist-Black.ttf) format("truetype"); font-weight: 800 900; font-display: swap; }
@font-face { font-family: "Geist Mono"; src: url(/fonts/GeistMono-Regular.ttf) format("truetype"); font-weight: 400; font-display: swap; }
@font-face { font-family: "Geist Mono"; src: url(/fonts/GeistMono-Medium.ttf) format("truetype"); font-weight: 500; font-display: swap; }
@font-face { font-family: "Geist Mono"; src: url(/fonts/GeistMono-SemiBold.ttf) format("truetype"); font-weight: 600 700; font-display: swap; }
@tailwind base;
@tailwind components;
@tailwind utilities;



:root,
[data-theme="dark"]{}
.feok-nav-layer [data-theme="light"]{
  --y-bg: 238 244 255;
  --y-surface: 255 255 255;
  --y-surface-2: 222 233 255;
  --y-line: 205 219 245;
  --y-line-strong: 175 197 235;
  --y-text: 10 22 45;
  --y-muted: 66 84 115;
  --y-faint: 96 114 145;
  --y-mint: 11 87 208;
  --y-mint-hover: 8 66 160;
  --y-mint-text: 11 87 208;
  --y-on-mint: 255 255 255;
  --y-mint-deep: 8 66 160;
  --y-node: 11 87 208;
  --y-ember: 200 90 40;
  --y-danger: 200 45 40;
  --y-danger-text: 180 35 30;
  --y-warn: 150 98 16;
  --y-info: 11 87 208;
  --y-dot: 11 87 208;
  --y-dot-alpha: 0.10;
  --y-shadow: 0 1px 2px rgb(11 45 110 / 0.08), 0 10px 28px -14px rgb(11 45 110 / 0.22);
}
@layer base{.feok-nav-layer{
    -webkit-text-size-adjust: 100%;
  }.feok-nav-layer{
    @apply bg-y-bg text-y-text font-sans antialiased;
    font-feature-settings: "ss01", "cv11";
    text-rendering: optimizeLegibility;
  }.feok-nav-layer ::selection{
    background: rgb(var(--y-mint) / 0.28);
  }.feok-nav-layer :focus-visible{
    outline: 2px solid rgb(var(--y-mint));
    outline-offset: 2px;
  }.feok-nav-layer code, .feok-nav-layer kbd, .feok-nav-layer samp, .feok-nav-layer pre{
    @apply font-mono;
  }}
@layer components{.feok-nav-layer .y-container{
    @apply mx-auto w-full max-w-content px-5 sm:px-6;
  }.feok-nav-layer .y-page{
    @apply y-container flex flex-col gap-8 py-8 sm:py-10;
  }.feok-nav-layer .y-eyebrow{
    @apply font-mono text-eyebrow uppercase text-y-mint-text;
  }.feok-nav-layer .y-label{
    @apply font-mono text-eyebrow uppercase text-y-faint;
  }.feok-nav-layer .y-display{
    @apply text-display text-y-text;
  }.feok-nav-layer .y-h1{
    @apply text-h1 text-y-text;
  }.feok-nav-layer .y-h2{
    @apply text-h2 text-y-text;
  }.feok-nav-layer .y-h3{
    @apply text-h3 text-y-text;
  }.feok-nav-layer .y-lead{
    @apply text-lead text-y-muted;
  }.feok-nav-layer .y-headline{
    @apply font-black uppercase text-y-text;
    letter-spacing: -0.045em;
    line-height: 0.92;
  }.feok-nav-layer .y-headline em, .feok-nav-layer .y-accent{
    @apply not-italic text-y-mint-text;
  }.feok-nav-layer .y-domain{
    @apply font-mono font-medium text-y-text break-all;
  }.feok-nav-layer .y-panel{
    @apply rounded-lg border border-y-line bg-y-surface;
    box-shadow: var(--y-shadow);
  }.feok-nav-layer .y-tile{
    @apply rounded-xl border border-y-line bg-y-surface;
    box-shadow: var(--y-shadow);
  }.feok-nav-layer .y-inset{
    @apply rounded-md border border-y-line bg-y-bg;
  }.feok-nav-layer .y-panel-header{
    @apply flex flex-wrap items-center justify-between gap-3 border-b border-y-line px-5 py-4;
  }.feok-nav-layer .y-divider{
    @apply border-t border-y-line;
  }.feok-nav-layer .y-link-tile{
    @apply y-panel block transition-colors duration-150 hover:border-y-line-strong hover:bg-y-surface-2;
  }.feok-nav-layer .y-chip{
    @apply inline-flex items-center gap-1.5 rounded-full border border-y-line bg-y-surface-2 px-2.5 py-0.5 text-xs text-y-muted;
  }.feok-nav-layer .y-chip-mint{
    @apply inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium text-y-mint-text;
    background: rgb(var(--y-mint) / 0.1);
    border-color: rgb(var(--y-mint) / 0.35);
  }.feok-nav-layer .y-chip-danger{
    @apply inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium text-y-danger-text;
    background: rgb(var(--y-danger) / 0.1);
    border-color: rgb(var(--y-danger) / 0.35);
  }.feok-nav-layer .y-chip-warn{
    @apply inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium text-y-warn;
    background: rgb(var(--y-warn) / 0.1);
    border-color: rgb(var(--y-warn) / 0.35);
  }.feok-nav-layer .y-chip-info{
    @apply inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium text-y-info;
    background: rgb(var(--y-info) / 0.1);
    border-color: rgb(var(--y-info) / 0.35);
  }.feok-nav-layer :is(button, .feok-nav-layer a).y-chip, .feok-nav-layer :is(button, .feok-nav-layer a).y-chip-mint, .feok-nav-layer :is(button, .feok-nav-layer a).y-chip-danger, .feok-nav-layer :is(button, .feok-nav-layer a).y-chip-warn, .feok-nav-layer :is(button, .feok-nav-layer a).y-chip-info{
    @apply transition-colors duration-150 hover:border-y-line-strong;
  }.feok-nav-layer .y-tag{
    @apply inline-flex items-center rounded-sm border border-y-line bg-y-surface-2 px-1.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wide text-y-mint-text;
  }.feok-nav-layer .y-icon-tile{
    @apply inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-y-line bg-y-surface-2 text-y-mint-text;
  }.feok-nav-layer .y-dot{
    @apply inline-block h-2 w-2 shrink-0 rounded-full;
  }.feok-nav-layer .y-mint-soft{
    background: rgb(var(--y-mint) / 0.1);
    border-color: rgb(var(--y-mint) / 0.35);
  }.feok-nav-layer .y-danger-soft{
    background: rgb(var(--y-danger) / 0.08);
    border-color: rgb(var(--y-danger) / 0.35);
  }.feok-nav-layer .y-info-soft{
    background: rgb(var(--y-info) / 0.08);
    border-color: rgb(var(--y-info) / 0.35);
  }.feok-nav-layer .y-warn-soft{
    background: rgb(var(--y-warn) / 0.08);
    border-color: rgb(var(--y-warn) / 0.35);
  }.feok-nav-layer .y-table{
    @apply w-full text-left text-sm;
  }.feok-nav-layer .y-table thead th{
    @apply border-b border-y-line px-4 py-3 font-mono text-[11px] font-normal uppercase tracking-[0.08em] text-y-faint whitespace-nowrap;
  }.feok-nav-layer .y-table tbody td{
    @apply border-b border-y-line px-4 py-3 align-middle text-y-text;
  }.feok-nav-layer .y-table tbody tr:last-child td{
    @apply border-b-0;
  }.feok-nav-layer .y-table tbody tr{
    @apply transition-colors duration-100;
  }.feok-nav-layer .y-table tbody tr:hover{
    background: rgb(var(--y-surface-2) / 0.6);
  }.feok-nav-layer .y-field{
    @apply flex flex-col gap-1.5;
  }.feok-nav-layer .y-field-label{
    @apply text-sm font-medium text-y-text;
  }.feok-nav-layer .y-field-hint{
    @apply text-xs text-y-faint;
  }.feok-nav-layer .y-dot-grid{
    background-image: radial-gradient(rgb(var(--y-dot) / var(--y-dot-alpha)) 1px, transparent 1px);
    background-size: 24px 24px;
    -webkit-mask-image: radial-gradient(ellipse at center, #000 35%, transparent 78%);
    mask-image: radial-gradient(ellipse at center, #000 35%, transparent 78%);
  }.feok-nav-layer .y-glow{
    background: radial-gradient(closest-side, rgb(var(--y-mint) / 0.16), transparent);
  }}
@layer components{.feok-nav-layer .btn{
    @apply rounded-full font-semibold normal-case tracking-normal shadow-none;
    min-height: 2.75rem;
    height: 2.75rem;
  }.feok-nav-layer .btn-sm{
    min-height: 2.125rem;
    height: 2.125rem;
  }.feok-nav-layer .btn-xs{
    min-height: 1.625rem;
    height: 1.625rem;
  }.feok-nav-layer .btn-lg{
    min-height: 3.25rem;
    height: 3.25rem;
  }.feok-nav-layer .btn-primary:hover{
    background-color: rgb(var(--y-mint-hover));
    border-color: rgb(var(--y-mint-hover));
  }.feok-nav-layer .btn:disabled, .feok-nav-layer .btn.btn-disabled{
    background-color: rgb(var(--y-surface-2) / 0.6);
    border-color: transparent;
    color: rgb(var(--y-faint) / 0.8);
  }.feok-nav-layer .btn-ghost:disabled, .feok-nav-layer .btn-ghost.btn-disabled{
    background-color: transparent;
  }.feok-nav-layer .btn-primary:disabled, .feok-nav-layer .btn-primary.btn-disabled{
    background-color: rgb(var(--y-mint) / 0.22);
    border-color: transparent;
    color: rgb(var(--y-text) / 0.55);
  }.feok-nav-layer .btn-ghost{
    @apply text-y-text;
  }.feok-nav-layer .btn-outline{
    border-color: rgb(var(--y-line-strong));
    color: rgb(var(--y-text));
  }.feok-nav-layer .btn-outline:hover{
    background-color: rgb(var(--y-surface-2));
    border-color: rgb(var(--y-mint) / 0.45);
    color: rgb(var(--y-text));
  }.feok-nav-layer .btn-secondary{
    border-color: rgb(var(--y-line-strong));
  }.feok-nav-layer .card{
    box-shadow: var(--y-shadow);
  }.feok-nav-layer .input, .feok-nav-layer .select, .feok-nav-layer .textarea, .feok-nav-layer .file-input{
    border-radius: 16px;
    background-color: rgb(var(--y-surface-2) / 0.55);
    border-color: rgb(var(--y-line-strong));
    color: rgb(var(--y-text));
  }.feok-nav-layer .input-bordered, .feok-nav-layer .select-bordered, .feok-nav-layer .textarea-bordered{
    border-color: rgb(var(--y-line-strong));
  }.feok-nav-layer .input:focus, .feok-nav-layer .input:focus-within, .feok-nav-layer .select:focus, .feok-nav-layer .textarea:focus{
    outline: 2px solid rgb(var(--y-mint) / 0.45);
    outline-offset: 0;
    border-color: rgb(var(--y-mint) / 0.7);
  }.feok-nav-layer .input::placeholder, .feok-nav-layer .textarea::placeholder{
    color: rgb(var(--y-faint));
  }.feok-nav-layer .dropdown-content, .feok-nav-layer .modal-box{
    @apply border border-y-line;
    border-radius: 20px;
    box-shadow: var(--y-shadow);
    background-color: rgb(var(--y-surface));
  }.feok-nav-layer .modal-box{
    border-radius: 28px;
    box-shadow: var(--y-shadow);
  }.feok-nav-layer .modal-backdrop, .feok-nav-layer .modal{
    background-color: rgb(4 5 6 / 0.6);
  }.feok-nav-layer .menu li > *:not(ul, .feok-nav-layer .menu-title, .feok-nav-layer details, .feok-nav-layer .btn):active, .feok-nav-layer .menu li > *:not(ul, .feok-nav-layer .menu-title, .feok-nav-layer details, .feok-nav-layer .btn).active{
    background-color: rgb(var(--y-surface-2));
    color: rgb(var(--y-text));
  }.feok-nav-layer .menu-title{
    @apply font-mono text-[11px] font-normal uppercase tracking-[0.08em] text-y-faint;
  }.feok-nav-layer .toggle:checked, .feok-nav-layer .checkbox:checked{
    --chkbg: rgb(var(--y-mint));
    --chkfg: rgb(var(--y-on-mint));
  }.feok-nav-layer .tabs-boxed{
    @apply rounded-full border border-y-line bg-y-surface p-1;
  }.feok-nav-layer .tabs-boxed .tab{ border-radius: 9999px; }.feok-nav-layer .tabs-boxed .tab-active:not(.tab-disabled):not([disabled]){
    background-color: rgb(var(--y-surface-2));
    color: rgb(var(--y-text));
  }.feok-nav-layer .alert{
    @apply rounded-lg border border-y-line bg-y-surface text-y-text shadow-none;
  }.feok-nav-layer .alert-success{
    color: rgb(var(--y-text));
    background: rgb(var(--y-mint) / 0.1);
    border-color: rgb(var(--y-mint) / 0.35);
  }.feok-nav-layer .alert-error{
    color: rgb(var(--y-danger-text));
    background: rgb(var(--y-danger) / 0.08);
    border-color: rgb(var(--y-danger) / 0.35);
  }.feok-nav-layer .alert-warning{
    color: rgb(var(--y-warn));
    background: rgb(var(--y-warn) / 0.08);
    border-color: rgb(var(--y-warn) / 0.35);
  }.feok-nav-layer .alert-info{
    color: rgb(var(--y-info));
    background: rgb(var(--y-info) / 0.08);
    border-color: rgb(var(--y-info) / 0.35);
  }.feok-nav-layer .badge{
    @apply font-medium;
  }.feok-nav-layer .table :where(thead, .feok-nav-layer tfoot){
    @apply font-mono text-[11px] font-normal uppercase tracking-[0.08em] text-y-faint;
  }.feok-nav-layer .table :where(th, .feok-nav-layer td){
    border-color: rgb(var(--y-line));
  }.feok-nav-layer .loading{
    color: rgb(var(--y-mint));
  }}
.feok-nav-layer :root .prose{
  --tw-prose-body: rgb(var(--y-muted));
  --tw-prose-headings: rgb(var(--y-text));
  --tw-prose-links: rgb(var(--y-mint-text));
  --tw-prose-bold: rgb(var(--y-text));
  --tw-prose-counters: rgb(var(--y-faint));
  --tw-prose-bullets: rgb(var(--y-faint));
  --tw-prose-hr: rgb(var(--y-line));
  --tw-prose-quotes: rgb(var(--y-text));
  --tw-prose-quote-borders: rgb(var(--y-mint));
  --tw-prose-captions: rgb(var(--y-faint));
  --tw-prose-code: rgb(var(--y-text));
  --tw-prose-pre-code: rgb(var(--y-text));
  --tw-prose-pre-bg: rgb(var(--y-surface-2));
  --tw-prose-th-borders: rgb(var(--y-line-strong));
  --tw-prose-td-borders: rgb(var(--y-line));
}
.feok-nav-layer :root .prose a{
  text-decoration-color: rgb(var(--y-mint-text) / 0.4);
  text-underline-offset: 3px;
}
@layer components{.feok-nav-layer .y-page-wide{
    @apply mx-auto flex w-full max-w-[1280px] flex-col gap-8 px-5 py-8 sm:px-6 sm:py-10;
  }.feok-nav-layer .y-band{
    @apply border-t border-y-line;
  }.feok-nav-layer .y-band-inner{
    @apply y-container py-20 sm:py-28;
  }.feok-nav-layer .y-title{
    @apply font-extrabold uppercase text-y-text;
    font-size: clamp(2rem, 4.5vw, 3rem);
    line-height: 1.02;
    letter-spacing: -0.035em;
  }.feok-nav-layer .y-title em{
    @apply not-italic text-y-mint-text;
  }.feok-nav-layer .y-btn-ink{
    @apply inline-flex items-center justify-center gap-2 rounded-full bg-y-text px-5 text-sm font-bold text-y-bg transition-shadow duration-150;
    min-height: 2.5rem;
  }.feok-nav-layer .y-btn-ink:hover{
    box-shadow: 0 0 0 4px rgb(var(--y-mint) / 0.25);
  }.feok-nav-layer .y-btn-ink-block{
    @apply y-btn-ink w-full rounded-full;
    min-height: 3.25rem;
  }.feok-nav-layer .y-site-badge{
    @apply inline-flex items-center rounded-sm border px-2 py-0.5 font-mono text-xs text-y-mint-text;
    border-color: rgb(var(--y-mint) / 0.4);
    background: rgb(var(--y-mint) / 0.06);
  }.feok-nav-layer .y-seg{
    @apply inline-flex gap-0.5 rounded-full border border-y-line bg-y-surface p-1;
  }.feok-nav-layer .y-seg > button, .feok-nav-layer .y-seg > a{
    @apply min-h-[2.25rem] rounded-full px-4 text-[13px] font-medium text-y-muted transition-colors duration-150 hover:text-y-text;
  }.feok-nav-layer .y-seg > .is-active, .feok-nav-layer .y-seg > [aria-pressed="true"]{
    @apply bg-y-line text-y-text;
  }.feok-nav-layer .y-card{
    @apply rounded-xl border border-y-line bg-y-surface transition-all duration-200;
    box-shadow: var(--y-shadow);
  }.feok-nav-layer a.y-card:hover, .feok-nav-layer button.y-card:hover, .feok-nav-layer .y-card.is-hoverable:hover{
    @apply border-y-line-strong bg-y-surface-2;
    transform: translateY(-2px);
  }.feok-nav-layer .y-choice{
    @apply flex flex-col gap-1 rounded-lg border border-y-line bg-y-surface p-3.5 text-left transition-colors duration-150 hover:border-y-line-strong;
  }.feok-nav-layer .y-choice.is-active, .feok-nav-layer .y-choice[aria-pressed="true"], .feok-nav-layer .y-choice[aria-checked="true"]{
    border-color: rgb(var(--y-mint) / 0.6);
    background: rgb(var(--y-mint) / 0.06);
  }.feok-nav-layer .y-kbd{
    @apply inline-flex items-center rounded-[6px] border border-y-line-strong px-1.5 font-mono text-[11px] leading-5 text-y-faint;
  }.feok-nav-layer .y-step-num{
    @apply inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-y-mint font-mono text-[13px] font-semibold text-y-on-mint;
  }.feok-nav-layer .y-step-num-muted{
    @apply inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-y-surface-2 font-mono text-[13px] font-semibold text-y-muted;
  }.feok-nav-layer .y-faq details{
    @apply border-b border-y-line py-5;
  }.feok-nav-layer .y-faq summary{
    @apply flex cursor-pointer list-none items-start justify-between gap-4 text-[17px] font-medium leading-[26px] text-y-text;
  }.feok-nav-layer .y-faq summary::-webkit-details-marker{
    display: none;
  }.feok-nav-layer .y-faq summary .y-faq-plus{
    @apply text-[22px] leading-[26px] text-y-mint-text transition-transform duration-200;
  }.feok-nav-layer .y-faq details[open] .y-faq-plus{
    transform: rotate(45deg);
  }.feok-nav-layer .y-dot-live{
    @apply inline-block h-2 w-2 shrink-0 rounded-full bg-y-mint;
    box-shadow: 0 0 10px rgb(var(--y-mint) / 0.7);
  }}
.feok-nav-layer :lang(zh) .y-headline{
  font-weight: 800;
  line-height: 1.16;
  letter-spacing: 0.02em;
}
.feok-nav-layer :lang(zh) :is(.y-title, .feok-nav-layer .text-display, .feok-nav-layer .text-h1, .feok-nav-layer .text-h2){
  line-height: 1.28;
  letter-spacing: 0.01em;
}
.feok-nav-layer :lang(zh) :is(h1, .feok-nav-layer h2, .feok-nav-layer h3)[class*="leading-[1.0"], .feok-nav-layer :lang(zh) :is(h1, .feok-nav-layer h2, .feok-nav-layer h3)[class*="leading-none"]{
  line-height: 1.28;
}
.feok-nav-layer :lang(zh) [class*="tracking-[-"]{
  letter-spacing: 0;
}
.feok-nav-layer :lang(zh) :is(.y-eyebrow, .feok-nav-layer .y-label){
  letter-spacing: 0.04em;
}
.feok-nav-layer :lang(zh) :is(.y-lead, .feok-nav-layer .y-faq details > p){
  line-height: 1.8;
}
.feok-nav-layer :lang(zh) :is(.y-headline, .feok-nav-layer .y-title){
  line-break: strict;
  text-wrap: balance;
}
@media (prefers-reduced-motion: reduce){.feok-nav-layer *, .feok-nav-layer *::before, .feok-nav-layer *::after{
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
  }}
.feok-nav-layer .doc-section{
  display: flex;
  flex-direction: column;
  gap: 14px;
  border-top: 1px solid rgb(var(--y-line));
  padding: 32px 0;
  line-height: 26px;
}
.feok-nav-layer .doc-h2{
  margin: 0;
  display: flex;
  align-items: baseline;
  gap: 14px;
  font-size: 24px;
  line-height: 32px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: rgb(var(--y-text));
}
.feok-nav-layer .doc-h2 span{
  font-family: 'Geist Mono', ui-monospace, monospace;
  font-size: 14px;
  font-weight: 500;
  color: rgb(var(--y-mint-text));
}
.feok-nav-layer .doc-p{
  margin: 0;
  color: rgb(var(--y-muted));
}
.feok-nav-layer .doc-list{
  margin: 0;
  padding-left: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: rgb(var(--y-muted));
}
.feok-nav-layer .doc-list li::marker{
  color: rgb(var(--y-mint-text));
}
.feok-nav-layer .doc-link{
  color: rgb(var(--y-mint-text));
  text-decoration: underline;
  text-decoration-color: rgb(var(--y-mint-text) / 0.4);
  text-underline-offset: 3px;
}
.feok-nav-layer .doc-link:hover{
  color: rgb(var(--y-mint-hover));
}
.feok-nav-layer .input-error, .feok-nav-layer .input-error:focus, .feok-nav-layer .select-error, .feok-nav-layer .select-error:focus, .feok-nav-layer .textarea-error, .feok-nav-layer .textarea-error:focus{
  border-color: rgb(var(--y-danger) / 0.8);
  outline-color: rgb(var(--y-danger) / 0.4);
}
.feok-nav-layer .partner-msg-collapsed{
  max-height: 9rem;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(to bottom, #000 60%, transparent);
  mask-image: linear-gradient(to bottom, #000 60%, transparent);
}
.feok-nav-layer .docs-body{
  counter-reset: docs-h2;
  font-size: 15px;
  line-height: 26px;
}
.feok-nav-layer .docs-body h1{
  margin: 32px 0 0;
  font-size: 22px;
  font-weight: 700;
  line-height: 30px;
  letter-spacing: -0.015em;
  color: rgb(var(--y-text));
  scroll-margin-top: 96px;
}
.feok-nav-layer .docs-body h2{
  counter-increment: docs-h2;
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 40px 0 0;
  font-size: 26px;
  font-weight: 700;
  line-height: 32px;
  letter-spacing: -0.02em;
  color: rgb(var(--y-text));
  scroll-margin-top: 96px;
}
.feok-nav-layer .docs-body h2::before{
  content: counter(docs-h2);
  display: inline-flex;
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  background: rgb(var(--y-mint));
  color: rgb(var(--y-on-mint));
  font-family: 'Geist Mono', ui-monospace, monospace;
  font-size: 14px;
  font-weight: 500;
}
.feok-nav-layer .docs-body h3{
  margin: 28px 0 0;
  font-size: 19px;
  font-weight: 600;
  line-height: 26px;
  letter-spacing: -0.01em;
  color: rgb(var(--y-text));
  scroll-margin-top: 96px;
}
.feok-nav-layer .docs-body p, .feok-nav-layer .docs-body ul, .feok-nav-layer .docs-body ol{
  margin: 16px 0 0;
}
.feok-nav-layer .docs-body li{
  margin-top: 6px;
}
.feok-nav-layer .docs-body ul > li::marker{
  color: rgb(var(--y-mint));
}
.feok-nav-layer .docs-body ol > li::marker{
  color: rgb(var(--y-mint-text));
  font-family: 'Geist Mono', ui-monospace, monospace;
}
.feok-nav-layer .docs-body a{
  color: rgb(var(--y-mint-text));
}
.feok-nav-layer .docs-body hr{
  margin: 32px 0;
  border-color: rgb(var(--y-line));
}
.feok-nav-layer .docs-body code{
  font-size: 0.875em;
}
.feok-nav-layer .docs-body code::before, .feok-nav-layer .docs-body code::after{
  content: none;
}
.feok-nav-layer .docs-body .docs-pre{
  position: relative;
  margin: 20px 0 0;
}
.feok-nav-layer .docs-body .docs-pre pre{
  margin: 0;
  border: 1px solid rgb(var(--y-line));
  border-radius: 12px;
  background: rgb(var(--y-bg));
  padding: 14px 16px;
  padding-right: 72px;
  font-size: 14px;
  line-height: 22px;
  overflow-x: auto;
}
.feok-nav-layer .docs-body .docs-copy{
  position: absolute;
  top: 10px;
  right: 10px;
  min-height: 30px;
  cursor: pointer;
  border: 1px solid rgb(var(--y-line-strong));
  border-radius: 6px;
  background: transparent;
  padding: 4px 10px;
  font-family: 'Geist Mono', ui-monospace, monospace;
  font-size: 12px;
  font-weight: 500;
  line-height: 16px;
  color: rgb(var(--y-muted));
  transition: background-color 150ms, color 150ms;
}
.feok-nav-layer .docs-body .docs-copy:hover{
  background: rgb(var(--y-surface-2));
  color: rgb(var(--y-text));
}
.feok-nav-layer .docs-body .docs-copy.is-copied{
  color: rgb(var(--y-mint-text));
  border-color: rgb(var(--y-mint) / 0.5);
}
.feok-nav-layer .docs-body .docs-table-card{
  margin: 20px 0 0;
  overflow: hidden;
  border: 1px solid rgb(var(--y-line));
  border-radius: 12px;
  background: rgb(var(--y-surface));
}
.feok-nav-layer .docs-body .docs-table-head{
  position: relative;
  display: flex;
  min-height: 46px;
  align-items: center;
  justify-content: flex-end;
  border-bottom: 1px solid rgb(var(--y-line));
  padding: 8px;
}
.feok-nav-layer .docs-body .docs-table-head .docs-copy{
  position: static;
}
.feok-nav-layer .docs-body .docs-table-scroll{
  overflow-x: auto;
}
.feok-nav-layer .docs-body .docs-table-card table{
  width: 100%;
  margin: 0;
  border-collapse: collapse;
  font-family: 'Geist Mono', ui-monospace, monospace;
  font-size: 14px;
  line-height: 20px;
}
.feok-nav-layer .docs-body .docs-table-card thead th{
  border: 0;
  padding: 12px 16px;
  text-align: left;
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: rgb(var(--y-faint));
  white-space: nowrap;
}
.feok-nav-layer .docs-body .docs-table-card tbody td{
  border: 0;
  border-top: 1px solid rgb(var(--y-line));
  padding: 12px 16px;
  color: rgb(var(--y-text));
}
.feok-nav-layer .docs-body .docs-table-card tbody td:first-child{
  color: rgb(var(--y-mint-text));
}
.feok-nav-layer .docs-body .docs-table-card thead{
  border: 0;
}
.feok-nav-layer .docs-body blockquote{
  margin: 20px 0 0;
  border: 1px solid;
  border-radius: 12px;
  padding: 14px 16px;
  font-style: normal;
  font-weight: 400;
}
.feok-nav-layer .docs-body blockquote.docs-quote-info{
  background: rgb(var(--y-mint) / 0.07);
  border-color: rgb(var(--y-mint) / 0.3);
}
.feok-nav-layer .docs-body blockquote.docs-quote-warn{
  background: rgb(var(--y-warn) / 0.08);
  border-color: rgb(var(--y-warn) / 0.35);
}
.feok-nav-layer .docs-body blockquote p{
  margin: 0;
  color: rgb(var(--y-text));
}
.feok-nav-layer .docs-body blockquote p::before, .feok-nav-layer .docs-body blockquote p::after{
  content: none;
}
.feok-nav-layer .docs-body blockquote p + p{
  margin-top: 8px;
}
.feok-nav-layer .docs-pn{
  flex: 1 1 240px;
  border: 1px solid rgb(var(--y-line));
  border-radius: 12px;
  padding: 16px 20px;
  transition: border-color 150ms;
}
.feok-nav-layer .docs-pn:hover{
  border-color: rgb(var(--y-line-strong));
}
.feok-nav-layer .whois-row{
  @apply grid gap-1 px-5 py-3.5 sm:grid-cols-[11rem_1fr] sm:items-center sm:gap-4;
}
.feok-nav-layer .docs-search-input{
  outline: none;
  transition: border-color 150ms;
}
.feok-nav-layer .docs-search-input:focus{
  border-color: rgb(var(--y-mint) / 0.7);
}
.feok-nav-layer .docs-search-input::-webkit-search-cancel-button{
  display: none;
}
.feok-nav-layer .docs-side-link{
  position: relative;
  display: block;
  border-radius: 8px;
  padding: 6px 12px;
  color: rgb(var(--y-muted));
  transition: color 150ms, background-color 150ms;
}
.feok-nav-layer .docs-side-link:hover{
  color: rgb(var(--y-text));
  background: rgb(var(--y-surface));
}
.feok-nav-layer .docs-side-link.is-active{
  color: rgb(var(--y-text));
  background: rgb(var(--y-surface));
}
.feok-nav-layer .docs-side-link.is-active::before{
  content: '';
  position: absolute;
  left: 0;
  top: 6px;
  bottom: 6px;
  width: 2px;
  border-radius: 2px;
  background: rgb(var(--y-mint));
}
.feok-nav-layer .y-field-error{
  margin: 0;
  font-size: 0.8125rem;
  line-height: 1.25rem;
  color: rgb(var(--y-danger-text));
}
.feok-nav-layer .input-error, .feok-nav-layer .input-error:focus, .feok-nav-layer .textarea-error, .feok-nav-layer .textarea-error:focus{
  border-color: rgb(var(--y-danger) / 0.8);
  outline-color: rgb(var(--y-danger) / 0.4);
}
.feok-nav-layer .partner-choice:focus-within{
  outline: 2px solid rgb(var(--y-mint) / 0.6);
  outline-offset: 2px;
}
.feok-nav-layer .partner-choice-error:not(.is-active){
  border-color: rgb(var(--y-danger) / 0.5);
}
.feok-nav-layer .partner-hp{
  position: absolute;
  left: -10000px;
  top: auto;
  width: 1px;
  height: 1px;
  overflow: hidden;
}
.feok-nav-layer .sponsor-monogram{
  background: rgb(var(--y-mint) / 0.08);
  border-color: rgb(var(--y-mint) / 0.3);
}
.feok-nav-layer{
  color-scheme: dark;
  --bg: #080b14;
  --surface: #0e1423;
  --raised: #141d30;
  --line: #22304a;
  --line-strong: #324563;
  --ink: #e8eefb;
  --muted: #a5b2c9;
  --faint: #8a9ab8;
  --accent: #83b5ff;
  --button: #83b5ff;
  --button-hover: #a9cbff;
  --on-button: #071b39;
  --positive: #a5e9dd;
  --danger: #ffafb2;
  --radius: 16px;
  --gutter: clamp(20px, 4vw, 40px);
}
.feok-nav-layer[data-theme="light"]{
  color-scheme: light;
  --bg: #f7f9fd;
  --surface: #fff;
  --raised: #eef3fb;
  --line: #d9e2f0;
  --line-strong: #bdcbe1;
  --ink: #131e32;
  --muted: #445778;
  --faint: #576b8f;
  --accent: #205dad;
  --button: #245eb2;
  --button-hover: #194886;
  --on-button: #fff;
  --positive: #17695c;
  --danger: #96363a;
}
.feok-nav-layer *, .feok-nav-layer *::before, .feok-nav-layer *::after{ box-sizing: border-box; }
.feok-nav-layer{ width: 100%; max-width: 100%; }
.feok-nav-layer{ margin: 0; width: 100%; min-height: 100vh; display: flex; flex-direction: column; overflow-x: clip; background: var(--bg); color: var(--ink); font: 400 15px/1.6 var(--geist), system-ui, sans-serif; }
.feok-nav-layer main{ flex: 1; min-width: 0; width: 100%; }
.feok-nav-layer .site-content{ flex: 1; min-width: 0; display: flex; flex-direction: column; }
.feok-nav-layer .site-footer{ width: 100%; }
.feok-nav-layer h1, .feok-nav-layer h2, .feok-nav-layer h3, .feok-nav-layer p, .feok-nav-layer ul, .feok-nav-layer figure{ margin: 0; }
.feok-nav-layer h1, .feok-nav-layer h2, .feok-nav-layer h3{ line-height: 1.22; letter-spacing: -.035em; }
.feok-nav-layer a{ color: var(--accent); text-decoration: none; }
.feok-nav-layer a:hover{ text-decoration: underline; text-underline-offset: 3px; }
.feok-nav-layer button, .feok-nav-layer input, .feok-nav-layer textarea{ font: inherit; color: inherit; }
.feok-nav-layer button{ cursor: pointer; }
.feok-nav-layer button:disabled, .feok-nav-layer input:disabled{ cursor: default; opacity: .65; }
.feok-nav-layer :focus-visible{ outline: 2px solid var(--accent); outline-offset: 3px; }
.feok-nav-layer [hidden]{ display: none !important; }
.feok-nav-layer .container{ width: 100%; max-width: calc(1112px + 2 * var(--gutter)); margin-inline: auto; padding-inline: var(--gutter); }
.feok-nav-layer .mono{ font-family: var(--geist-mono), ui-monospace, monospace; }
.feok-nav-layer .break-word{ overflow-wrap: anywhere; }
.feok-nav-layer .muted{ color: var(--muted); }
.feok-nav-layer .accent{ color: var(--accent); }
.feok-nav-layer .positive{ color: var(--positive); }
.feok-nav-layer .fine-print{ font-size: .86rem; color: var(--muted); }
.feok-nav-layer .full-width{ width: 100%; }
.feok-nav-layer .footer-inner{ display: flex; align-items: center; gap: 22px; justify-content: space-between; }
.feok-nav-layer .brand{ display: inline-flex; align-items: center; gap: 8px; min-width: 0; color: var(--ink); font-weight: 800; letter-spacing: -.04em; white-space: nowrap; }
.feok-nav-layer .brand span{ overflow: hidden; text-overflow: ellipsis; }
.feok-nav-layer .brand img{ border-radius: 8px; }
.feok-nav-layer .footer-inner nav{ display: flex; align-items: center; gap: 19px; }
.feok-nav-layer .footer-inner a:not(.brand), .feok-nav-layer .docs-link{ display: inline-flex; align-items: center; gap: 5px; color: var(--muted); font-weight: 600; }
.feok-nav-layer .footer-inner a:hover, .feok-nav-layer .docs-link:hover{ color: var(--ink); }
.feok-nav-layer .icon-button{ display: inline-flex; justify-content: center; align-items: center; gap: 4px; min-width: 36px; min-height: 40px; border: 0; border-radius: 9px; background: transparent; color: var(--muted); }
.feok-nav-layer .icon-button:hover{ background: var(--raised); color: var(--ink); }
.feok-nav-layer .skip-link{ position: fixed; top: 0; left: var(--gutter); z-index: 55; transform: translateY(-150%); padding: 8px 12px; background: var(--surface); }
.feok-nav-layer .skip-link:focus{ transform: translateY(6px); }
.feok-nav-layer .site-footer{ margin-top: 32px; border-top: 1px solid var(--line); color: var(--muted); }
.feok-nav-layer .footer-inner{ min-height: 90px; flex-wrap: wrap; padding-block: 16px; }
.feok-nav-layer .button{ display: inline-flex; min-height: 42px; padding: 8px 15px; align-items: center; justify-content: center; gap: 7px; border: 1px solid transparent; border-radius: 10px; font-size: .89rem; font-weight: 600; text-decoration: none; }
.feok-nav-layer .button:hover{ text-decoration: none; }
.feok-nav-layer .button-primary{ background: var(--button); color: var(--on-button); }
.feok-nav-layer .button-primary:hover:not(:disabled){ background: var(--button-hover); }
.feok-nav-layer .button-quiet{ border-color: var(--line-strong); background: var(--surface); color: var(--ink); }
.feok-nav-layer .button-quiet:hover:not(:disabled){ background: var(--raised); }
.feok-nav-layer .button-danger{ border-color: var(--line-strong); background: var(--surface); color: var(--danger); }
.feok-nav-layer .text-button{ padding: 0; border: 0; background: none; color: var(--accent); text-decoration: underline; text-underline-offset: 3px; font-weight: 600; }
.feok-nav-layer .panel{ padding: clamp(16px, 3vw, 28px); border: 1px solid var(--line); border-radius: var(--radius); background: var(--surface); }
.feok-nav-layer .form-stack{ display: grid; gap: 12px; }
.feok-nav-layer .form-stack label{ color: var(--ink); font-weight: 600; }
.feok-nav-layer .form-stack label:not([for]){ display: grid; gap: 6px; }
.feok-nav-layer .form-stack input, .feok-nav-layer .form-stack .choice-select, .feok-nav-layer .form-stack textarea, .feok-nav-layer .field{ width: 100%; min-width: 0; min-height: 43px; padding: 8px 11px; border: 1px solid var(--line-strong); border-radius: 9px; background: var(--bg); font-weight: 400; }
.feok-nav-layer .form-stack input[type="checkbox"]{ width: 18px; min-height: unset; accent-color: var(--accent); }
.feok-nav-layer .feedback{ padding: 11px 14px; border: 1px solid var(--line-strong); border-radius: 10px; background: var(--surface); overflow-wrap: anywhere; }
.feok-nav-layer .error{ color: var(--danger); }
.feok-nav-layer .stack{ display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }
.feok-nav-layer .row{ display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
.feok-nav-layer .home-hero{ background: radial-gradient(ellipse at 83% 4%, color-mix(in srgb, var(--accent) 8%, transparent), transparent 62%); }
.feok-nav-layer .hero-grid{ display: grid; grid-template-columns: minmax(0, 1.02fr) minmax(0, 1fr); align-items: center; gap: clamp(30px, 4.5vw, 64px); padding-block: clamp(56px, 6vw, 88px) 56px; }
.feok-nav-layer .kicker{ display: flex; gap: 8px; align-items: center; color: var(--accent); font-size: .9rem; font-weight: 600; }
.feok-nav-layer .hero-copy h1{ margin-top: 23px; font-size: clamp(2.6rem, 5vw, 4.55rem); font-weight: 800; line-height: 1.11; letter-spacing: -.06em; }
.feok-nav-layer .hero-copy h1:lang(zh){ font-size: clamp(2.2rem, 4.65vw, 4.2rem); line-height: 1.23; letter-spacing: -.042em; }
.feok-nav-layer .hero-copy h1 em{ color: var(--accent); font-style: normal; }
.feok-nav-layer .intro{ max-width: 34rem; margin-top: 23px; color: var(--muted); font-size: 1.02rem; }
.feok-nav-layer .domain-search{ margin-top: 29px; gap: 10px; }
.feok-nav-layer .search-frame{ display: grid; grid-template-columns: auto minmax(0, 1fr) auto auto; align-items: stretch; padding: 6px; min-height: 62px; border: 1px solid var(--line-strong); border-radius: 15px; background: var(--surface); }
.feok-nav-layer .search-frame:focus-within{ border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 15%, transparent); }
.feok-nav-layer .search-frame input, .feok-nav-layer .search-frame .choice-select{ border: 0; background: transparent; border-radius: 0; font-family: var(--geist-mono), monospace; }
.feok-nav-layer .search-frame input{ padding-inline: 0 6px; min-width: 0; font-size: 1rem; }
.feok-nav-layer .search-frame input:focus{ outline: none; }
.feok-nav-layer .search-frame input::placeholder{ color: var(--faint); }
.feok-nav-layer .search-frame .choice-select{ max-width: clamp(102px, 13vw, 145px); border-left: 1px solid var(--line); font-size: .81rem; padding-right: 6px; }
.feok-nav-layer .search-frame option{ background: var(--surface); }
.feok-nav-layer .search-frame .button{ white-space: nowrap; }
.feok-nav-layer .search-icon{ align-self: center; margin-inline: 10px; color: var(--faint); }
.feok-nav-layer .examples{ display: flex; align-items: center; flex-wrap: wrap; gap: 6px; color: var(--muted); font-size: .8rem; }
.feok-nav-layer .examples button{ display: inline-flex; align-items: center; gap: 4px; min-height: 34px; padding-inline: 8px; border: 1px solid var(--line); border-radius: 7px; background: transparent; font: .75rem var(--geist-mono), monospace; }
.feok-nav-layer .examples button:hover:not(:disabled){ border-color: var(--accent); color: var(--accent); }
.feok-nav-layer .docs-link{ margin-top: 15px; min-height: 44px; font-size: .9rem; }
.feok-nav-layer .search-result{ display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
.feok-nav-layer .hero-visual{ position: relative; isolation: isolate; min-width: 0; width: 100%; aspect-ratio: 1.2; min-height: 390px; overflow: hidden; border-radius: 24px; border: 1px solid var(--line-strong); background: #0a1519; }
.feok-nav-layer .hero-visual img{ object-fit: cover; object-position: 58% 75%; }
.feok-nav-layer .hero-visual figcaption{ position: relative; z-index: 1; padding: clamp(24px, 4vw, 49px); padding-top: clamp(52px, 8vw, 108px); color: #bed0d2; font-size: .82rem; }
.feok-nav-layer .hero-visual button{ display: inline-flex; align-items: center; justify-content: flex-start; max-width: 100%; gap: 12px; min-height: 58px; margin-block: 9px; padding: 8px 15px; border: 1px solid #4d7774; border-radius: 12px; background: #102225ed; color: #f2fffc; font: clamp(.8rem, 1.6vw, 1.2rem) var(--geist-mono), monospace; text-align: left; }
.feok-nav-layer .hero-visual button span{ min-width: 0; overflow-wrap: anywhere; }
.feok-nav-layer .hero-visual button svg{ flex: none; }
.feok-nav-layer .hero-visual button:hover:not(:disabled){ border-color: #a5e9dd; }
.feok-nav-layer .hero-visual em, .feok-nav-layer .hero-visual button svg:first-child{ color: #a5e9dd; font-style: normal; }
.feok-nav-layer .capabilities{ border-block: 1px solid var(--line); background: color-mix(in srgb, var(--surface) 65%, var(--bg)); }
.feok-nav-layer .capabilities ul{ display: flex; flex-wrap: wrap; gap: 10px 27px; list-style: none; padding-block: 21px; color: var(--muted); }
.feok-nav-layer .capabilities b{ font-family: var(--geist-mono), monospace; color: var(--ink); font-weight: 400; }
.feok-nav-layer .home-features{ padding-block: 70px 45px; }
.feok-nav-layer .home-features h2, .feok-nav-layer .page-title h1{ font-size: clamp(1.9rem, 4vw, 3.1rem); }
.feok-nav-layer .feature-grid, .feok-nav-layer .stat-grid{ display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin-top: 22px; }
.feok-nav-layer .feature{ display: grid; gap: 8px; }
.feok-nav-layer .feature svg{ color: var(--accent); }
.feok-nav-layer .feature p{ color: var(--muted); }
.feok-nav-layer .account-shell{ display: grid; grid-template-columns: minmax(0, 1fr); min-height: calc(100svh - 190px); place-items: center; padding-block: clamp(32px, 8vw, 100px); }
.feok-nav-layer .account-card{ display: grid; grid-template-columns: minmax(0, 1fr); text-align: center; padding: clamp(22px, 5vw, 36px); gap: 17px; width: min(100%, 440px); }
.feok-nav-layer .account-card form{ text-align: start; }
.feok-nav-layer .account-card > svg{ box-sizing: content-box; padding: 13px; background: var(--raised); border-radius: 16px; justify-self: center; }
.feok-nav-layer .account-card h1{ overflow-wrap: anywhere; font-size: clamp(1.65rem, 4vw, 2.2rem); }
@media (max-width: 925px){.feok-nav-layer .hero-grid{ grid-template-columns: minmax(0, 1fr); gap: 28px; padding-block: 48px 36px; }.feok-nav-layer .hero-visual{ min-height: 285px; max-height: 365px; aspect-ratio: auto; }.feok-nav-layer .hero-visual figcaption{ padding-top: 50px; }}
@media (max-width: 550px){.feok-nav-layer .hero-grid{ padding-top: 38px; }.feok-nav-layer .hero-visual{ min-height: 240px; border-radius: 17px; }.feok-nav-layer .search-frame{ grid-template-columns: auto minmax(0, 1fr) auto; }.feok-nav-layer .search-frame .button{ grid-column: 1 / -1; margin-top: 4px; }.feok-nav-layer .capabilities ul{ gap: 7px 16px; }.feok-nav-layer .feature-grid{ grid-template-columns: 1fr; }.feok-nav-layer .home-features{ padding-block: 45px 30px; }}
.feok-nav-layer .workspace-page{ display: grid; grid-template-columns: minmax(0, 1fr); gap: 22px; padding-block: 28px 55px; }
.feok-nav-layer .page-title, .feok-nav-layer .section-heading{ display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 12px; min-width: 0; }
.feok-nav-layer .page-title h1{ overflow-wrap: anywhere; }
.feok-nav-layer .page-title p, .feok-nav-layer .section-heading p{ margin-top: 5px; }
.feok-nav-layer .stat-grid{ margin-top: 0; }
.feok-nav-layer .stat{ display: grid; gap: 7px; }
.feok-nav-layer .stat span, .feok-nav-layer .stat small{ color: var(--muted); }
.feok-nav-layer .stat strong{ font-size: 2rem; font-family: var(--geist-mono), monospace; }
.feok-nav-layer .stat small{ font-size: 1rem; }
.feok-nav-layer .recent-domain{ display: flex; justify-content: space-between; align-items: center; gap: 10px; padding-block: 11px 3px; border-top: 1px solid var(--line); }
.feok-nav-layer .empty-state{ display: grid; place-items: center; gap: 14px; padding-block: 38px; }
.feok-nav-layer .domain-workbench{ min-width: 0; display: grid; grid-template-columns: minmax(195px, .9fr) minmax(0, 2.6fr); gap: 18px; align-items: start; }
.feok-nav-layer .domain-sidebar{ padding: 12px; }
.feok-nav-layer .domain-filter{ position: relative; display: block; }
.feok-nav-layer .domain-filter svg{ position: absolute; top: 13px; left: 10px; color: var(--faint); }
.feok-nav-layer .domain-filter .field{ padding-left: 34px; }
.feok-nav-layer .domain-list{ display: grid; gap: 4px; margin-top: 12px; }
.feok-nav-layer .domain-list a{ display: flex; justify-content: space-between; gap: 4px; align-items: center; padding: 8px 9px; border: 1px solid transparent; border-radius: 8px; font-size: .85rem; color: var(--ink); }
.feok-nav-layer .domain-list a:hover, .feok-nav-layer .domain-list a[aria-current]{ background: var(--raised); border-color: var(--line); text-decoration: none; }
.feok-nav-layer .status{ display: inline-flex; align-items: center; gap: 5px; font-size: .76rem; font-weight: 600; white-space: nowrap; }
.feok-nav-layer .status::before{ content: ""; height: 6px; width: 6px; border-radius: 50%; background: currentColor; }
.feok-nav-layer .domain-detail{ min-width: 0; }
.feok-nav-layer .domain-summary h2{ font-size: clamp(1.18rem, 3vw, 1.65rem); }
.feok-nav-layer .domain-meta{ color: var(--muted); font-size: .89rem; }
.feok-nav-layer .domain-meta b{ margin-inline: 3px 9px; color: var(--ink); }
.feok-nav-layer .legacy-link{ display: inline-flex; align-items: center; gap: 5px; width: fit-content; }
.feok-nav-layer .record-table{ overflow: auto; }
.feok-nav-layer .record-table table{ width: 100%; min-width: 555px; table-layout: fixed; border-collapse: collapse; text-align: left; }
.feok-nav-layer .record-table th, .feok-nav-layer .record-table td{ padding: 10px 8px; border-bottom: 1px solid var(--line); vertical-align: middle; }
.feok-nav-layer .record-table th{ color: var(--muted); font-size: .83rem; font-weight: 600; }
.feok-nav-layer .record-table th:nth-child(1){ width: 20%; }
.feok-nav-layer .record-table th:nth-child(3){ width: 12%; }
.feok-nav-layer .record-table th:nth-child(4), .feok-nav-layer .record-table th:nth-child(5){ width: 16%; }
.feok-nav-layer .record-table td{ font-size: .85rem; }
.feok-nav-layer .record-type{ display: inline-block; margin-right: 6px; padding: 1px 5px; border: 1px solid var(--line-strong); border-radius: 5px; background: var(--raised); color: var(--accent); }
.feok-nav-layer .record-filter{ max-width: 300px; }
.feok-nav-layer .record-form{ padding: 14px; border: 1px solid var(--line-strong); border-radius: 12px; background: var(--raised); }
.feok-nav-layer .record-fields{ display: grid; grid-template-columns: minmax(84px, .7fr) minmax(100px, 1.35fr) repeat(2, minmax(72px, .7fr)); gap: 10px; }
.feok-nav-layer .sync-button{ justify-self: start; }
.feok-nav-layer .ds-record{ padding: 9px 10px; border-radius: 8px; background: var(--bg); }
@media (max-width: 1023px){.feok-nav-layer .mobile-brand span{ overflow: hidden; text-overflow: ellipsis; }.feok-nav-layer .mobile-sheet .icon-button{ min-width: 44px; min-height: 44px; }}
@media (max-width: 800px){.feok-nav-layer .domain-workbench{ grid-template-columns: minmax(0, 1fr); }.feok-nav-layer .domain-list{ max-height: 220px; overflow: auto; }}
@media (max-width: 550px){.feok-nav-layer .record-fields{ grid-template-columns: repeat(2, minmax(0, 1fr)); }.feok-nav-layer .workspace-page{ gap: 16px; padding-block: 22px 28px; }.feok-nav-layer .page-title h1{ font-size: 1.55rem; }.feok-nav-layer .stat-grid{ gap: 7px; }.feok-nav-layer .stat{ align-content: space-between; padding: 14px 9px; border-radius: 12px; font-size: .8rem; }.feok-nav-layer .stat strong{ font-size: 1.3rem; line-height: 1.3; overflow-wrap: anywhere; }.feok-nav-layer .stat small{ font-size: .76rem; }.feok-nav-layer .footer-inner nav{ flex-wrap: wrap; gap: 10px 16px; }.feok-nav-layer .record-filter{ max-width: none; }.feok-nav-layer .domain-list{ max-height: 150px; }.feok-nav-layer .field, .feok-nav-layer .form-stack input, .feok-nav-layer .form-stack .choice-select{ font-size: 16px; }}
@media (max-width: 680px){.feok-nav-layer .record-table table, .feok-nav-layer .record-table tbody{ display: block; min-width: 0; }.feok-nav-layer .record-table thead{ position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }.feok-nav-layer .record-table tr{
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 7px 10px;
    padding-block: 14px 4px;
    border-top: 1px solid var(--line);
    align-items: center;
  }.feok-nav-layer .record-table td{ border: 0; padding: 0; }.feok-nav-layer .record-table td:nth-child(2){ grid-column: 1 / -1; }.feok-nav-layer .record-table td:nth-child(3){ color: var(--muted); font-size: .78rem; }.feok-nav-layer .record-table td:nth-child(3)::before{ content: "TTL "; }.feok-nav-layer .record-table td:nth-child(4){ grid-area: 1 / 2; justify-self: end; max-width: 34vw; }.feok-nav-layer .record-table td:last-child .text-button{ min-height: 44px; }}
.feok-nav-layer .view-loader, .feok-nav-layer .view-empty{
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 10px;
  padding: clamp(36px, 6vw, 72px) 22px;
  text-align: center;
  color: var(--muted);
  font-size: 14px;
}
.feok-nav-layer .view-loader svg{ color: var(--accent); }
.feok-nav-layer .view-empty > div:first-child{ padding: 14px; border-radius: 16px; color: var(--accent); background: var(--raised); }
.feok-nav-layer .view-empty h3{ color: var(--ink); font-size: 18px; }
.feok-nav-layer .view-empty p{ max-width: 31rem; }
.feok-nav-layer .view-empty .btn{ margin-top: 8px; }
.feok-nav-layer .view-heading{ display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; }
.feok-nav-layer .view-heading > div{ min-width: 0; }
.feok-nav-layer .view-heading h1{ margin-block: 4px; font-size: clamp(24px, 2.7vw, 32px); font-weight: 650; overflow-wrap: anywhere; }
.feok-nav-layer .view-description{ color: var(--muted); max-width: 45rem; font-size: 14px; }
.feok-nav-layer .view-actions{ display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.feok-nav-layer .view-toast{
  position: fixed; z-index: 100; bottom: max(26px, env(safe-area-inset-bottom)); left: 50%; transform: translateX(-50%);
  width: max-content; max-width: min(90vw, 480px); overflow-wrap: anywhere; text-align: center;
  border: 1px solid var(--line-strong); border-radius: 14px; background: var(--raised); padding: 12px 18px;
  color: var(--ink); box-shadow: 0 6px 28px #04091833;
}
.feok-nav-layer .view-toast[data-tone="error"]{ color: var(--danger); }
.feok-nav-layer .portal{ color: var(--ink); background: transparent; min-width: 0; }
.feok-nav-layer .portal .workspace-page :is(.y-page, .feok-nav-layer .y-page-wide){ padding: 0; }
.feok-nav-layer .portal :is(.y-page, .feok-nav-layer .y-page-wide){ gap: 24px; min-width: 0; }
.feok-nav-layer .portal .y-page > *, .feok-nav-layer .portal .y-page-wide > *{ min-width: 0; }
.feok-nav-layer .portal :is(.y-panel, .feok-nav-layer .y-tile, .feok-nav-layer .y-link-tile){ border-radius: 16px; }
.feok-nav-layer .portal :is(.btn, .feok-nav-layer .input, .feok-nav-layer .select, .feok-nav-layer .textarea){ border-radius: 10px; }
.feok-nav-layer .portal .btn-circle{ border-radius: 50%; }
.feok-nav-layer .portal a.btn:hover, .feok-nav-layer .portal a.y-link-tile:hover, .feok-nav-layer .mobile-brand:hover{ text-decoration: none; }
.feok-nav-layer .portal .btn{ min-height: 42px; height: auto; }
.feok-nav-layer .portal .btn-sm{ min-height: 35px; }
.feok-nav-layer .portal .btn-xs{ min-height: 28px; }
.feok-nav-layer .portal .modal-box{ max-height: 88dvh; border-radius: 18px; }
.feok-nav-layer .portal .modal{ z-index: 60; }
.feok-nav-layer .docs-frame{ display: grid; grid-template-columns: 218px minmax(0, 1fr); gap: 26px; align-items: start; }
.feok-nav-layer .docs-frame > aside{
  position: sticky; top: 20px; max-height: calc(100dvh - 40px); overflow: auto; scrollbar-width: thin;
  scrollbar-color: var(--line-strong) transparent; padding: 4px 12px 8px 0;
}
.feok-nav-layer .admin-content{ min-width: 0; margin-inline: auto; max-width: 1240px; padding: 0 var(--gutter); }
.feok-nav-layer .admin-content .y-page{ padding-inline: 0; }
.feok-nav-layer .admin-content .view-heading .y-eyebrow{ display: none; }
.feok-nav-layer .admin-grid, .feok-nav-layer .admin-metrics{ display: grid; gap: 14px; grid-template-columns: repeat(3, minmax(0, 1fr)); }
.feok-nav-layer .admin-grid .y-link-tile{ min-width: 0; display: flex; align-items: center; }
.feok-nav-layer .admin-grid .y-link-tile:hover{ border-color: var(--accent); }
.feok-nav-layer .admin-grid .y-icon-tile{ border-radius: 12px; background: var(--raised); color: var(--accent); }
.feok-nav-layer .metric-card{
  padding: clamp(15px, 2.1vw, 25px);
  border-radius: 16px;
  border: 1px solid var(--line);
  background: var(--surface);
  display: grid;
  align-content: start;
  gap: 7px;
  min-width: 0;
}
.feok-nav-layer .metric-card .y-label{ color: var(--muted); font-size: 14px; font-weight: 500; }
.feok-nav-layer .metric-card svg{ color: var(--accent); }
.feok-nav-layer .metric-card:nth-child(2) svg{ color: var(--positive); }
.feok-nav-layer .metric-card:nth-child(3) svg{ color: #cf9a5a; }
.feok-nav-layer .metric-card > p{ overflow-wrap: anywhere; }
.feok-nav-layer .docs-frame > aside{ display: grid; gap: 24px; padding-top: 16px; }
.feok-nav-layer .docs-frame > aside > div:first-child{ z-index: 2; }
.feok-nav-layer .docs-fold{ display: none; }
@media (prefers-reduced-motion: no-preference){.feok-nav-layer .view-loader svg{ animation: oauth-spin .95s linear infinite; }.feok-nav-layer .admin-grid .y-link-tile{ transition: background .2s, border-color .2s, transform .2s; }.feok-nav-layer .admin-grid .y-link-tile:hover{ transform: translateY(-2px); }.feok-nav-layer .portal .modal-box{ transition: opacity .18s, transform .22s; }}
@media (max-width: 1179px){.feok-nav-layer .admin-grid{ grid-template-columns: repeat(2, minmax(0, 1fr)); }}
@media (max-width: 1023px){.feok-nav-layer .docs-frame{ grid-template-columns: minmax(0, 1fr); gap: 0; }.feok-nav-layer .docs-index{ display: none; }.feok-nav-layer .docs-frame > aside{ position: relative; top: auto; overflow: visible; max-height: none; gap: 12px; padding-right: 0; }.feok-nav-layer .docs-fold{ display: block; }.feok-nav-layer .docs-fold summary{ padding-block: 7px; color: var(--muted); }.feok-nav-layer .portal[data-path="/domains"] .y-page-wide aside{ display: grid; grid-template-columns: 1fr auto; gap: 12px; }.feok-nav-layer .portal[data-path="/domains"] aside > div{ min-width: 0; grid-column: 1 / -1; }.feok-nav-layer .portal[data-path="/domains"] aside > a.btn{ grid-area: 1 / 2; min-height: 36px; padding: 5px 10px; }.feok-nav-layer .portal[data-path="/domains"] aside [role=list]{ max-height: 160px; overflow: auto; }.feok-nav-layer .portal[data-path="/domains"] aside [role=tablist]{ display: flex; overflow: auto; }.feok-nav-layer .portal[data-path="/domains"] aside .tab{ min-width: max-content; }}
@media (max-width: 640px){.feok-nav-layer{ --gutter: 16px; }.feok-nav-layer .portal .y-page, .feok-nav-layer .portal .y-page-wide{ padding-block: 22px; gap: 18px; }.feok-nav-layer .portal .y-panel-header{ padding: 15px; }.feok-nav-layer .portal .y-page :is(input, .feok-nav-layer textarea, .feok-nav-layer .choice-select){ max-width: 100%; }.feok-nav-layer .portal .view-heading{ gap: 12px; }.feok-nav-layer .portal .view-actions{ width: 100%; }.feok-nav-layer .admin-grid{ grid-template-columns: minmax(0, 1fr); gap: 9px; }.feok-nav-layer .admin-grid .y-link-tile{ padding: 12px; }.feok-nav-layer .admin-metrics{ grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }.feok-nav-layer .metric-card{ gap: 6px; }.feok-nav-layer .metric-card > p:nth-child(2){ font-size: 22px; line-height: 1.35; }.feok-nav-layer .metric-card:last-child{ grid-column: 1 / -1; grid-template-columns: 1fr auto; align-items: center; }.feok-nav-layer .metric-card:last-child > p:nth-child(2){ grid-area: 1 / 2 / 3; }.feok-nav-layer .metric-card:last-child svg{ display: none; }.feok-nav-layer .portal .modal{ padding: 10px; }.feok-nav-layer .portal .modal-box{ width: 100%; padding: 18px; }}
.feok-nav-layer .portal .y-table .y-domain{ min-width: 10rem; overflow-wrap: anywhere; }
.feok-nav-layer .portal .y-table th{ white-space: nowrap; }
.feok-nav-layer .order-filters{ max-width: 100%; overflow-x: auto; scrollbar-width: thin; }
.feok-nav-layer .order-filters .tabs{ width: 100%; display: flex; }
.feok-nav-layer .order-filters .tab{ flex: 1; min-width: max-content; padding-inline: 9px; }
@media (max-width: 760px){.feok-nav-layer .portal table[data-responsive="rows"], .feok-nav-layer .portal table[data-responsive="rows"] tbody{
    display: block;
    min-width: 0;
    width: 100%;
  }.feok-nav-layer .portal table[data-responsive="rows"] thead{
    position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%);
  }.feok-nav-layer .portal table[data-responsive="rows"] tbody tr{
    display: grid;
    grid-template-columns: minmax(0,1fr);
    gap: 9px; padding: 16px;
    border-bottom: 1px solid var(--line);
  }.feok-nav-layer .portal table[data-responsive="rows"] tbody tr:last-child{ border: none; }.feok-nav-layer .portal table[data-responsive="rows"] td{
    display: grid;
    grid-template-columns: minmax(0, 30%) minmax(0, 1fr);
    gap: 10px; align-items: center;
    padding: 0; border: 0;
    width: auto; white-space: normal;
    font-size: 13px;
    overflow-wrap: anywhere;
    text-align: start;
  }.feok-nav-layer .portal table[data-responsive="rows"] td > *{ min-width: 0; max-width: 100%; }.feok-nav-layer .portal table[data-responsive="rows"] td > .flex{ flex-wrap: wrap; justify-content: flex-start; }.feok-nav-layer .portal table[data-responsive="rows"] td > :nth-child(n+2){ grid-column: 2; }.feok-nav-layer .portal table[data-responsive="rows"] td::before{
    content: attr(data-label);
    align-self: center; font: 400 12px/1.55 system-ui,sans-serif; color: var(--muted);
  }.feok-nav-layer .portal .domain-filters{ display: flex; flex-wrap: wrap; gap: 8px; }.feok-nav-layer .portal .domain-filters button{ display: flex; flex: 1 0 auto; align-items: center; justify-content: center; gap: 7px; min-height: 44px; border-radius: 12px; padding: 9px; }.feok-nav-layer .portal .domain-filters button > span:last-child{ margin: 0; font-size: 14px; line-height: 1.4; }.feok-nav-layer .portal .domain-filters button[aria-pressed="true"] .y-label{ color: var(--accent); }}
.feok-nav-layer .account-shell{
  position: relative;
  isolation: isolate;
  padding-block: 42px;
}
.feok-nav-layer .account-shell::before{
  content: ""; position: absolute; inset: 0; z-index: -1;
  background: radial-gradient(ellipse at 50% 42%, color-mix(in srgb, var(--accent) 13%, transparent), transparent 64%);
}
.feok-nav-layer .account-card{ gap: 18px; border-radius: 22px; box-shadow: 0 12px 52px #02153b12; }
.feok-nav-layer .account-card img{ justify-self: center; border-radius: 15px; }
.feok-nav-layer .account-card h1{ font-weight: 650; font-size: clamp(24px, 3vw, 29px); }
.feok-nav-layer .account-card h1 + p{ margin-top: -10px; font-size: 14px; }
.feok-nav-layer .account-card .button-primary{ min-height: 46px; }
.feok-nav-layer .account-card .fine-print a{ color: var(--muted); }
.feok-nav-layer .search-frame .choice-select{ width: clamp(112px, 14vw, 154px); max-width: none; padding-inline: 10px 4px; }
.feok-nav-layer .hero-visual figcaption{ padding-top: clamp(35px, 7vw, 85px); }
.feok-nav-layer .hero-visual button{ max-width: 100%; }
.feok-nav-layer .dashboard-welcome{ align-items: center; }
.feok-nav-layer .dashboard-welcome h1, .feok-nav-layer .recent-domains h2, .feok-nav-layer .domain-detail h2{ font-weight: 650; }
.feok-nav-layer .dashboard-welcome h1{ font-size: clamp(25px, 3vw, 32px); }
.feok-nav-layer .dashboard-welcome p{ font-size: 14px; }
.feok-nav-layer .stat > span{ display: flex; align-items: center; gap: 8px; }
.feok-nav-layer .stat svg{ color: var(--accent); }
.feok-nav-layer .stat:nth-child(2) svg{ color: var(--positive); }
.feok-nav-layer .stat:nth-child(3) svg{ color: #ad98da; }
.feok-nav-layer .recent-domains{ gap: 0; padding-block: 6px; }
.feok-nav-layer .recent-domains h2, .feok-nav-layer .domain-detail h2{ font-size: 18px; }
.feok-nav-layer .recent-domains .section-heading{ padding-block: 14px; align-items: center; }
.feok-nav-layer .recent-domains .section-heading a{ display: inline-flex; align-items: center; gap: 4px; font-size: 13px; }
.feok-nav-layer .recent-domain{ padding-block: 14px; }
.feok-nav-layer .recent-domain strong{ flex: 1; font-weight: 500; color: var(--ink); }
.feok-nav-layer .recent-domain:hover{ text-decoration: none; }
.feok-nav-layer .recent-domain:hover strong{ color: var(--accent); }
.feok-nav-layer .domain-symbol{ display: grid; flex: none; place-items: center; height: 34px; width: 34px; border-radius: 11px; background: var(--raised); }
@media (max-width: 550px){.feok-nav-layer .hero-grid{ padding-top: 30px; gap: 22px; }.feok-nav-layer .hero-copy h1{ margin-top: 15px; }.feok-nav-layer .hero-copy .intro{ margin-top: 14px; font-size: 15px; }.feok-nav-layer .domain-search{ margin-top: 21px; }.feok-nav-layer .hero-visual{ min-height: 192px; }.feok-nav-layer .hero-visual figcaption{ padding: 22px; }.feok-nav-layer .hero-visual button{ min-height: 45px; }.feok-nav-layer .examples{ gap: 5px; }.feok-nav-layer .examples button{ padding-inline: 6px; }.feok-nav-layer .dashboard-welcome{ display: grid; grid-template-columns: minmax(0, 1fr) auto; }.feok-nav-layer .dashboard-welcome p{ display: none; }.feok-nav-layer .dashboard-welcome .button{ font-size: 13px; padding: 8px 10px; min-height: 38px; }.feok-nav-layer .stat{ padding: 15px 10px; }.feok-nav-layer .stat > span{ display: grid; gap: 10px; }.feok-nav-layer .stat strong{ font-size: 1.45rem; }.feok-nav-layer .recent-domain strong{ font-size: 13px; }.feok-nav-layer .footer-inner{ font-size: 13px; gap: 10px; }}
.feok-nav-layer .syncing{ display: inline-flex; align-items: center; gap: 5px; color: var(--muted); white-space: nowrap; }
.feok-nav-layer .spin{ animation: feok-spin 1s linear infinite; }
@keyframes feok-spin { to { transform: rotate(360deg); } }
.feok-nav-layer .loading-shell{ display: grid; place-items: center; min-height: 46vh; }
.feok-nav-layer .l-loader{ filter: drop-shadow(0 0 10px rgb(46 155 255 / .55)) drop-shadow(0 0 18px rgb(46 230 168 / .35)); }
.feok-nav-layer .l-loader-track{ stroke: rgb(127 179 255 / .18); }
.feok-nav-layer .l-loader-stroke{ stroke-dasharray: 74; stroke-dashoffset: 74; animation: feok-l-draw 1.4s ease-in-out infinite; }
@keyframes feok-l-draw {
  0% { stroke-dashoffset: 74; opacity: .35; }
  55% { stroke-dashoffset: 0; opacity: 1; }
  100% { stroke-dashoffset: 0; opacity: .25; }
}
@media (prefers-reduced-motion: reduce){.feok-nav-layer .spin, .feok-nav-layer .l-loader-stroke{ animation: none; }.feok-nav-layer .l-loader-stroke{ stroke-dashoffset: 0; opacity: 1; }}
.feok-nav-layer .dnssec-hint{
  display: flex; gap: 8px; align-items: flex-start;
  padding: 11px 14px; border-radius: 12px; font-size: .9rem; line-height: 1.55;
  color: var(--ink);
  background: color-mix(in srgb, var(--danger) 10%, var(--surface));
  border: 1px solid color-mix(in srgb, var(--danger) 35%, var(--line));
}
.feok-nav-layer .dnssec-hint svg{ flex: none; margin-top: 2px; color: var(--danger); }
.feok-nav-layer .dnssec-dialog-scrim{
  position: fixed; inset: 0; z-index: 80;
  display: grid; place-items: center; padding: 20px;
  background: rgb(3 7 18 / .56);
  animation: dnssec-scrim-in .18s ease-out;
}
.feok-nav-layer .dnssec-dialog{
  width: min(460px, 100%); max-height: 88dvh; overflow: auto;
  display: grid; gap: 14px; padding: 26px 26px 20px;
  border-radius: 28px; border: 1px solid var(--line);
  background: var(--surface); color: var(--ink);
  box-shadow: 0 24px 64px rgb(2 6 18 / .45), 0 4px 16px rgb(2 6 18 / .25);
  animation: dnssec-dialog-in .22s cubic-bezier(.2, 0, 0, 1);
}
.feok-nav-layer .dnssec-dialog-icon{
  display: grid; place-items: center; width: 52px; height: 52px; border-radius: 50%;
  color: var(--danger);
  background: color-mix(in srgb, var(--danger) 12%, var(--surface));
}
.feok-nav-layer .dnssec-dialog h3{ font-size: 1.22rem; font-weight: 700; letter-spacing: -.02em; }
.feok-nav-layer .dnssec-dialog p{ color: var(--muted); line-height: 1.65; font-size: .95rem; }
.feok-nav-layer .dnssec-dialog-actions{ display: flex; justify-content: flex-end; gap: 10px; flex-wrap: wrap; margin-top: 4px; }
.feok-nav-layer .dnssec-dialog-actions .button{ border-radius: 999px; padding-inline: 18px; min-height: 44px; }
@keyframes dnssec-scrim-in { from { opacity: 0; } }
@keyframes dnssec-dialog-in { from { opacity: 0; transform: translateY(10px) scale(.97); } }
@media (max-width: 520px){.feok-nav-layer .dnssec-dialog{ padding: 22px 20px 16px; border-radius: 24px; }.feok-nav-layer .dnssec-dialog-actions{ flex-direction: column-reverse; }.feok-nav-layer .dnssec-dialog-actions .button{ width: 100%; }}
@media (prefers-reduced-motion: reduce){.feok-nav-layer .dnssec-dialog-scrim, .feok-nav-layer .dnssec-dialog{ animation: none; }}
.feok-nav-layer .dashboard-entry{
  display: inline-flex;
  flex: none;
  min-height: 44px;
  align-items: center;
  gap: 6px;
  padding-inline: 5px;
  color: var(--muted);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  text-decoration: none;
}
.feok-nav-layer .dashboard-entry:hover, .feok-nav-layer .dashboard-entry:focus-visible{
  color: var(--ink);
  text-decoration: none;
}
.feok-nav-layer .mobile-bar{
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  gap: 8px;
  height: calc(60px + env(safe-area-inset-top));
  padding: env(safe-area-inset-top) 16px 0 10px;
  border-bottom: 1px solid var(--line);
  background: var(--surface);
}
.feok-nav-layer .mobile-brand{
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  color: var(--ink);
  font-size: 15px;
  font-weight: 800;
  white-space: nowrap;
  text-decoration: none;
}
.feok-nav-layer .mobile-brand img{ flex: none; border-radius: 25%; }
.feok-nav-layer .mobile-bar > .dashboard-entry, .feok-nav-layer .mobile-bar > .mobile-signin{ margin-left: auto; }
.feok-nav-layer .mobile-signin{ color: var(--accent); font-weight: 600; font-size: 14px; padding: 10px 4px; }
.feok-nav-layer .menu-trigger{
  display: grid;
  flex: none;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: none;
  border-radius: 12px;
  color: var(--ink);
  background: transparent;
  cursor: pointer;
}
.feok-nav-layer .menu-trigger:active, .feok-nav-layer .menu-trigger:hover{ background: var(--raised); }
.feok-nav-layer html:has(.mobile-sheet[open]){ overflow: hidden; }
.feok-nav-layer .mobile-sheet{
  position: fixed;
  inset: 0 auto 0 0;
  margin: 0;
  width: min(330px, 86vw);
  max-width: 100%;
  height: 100dvh;
  max-height: 100%;
  padding: 0;
  border: 0;
  border-right: 1px solid var(--line);
  color: var(--ink);
  background: var(--surface);
  overflow: hidden;
}
.feok-nav-layer .mobile-sheet::backdrop{ background: rgb(1 6 16 / 58%); }
.feok-nav-layer .sheet-body{
  display: flex;
  flex-direction: column;
  height: 100%;
  padding-top: env(safe-area-inset-top);
}
.feok-nav-layer .sheet-top, .feok-nav-layer .sheet-tools{
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.feok-nav-layer .sheet-top{ padding: 8px 10px 8px 20px; border-bottom: 1px solid var(--line); }
.feok-nav-layer .sheet-tools{
  padding: 10px 16px max(env(safe-area-inset-bottom), 12px);
  border-top: 1px solid var(--line);
}
.feok-nav-layer .sheet-controls{ display: flex; gap: 6px; }
.feok-nav-layer .sheet-controls > .dropdown > .dropdown-content{ top: auto; bottom: 100%; right: auto; left: 0; }
.feok-nav-layer .sheet-scroll{ flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 8px 12px 22px; }
.feok-nav-layer .sheet-heading{ margin: 17px 12px 6px; color: var(--muted); font-size: 12px; font-weight: 500; }
.feok-nav-layer .sheet-link, .feok-nav-layer .sheet-logout{
  display: flex;
  gap: 12px;
  align-items: center;
  min-height: 44px;
  padding: 8px 12px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--ink);
  text-decoration: none;
  font-size: 15px;
  font-weight: 500;
}
.feok-nav-layer .sheet-link svg, .feok-nav-layer .sheet-logout{ color: var(--muted); }
.feok-nav-layer .sheet-link:hover, .feok-nav-layer .sheet-link[aria-current="page"], .feok-nav-layer .sheet-logout:hover{
  background: var(--raised);
  text-decoration: none;
}
.feok-nav-layer .sheet-link[aria-current="page"], .feok-nav-layer .sheet-link[aria-current="page"] svg{ color: var(--accent); }
@media (min-width: 1024px){.feok-nav-layer .mobile-bar{ display: none; }}
@media (prefers-reduced-motion: no-preference){.feok-nav-layer .mobile-sheet{
    transform: translateX(-100%);
    transition: transform 230ms ease, display 230ms allow-discrete, overlay 230ms allow-discrete;
  }.feok-nav-layer .mobile-sheet[open]{ transform: translateX(0); }.feok-nav-layer .mobile-sheet::backdrop{
    opacity: 0;
    transition: opacity 210ms ease, display 210ms allow-discrete, overlay 210ms allow-discrete;
  }.feok-nav-layer .mobile-sheet[open]::backdrop{ opacity: 1; }@starting-style{.feok-nav-layer .mobile-sheet[open]{ transform: translateX(-100%); }.feok-nav-layer .mobile-sheet[open]::backdrop{ opacity: 0; }}.feok-nav-layer .dashboard-entry, .feok-nav-layer .menu-trigger, .feok-nav-layer .sheet-link{ transition: color 150ms, background-color 150ms; }}
.feok-nav-layer .oauth-stage{
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  align-items: center;
  justify-items: center;
  overflow: auto;
  padding: 24px 18px;
  background: radial-gradient(ellipse at 50% 32%, color-mix(in srgb, var(--accent) 9%, transparent), transparent 65%), var(--bg);
}
.feok-nav-layer .oauth-panel{
  display: grid;
  justify-items: center;
  gap: 12px;
  width: min(100%, 390px);
  padding: 38px 22px 30px;
  border: 1px solid var(--line);
  border-radius: 22px;
  background: var(--surface);
  text-align: center;
  box-shadow: 0 18px 64px rgb(0 10 35 / 8%);
}
.feok-nav-layer .oauth-panel h1{ margin: 0; color: var(--ink); font: 600 21px/1.4 system-ui, sans-serif; }
.feok-nav-layer .oauth-panel p{ margin: 0; color: var(--muted); font: 400 14px/1.65 system-ui, sans-serif; }
.feok-nav-layer .oauth-panel a{ color: var(--accent); padding: 10px; font-size: 14px; }
.feok-nav-layer .oauth-indicator{
  position: relative;
  display: grid;
  place-items: center;
  margin-bottom: 8px;
  width: 62px;
  height: 62px;
  color: var(--accent);
  border-radius: 50%;
  background: var(--raised);
}
.feok-nav-layer .oauth-indicator::after{
  content: "";
  position: absolute;
  inset: -2px;
  border-radius: 50%;
  border: 2px solid var(--line);
  border-top-color: currentColor;
}
.feok-nav-layer .oauth-indicator.failed{ color: var(--danger); }
.feok-nav-layer .oauth-indicator.failed::after{ display: none; }
@media (prefers-reduced-motion: no-preference){.feok-nav-layer .oauth-indicator::after{ animation: oauth-spin .9s linear infinite; }@keyframes oauth-spin { to { transform: rotate(360deg); } }}
.feok-nav-layer .page-arrival:has(.oauth-stage){ animation: none; }
.feok-nav-layer body:has(.oauth-stage){ overflow: hidden; }
.feok-nav-layer .desktop-sidebar{ display: none; }
@media (min-width: 1024px){.feok-nav-layer{ scroll-padding-top: 20px; scrollbar-gutter: stable; background: var(--bg); }.feok-nav-layer{ flex-direction: row; }.feok-nav-layer .desktop-sidebar{
    --rail-width: clamp(222px, 18vw, 248px);
    display: flex; flex-direction: column; flex: none; align-self: flex-start;
    position: sticky; top: 0; z-index: 5;
    width: var(--rail-width); height: 100vh; height: 100dvh;
    background: var(--surface); border-right: 1px solid var(--line);
  }.feok-nav-layer .sidebar-top, .feok-nav-layer .sidebar-user, .feok-nav-layer .sidebar-tools{
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
  }.feok-nav-layer .sidebar-top{ flex: none; min-height: 72px; padding: 0 14px 0 22px; }.feok-nav-layer .sidebar-top .brand{ font-size: 17px; letter-spacing: -.035em; gap: 9px; }.feok-nav-layer .sidebar-top .brand:hover, .feok-nav-layer .sidebar-identity:hover{ text-decoration: none; }.feok-nav-layer .sidebar-top img, .feok-nav-layer .desktop-sidebar svg{ flex: none; }.feok-nav-layer .desktop-sidebar .icon-button{ flex: none; min-width: 36px; min-height: 36px; }.feok-nav-layer .sidebar-menu{
    flex: 1; min-height: 0; overflow-x: hidden; overflow-y: auto;
    padding: 8px 13px 18px; overscroll-behavior-y: contain; overflow-anchor: none;
    scrollbar-width: thin; scrollbar-color: var(--line-strong) transparent;
  }.feok-nav-layer .sidebar-menu .sheet-link{
    position: relative; padding: 7px 13px; gap: 12px; min-height: 40px;
    color: var(--muted); font-size: 14px; line-height: 1.4; white-space: nowrap;
  }.feok-nav-layer .sidebar-menu .sheet-link + .sheet-link{ margin-top: 2px; }.feok-nav-layer .sidebar-menu .sheet-link svg{ color: currentColor; }.feok-nav-layer .sidebar-menu .nav-arrow{ margin-left: auto; }.feok-nav-layer .sidebar-menu .sheet-link:hover{ color: var(--ink); }.feok-nav-layer .sidebar-menu .sheet-link[aria-current], .feok-nav-layer .sidebar-signin[aria-current]{
    background: color-mix(in srgb, var(--accent) 12%, var(--surface));
    color: var(--accent); font-weight: 600;
  }.feok-nav-layer .sidebar-menu .sheet-link[aria-current]::before{
    content: ""; position: absolute; left: 0; width: 3px; height: 18px;
    background: currentColor; border-radius: 0 3px 3px 0;
  }.feok-nav-layer .sidebar-menu .sheet-heading{
    margin: 17px 12px 6px; color: var(--faint); font-size: 12px;
    font-weight: 500; letter-spacing: .045em; line-height: 18px;
  }.feok-nav-layer .sidebar-bottom{ flex: none; padding: 10px 13px 14px; border-top: 1px solid var(--line); }.feok-nav-layer .sidebar-tools{ padding-inline: 3px; }.feok-nav-layer .sidebar-tools .language-button{ gap: 8px; font-size: 13px; padding-inline: 9px; }.feok-nav-layer .sidebar-user, .feok-nav-layer .sidebar-signin{ margin-top: 7px; }.feok-nav-layer .sidebar-signin{ width: 100%; min-height: 40px; }.feok-nav-layer .sidebar-user{ padding-right: 3px; }.feok-nav-layer .sidebar-identity{
    display: flex; flex: 1; min-width: 0; align-items: center; gap: 10px;
    padding: 7px 9px; border-radius: 10px; color: var(--ink); line-height: 1.4;
  }.feok-nav-layer .sidebar-identity:hover{ background: var(--raised); }.feok-nav-layer .sidebar-identity svg{ color: var(--accent); }.feok-nav-layer .sidebar-identity span{ min-width: 0; }.feok-nav-layer .sidebar-identity strong, .feok-nav-layer .sidebar-identity small{
    display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }.feok-nav-layer .sidebar-identity strong{ font-size: 14px; font-weight: 600; }.feok-nav-layer .sidebar-identity small{ font-size: 12px; color: var(--muted); }.feok-nav-layer .desktop-sidebar[data-compact="true"]{ width: 76px; }.feok-nav-layer .desktop-sidebar[data-compact="true"] .sidebar-top{ justify-content: center; padding: 0; }.feok-nav-layer .desktop-sidebar[data-compact="true"] .brand, .feok-nav-layer .desktop-sidebar[data-compact="true"] .nav-arrow{ display: none; }.feok-nav-layer .desktop-sidebar[data-compact="true"] :is(.sheet-link, .feok-nav-layer .sidebar-identity, .feok-nav-layer .sidebar-signin, .feok-nav-layer .language-button) span{
    position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%);
  }.feok-nav-layer .desktop-sidebar[data-compact="true"] .sheet-heading{
    margin: 12px 8px; height: 1px; overflow: hidden; color: transparent; background: var(--line);
  }.feok-nav-layer .desktop-sidebar[data-compact="true"] :is(.sidebar-user, .feok-nav-layer .sidebar-tools){
    flex-direction: column; padding: 0; gap: 3px;
  }.feok-nav-layer .desktop-sidebar[data-compact="true"] :is(.sheet-link, .feok-nav-layer .sidebar-signin, .feok-nav-layer .sidebar-identity){
    justify-content: center; padding-inline: 0;
  }.feok-nav-layer .desktop-sidebar[data-compact="true"] .sidebar-menu{ padding-inline: 12px; }.feok-nav-layer .desktop-sidebar[data-compact="true"] .sidebar-identity{ width: 100%; }@media (prefers-reduced-motion: no-preference){.feok-nav-layer .desktop-sidebar{ transition: width .23s var(--ease-out); }.feok-nav-layer .desktop-sidebar[data-compact="false"] :is(.sheet-link span, .feok-nav-layer .brand, .feok-nav-layer .sidebar-bottom span){
      animation: reveal .17s ease-out .065s backwards;
    }}}
@media (min-width: 1024px) and (max-height: 820px){.feok-nav-layer .sidebar-top{ min-height: 61px; }.feok-nav-layer .sidebar-menu{ padding-block: 3px 9px; }.feok-nav-layer .sidebar-menu .sheet-heading{ margin-block: 11px 5px; }.feok-nav-layer .sidebar-menu .sheet-link{ min-height: 35px; }.feok-nav-layer .sidebar-bottom{ padding-block: 7px 9px; }}
@media (min-width: 1024px) and (max-width: 1279px){.feok-nav-layer{ --gutter: 24px; }.feok-nav-layer .hero-grid{ gap: 26px; padding-top: 50px; }.feok-nav-layer .hero-copy h1:lang(zh){ font-size: 4.05vw; }.feok-nav-layer .hero-copy h1:lang(en){ font-size: 3.6vw; }.feok-nav-layer .hero-visual{ min-height: 336px; }.feok-nav-layer .hero-visual figcaption{ padding-inline: 22px; }.feok-nav-layer .search-frame .choice-select{ width: 110px; }.feok-nav-layer .search-frame .button{ padding-inline: 10px; }.feok-nav-layer .search-frame .button svg{ display: none; }.feok-nav-layer .portal[data-path="/domains"] [role="tablist"]{ height: auto; }.feok-nav-layer .portal[data-path="/domains"] [role="tab"]{ height: auto; min-height: 28px; padding: 4px; line-height: 1.3; }.feok-nav-layer .portal[data-path="/domains"] .y-page-wide aside{ width: 248px; }.feok-nav-layer .portal[data-path="/domains"] .y-page-wide main{ gap: 20px; }}
.feok-nav-layer .choice-select{
  display: inline-flex; align-items: center; justify-content: space-between;
  min-width: 0; gap: 8px; text-align: start; line-height: 1.4;
  background-image: none; color: var(--ink);
}
.feok-nav-layer .choice-select.select{ background-image: none; padding-right: 12px; }
.feok-nav-layer .choice-select > span{ min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.feok-nav-layer .choice-select svg{ flex: none; color: var(--muted); }
.feok-nav-layer .choice-select[aria-expanded="true"] svg{ rotate: 180deg; color: var(--accent); }
.feok-nav-layer .choice-select[aria-expanded="true"]:not(.suffix-choice){ border-color: var(--accent); }
.feok-nav-layer .choice-select.suffix-choice{ max-width: min(45vw, 15rem); }
.feok-nav-layer .choice-popup{
  position: fixed; z-index: 200; display: flex; flex-direction: column;
  width: max-content; max-width: calc(100vw - 20px); overflow: hidden;
  padding: 5px; border-radius: 14px; background: var(--surface); color: var(--ink);
  border: 1px solid var(--line-strong);
  box-shadow: 0 6px 18px rgb(0 10 30 / .10), 0 16px 42px rgb(0 10 30 / .12);
  font: 400 14px/1.45 var(--geist), system-ui, sans-serif;
  transform-origin: center top;
}
.feok-nav-layer .choice-popup[data-side="top"]{ transform-origin: center bottom; }
.feok-nav-layer .choice-list{
  min-height: 0; overflow-y: auto; overscroll-behavior: contain;
  scrollbar-width: thin; scrollbar-color: var(--line-strong) transparent;
}
.feok-nav-layer .choice-option, .feok-nav-layer .choice-search{
  display: flex; align-items: center; gap: 10px; min-height: 38px; padding: 8px 11px;
}
.feok-nav-layer .choice-option{ justify-content: space-between; border-radius: 9px; cursor: pointer; user-select: none; }
.feok-nav-layer .choice-option span{ overflow-wrap: anywhere; }
.feok-nav-layer .choice-option svg, .feok-nav-layer .choice-search svg{ flex: none; }
.feok-nav-layer .choice-option[aria-selected="true"]{ color: var(--accent); font-weight: 600; }
.feok-nav-layer .choice-option[data-active="true"]{ background: color-mix(in srgb, var(--accent) 11%, var(--surface)); }
.feok-nav-layer .choice-search{ flex: none; color: var(--muted); margin-bottom: 4px; border-bottom: 1px solid var(--line); }
.feok-nav-layer .choice-search:focus-within{ color: var(--accent); border-color: var(--accent); }
.feok-nav-layer .choice-search input{
  min-width: 0; width: 100%; padding: 0; border: 0; outline: none;
  color: var(--ink); background: transparent;
}
.feok-nav-layer .choice-search input::placeholder, .feok-nav-layer .choice-empty{ color: var(--muted); }
.feok-nav-layer .choice-empty{ padding: 12px; text-align: center; }
@media (hover: hover){.feok-nav-layer .choice-option:hover{ background: var(--raised); }.feok-nav-layer .choice-select:hover:not(:disabled) svg{ color: var(--accent); }}
@media (max-width: 640px), (pointer: coarse){.feok-nav-layer .choice-option{ min-height: 44px; font-size: 15px; }.feok-nav-layer .choice-search input{ font-size: 16px; }}
@media (prefers-reduced-motion: no-preference){.feok-nav-layer .choice-select > svg{ transition: rotate .18s var(--ease-out), color .16s; }.feok-nav-layer .choice-popup{ animation: choice-open .15s var(--ease-out); }@keyframes choice-open { from { opacity: .4; scale: .985; } }}
.feok-nav-layer .lifetime-label{
  display: inline-flex; align-items: center; gap: 5px; vertical-align: middle;
  border-radius: 6px; padding: 2px 7px; font-size: 12px; font-weight: 550;
  white-space: nowrap; color: var(--positive); background: color-mix(in srgb, var(--positive) 10%, transparent);
}
.feok-nav-layer body:has(.create-domain[open]){ overflow: hidden; }
.feok-nav-layer .create-domain{
  position: fixed; inset: 0; margin: auto; padding: 0; width: min(480px, calc(100vw - 28px));
  max-width: none; max-height: calc(100dvh - 32px); color: var(--ink); background: var(--surface);
  border-radius: 22px; border: 1px solid var(--line-strong); box-shadow: 0 24px 90px rgb(0 5 18 / .25);
  --pad: 24px;
}
.feok-nav-layer .create-domain::backdrop{ background: rgb(2 7 20 / .63); }
.feok-nav-layer .create-domain form{ display: flex; flex-direction: column; max-height: calc(100dvh - 36px); }
.feok-nav-layer .create-domain header, .feok-nav-layer .create-domain footer{ display: flex; align-items: center; gap: 11px; flex: none; }
.feok-nav-layer .create-domain header{ padding: 19px var(--pad) 16px; border-bottom: 1px solid var(--line); }
.feok-nav-layer .create-domain header h2{ font-size: 19px; font-weight: 650; letter-spacing: -.02em; }
.feok-nav-layer .create-domain header button{ margin-left: auto; }
.feok-nav-layer .create-icon, .feok-nav-layer .owner-initial{
  flex: none; width: 36px; height: 36px; display: grid; place-items: center; color: var(--accent);
  border-radius: 11px; background: color-mix(in srgb, var(--accent) 11%, transparent);
}
.feok-nav-layer .create-domain footer{ justify-content: flex-end; border-top: 1px solid var(--line); padding: 16px var(--pad); }
.feok-nav-layer .create-domain footer .button{ min-height: 44px; }
.feok-nav-layer .create-fields{
  min-width: 0; min-height: 0; overflow-y: auto; overscroll-behavior: contain;
  display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px; margin: 0; border: 0; padding: 21px var(--pad);
}
.feok-nav-layer .create-field{ min-width: 0; display: grid; grid-template-columns: minmax(0,1fr); gap: 7px; }
.feok-nav-layer .create-field > :is(label, .feok-nav-layer span){ font-size: 14px; font-weight: 550; }
.feok-nav-layer .owner-search{ position: relative; }
.feok-nav-layer .owner-search > svg{ position: absolute; left: 13px; top: 15px; color: var(--muted); }
.feok-nav-layer .owner-search input, .feok-nav-layer .domain-compose, .feok-nav-layer .term-detail .choice-select, .feok-nav-layer .owner-choice{
  background: var(--bg); border: 1px solid var(--line-strong); border-radius: 11px; min-width: 0;
}
.feok-nav-layer .owner-search input{ width: 100%; padding: 0 12px 0 39px; height: 46px; }
.feok-nav-layer .owner-options{
  position: absolute; top: calc(100% + 5px); z-index: 2; max-height: min(204px, 32dvh); overflow-y: auto;
  width: 100%; border-radius: 12px; border: 1px solid var(--line-strong); background: var(--surface);
  box-shadow: 0 8px 22px rgb(0 5 16 / .18);
}
.feok-nav-layer .owner-choice, .feok-nav-layer .owner-options button, .feok-nav-layer .owner-options p{
  display: flex; align-items: center; gap: 10px; text-align: left; font-size: 14px; padding: 10px 13px; width: 100%;
}
.feok-nav-layer .owner-options button:is(:hover, .feok-nav-layer :focus-visible){ outline-offset: -3px; background: var(--raised); }
.feok-nav-layer .owner-options p{ color: var(--muted); }
.feok-nav-layer .owner-choice{ min-height: 58px; padding-block: 7px; }
.feok-nav-layer .owner-initial{ width: 32px; height: 32px; border-radius: 50%; font-weight: 600; }
.feok-nav-layer .owner-info{ display: grid; flex: 1; min-width: 0; }
.feok-nav-layer .owner-info > *{ white-space: nowrap; text-overflow: ellipsis; overflow: hidden; }
.feok-nav-layer .owner-info small{ font-size: 12px; color: var(--muted); }
.feok-nav-layer .domain-compose{ display: flex; align-items: center; height: 46px; font-family: var(--geist-mono), monospace; }
.feok-nav-layer .domain-compose input, .feok-nav-layer .domain-compose .choice-select{ min-width: 0; height: 100%; border: 0; background: transparent; padding: 0 11px; }
.feok-nav-layer .domain-compose input{ flex: 1; width: 0; }
.feok-nav-layer .domain-compose .choice-select{ max-width: 55%; color: var(--accent); border-left: 1px solid var(--line); }
.feok-nav-layer .domain-compose:focus-within, .feok-nav-layer .owner-search input:focus, .feok-nav-layer .term-detail .choice-select:focus{
  border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent);
}
.feok-nav-layer .portal .create-domain :is(input, .feok-nav-layer .choice-select):focus-visible{ outline: none; }
.feok-nav-layer .domain-terms{ display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
.feok-nav-layer .domain-terms button{
  min-width: 0; display: flex; align-items: center; justify-content: center; gap: 7px;
  font-size: 14px; font-weight: 550; min-height: 44px; border-radius: 11px;
  color: var(--muted); border: 1px solid var(--line-strong); background: var(--bg);
}
.feok-nav-layer .domain-terms button:disabled{ opacity: .55; cursor: not-allowed; }
.feok-nav-layer .domain-terms button[aria-pressed="true"]{
  color: var(--accent); border-color: var(--accent); background: color-mix(in srgb, var(--accent) 9%, transparent);
}
.feok-nav-layer .term-detail, .feok-nav-layer .domain-review{
  display: flex; justify-content: space-between; align-items: center; gap: 12px;
  font-size: 14px; color: var(--muted); min-height: 44px;
}
.feok-nav-layer .term-detail .choice-select{ padding: 6px 12px; min-width: 100px; height: 40px; color: var(--ink); }
.feok-nav-layer .domain-review{ padding: 12px 14px; background: var(--raised); border-radius: 11px; }
.feok-nav-layer .domain-review span{ overflow-wrap: anywhere; color: var(--ink); font-size: 13px; }
.feok-nav-layer .domain-review strong{ color: var(--accent); flex: none; font-weight: 550; }
.feok-nav-layer .create-fields .error{ font-size: 13px; }
@media (max-width: 550px){.feok-nav-layer .create-domain{ margin: auto 0 0; width: 100%; border-radius: 23px 23px 0 0; --pad: 18px; }.feok-nav-layer .create-domain header{ padding-block: 13px; }.feok-nav-layer .create-domain footer{ padding: 12px var(--pad) max(15px, env(safe-area-inset-bottom)); }.feok-nav-layer .create-domain footer .button-primary{ flex: 1; }.feok-nav-layer .create-domain :is(input, .feok-nav-layer .choice-select){ font-size: 16px; }.feok-nav-layer .create-fields{ gap: 14px; padding-block: 16px; }.feok-nav-layer .domain-terms button{ gap: 5px; }.feok-nav-layer .recent-domain .lifetime-label{ padding-inline: 4px; font-size: 11px; }}
@media (prefers-reduced-motion: no-preference){.feok-nav-layer .create-domain[open]{ animation: settle .26s var(--ease-out); }.feok-nav-layer .create-domain[open]::backdrop{ animation: reveal .18s ease-out; }.feok-nav-layer .create-domain[open][data-closing]{ animation: dismiss-dialog .16s ease-in both; }.feok-nav-layer .create-domain[open][data-closing]::backdrop{ animation: reveal .16s ease-in reverse both; }@keyframes dismiss-dialog { to { opacity: 0; translate: 0 14px; } }.feok-nav-layer .owner-options, .feok-nav-layer .owner-choice, .feok-nav-layer .term-detail{ animation: content-in .2s var(--ease-out); }@media (max-width: 550px){.feok-nav-layer .create-domain[open]{ animation: sheet-rise .32s var(--ease-out); }@keyframes sheet-rise { from { translate: 0 50px; opacity: 0; } }}}
.feok-nav-layer{
  --ease-out: cubic-bezier(.19,.8,.24,1);
  --ease-press: cubic-bezier(.2,.6,.35,1);
}
@media (max-width: 1023px){.feok-nav-layer{ scroll-padding-top: 80px; }}
.feok-nav-layer .mobile-brand span{ min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.feok-nav-layer .domain-heading{
  display: grid; grid-template-columns: minmax(0,1fr) auto;
  gap: 6px 12px; align-items: center;
}
.feok-nav-layer .domain-heading .y-domain{ min-width: 0; overflow-wrap: anywhere; }
.feok-nav-layer .domain-heading p{ grid-column: 1 / -1; line-height: 1.8; }
.feok-nav-layer .domain-heading .dropdown > [role="button"]{ width: 38px; height: 38px; background: var(--raised); }
.feok-nav-layer .domain-heading .dropdown-content{ max-width: calc(100vw - 40px); }
.feok-nav-layer .dashboard-welcome h1{ overflow-wrap: anywhere; }
.feok-nav-layer .view-toast{ display: flex; gap: 10px; align-items: center; padding: 7px 8px 7px 15px; text-align: start; }
.feok-nav-layer .view-toast > svg{ flex: none; }
.feok-nav-layer .view-toast[data-tone="success"] > svg{ color: var(--positive); }
.feok-nav-layer .view-toast[data-tone="warning"] > svg{ color: #e7a34e; }
.feok-nav-layer .view-toast .icon-button{ min-height: 34px; }
.feok-nav-layer .portal table[data-responsive] .btn-square{ min-width: 34px; min-height: 34px; }
.feok-nav-layer :where(a, .feok-nav-layer button, .feok-nav-layer input, .feok-nav-layer select, .feok-nav-layer summary){ -webkit-tap-highlight-color: transparent; }
.feok-nav-layer :where(button, .feok-nav-layer a, .feok-nav-layer summary){ touch-action: manipulation; }
.feok-nav-layer :where(.portal, .feok-nav-layer .form-stack) :is(.input, .feok-nav-layer .select, .feok-nav-layer .textarea, .feok-nav-layer input, .feok-nav-layer select, .feok-nav-layer textarea):focus-visible{
  outline: 2px solid color-mix(in srgb, var(--accent) 68%, transparent);
  outline-offset: 2px;
}
@media (hover: hover){.feok-nav-layer .feature:hover, .feok-nav-layer .admin-grid a:hover, .feok-nav-layer .portal a.y-link-tile:hover{
    border-color: color-mix(in srgb, var(--accent) 42%, var(--line));
  }.feok-nav-layer .recent-domain:hover .domain-symbol{ background: color-mix(in srgb, var(--accent) 16%, var(--raised)); }.feok-nav-layer .portal .y-table tbody tr:hover{ background-color: color-mix(in srgb, var(--accent) 4%, transparent); }.feok-nav-layer .dashboard-entry:hover, .feok-nav-layer .button-quiet:hover{ color: var(--accent); }}
@media (max-width: 640px){.feok-nav-layer .portal table[data-responsive] .btn-square{ min-width: 40px; min-height: 40px; }.feok-nav-layer .recent-domain{ gap: 7px; }.feok-nav-layer .recent-domain strong{ min-width: 0; }.feok-nav-layer .portal :where(input:not([type="checkbox"], .feok-nav-layer [type="radio"]), .feok-nav-layer select, .feok-nav-layer textarea):focus{ font-size: 16px; }.feok-nav-layer .view-toast{ max-width: calc(100vw - 26px); }}
@media (prefers-reduced-motion: no-preference){::view-transition{ pointer-events: none; }::view-transition-old(root), ::view-transition-new(root){ animation: none; mix-blend-mode: normal; }::view-transition-old(root){ opacity: 0; }::view-transition-group(feok-page){ animation: none; }::view-transition-old(feok-page), ::view-transition-new(feok-page){
    object-fit: none; object-position: center top; mix-blend-mode: normal;
    transform-origin: center 12vh;
  }::view-transition-old(feok-page){ animation: page-leave 155ms ease-in both; }::view-transition-new(feok-page){ animation: page-arrive 315ms var(--ease-out) 45ms both; }@keyframes page-leave {
    to { opacity: 0; transform: translateY(-7px) scale(.994); }
  }@keyframes page-arrive {
    from { opacity: 0; transform: translateY(14px) scale(.995); }
    to { opacity: 1; transform: none; }
  }.feok-nav-layer .page-arrival[data-arrive]:not(:has(.oauth-stage)){ animation: page-arrive 285ms var(--ease-out); }.feok-nav-layer[data-theme-shift]::view-transition-old(root){ opacity: 1; }.feok-nav-layer[data-theme-shift]::view-transition-new(root){ animation: color-reveal .42s cubic-bezier(.25,.66,.35,1) both; }@keyframes color-reveal {
    from { clip-path: circle(0 at var(--theme-x) var(--theme-y)); }
    to { clip-path: circle(var(--theme-radius) at var(--theme-x) var(--theme-y)); }
  }@supports not (view-transition-name: none){.feok-nav-layer, .feok-nav-layer .panel, .feok-nav-layer .mobile-bar, .feok-nav-layer .mobile-sheet, .feok-nav-layer .desktop-sidebar, .feok-nav-layer .portal .y-panel{
      transition: background-color .22s, color .18s, border-color .2s;
    }}/* Data can arrive after the navigation snapshot. Animate independent sections once. */
  @keyframes content-in {
    from { opacity: 0; translate: 0 8px; }
    to { opacity: 1; translate: 0 0; }
  }@keyframes settle {
    from { opacity: 0; scale: .975; translate: 0 6px; }
    to { opacity: 1; scale: 1; translate: 0 0; }
  }@keyframes reveal { from { opacity: 0; } to { opacity: 1; } }.feok-nav-layer .account-card, .feok-nav-layer .oauth-panel, .feok-nav-layer .view-empty, .feok-nav-layer .view-toast, .feok-nav-layer .portal .modal-open .modal-box{
    animation: settle .24s var(--ease-out) backwards;
  }.feok-nav-layer .search-result, .feok-nav-layer .feedback, .feok-nav-layer .domain-detail, .feok-nav-layer .recent-domains, .feok-nav-layer .docs-body, .feok-nav-layer .stat-grid > *, .feok-nav-layer .feature-grid > *, .feok-nav-layer .portal:not([data-path^="/admin"]) .y-link-tile, .feok-nav-layer .portal .workspace-page .y-panel{
    animation: content-in .3s var(--ease-out) backwards;
  }.feok-nav-layer :is(.stat-grid, .feok-nav-layer .feature-grid) > :nth-child(2){ animation-delay: 45ms; }.feok-nav-layer :is(.stat-grid, .feok-nav-layer .feature-grid) > :nth-child(3){ animation-delay: 90ms; }.feok-nav-layer .recent-domains{ animation-delay: .1s; }.feok-nav-layer .admin-content{ animation: admin-enter .18s var(--ease-out); }@keyframes admin-enter {
    from { opacity: .91; translate: 0 4px; }
    to { opacity: 1; translate: none; }
  }.feok-nav-layer .portal:not([data-path^="/admin"]) .y-table tbody, .feok-nav-layer .record-table tbody{ animation: reveal .2s ease-out; }.feok-nav-layer .view-loader, .feok-nav-layer .loading-shell{ animation: reveal .16s ease-out .1s backwards; }.feok-nav-layer .portal .modal-box{ transition: opacity .15s, transform .24s var(--ease-out); }.feok-nav-layer .portal .dropdown:focus-within > .dropdown-content{ animation: settle .18s var(--ease-out); transform-origin: top; }.feok-nav-layer .recent-domain svg, .feok-nav-layer .recent-domain strong, .feok-nav-layer .domain-symbol, .feok-nav-layer .section-heading svg, .feok-nav-layer .theme-button svg, .feok-nav-layer .button svg:not(.spin), .feok-nav-layer .docs-side-link, .feok-nav-layer .y-table tr{
    transition: translate .2s var(--ease-out), rotate .25s, background-color .18s, color .18s;
  }.feok-nav-layer .button, .feok-nav-layer .btn, .feok-nav-layer .menu-trigger, .feok-nav-layer .icon-button, .feok-nav-layer .sidebar-identity, .feok-nav-layer .examples button, .feok-nav-layer .sheet-link, .feok-nav-layer .domain-filters button, .feok-nav-layer .domain-terms button, .feok-nav-layer .hero-visual button, .feok-nav-layer .portal .tab, .feok-nav-layer .portal .y-link-tile, .feok-nav-layer .feature{
    transition: scale .16s var(--ease-press), translate .22s var(--ease-out),
      background-color .18s, border-color .18s, box-shadow .18s, color .18s;
  }.feok-nav-layer :is(.search-frame, .feok-nav-layer .form-stack input, .feok-nav-layer .portal .input, .feok-nav-layer .portal .select, .feok-nav-layer .portal .textarea, .feok-nav-layer .field){
    transition: border-color .16s, box-shadow .16s, outline-color .16s, background-color .16s;
  }.feok-nav-layer :is(.button, .feok-nav-layer .btn, .feok-nav-layer .icon-button, .feok-nav-layer .menu-trigger, .feok-nav-layer .examples button, .feok-nav-layer .sheet-link, .feok-nav-layer .domain-filters button, .feok-nav-layer .domain-terms button, .feok-nav-layer .hero-visual button):not(:disabled):active{
    scale: .965; transition-duration: 80ms;
  }@media (hover: hover){.feok-nav-layer .button-primary:not(:disabled):hover, .feok-nav-layer .examples button:hover, .feok-nav-layer .portal a.y-link-tile:hover, .feok-nav-layer .feature:hover{ translate: 0 -2px; }.feok-nav-layer .button-primary:not(:disabled):hover{ box-shadow: 0 5px 16px color-mix(in srgb, var(--accent) 20%, transparent); }.feok-nav-layer .theme-button:hover svg{ rotate: 22deg; }.feok-nav-layer .recent-domain:hover > svg:last-child, .feok-nav-layer .section-heading a:hover svg{ translate: 3px 0; }}@supports (interpolate-size: allow-keywords){.feok-nav-layer :is(.docs-fold, .feok-nav-layer .y-faq details, .feok-nav-layer details.collapse)::details-content{
      interpolate-size: allow-keywords; overflow: clip; block-size: 0; opacity: 0;
      transition: block-size .24s var(--ease-out), opacity .18s, content-visibility .24s allow-discrete;
    }.feok-nav-layer :is(.docs-fold, .feok-nav-layer .y-faq details, .feok-nav-layer details.collapse)[open]::details-content{ block-size: auto; opacity: 1; }}}
@media (prefers-reduced-motion: reduce){::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*){
    animation: none !important;
  }.feok-nav-layer{ scroll-behavior: auto; }}

/* ── Z.61 · 全站共享 feok 侧栏的接线层 ────────────────────────────────
   真源 CSS 由 gen-feok-front.py 加 .feok-nav-layer 前缀（与首页
   .feok-stage 完全隔离）。这一层只负责：
     1) 舞台布局与令牌；2) 撤销本站全局控件 !important 时**只**作用于导航子树；
     3) 隐藏内页自带的旧 topbar / sidebar，让内容区并到 feok 侧栏右边。
   本站内容区的按钮 / 输入框 / 卡片一概不受影响。 */

.feok-nav-stage {
  --geist: Geist, system-ui, sans-serif;
  --geist-mono: 'Geist Mono', ui-monospace, monospace;
  min-height: 100vh;
  background: #080b14;
}
.feok-nav-stage:has(.feok-nav-layer[data-theme="light"]) { background: #f7f9fd; }
html body .feok-nav-layer { display: contents !important; }
.feok-nav-content { flex: 1; min-width: 0; background: var(--zx-paper, #080b14); }
@media (min-width: 1024px) {
  html body .feok-nav-stage { display: flex; flex-direction: row; align-items: flex-start; }
}
@media (max-width: 1023px) {
  html body .feok-nav-stage { display: flex; flex-direction: column; }
}

/* 只撤销导航子树内的本站全局控件规则，再按真源值写回 */
html body .feok-nav-layer :is(.mobile-bar, .mobile-sheet, .desktop-sidebar) :is(button, input, select, textarea) {
  min-height: 0 !important;
  border: 0 !important;
  border-radius: 0 !important;
  background: transparent !important;
  background-image: none !important;
  box-shadow: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  color: inherit !important;
  font-family: inherit !important;
  outline: none !important;
}
html body .feok-nav-layer button.button {
  display: inline-flex !important; min-height: 42px !important; padding: 8px 15px !important;
  align-items: center !important; justify-content: center !important; gap: 7px !important;
  border: 1px solid transparent !important; border-radius: 10px !important;
  font-size: .89rem !important; font-weight: 600 !important; text-decoration: none !important;
}
html body .feok-nav-layer button.button-primary { background: var(--button) !important; color: var(--on-button) !important; }
html body .feok-nav-layer button.icon-button {
  display: inline-flex !important; justify-content: center !important; align-items: center !important;
  gap: 4px !important; min-width: 36px !important; min-height: 40px !important;
  border: 0 !important; border-radius: 9px !important; background: transparent !important; color: var(--muted) !important;
}
html body .feok-nav-layer button.menu-trigger {
  display: grid !important; flex: none !important; place-items: center !important;
  width: 44px !important; height: 44px !important; padding: 0 !important;
  border: none !important; border-radius: 12px !important; color: var(--ink) !important;
  background: transparent !important; cursor: pointer !important;
}
html body .feok-nav-layer :is(a, button, input, select, summary):focus-visible {
  outline: 2px solid var(--accent) !important; outline-offset: 3px !important;
}

/* 内页自带的旧壳收掉，内容区直接贴在 feok 侧栏右边 */
html body .feok-nav-content .topbar,
html body .feok-nav-content #sidebar,
html body .feok-nav-content .site-nav,
html body .feok-nav-content .home-top { display: none !important; }
html body .feok-nav-content .main {
  margin-left: 0 !important;
  padding-left: 24px !important;
  padding-right: 24px !important;
}
@media (max-width: 1023px) {
  html body .feok-nav-content .main { padding-top: 24px !important; }
}

/* Z.62 · 手机顶栏按 yunamo 门户示范：汉堡 + 品牌 + 语言 + 主题 + 登录 */
.feok-nav-layer .mobile-bar > .mobile-brand { margin-right: auto !important; }
.feok-nav-layer .mobile-bar > .mobile-signin { margin-left: 0 !important; }
.feok-nav-layer .mobile-bar > .icon-button {
  display: inline-flex !important; align-items: center !important; justify-content: center !important;
  gap: 3px !important; min-width: 38px !important; min-height: 44px !important;
  border: 0 !important; border-radius: 9px !important; background: transparent !important;
  color: var(--muted) !important; font-size: 13px !important;
}
.feok-nav-layer .mobile-bar > .theme-button svg { width: 22px; height: 22px; color: var(--ink); stroke: var(--ink); }

/* 抽屉底部用户卡（由 mountFeokNav 按登录态注入） */
.feok-nav-layer .sheet-user {
  display: flex; align-items: center; gap: 12px;
  padding: 16px 18px calc(18px + env(safe-area-inset-bottom));
  border-top: 1px solid var(--line);
}
.feok-nav-layer .sheet-avatar { width: 42px; height: 42px; border-radius: 50%; flex: none; }
.feok-nav-layer .sheet-who { display: grid; gap: 2px; min-width: 0; flex: 1; }
.feok-nav-layer .sheet-who strong { font-size: 15px; font-weight: 700; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.feok-nav-layer .sheet-who small { font-size: 12px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.feok-nav-layer .sheet-user .sheet-logout { flex: none; min-height: 40px; padding: 0 6px; }
`;


export const mobileWorkspaceCss = String.raw`/* ── Z.62 · 正确手机适配（以 yunamo 门户实机截图为示范） ─────────────────
   只在手机 / 平板竖屏（< 1024px）作用于全站壳的内容区，首页 .feok-stage
   与导航层完全不碰。形状语言照示范：固定顶栏、kicker + 大标题、实心主按钮、
   大圆角卡片单列堆叠、列表卡、表格转行卡、触控目标 >= 44px、零横向溢出。
   配色仍用本站 --zx-* 令牌（亮蓝 Primary），不换成对方品牌绿。 */

@media (max-width: 1023px) {
  /* 本站 html 层的 30px 点阵底在手机上会透进卡片间隙，示范是纯色底 */
  html:not([data-theme="dark"]), html[data-theme="dark"],
  html body { background-image: none !important; }
  html body .feok-nav-content[data-workspace] .main-in { background-image: none !important; }
  html body .feok-nav-content[data-workspace] {
    position: relative;
    z-index: 1;                 /* 盖住 body::before 的全局曲线装饰 */
    background: var(--zx-paper-2, #111827);
    min-width: 0;
    overflow-x: clip;
  }
  html body .feok-nav-content[data-workspace] .main {
    padding: 20px 16px calc(40px + env(safe-area-inset-bottom)) !important;
    min-width: 0 !important;
    max-width: 100% !important;
    background: transparent !important;
  }
  html body .feok-nav-content[data-workspace] .main-in,
  html body .feok-nav-content[data-workspace] .wrap,
  html body .feok-nav-content[data-workspace] .td-wrap {
    max-width: 100% !important;
    min-width: 0 !important;
    margin-inline: 0 !important;
    padding-inline: 0 !important;
  }
  html body .feok-nav-content[data-workspace] .main-in > *,
  html body .feok-nav-content[data-workspace] .wrap > * { min-width: 0 !important; max-width: 100% !important; }
  /* 示范的顺序：概览头 → 主按钮 → 统计大卡 → 内容卡 → 快捷操作两列。
     quick-row 用 display:contents 让主按钮能提到统计卡之前，DOM 一字不改。 */
  html body .feok-nav-content[data-workspace] .wrap {
    display: flex !important; flex-direction: row !important; flex-wrap: wrap !important;
    justify-content: space-between !important; align-content: flex-start !important;
  }
  html body .feok-nav-content[data-workspace] .wrap > * { width: 100% !important; }
  html body .feok-nav-content[data-workspace] .welcome { order: 0 !important; }
  html body .feok-nav-content[data-workspace] .quick-row { display: contents !important; }
  html body .feok-nav-content[data-workspace] .quick {
    width: calc(50% - 5px) !important; order: 4 !important; margin: 0 0 10px !important;
  }
  html body .feok-nav-content[data-workspace] .quick[data-quick="apply"] {
    width: 100% !important; order: 1 !important; margin-bottom: 18px !important;
  }
  html body .feok-nav-content[data-workspace] .stat-row { order: 2 !important; }
  html body .feok-nav-content[data-workspace] .card { order: 3 !important; }
  /* 本站壁纸层在手机上是点阵噪点，示范是纯色底 */
  html body .feok-nav-content[data-workspace] #bg { display: none !important; }

  /* 示范里没有面包屑，首屏直接是「概览」+ 大标题 */
  html body .feok-nav-content[data-workspace] .td-crumbbar { display: none !important; }

  /* ── 概览头：kicker + 双行大标题 + 灰色说明 ── */
  html body .feok-nav-content[data-workspace] .welcome {
    display: block !important;
    padding: 6px 2px 20px !important;
    margin: 0 !important;
    border: 0 !important;
    background: transparent !important;
    box-shadow: none !important;
  }
  html body .feok-nav-content[data-workspace] .welcome::before {
    content: '概览';
    display: block;
    margin-bottom: 12px;
    color: var(--zx-blue, #a8c7fa);
    font-size: 15px;
    font-weight: 700;
    letter-spacing: .04em;
  }
  html body .feok-nav-content[data-workspace] .welcome .w-av { display: none !important; }
  html body .feok-nav-content[data-workspace] .welcome .w-txt { min-width: 0; }
  html body .feok-nav-content[data-workspace] .welcome .w-hi {
    font-size: clamp(32px, 9vw, 44px) !important;
    line-height: 1.16 !important;
    font-weight: 700 !important;
    letter-spacing: -.01em;
    color: var(--zx-ink, #e6eeff) !important;
    overflow-wrap: anywhere;
  }
  html body .feok-nav-content[data-workspace] .welcome .w-sub {
    margin-top: 10px !important;
    font-size: 15px !important;
    line-height: 1.6 !important;
    color: var(--zx-muted, #7d8ca8) !important;
  }
  html body .feok-nav-content[data-workspace] .welcome .row { display: none !important; }
  /* 手机端「修改密码」走 /profile 的快捷卡，标题下只留主按钮 */

  /* ── 主按钮 + 快捷操作：两列图标卡 ── */
  html body .feok-nav-content[data-workspace] .quick {
    display: flex !important;
    flex-direction: column !important;
    align-items: flex-start !important;
    justify-content: center !important;
    gap: 12px !important;
    min-width: 0 !important;
    min-height: 88px !important;
    padding: 16px !important;
    border: 1px solid var(--zx-hair, rgba(214,231,255,.16)) !important;
    border-radius: 20px !important;
    background: var(--zx-paper, #0b0d11) !important;
    color: var(--zx-ink, #e6eeff) !important;
    font-size: 16px !important;
    font-weight: 600 !important;
    overflow-wrap: anywhere;
  }
  html body .feok-nav-content[data-workspace] .quick .q-ico {
    display: grid !important;
    place-items: center !important;
    width: 40px !important; height: 40px !important;
    border-radius: 12px !important;
    background: var(--zx-blue-a16, rgba(168,199,250,.16)) !important;
    color: var(--zx-blue, #a8c7fa) !important;
  }
  html body .feok-nav-content[data-workspace] .quick[data-quick="apply"] {
    grid-column: 1 / -1 !important;
    flex-direction: row !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 8px !important;
    min-height: 56px !important;
    border: 0 !important;
    border-radius: 14px !important;
    background: var(--zx-blue, #a8c7fa) !important;
    color: #08121f !important;
    font-size: 18px !important;
    font-weight: 700 !important;
  }
  html body .feok-nav-content[data-workspace] .quick[data-quick="apply"] .q-ico {
    width: auto !important; height: auto !important;
    background: transparent !important;
    color: inherit !important;
  }
  html body .feok-nav-content[data-workspace] .quick[data-quick="apply"] .q-ico::after {
    content: '+';
    font-size: 22px;
    font-weight: 600;
    line-height: 1;
  }
  html body .feok-nav-content[data-workspace] .quick[data-quick="apply"] .q-ico svg { display: none !important; }

  /* ── 统计大卡：单列堆叠，大圆角、大数字 ── */
  html body .feok-nav-content[data-workspace] .stat-row {
    display: grid !important;
    grid-template-columns: minmax(0, 1fr) !important;
    gap: 12px !important;
    margin: 0 0 18px !important;
  }
  html body .feok-nav-content[data-workspace] .stat-card {
    display: flex !important;
    align-items: center !important;
    gap: 18px !important;
    min-width: 0 !important;
    padding: 22px !important;
    border: 1px solid var(--zx-hair, rgba(214,231,255,.16)) !important;
    border-radius: 22px !important;
    background: var(--zx-paper, #0b0d11) !important;
    box-shadow: none !important;
  }
  html body .feok-nav-content[data-workspace] .stat-card .sc-ico {
    display: grid !important; place-items: center !important;
    width: 42px !important; height: 42px !important; flex: none !important;
    border-radius: 12px !important;
    background: var(--zx-blue-a16, rgba(168,199,250,.16)) !important;
  }
  html body .feok-nav-content[data-workspace] .stat-card .sc-num {
    font-size: 42px !important;
    line-height: 1.1 !important;
    font-weight: 700 !important;
    color: var(--zx-ink, #e6eeff) !important;
  }
  html body .feok-nav-content[data-workspace] .stat-card .sc-lbl {
    margin-top: 2px !important;
    font-size: 14px !important;
    color: var(--zx-muted, #7d8ca8) !important;
  }

  /* ── 通用卡片：圆角 22px、单列、细边框、大内边距 ── */
  html body .feok-nav-content[data-workspace] .card,
  html body .feok-nav-content[data-workspace] .pane {
    min-width: 0 !important;
    margin: 0 0 18px !important;
    padding: 20px !important;
    border: 1px solid var(--zx-hair, rgba(214,231,255,.16)) !important;
    border-radius: 22px !important;
    background: var(--zx-paper, #0b0d11) !important;
    box-shadow: none !important;
    overflow: hidden !important;
  }
  html body .feok-nav-content[data-workspace] .head-row,
  html body .feok-nav-content[data-workspace] .td-cardhead {
    flex-wrap: wrap !important;
    gap: 10px !important;
    align-items: center !important;
  }
  html body .feok-nav-content[data-workspace] .head-row h3,
  html body .feok-nav-content[data-workspace] .td-cardhead h2 {
    font-size: 20px !important;
    font-weight: 650 !important;
    color: var(--zx-ink, #e6eeff) !important;
  }
  html body .feok-nav-content[data-workspace] .td-cardhint { display: none !important; }
  html body .feok-nav-content[data-workspace] .hint,
  html body .feok-nav-content[data-workspace] .alert {
    font-size: 14px !important;
    line-height: 1.6 !important;
    color: var(--zx-muted, #7d8ca8) !important;
    overflow-wrap: anywhere;
  }

  /* ── 搜索 / 筛选：竖排、44px 触控 ── */
  html body .feok-nav-content[data-workspace] .td-toolbar {
    display: grid !important;
    grid-template-columns: minmax(0, 1fr) !important;
    gap: 10px !important;
    margin: 16px 0 !important;
  }
  html body .feok-nav-content[data-workspace] .td-field { min-width: 0 !important; }
  html body .feok-nav-content[data-workspace] :is(button, .btn, input, select, textarea, a.btn) {
    min-height: 44px !important;
    font-size: 15px !important;
  }
  html body .feok-nav-content[data-workspace] :is(input, select, textarea) {
    width: 100% !important;
    min-width: 0 !important;
    max-width: 100% !important;
    padding: 10px 12px !important;
    border: 1px solid var(--zx-hair, rgba(214,231,255,.16)) !important;
    border-radius: 12px !important;
    background: var(--zx-paper-2, #111827) !important;
    color: var(--zx-ink, #e6eeff) !important;
  }
  html body .feok-nav-content[data-workspace] .btn.sm { min-height: 44px !important; padding-inline: 16px !important; }
  html body .feok-nav-content[data-workspace] .row.between { flex-wrap: wrap !important; gap: 10px !important; }

  /* ── 表格转行卡（对应示范的域名列表，不再横向挤 7 列） ── */
  html body .feok-nav-content[data-workspace] .tablewrap {
    overflow: visible !important;
    background: var(--zx-paper, #0b0d11) !important;
    background-image: none !important;
    border-radius: 16px !important;
  }
  html body .feok-nav-content[data-workspace] .tablewrap table,
  html body .feok-nav-content[data-workspace] .tablewrap tbody { display: block !important; width: 100% !important; min-width: 0 !important; }
  html body .feok-nav-content[data-workspace] .tablewrap thead {
    position: absolute !important; width: 1px !important; height: 1px !important;
    overflow: hidden !important; clip-path: inset(50%) !important;
  }
  html body .feok-nav-content[data-workspace] .tablewrap tbody tr {
    display: grid !important;
    grid-template-columns: minmax(0, 1fr) !important;
    gap: 9px !important;
    padding: 16px 0 !important;
    border-bottom: 1px solid var(--zx-hair, rgba(214,231,255,.16)) !important;
    min-width: 0 !important;
  }
  html body .feok-nav-content[data-workspace] .tablewrap tbody tr:last-child { border-bottom: 0 !important; }
  html body .feok-nav-content[data-workspace] .tablewrap tbody td {
    display: grid !important;
    grid-template-columns: minmax(0, 38%) minmax(0, 1fr) !important;
    gap: 10px !important;
    align-items: center !important;
    padding: 0 !important;
    border: 0 !important;
    width: auto !important;
    min-width: 0 !important;
    white-space: normal !important;
    font-size: 14px !important;
    overflow-wrap: anywhere;
    text-align: start !important;
    background: transparent !important;
  }
  html body .feok-nav-content[data-workspace] .tablewrap tbody td::before {
    content: attr(data-label);
    color: var(--zx-muted, #7d8ca8);
    font-size: 13px;
  }
  html body .feok-nav-content[data-workspace] .tablewrap tbody td:nth-child(1)::before { content: '域名'; }
  html body .feok-nav-content[data-workspace] .tablewrap tbody td:nth-child(2)::before { content: '状态'; }
  html body .feok-nav-content[data-workspace] .tablewrap tbody td:nth-child(3)::before { content: '根域名'; }
  html body .feok-nav-content[data-workspace] .tablewrap tbody td:nth-child(4)::before { content: '记录数'; }
  html body .feok-nav-content[data-workspace] .tablewrap tbody td:nth-child(5)::before { content: '注册时间'; }
  html body .feok-nav-content[data-workspace] .tablewrap tbody td:nth-child(6)::before { content: '到期时间'; }
  html body .feok-nav-content[data-workspace] .tablewrap tbody td:nth-child(7)::before { content: '操作'; }
  html body .feok-nav-content[data-workspace] .tablewrap tbody td[colspan] { display: block !important; }

  /* ── 弹窗与浮层：贴边不溢出 ── */
  html body .feok-nav-content[data-workspace] .modal { padding: 12px !important; }
  html body .feok-nav-content[data-workspace] .modal :is(.box, .modal-card) {
    width: 100% !important;
    max-width: 100% !important;
    max-height: 88dvh !important;
    overflow: auto !important;
    border-radius: 18px !important;
  }
  html body .feok-nav-content[data-workspace] #toast {
    left: 50% !important;
    transform: translateX(-50%) !important;
    max-width: calc(100vw - 32px) !important;
  }

  /* Z.64：桌面 / iPad 工作区专用元素在手机上一律不显示，
     手机端保持 Z.62 那套（固定顶栏 + 大标题 + 单列大卡 + 行卡）。 */
  html body .feok-nav-content[data-workspace] .ws-page-actions,
  html body .feok-nav-content[data-workspace] .td-filter-select,
  html body .feok-nav-content[data-workspace] .td-count { display: none !important; }
}
`;
