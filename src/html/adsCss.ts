/**
 * Z.104 · 广告推广位形态层（深色工作台内嵌，作用域 .ads-page 不污染全站）
 *
 * 形态参考站长给的 NodeLoc 论坛「新广告推广位」：紧凑的贴列表密度、
 * 左侧方形 logo、标题下一行小字文案、右侧「广告推广」标签与访问按钮。
 * 只管这一个页面，浅色/深色令牌沿用现有 --ink / --line / --muted。
 */
export const adsCss = `
.ads-page .ads-hero{display:flex;gap:16px;align-items:center;justify-content:space-between;
  flex-wrap:wrap;padding:16px 18px;border:1px solid var(--line,#22304a);border-radius:14px;
  background:linear-gradient(110deg,rgba(131,181,255,.10),rgba(131,181,255,.02));margin:16px 0 18px}
.ads-page .ads-hero h3{margin:0 0 4px;font-size:17px;color:var(--ink,#e8eefb)}
.ads-page .ads-hero p{margin:0;font-size:12.5px;line-height:1.7;color:var(--muted,#a5b2c9)}
.ads-page .ads-price{font-size:13px;color:var(--muted,#a5b2c9);white-space:nowrap}
.ads-page .ads-price b{font-size:20px;color:#a9cbff}
.ads-page .ads-head{display:flex;align-items:center;justify-content:space-between;gap:10px;
  margin:22px 0 10px;font-size:13px;font-weight:700;color:var(--ink,#e8eefb);letter-spacing:.03em}
.ads-page .ads-head .ads-count{font-size:11px;font-weight:500;color:var(--faint,#8a9ab8)}
.ads-page .ads-list{border:1px solid var(--line,#22304a);border-radius:14px;overflow:hidden;
  background:rgba(255,255,255,.015)}
.ads-page .ads-row{display:flex;gap:12px;align-items:center;padding:11px 14px;
  border-top:1px solid var(--line,#22304a);text-decoration:none;color:inherit}
.ads-page .ads-row:first-child{border-top:0}
.ads-page .ads-row:hover{background:rgba(131,181,255,.06)}
.ads-page .ads-logo{width:38px;height:38px;flex:none;border-radius:9px;object-fit:cover;
  background:rgba(131,181,255,.08);border:1px solid var(--line,#22304a)}
.ads-page .ads-main{min-width:0;flex:1}
.ads-page .ads-title{font-size:13.5px;font-weight:600;color:var(--ink,#e8eefb);
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ads-page .ads-copy{font-size:11.5px;color:var(--muted,#a5b2c9);margin-top:3px;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ads-page .ads-tag{flex:none;font-size:10px;color:#f2c14e;border:1px solid rgba(242,193,78,.45);
  border-radius:999px;padding:2px 8px;white-space:nowrap}
.ads-page .ads-go{flex:none;font-size:11px;color:#a9cbff;border:1px solid rgba(131,181,255,.4);
  border-radius:999px;padding:5px 11px;white-space:nowrap}
.ads-page .ads-empty{padding:28px 14px;text-align:center;color:var(--muted,#a5b2c9);font-size:12.5px}
.ads-page .ads-form{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:16px;
  border:1px solid var(--line,#22304a);border-radius:14px;margin-top:12px}
.ads-page .ads-field{display:flex;flex-direction:column;gap:6px;font-size:11.5px;color:var(--muted,#a5b2c9)}
.ads-page .ads-field input{width:100%;box-sizing:border-box;padding:9px 11px;border-radius:9px;
  border:1px solid var(--line-strong,#324563);background:var(--bg,#080b14);color:var(--ink,#e8eefb);
  font-size:12.5px;font-family:inherit}
.ads-page .ads-field.ads-wide{grid-column:1/-1}
.ads-page .ads-preview{display:flex;gap:10px;align-items:center;justify-content:flex-end;grid-column:1/-1}
.ads-page .ads-preview img{width:34px;height:34px;border-radius:8px;object-fit:cover}
.ads-page .ads-actions{grid-column:1/-1;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.ads-page .ads-hint{grid-column:1/-1;font-size:11.5px;color:var(--faint,#8a9ab8);line-height:1.7}
.ads-page .ads-btn{border:1px solid rgba(131,181,255,.4);background:rgba(131,181,255,.10);
  color:#cfe0ff;border-radius:999px;padding:8px 15px;font-size:12px;font-weight:700;cursor:pointer;
  font-family:inherit}
.ads-page .ads-btn.ghost{background:transparent;border-color:var(--line-strong,#324563);color:var(--muted,#a5b2c9)}
.ads-page .ads-btn:disabled{opacity:.55;cursor:wait}
.ads-page .ads-mine-row{display:flex;gap:10px;align-items:center;padding:11px 14px;
  border-top:1px solid var(--line,#22304a);flex-wrap:wrap}
.ads-page .ads-mine-row:first-child{border-top:0}
.ads-page .ads-state{font-size:10.5px;border-radius:999px;padding:2px 8px;white-space:nowrap}
.ads-page .ads-state.active{color:#8ee0b0;border:1px solid rgba(142,224,176,.4)}
.ads-page .ads-state.expired{color:#f2c14e;border:1px solid rgba(242,193,78,.45)}
.ads-page .ads-state.off{color:var(--muted,#a5b2c9);border:1px solid var(--line-strong,#324563)}
/* Z.108 · Logo 上传区：高特异性收口，绝不被真源/皮肤层隐藏。
   站长实机反馈「哪里是 logo 了」——旧缓存下 ads-wide 三行被吃掉，
   这里用 html body + 完整类名链钉死 display 与整行跨度。 */
html body .ads-page .ads-form .ads-field.ads-wide{display:flex;grid-column:1/-1}
html body .ads-page .ads-form .ads-field.ads-logo-field{display:flex;flex-direction:column;gap:10px;
  grid-column:1/-1;padding:14px;border:1px dashed var(--line-strong,#324563);border-radius:12px;
  background:rgba(131,181,255,.045)}
.ads-page .ads-logo-label{display:flex;align-items:center;gap:8px;flex-wrap:wrap;
  font-size:12.5px;font-weight:700;color:var(--ink,#e8eefb)}
.ads-page .ads-logo-label em{font-style:normal;font-weight:400;font-size:11px;color:var(--faint,#8a9ab8)}
.ads-page .ads-req{font-size:10px;font-weight:700;color:#f2c14e;border:1px solid rgba(242,193,78,.45);
  border-radius:999px;padding:2px 7px}
.ads-page .ads-logo-row{display:flex;gap:14px;align-items:center;flex-wrap:wrap}
.ads-page .ads-logo-preview{width:64px;height:64px;flex:none;border-radius:12px;object-fit:cover;
  border:1px solid var(--line-strong,#324563);background:rgba(131,181,255,.08);
  display:flex;align-items:center;justify-content:center;overflow:hidden}
.ads-page .ads-logo-preview img{width:100%;height:100%;object-fit:cover}
.ads-page .ads-logo-ph{font-size:10px;letter-spacing:.08em;color:var(--faint,#8a9ab8)}
.ads-page .ads-logo-pick{display:flex;gap:10px;align-items:center;flex-wrap:wrap;min-width:0}
.ads-page .ads-file-label{display:inline-flex;align-items:center;cursor:pointer;white-space:nowrap}
.ads-page .ads-file{position:absolute;width:1px;height:1px;opacity:0;overflow:hidden;pointer-events:none}
.ads-page .ads-logo-name{font-size:11px;color:var(--faint,#8a9ab8);overflow:hidden;
  text-overflow:ellipsis;white-space:nowrap;max-width:220px}
.ads-page .ads-logo-url{display:flex;flex-direction:column;gap:6px;font-size:11px;color:var(--muted,#a5b2c9)}
.ads-page .ads-logo-url input{width:100%;box-sizing:border-box;padding:9px 11px;border-radius:9px;
  border:1px solid var(--line-strong,#324563);background:var(--bg,#080b14);color:var(--ink,#e8eefb);
  font-size:12.5px;font-family:inherit}
.ads-page .ads-logo-warn{font-size:11.5px;color:#f2c14e;line-height:1.6}
@media (max-width:640px){
  .ads-page .ads-logo-preview{width:54px;height:54px}
}
@media (max-width:640px){
  .ads-page .ads-form{grid-template-columns:1fr}
  .ads-page .ads-hero{padding:14px}
  .ads-page .ads-tag,.ads-page .ads-go{font-size:10px}
}

/* Z.104 · 首页「新广告推广位」卡（追加层，作用域 .feok-stage #noxc-ad-slot） */
.feok-stage #noxc-ad-slot{max-width:calc(1112px + 2 * var(--gutter));margin-inline:auto;
  padding-inline:var(--gutter);padding-block:10px 22px}
.feok-stage #noxc-ad-slot .nas-head{display:flex;align-items:center;justify-content:space-between;
  gap:10px;font-size:.9rem;font-family:var(--geist-mono),ui-monospace,monospace;
  color:var(--accent);padding-block:8px}
.feok-stage #noxc-ad-slot .nas-price{font-size:.8rem;opacity:.85}
.feok-stage #noxc-ad-slot .nas-row{display:flex;gap:10px;align-items:center;
  padding:9px 12px;border:1px solid var(--line-strong,#324563);border-radius:10px;
  margin-top:6px;background:rgba(255,255,255,.02);text-decoration:none;color:inherit}
.feok-stage #noxc-ad-slot .nas-row:hover{border-color:var(--accent,#83b5ff)}
.feok-stage #noxc-ad-slot .nas-logo{width:30px;height:30px;flex:none;border-radius:7px;
  background-size:cover;background-position:center;background-color:rgba(131,181,255,.10)}
.feok-stage #noxc-ad-slot .nas-main{min-width:0;flex:1;display:flex;flex-direction:column;gap:2px}
.feok-stage #noxc-ad-slot .nas-title{font-size:.83rem;font-weight:600;color:var(--ink,#e8eefb);
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.feok-stage #noxc-ad-slot .nas-copy{font-size:.72rem;color:var(--muted,#a5b2c9);
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.feok-stage #noxc-ad-slot .nas-tag{flex:none;font-size:.65rem;color:#f2c14e;
  border:1px solid rgba(242,193,78,.45);border-radius:999px;padding:2px 7px}
.feok-stage #noxc-ad-slot .nas-empty{padding:14px;text-align:center;font-size:.8rem;
  color:var(--muted,#a5b2c9)}
.feok-stage #noxc-ad-slot .nas-cta{display:inline-block;margin-top:10px;font-size:.78rem;
  color:var(--accent,#83b5ff);text-decoration:none}
`;
