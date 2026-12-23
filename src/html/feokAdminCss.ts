/**
 * feok.uk 管理后台真源样式（Z.68 · 1:1 照抄镜像，不凭感觉重写）
 *
 * 来源：站长提供的 sites-mirror.zip → feok.uk/_next/static/chunks/
 * 0y_dx6kbukziw.css，逐字落在 scripts/fixtures/feok-front/admin.css。
 * feokAdminSourceCss 是原文逐字副本（回归做 includes 比对）；
 * feokAdminScopedCss 由 gen-feok-admin.py 确定性加 `.feok-admin-stage`
 * 作用域前缀，再接上 admin-wiring.css 的本站接线层。
 *
 * 作用域与首页 .feok-stage / 导航 .feok-nav-layer 完全隔离，
 * 删掉 main.tsx 的 noxc-feok-admin-css 注入段即可整体回滚。
 */
export const feokAdminSourceCss = String.raw`.doc-section{border-top:1px solid rgb(var(--y-line));flex-direction:column;gap:14px;padding:32px 0;line-height:26px;display:flex}.doc-h2{letter-spacing:-.02em;color:rgb(var(--y-text));align-items:baseline;gap:14px;margin:0;font-size:24px;font-weight:700;line-height:32px;display:flex}.doc-h2 span{color:rgb(var(--y-mint-text));font-family:Geist Mono,ui-monospace,monospace;font-size:14px;font-weight:500}.doc-p{color:rgb(var(--y-muted));margin:0}.doc-list{color:rgb(var(--y-muted));flex-direction:column;gap:8px;margin:0;padding-left:20px;display:flex}.doc-list li::marker{color:rgb(var(--y-mint-text))}.doc-link{color:rgb(var(--y-mint-text));text-decoration:underline;-webkit-text-decoration-color:rgb(var(--y-mint-text) / .4);text-decoration-color:rgb(var(--y-mint-text) / .4);text-underline-offset:3px}.doc-link:hover{color:rgb(var(--y-mint-hover))}.input-error,.input-error:focus,.select-error,.select-error:focus,.textarea-error,.textarea-error:focus{border-color:rgb(var(--y-danger) / .8);outline-color:rgb(var(--y-danger) / .4)}.partner-msg-collapsed{max-height:9rem;overflow:hidden;-webkit-mask-image:linear-gradient(#000 60%,#0000);mask-image:linear-gradient(#000 60%,#0000)}.docs-body{counter-reset:docs-h2;font-size:15px;line-height:26px}.docs-body h1{letter-spacing:-.015em;color:rgb(var(--y-text));margin:32px 0 0;scroll-margin-top:96px;font-size:22px;font-weight:700;line-height:30px}.docs-body h2{counter-increment:docs-h2;letter-spacing:-.02em;color:rgb(var(--y-text));align-items:center;gap:12px;margin:40px 0 0;scroll-margin-top:96px;font-size:26px;font-weight:700;line-height:32px;display:flex}.docs-body h2:before{content:counter(docs-h2);background:rgb(var(--y-mint));width:28px;height:28px;color:rgb(var(--y-on-mint));border-radius:999px;flex-shrink:0;justify-content:center;align-items:center;font-family:Geist Mono,ui-monospace,monospace;font-size:14px;font-weight:500;display:inline-flex}.docs-body h3{letter-spacing:-.01em;color:rgb(var(--y-text));margin:28px 0 0;scroll-margin-top:96px;font-size:19px;font-weight:600;line-height:26px}.docs-body p,.docs-body ul,.docs-body ol{margin:16px 0 0}.docs-body li{margin-top:6px}.docs-body ul>li::marker{color:rgb(var(--y-mint))}.docs-body ol>li::marker{color:rgb(var(--y-mint-text));font-family:Geist Mono,ui-monospace,monospace}.docs-body a{color:rgb(var(--y-mint-text))}.docs-body hr{border-color:rgb(var(--y-line));margin:32px 0}.docs-body code{font-size:.875em}.docs-body code:before,.docs-body code:after{content:none}.docs-body .docs-pre{margin:20px 0 0;position:relative}.docs-body .docs-pre pre{border:1px solid rgb(var(--y-line));background:rgb(var(--y-bg));border-radius:12px;margin:0;padding:14px 72px 14px 16px;font-size:14px;line-height:22px;overflow-x:auto}.docs-body .docs-copy{cursor:pointer;border:1px solid rgb(var(--y-line-strong));min-height:30px;color:rgb(var(--y-muted));background:0 0;border-radius:6px;padding:4px 10px;font-family:Geist Mono,ui-monospace,monospace;font-size:12px;font-weight:500;line-height:16px;transition:background-color .15s,color .15s;position:absolute;top:10px;right:10px}.docs-body .docs-copy:hover{background:rgb(var(--y-surface-2));color:rgb(var(--y-text))}.docs-body .docs-copy.is-copied{color:rgb(var(--y-mint-text));border-color:rgb(var(--y-mint) / .5)}.docs-body .docs-table-card{border:1px solid rgb(var(--y-line));background:rgb(var(--y-surface));border-radius:12px;margin:20px 0 0;overflow:hidden}.docs-body .docs-table-head{border-bottom:1px solid rgb(var(--y-line));justify-content:flex-end;align-items:center;min-height:46px;padding:8px;display:flex;position:relative}.docs-body .docs-table-head .docs-copy{position:static}.docs-body .docs-table-scroll{overflow-x:auto}.docs-body .docs-table-card table{border-collapse:collapse;width:100%;margin:0;font-family:Geist Mono,ui-monospace,monospace;font-size:14px;line-height:20px}.docs-body .docs-table-card thead th{text-align:left;text-transform:uppercase;letter-spacing:.06em;color:rgb(var(--y-faint));white-space:nowrap;border:0;padding:12px 16px;font-size:12px;font-weight:500}.docs-body .docs-table-card tbody td{border:0;border-top:1px solid rgb(var(--y-line));color:rgb(var(--y-text));padding:12px 16px}.docs-body .docs-table-card tbody td:first-child{color:rgb(var(--y-mint-text))}.docs-body .docs-table-card thead{border:0}.docs-body blockquote{border:1px solid;border-radius:12px;margin:20px 0 0;padding:14px 16px;font-style:normal;font-weight:400}.docs-body blockquote.docs-quote-info{background:rgb(var(--y-mint) / .07);border-color:rgb(var(--y-mint) / .3)}.docs-body blockquote.docs-quote-warn{background:rgb(var(--y-warn) / .08);border-color:rgb(var(--y-warn) / .35)}.docs-body blockquote p{color:rgb(var(--y-text));margin:0}.docs-body blockquote p:before,.docs-body blockquote p:after{content:none}.docs-body blockquote p+p{margin-top:8px}.docs-pn{border:1px solid rgb(var(--y-line));border-radius:12px;flex:240px;padding:16px 20px;transition:border-color .15s}.docs-pn:hover{border-color:rgb(var(--y-line-strong))}.whois-row{gap:.25rem;padding:.875rem 1.25rem;display:grid}@media (min-width:640px){.whois-row{grid-template-columns:11rem 1fr;align-items:center;gap:1rem}}.docs-search-input{outline:none;transition:border-color .15s}.docs-search-input:focus{border-color:rgb(var(--y-mint) / .7)}.docs-search-input::-webkit-search-cancel-button{display:none}.docs-side-link{color:rgb(var(--y-muted));border-radius:8px;padding:6px 12px;transition:color .15s,background-color .15s;display:block;position:relative}.docs-side-link:hover,.docs-side-link.is-active{color:rgb(var(--y-text));background:rgb(var(--y-surface))}.docs-side-link.is-active:before{content:"";background:rgb(var(--y-mint));border-radius:2px;width:2px;position:absolute;top:6px;bottom:6px;left:0}.y-field-error{color:rgb(var(--y-danger-text));margin:0;font-size:.8125rem;line-height:1.25rem}.input-error,.input-error:focus,.textarea-error,.textarea-error:focus{border-color:rgb(var(--y-danger) / .8);outline-color:rgb(var(--y-danger) / .4)}.partner-choice:focus-within{outline:2px solid rgb(var(--y-mint) / .6);outline-offset:2px}.partner-choice-error:not(.is-active){border-color:rgb(var(--y-danger) / .5)}.partner-hp{width:1px;height:1px;position:absolute;top:auto;left:-10000px;overflow:hidden}.sponsor-monogram{background:rgb(var(--y-mint) / .08);border-color:rgb(var(--y-mint) / .3)}
:root{--lightningcss-light: ;--lightningcss-dark:initial;color-scheme:dark;--bg:#080b14;--surface:#0e1423;--raised:#141d30;--line:#22304a;--line-strong:#324563;--ink:#e8eefb;--muted:#a5b2c9;--faint:#8a9ab8;--accent:#83b5ff;--button:#83b5ff;--button-hover:#a9cbff;--on-button:#071b39;--positive:#a5e9dd;--danger:#ffafb2;--radius:16px;--gutter:clamp(20px, 4vw, 40px)}:root[data-theme=light]{--lightningcss-light:initial;--lightningcss-dark: ;color-scheme:light;--bg:#f7f9fd;--surface:#fff;--raised:#eef3fb;--line:#d9e2f0;--line-strong:#bdcbe1;--ink:#131e32;--muted:#445778;--faint:#576b8f;--accent:#205dad;--button:#245eb2;--button-hover:#194886;--on-button:#fff;--positive:#17695c;--danger:#96363a}*,:before,:after{box-sizing:border-box}html{width:100%;max-width:100%}body{background:var(--bg);width:100%;min-height:100vh;color:var(--ink);font:400 15px/1.6 var(--geist), system-ui, sans-serif;flex-direction:column;margin:0;display:flex;overflow-x:clip}main{flex:1;width:100%;min-width:0}.site-content{flex-direction:column;flex:1;min-width:0;display:flex}.site-footer{width:100%}h1,h2,h3,p,ul,figure{margin:0}h1,h2,h3{letter-spacing:-.035em;line-height:1.22}a{color:var(--accent);text-decoration:none}a:hover{text-underline-offset:3px;text-decoration:underline}button,input,textarea{font:inherit;color:inherit}button{cursor:pointer}button:disabled,input:disabled{cursor:default;opacity:.65}:focus-visible{outline:2px solid var(--accent);outline-offset:3px}[hidden]{display:none!important}.container{width:100%;max-width:calc(1112px + 2 * var(--gutter));padding-inline:var(--gutter);margin-inline:auto}.mono{font-family:var(--geist-mono), ui-monospace, monospace}.break-word{overflow-wrap:anywhere}.muted{color:var(--muted)}.accent{color:var(--accent)}.positive{color:var(--positive)}.fine-print{color:var(--muted);font-size:.86rem}.full-width{width:100%}.footer-inner{justify-content:space-between;align-items:center;gap:22px;display:flex}.brand{min-width:0;color:var(--ink);letter-spacing:-.04em;white-space:nowrap;align-items:center;gap:8px;font-weight:800;display:inline-flex}.brand span{text-overflow:ellipsis;overflow:hidden}.brand img{border-radius:8px}.footer-inner nav{align-items:center;gap:19px;display:flex}.footer-inner a:not(.brand),.docs-link{color:var(--muted);align-items:center;gap:5px;font-weight:600;display:inline-flex}.footer-inner a:hover,.docs-link:hover{color:var(--ink)}.icon-button{min-width:36px;min-height:40px;color:var(--muted);background:0 0;border:0;border-radius:9px;justify-content:center;align-items:center;gap:4px;display:inline-flex}.icon-button:hover{background:var(--raised);color:var(--ink)}.skip-link{top:0;left:var(--gutter);z-index:55;background:var(--surface);padding:8px 12px;position:fixed;transform:translateY(-150%)}.skip-link:focus{transform:translateY(6px)}.site-footer{border-top:1px solid var(--line);color:var(--muted);margin-top:32px}.footer-inner{flex-wrap:wrap;min-height:90px;padding-block:16px}.button{border:1px solid #0000;border-radius:10px;justify-content:center;align-items:center;gap:7px;min-height:42px;padding:8px 15px;font-size:.89rem;font-weight:600;text-decoration:none;display:inline-flex}.button:hover{text-decoration:none}.button-primary{background:var(--button);color:var(--on-button)}.button-primary:hover:not(:disabled){background:var(--button-hover)}.button-quiet{border-color:var(--line-strong);background:var(--surface);color:var(--ink)}.button-quiet:hover:not(:disabled){background:var(--raised)}.button-danger{border-color:var(--line-strong);background:var(--surface);color:var(--danger)}.text-button{color:var(--accent);text-underline-offset:3px;background:0 0;border:0;padding:0;font-weight:600;text-decoration:underline}.panel{border:1px solid var(--line);border-radius:var(--radius);background:var(--surface);padding:clamp(16px,3vw,28px)}.form-stack{gap:12px;display:grid}.form-stack label{color:var(--ink);font-weight:600}.form-stack label:not([for]){gap:6px;display:grid}.form-stack input,.form-stack .choice-select,.form-stack textarea,.field{border:1px solid var(--line-strong);background:var(--bg);border-radius:9px;width:100%;min-width:0;min-height:43px;padding:8px 11px;font-weight:400}.form-stack input[type=checkbox]{width:18px;min-height:unset;accent-color:var(--accent)}.feedback{border:1px solid var(--line-strong);background:var(--surface);overflow-wrap:anywhere;border-radius:10px;padding:11px 14px}.error{color:var(--danger)}.stack{grid-template-columns:minmax(0,1fr);gap:16px;display:grid}.row{flex-wrap:wrap;align-items:center;gap:10px;display:flex}.home-hero{background:radial-gradient(ellipse at 83% 4%, color-mix(in srgb, var(--accent) 8%, transparent), transparent 62%)}.hero-grid{grid-template-columns:minmax(0,1.02fr) minmax(0,1fr);align-items:center;gap:clamp(30px,4.5vw,64px);padding-block:clamp(56px,6vw,88px) 56px;display:grid}.kicker{color:var(--accent);align-items:center;gap:8px;font-size:.9rem;font-weight:600;display:flex}.hero-copy h1{letter-spacing:-.06em;margin-top:23px;font-size:clamp(2.6rem,5vw,4.55rem);font-weight:800;line-height:1.11}.hero-copy h1:lang(zh){letter-spacing:-.042em;font-size:clamp(2.2rem,4.65vw,4.2rem);line-height:1.23}.hero-copy h1 em{color:var(--accent);font-style:normal}.intro{max-width:34rem;color:var(--muted);margin-top:23px;font-size:1.02rem}.domain-search{gap:10px;margin-top:29px}.search-frame{border:1px solid var(--line-strong);background:var(--surface);border-radius:15px;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:stretch;min-height:62px;padding:6px;display:grid}.search-frame:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb, var(--accent) 15%, transparent)}.search-frame input,.search-frame .choice-select{font-family:var(--geist-mono), monospace;background:0 0;border:0;border-radius:0}.search-frame input{min-width:0;padding-inline:0 6px;font-size:1rem}.search-frame input:focus{outline:none}.search-frame input::placeholder{color:var(--faint)}.search-frame .choice-select{border-left:1px solid var(--line);max-width:clamp(102px,13vw,145px);padding-right:6px;font-size:.81rem}.search-frame option{background:var(--surface)}.search-frame .button{white-space:nowrap}.search-icon{color:var(--faint);align-self:center;margin-inline:10px}.examples{color:var(--muted);flex-wrap:wrap;align-items:center;gap:6px;font-size:.8rem;display:flex}.examples button{border:1px solid var(--line);min-height:34px;font:.75rem var(--geist-mono), monospace;background:0 0;border-radius:7px;align-items:center;gap:4px;padding-inline:8px;display:inline-flex}.examples button:hover:not(:disabled){border-color:var(--accent);color:var(--accent)}.docs-link{min-height:44px;margin-top:15px;font-size:.9rem}.search-result{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;display:flex}.hero-visual{isolation:isolate;aspect-ratio:1.2;border:1px solid var(--line-strong);background:#0a1519;border-radius:24px;width:100%;min-width:0;min-height:390px;position:relative;overflow:hidden}.hero-visual img{-o-object-fit:cover;object-fit:cover;-o-object-position:58% 75%;object-position:58% 75%}.hero-visual figcaption{z-index:1;padding:clamp(24px,4vw,49px);color:#bed0d2;padding-top:clamp(52px,8vw,108px);font-size:.82rem;position:relative}.hero-visual button{color:#f2fffc;max-width:100%;min-height:58px;font:clamp(.8rem, 1.6vw, 1.2rem) var(--geist-mono), monospace;text-align:left;background:#102225ed;border:1px solid #4d7774;border-radius:12px;justify-content:flex-start;align-items:center;gap:12px;margin-block:9px;padding:8px 15px;display:inline-flex}.hero-visual button span{overflow-wrap:anywhere;min-width:0}.hero-visual button svg{flex:none}.hero-visual button:hover:not(:disabled){border-color:#a5e9dd}.hero-visual em,.hero-visual button svg:first-child{color:#a5e9dd;font-style:normal}.capabilities{border-block:1px solid var(--line);background:color-mix(in srgb, var(--surface) 65%, var(--bg))}.capabilities ul{color:var(--muted);flex-wrap:wrap;gap:10px 27px;padding-block:21px;list-style:none;display:flex}.capabilities b{font-family:var(--geist-mono), monospace;color:var(--ink);font-weight:400}.home-features{padding-block:70px 45px}.home-features h2,.page-title h1{font-size:clamp(1.9rem,4vw,3.1rem)}.feature-grid,.stat-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:22px;display:grid}.feature{gap:8px;display:grid}.feature svg{color:var(--accent)}.feature p{color:var(--muted)}.account-shell{grid-template-columns:minmax(0,1fr);place-items:center;min-height:calc(100svh - 190px);padding-block:clamp(32px,8vw,100px);display:grid}.account-card{text-align:center;grid-template-columns:minmax(0,1fr);gap:17px;width:min(100%,440px);padding:clamp(22px,5vw,36px);display:grid}.account-card form{text-align:start}.account-card>svg{box-sizing:content-box;background:var(--raised);border-radius:16px;justify-self:center;padding:13px}.account-card h1{overflow-wrap:anywhere;font-size:clamp(1.65rem,4vw,2.2rem)}@media (max-width:925px){.hero-grid{grid-template-columns:minmax(0,1fr);gap:28px;padding-block:48px 36px}.hero-visual{aspect-ratio:auto;min-height:285px;max-height:365px}.hero-visual figcaption{padding-top:50px}}@media (max-width:550px){.hero-grid{padding-top:38px}.hero-visual{border-radius:17px;min-height:240px}.search-frame{grid-template-columns:auto minmax(0,1fr) auto}.search-frame .button{grid-column:1/-1;margin-top:4px}.capabilities ul{gap:7px 16px}.feature-grid{grid-template-columns:1fr}.home-features{padding-block:45px 30px}}.workspace-page{grid-template-columns:minmax(0,1fr);gap:22px;padding-block:28px 55px;display:grid}.page-title,.section-heading{flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;min-width:0;display:flex}.page-title h1{overflow-wrap:anywhere}.page-title p,.section-heading p{margin-top:5px}.stat-grid{margin-top:0}.stat{gap:7px;display:grid}.stat span,.stat small{color:var(--muted)}.stat strong{font-size:2rem;font-family:var(--geist-mono), monospace}.stat small{font-size:1rem}.recent-domain{border-top:1px solid var(--line);justify-content:space-between;align-items:center;gap:10px;padding-block:11px 3px;display:flex}.empty-state{place-items:center;gap:14px;padding-block:38px;display:grid}.domain-workbench{grid-template-columns:minmax(195px,.9fr) minmax(0,2.6fr);align-items:start;gap:18px;min-width:0;display:grid}.domain-sidebar{padding:12px}.domain-filter{display:block;position:relative}.domain-filter svg{color:var(--faint);position:absolute;top:13px;left:10px}.domain-filter .field{padding-left:34px}.domain-list{gap:4px;margin-top:12px;display:grid}.domain-list a{color:var(--ink);border:1px solid #0000;border-radius:8px;justify-content:space-between;align-items:center;gap:4px;padding:8px 9px;font-size:.85rem;display:flex}.domain-list a:hover,.domain-list a[aria-current]{background:var(--raised);border-color:var(--line);text-decoration:none}.status{white-space:nowrap;align-items:center;gap:5px;font-size:.76rem;font-weight:600;display:inline-flex}.status:before{content:"";background:currentColor;border-radius:50%;width:6px;height:6px}.domain-detail{min-width:0}.domain-summary h2{font-size:clamp(1.18rem,3vw,1.65rem)}.domain-meta{color:var(--muted);font-size:.89rem}.domain-meta b{color:var(--ink);margin-inline:3px 9px}.legacy-link{align-items:center;gap:5px;width:fit-content;display:inline-flex}.record-table{overflow:auto}.record-table table{table-layout:fixed;border-collapse:collapse;text-align:left;width:100%;min-width:555px}.record-table th,.record-table td{border-bottom:1px solid var(--line);vertical-align:middle;padding:10px 8px}.record-table th{color:var(--muted);font-size:.83rem;font-weight:600}.record-table th:first-child{width:20%}.record-table th:nth-child(3){width:12%}.record-table th:nth-child(4),.record-table th:nth-child(5){width:16%}.record-table td{font-size:.85rem}.record-type{border:1px solid var(--line-strong);background:var(--raised);color:var(--accent);border-radius:5px;margin-right:6px;padding:1px 5px;display:inline-block}.record-filter{max-width:300px}.record-form{border:1px solid var(--line-strong);background:var(--raised);border-radius:12px;padding:14px}.record-fields{grid-template-columns:minmax(84px,.7fr) minmax(100px,1.35fr) repeat(2,minmax(72px,.7fr));gap:10px;display:grid}.sync-button{justify-self:start}.ds-record{background:var(--bg);border-radius:8px;padding:9px 10px}@media (max-width:1023px){.mobile-brand span{text-overflow:ellipsis;overflow:hidden}.mobile-sheet .icon-button{min-width:44px;min-height:44px}}@media (max-width:800px){.domain-workbench{grid-template-columns:minmax(0,1fr)}.domain-list{max-height:220px;overflow:auto}}@media (max-width:550px){.record-fields{grid-template-columns:repeat(2,minmax(0,1fr))}.workspace-page{gap:16px;padding-block:22px 28px}.page-title h1{font-size:1.55rem}.stat-grid{gap:7px}.stat{border-radius:12px;align-content:space-between;padding:14px 9px;font-size:.8rem}.stat strong{overflow-wrap:anywhere;font-size:1.3rem;line-height:1.3}.stat small{font-size:.76rem}.footer-inner nav{flex-wrap:wrap;gap:10px 16px}.record-filter{max-width:none}.domain-list{max-height:150px}.field,.form-stack input,.form-stack .choice-select{font-size:16px}}@media (max-width:680px){.record-table table,.record-table tbody{min-width:0;display:block}.record-table thead{clip-path:inset(50%);width:1px;height:1px;position:absolute;overflow:hidden}.record-table tr{border-top:1px solid var(--line);grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:7px 10px;padding-block:14px 4px;display:grid}.record-table td{border:0;padding:0}.record-table td:nth-child(2){grid-column:1/-1}.record-table td:nth-child(3){color:var(--muted);font-size:.78rem}.record-table td:nth-child(3):before{content:"TTL "}.record-table td:nth-child(4){grid-area:1/2;justify-self:end;max-width:34vw}.record-table td:last-child .text-button{min-height:44px}}.view-loader,.view-empty{text-align:center;color:var(--muted);flex-direction:column;justify-content:center;align-items:center;gap:10px;padding:clamp(36px,6vw,72px) 22px;font-size:14px;display:flex}.view-loader svg{color:var(--accent)}.view-empty>div:first-child{color:var(--accent);background:var(--raised);border-radius:16px;padding:14px}.view-empty h3{color:var(--ink);font-size:18px}.view-empty p{max-width:31rem}.view-empty .btn{margin-top:8px}.view-heading{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px;display:flex}.view-heading>div{min-width:0}.view-heading h1{overflow-wrap:anywhere;margin-block:4px;font-size:clamp(24px,2.7vw,32px);font-weight:650}.view-description{color:var(--muted);max-width:45rem;font-size:14px}.view-actions{flex-wrap:wrap;align-items:center;gap:8px;display:flex}.view-toast{z-index:100;bottom:max(26px, env(safe-area-inset-bottom));overflow-wrap:anywhere;text-align:center;border:1px solid var(--line-strong);background:var(--raised);width:max-content;max-width:min(90vw,480px);color:var(--ink);border-radius:14px;padding:12px 18px;position:fixed;left:50%;transform:translate(-50%);box-shadow:0 6px 28px #04091833}.view-toast[data-tone=error]{color:var(--danger)}.portal{color:var(--ink);background:0 0;min-width:0}.portal .workspace-page :is(.y-page,.y-page-wide){padding:0}.portal :is(.y-page,.y-page-wide){gap:24px;min-width:0}.portal .y-page>*,.portal .y-page-wide>*{min-width:0}.portal :is(.y-panel,.y-tile,.y-link-tile){border-radius:16px}.portal :is(.btn,.input,.select,.textarea){border-radius:10px}.portal .btn-circle{border-radius:50%}.portal a.btn:hover,.portal a.y-link-tile:hover,.mobile-brand:hover{text-decoration:none}.portal .btn{height:auto;min-height:42px}.portal .btn-sm{min-height:35px}.portal .btn-xs{min-height:28px}.portal .modal-box{border-radius:18px;max-height:88dvh}.portal .modal{z-index:60}.docs-frame{grid-template-columns:218px minmax(0,1fr);align-items:start;gap:26px;display:grid}.docs-frame>aside{scrollbar-width:thin;scrollbar-color:var(--line-strong) transparent;max-height:calc(100dvh - 40px);padding:4px 12px 8px 0;position:sticky;top:20px;overflow:auto}.admin-content{min-width:0;max-width:1240px;padding:0 var(--gutter);margin-inline:auto}.admin-content .y-page{padding-inline:0}.admin-content .view-heading .y-eyebrow{display:none}.admin-grid,.admin-metrics{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;display:grid}.admin-grid .y-link-tile{align-items:center;min-width:0;display:flex}.admin-grid .y-link-tile:hover{border-color:var(--accent)}.admin-grid .y-icon-tile{background:var(--raised);color:var(--accent);border-radius:12px}.metric-card{border:1px solid var(--line);background:var(--surface);border-radius:16px;align-content:start;gap:7px;min-width:0;padding:clamp(15px,2.1vw,25px);display:grid}.metric-card .y-label{color:var(--muted);font-size:14px;font-weight:500}.metric-card svg{color:var(--accent)}.metric-card:nth-child(2) svg{color:var(--positive)}.metric-card:nth-child(3) svg{color:#cf9a5a}.metric-card>p{overflow-wrap:anywhere}.docs-frame>aside{gap:24px;padding-top:16px;display:grid}.docs-frame>aside>div:first-child{z-index:2}.docs-fold{display:none}@media (prefers-reduced-motion:no-preference){.view-loader svg{animation:.95s linear infinite oauth-spin}.admin-grid .y-link-tile{transition:background .2s,border-color .2s,transform .2s}.admin-grid .y-link-tile:hover{transform:translateY(-2px)}.portal .modal-box{transition:opacity .18s,transform .22s}}@media (max-width:1179px){.admin-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (max-width:1023px){.docs-frame{grid-template-columns:minmax(0,1fr);gap:0}.docs-index{display:none}.docs-frame>aside{gap:12px;max-height:none;padding-right:0;position:relative;top:auto;overflow:visible}.docs-fold{display:block}.docs-fold summary{color:var(--muted);padding-block:7px}.portal[data-path=\/domains] .y-page-wide aside{grid-template-columns:1fr auto;gap:12px;display:grid}.portal[data-path=\/domains] aside>div{grid-column:1/-1;min-width:0}.portal[data-path=\/domains] aside>a.btn{grid-area:1/2;min-height:36px;padding:5px 10px}.portal[data-path=\/domains] aside [role=list]{max-height:160px;overflow:auto}.portal[data-path=\/domains] aside [role=tablist]{display:flex;overflow:auto}.portal[data-path=\/domains] aside .tab{min-width:max-content}}@media (max-width:640px){:root{--gutter:16px}.portal .y-page,.portal .y-page-wide{gap:18px;padding-block:22px}.portal .y-panel-header{padding:15px}.portal .y-page :is(input,textarea,.choice-select){max-width:100%}.portal .view-heading{gap:12px}.portal .view-actions{width:100%}.admin-grid{grid-template-columns:minmax(0,1fr);gap:9px}.admin-grid .y-link-tile{padding:12px}.admin-metrics{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.metric-card{gap:6px}.metric-card>p:nth-child(2){font-size:22px;line-height:1.35}.metric-card:last-child{grid-column:1/-1;grid-template-columns:1fr auto;align-items:center}.metric-card:last-child>p:nth-child(2){grid-area:1/2/3}.metric-card:last-child svg{display:none}.portal .modal{padding:10px}.portal .modal-box{width:100%;padding:18px}}.portal .y-table .y-domain{overflow-wrap:anywhere;min-width:10rem}.portal .y-table th{white-space:nowrap}.order-filters{scrollbar-width:thin;max-width:100%;overflow-x:auto}.order-filters .tabs{width:100%;display:flex}.order-filters .tab{flex:1;min-width:max-content;padding-inline:9px}@media (max-width:760px){.portal table[data-responsive=rows],.portal table[data-responsive=rows] tbody{width:100%;min-width:0;display:block}.portal table[data-responsive=rows] thead{clip-path:inset(50%);width:1px;height:1px;position:absolute;overflow:hidden}.portal table[data-responsive=rows] tbody tr{border-bottom:1px solid var(--line);grid-template-columns:minmax(0,1fr);gap:9px;padding:16px;display:grid}.portal table[data-responsive=rows] tbody tr:last-child{border:none}.portal table[data-responsive=rows] td{white-space:normal;overflow-wrap:anywhere;text-align:start;border:0;grid-template-columns:minmax(0,30%) minmax(0,1fr);align-items:center;gap:10px;width:auto;padding:0;font-size:13px;display:grid}.portal table[data-responsive=rows] td>*{min-width:0;max-width:100%}.portal table[data-responsive=rows] td>.flex{flex-wrap:wrap;justify-content:flex-start}.portal table[data-responsive=rows] td>:nth-child(n+2){grid-column:2}.portal table[data-responsive=rows] td:before{content:attr(data-label);color:var(--muted);align-self:center;font:400 12px/1.55 system-ui,sans-serif}.portal .domain-filters{flex-wrap:wrap;gap:8px;display:flex}.portal .domain-filters button{border-radius:12px;flex:1 0 auto;justify-content:center;align-items:center;gap:7px;min-height:44px;padding:9px;display:flex}.portal .domain-filters button>span:last-child{margin:0;font-size:14px;line-height:1.4}.portal .domain-filters button[aria-pressed=true] .y-label{color:var(--accent)}}.account-shell{isolation:isolate;padding-block:42px;position:relative}.account-shell:before{content:"";z-index:-1;background:radial-gradient(ellipse at 50% 42%, color-mix(in srgb, var(--accent) 13%, transparent), transparent 64%);position:absolute;inset:0}.account-card{border-radius:22px;gap:18px;box-shadow:0 12px 52px #02153b12}.account-card img{border-radius:15px;justify-self:center}.account-card h1{font-size:clamp(24px,3vw,29px);font-weight:650}.account-card h1+p{margin-top:-10px;font-size:14px}.account-card .button-primary{min-height:46px}.account-card .fine-print a{color:var(--muted)}.search-frame .choice-select{width:clamp(112px,14vw,154px);max-width:none;padding-inline:10px 4px}.hero-visual figcaption{padding-top:clamp(35px,7vw,85px)}.hero-visual button{max-width:100%}.dashboard-welcome{align-items:center}.dashboard-welcome h1,.recent-domains h2,.domain-detail h2{font-weight:650}.dashboard-welcome h1{font-size:clamp(25px,3vw,32px)}.dashboard-welcome p{font-size:14px}.stat>span{align-items:center;gap:8px;display:flex}.stat svg{color:var(--accent)}.stat:nth-child(2) svg{color:var(--positive)}.stat:nth-child(3) svg{color:#ad98da}.recent-domains{gap:0;padding-block:6px}.recent-domains h2,.domain-detail h2{font-size:18px}.recent-domains .section-heading{align-items:center;padding-block:14px}.recent-domains .section-heading a{align-items:center;gap:4px;font-size:13px;display:inline-flex}.recent-domain{padding-block:14px}.recent-domain strong{color:var(--ink);flex:1;font-weight:500}.recent-domain:hover{text-decoration:none}.recent-domain:hover strong{color:var(--accent)}.domain-symbol{background:var(--raised);border-radius:11px;flex:none;place-items:center;width:34px;height:34px;display:grid}@media (max-width:550px){.hero-grid{gap:22px;padding-top:30px}.hero-copy h1{margin-top:15px}.hero-copy .intro{margin-top:14px;font-size:15px}.domain-search{margin-top:21px}.hero-visual{min-height:192px}.hero-visual figcaption{padding:22px}.hero-visual button{min-height:45px}.examples{gap:5px}.examples button{padding-inline:6px}.dashboard-welcome{grid-template-columns:minmax(0,1fr) auto;display:grid}.dashboard-welcome p{display:none}.dashboard-welcome .button{min-height:38px;padding:8px 10px;font-size:13px}.stat{padding:15px 10px}.stat>span{gap:10px;display:grid}.stat strong{font-size:1.45rem}.recent-domain strong{font-size:13px}.footer-inner{gap:10px;font-size:13px}}.syncing{color:var(--muted);white-space:nowrap;align-items:center;gap:5px;display:inline-flex}.spin{animation:1s linear infinite feok-spin}@keyframes feok-spin{to{transform:rotate(360deg)}}.loading-shell{place-items:center;min-height:46vh;display:grid}.l-loader{filter:drop-shadow(0 0 10px #2e9bff8c)drop-shadow(0 0 18px #2ee6a859)}.l-loader-track{stroke:#7fb3ff2e}.l-loader-stroke{stroke-dasharray:74;stroke-dashoffset:74px;animation:1.4s ease-in-out infinite feok-l-draw}@keyframes feok-l-draw{0%{stroke-dashoffset:74px;opacity:.35}55%{stroke-dashoffset:0;opacity:1}to{stroke-dashoffset:0;opacity:.25}}@media (prefers-reduced-motion:reduce){.spin,.l-loader-stroke{animation:none}.l-loader-stroke{stroke-dashoffset:0;opacity:1}}.dnssec-hint{color:var(--ink);background:color-mix(in srgb, var(--danger) 10%, var(--surface));border:1px solid color-mix(in srgb, var(--danger) 35%, var(--line));border-radius:12px;align-items:flex-start;gap:8px;padding:11px 14px;font-size:.9rem;line-height:1.55;display:flex}.dnssec-hint svg{color:var(--danger);flex:none;margin-top:2px}.dnssec-dialog-scrim{z-index:80;background:#0307128f;place-items:center;padding:20px;animation:.18s ease-out dnssec-scrim-in;display:grid;position:fixed;inset:0}.dnssec-dialog{border:1px solid var(--line);background:var(--surface);width:min(460px,100%);max-height:88dvh;color:var(--ink);border-radius:28px;gap:14px;padding:26px 26px 20px;animation:.22s cubic-bezier(.2,0,0,1) dnssec-dialog-in;display:grid;overflow:auto;box-shadow:0 24px 64px #02061273,0 4px 16px #02061240}.dnssec-dialog-icon{width:52px;height:52px;color:var(--danger);background:color-mix(in srgb, var(--danger) 12%, var(--surface));border-radius:50%;place-items:center;display:grid}.dnssec-dialog h3{letter-spacing:-.02em;font-size:1.22rem;font-weight:700}.dnssec-dialog p{color:var(--muted);font-size:.95rem;line-height:1.65}.dnssec-dialog-actions{flex-wrap:wrap;justify-content:flex-end;gap:10px;margin-top:4px;display:flex}.dnssec-dialog-actions .button{border-radius:999px;min-height:44px;padding-inline:18px}@keyframes dnssec-scrim-in{0%{opacity:0}}@keyframes dnssec-dialog-in{0%{opacity:0;transform:translateY(10px)scale(.97)}}@media (max-width:520px){.dnssec-dialog{border-radius:24px;padding:22px 20px 16px}.dnssec-dialog-actions{flex-direction:column-reverse}.dnssec-dialog-actions .button{width:100%}}@media (prefers-reduced-motion:reduce){.dnssec-dialog-scrim,.dnssec-dialog{animation:none}}
.dashboard-entry{min-height:44px;color:var(--muted);white-space:nowrap;flex:none;align-items:center;gap:6px;padding-inline:5px;font-size:13px;font-weight:500;text-decoration:none;display:inline-flex}.dashboard-entry:hover,.dashboard-entry:focus-visible{color:var(--ink);text-decoration:none}.mobile-bar{z-index:50;height:calc(60px + env(safe-area-inset-top));padding:env(safe-area-inset-top) 16px 0 10px;border-bottom:1px solid var(--line);background:var(--surface);align-items:center;gap:8px;display:flex;position:sticky;top:0}.mobile-brand{min-width:0;color:var(--ink);white-space:nowrap;align-items:center;gap:7px;font-size:15px;font-weight:800;text-decoration:none;display:flex}.mobile-brand img{border-radius:25%;flex:none}.mobile-bar>.dashboard-entry,.mobile-bar>.mobile-signin{margin-left:auto}.mobile-signin{color:var(--accent);padding:10px 4px;font-size:14px;font-weight:600}.menu-trigger{width:44px;height:44px;color:var(--ink);cursor:pointer;background:0 0;border:none;border-radius:12px;flex:none;place-items:center;padding:0;display:grid}.menu-trigger:active,.menu-trigger:hover{background:var(--raised)}html:has(.mobile-sheet[open]){overflow:hidden}.mobile-sheet{border:0;border-right:1px solid var(--line);width:min(330px,86vw);max-width:100%;height:100dvh;max-height:100%;color:var(--ink);background:var(--surface);margin:0;padding:0;position:fixed;inset:0 auto 0 0;overflow:hidden}.mobile-sheet::backdrop{background:#01061094}.sheet-body{height:100%;padding-top:env(safe-area-inset-top);flex-direction:column;display:flex}.sheet-top,.sheet-tools{flex-shrink:0;justify-content:space-between;align-items:center;gap:8px;display:flex}.sheet-top{border-bottom:1px solid var(--line);padding:8px 10px 8px 20px}.sheet-tools{padding:10px 16px max(env(safe-area-inset-bottom), 12px);border-top:1px solid var(--line)}.sheet-controls{gap:6px;display:flex}.sheet-controls>.dropdown>.dropdown-content{inset:auto auto 100% 0}.sheet-scroll{overscroll-behavior:contain;flex:1;min-height:0;padding:8px 12px 22px;overflow-y:auto}.sheet-heading{color:var(--muted);margin:17px 12px 6px;font-size:12px;font-weight:500}.sheet-link,.sheet-logout{min-height:44px;color:var(--ink);background:0 0;border:0;border-radius:10px;align-items:center;gap:12px;padding:8px 12px;font-size:15px;font-weight:500;text-decoration:none;display:flex}.sheet-link svg,.sheet-logout{color:var(--muted)}.sheet-link:hover,.sheet-link[aria-current=page],.sheet-logout:hover{background:var(--raised);text-decoration:none}.sheet-link[aria-current=page],.sheet-link[aria-current=page] svg{color:var(--accent)}@media (min-width:1024px){.mobile-bar{display:none}}@media (prefers-reduced-motion:no-preference){.mobile-sheet{transition:transform .23s ease, display .23s allow-discrete, overlay .23s allow-discrete;transform:translate(-100%)}.mobile-sheet[open]{transform:translate(0)}.mobile-sheet::backdrop{opacity:0;transition:opacity .21s ease, display .21s allow-discrete, overlay .21s allow-discrete}.mobile-sheet[open]::backdrop{opacity:1}@starting-style{.mobile-sheet[open]{transform:translate(-100%)}.mobile-sheet[open]::backdrop{opacity:0}}.dashboard-entry,.menu-trigger,.sheet-link{transition:color .15s,background-color .15s}}.oauth-stage{z-index:100;background:radial-gradient(ellipse at 50% 32%, color-mix(in srgb, var(--accent) 9%, transparent), transparent 65%), var(--bg);place-items:center;padding:24px 18px;display:grid;position:fixed;inset:0;overflow:auto}.oauth-panel{border:1px solid var(--line);background:var(--surface);text-align:center;border-radius:22px;justify-items:center;gap:12px;width:min(100%,390px);padding:38px 22px 30px;display:grid;box-shadow:0 18px 64px #000a2314}.oauth-panel h1{color:var(--ink);margin:0;font:600 21px/1.4 system-ui,sans-serif}.oauth-panel p{color:var(--muted);margin:0;font:400 14px/1.65 system-ui,sans-serif}.oauth-panel a{color:var(--accent);padding:10px;font-size:14px}.oauth-indicator{width:62px;height:62px;color:var(--accent);background:var(--raised);border-radius:50%;place-items:center;margin-bottom:8px;display:grid;position:relative}.oauth-indicator:after{content:"";border:2px solid var(--line);border-top-color:currentColor;border-radius:50%;position:absolute;inset:-2px}.oauth-indicator.failed{color:var(--danger)}.oauth-indicator.failed:after{display:none}@media (prefers-reduced-motion:no-preference){.oauth-indicator:after{animation:.9s linear infinite oauth-spin}@keyframes oauth-spin{to{transform:rotate(360deg)}}}.page-arrival:has(.oauth-stage){animation:none}body:has(.oauth-stage){overflow:hidden}.desktop-sidebar{display:none}@media (min-width:1024px){html{scrollbar-gutter:stable;background:var(--bg);scroll-padding-top:20px}body{flex-direction:row}.desktop-sidebar{--rail-width:clamp(222px, 18vw, 248px);z-index:5;width:var(--rail-width);background:var(--surface);border-right:1px solid var(--line);flex-direction:column;flex:none;align-self:flex-start;height:100dvh;display:flex;position:sticky;top:0}.sidebar-top,.sidebar-user,.sidebar-tools{justify-content:space-between;align-items:center;gap:8px;display:flex}.sidebar-top{flex:none;min-height:72px;padding:0 14px 0 22px}.sidebar-top .brand{letter-spacing:-.035em;gap:9px;font-size:17px}.sidebar-top .brand:hover,.sidebar-identity:hover{text-decoration:none}.sidebar-top img,.desktop-sidebar svg{flex:none}.desktop-sidebar .icon-button{flex:none;min-width:36px;min-height:36px}.sidebar-menu{overscroll-behavior-y:contain;overflow-anchor:none;scrollbar-width:thin;scrollbar-color:var(--line-strong) transparent;flex:1;min-height:0;padding:8px 13px 18px;overflow:hidden auto}.sidebar-menu .sheet-link{min-height:40px;color:var(--muted);white-space:nowrap;gap:12px;padding:7px 13px;font-size:14px;line-height:1.4;position:relative}.sidebar-menu .sheet-link+.sheet-link{margin-top:2px}.sidebar-menu .sheet-link svg{color:currentColor}.sidebar-menu .nav-arrow{margin-left:auto}.sidebar-menu .sheet-link:hover{color:var(--ink)}.sidebar-menu .sheet-link[aria-current],.sidebar-signin[aria-current]{background:color-mix(in srgb, var(--accent) 12%, var(--surface));color:var(--accent);font-weight:600}.sidebar-menu .sheet-link[aria-current]:before{content:"";background:currentColor;border-radius:0 3px 3px 0;width:3px;height:18px;position:absolute;left:0}.sidebar-menu .sheet-heading{color:var(--faint);letter-spacing:.045em;margin:17px 12px 6px;font-size:12px;font-weight:500;line-height:18px}.sidebar-bottom{border-top:1px solid var(--line);flex:none;padding:10px 13px 14px}.sidebar-tools{padding-inline:3px}.sidebar-tools .language-button{gap:8px;padding-inline:9px;font-size:13px}.sidebar-user,.sidebar-signin{margin-top:7px}.sidebar-signin{width:100%;min-height:40px}.sidebar-user{padding-right:3px}.sidebar-identity{min-width:0;color:var(--ink);border-radius:10px;flex:1;align-items:center;gap:10px;padding:7px 9px;line-height:1.4;display:flex}.sidebar-identity:hover{background:var(--raised)}.sidebar-identity svg{color:var(--accent)}.sidebar-identity span{min-width:0}.sidebar-identity strong,.sidebar-identity small{text-overflow:ellipsis;white-space:nowrap;display:block;overflow:hidden}.sidebar-identity strong{font-size:14px;font-weight:600}.sidebar-identity small{color:var(--muted);font-size:12px}.desktop-sidebar[data-compact=true]{width:76px}.desktop-sidebar[data-compact=true] .sidebar-top{justify-content:center;padding:0}.desktop-sidebar[data-compact=true] .brand,.desktop-sidebar[data-compact=true] .nav-arrow{display:none}.desktop-sidebar[data-compact=true] :is(.sheet-link,.sidebar-identity,.sidebar-signin,.language-button) span{clip-path:inset(50%);width:1px;height:1px;position:absolute;overflow:hidden}.desktop-sidebar[data-compact=true] .sheet-heading{color:#0000;background:var(--line);height:1px;margin:12px 8px;overflow:hidden}.desktop-sidebar[data-compact=true] :is(.sidebar-user,.sidebar-tools){flex-direction:column;gap:3px;padding:0}.desktop-sidebar[data-compact=true] :is(.sheet-link,.sidebar-signin,.sidebar-identity){justify-content:center;padding-inline:0}.desktop-sidebar[data-compact=true] .sidebar-menu{padding-inline:12px}.desktop-sidebar[data-compact=true] .sidebar-identity{width:100%}@media (prefers-reduced-motion:no-preference){.desktop-sidebar{transition:width .23s var(--ease-out)}.desktop-sidebar[data-compact=false] :is(.sheet-link span,.brand,.sidebar-bottom span){animation:.17s ease-out 65ms backwards reveal}}}@media (min-width:1024px) and (max-height:820px){.sidebar-top{min-height:61px}.sidebar-menu{padding-block:3px 9px}.sidebar-menu .sheet-heading{margin-block:11px 5px}.sidebar-menu .sheet-link{min-height:35px}.sidebar-bottom{padding-block:7px 9px}}@media (min-width:1024px) and (max-width:1279px){:root{--gutter:24px}.hero-grid{gap:26px;padding-top:50px}.hero-copy h1:lang(zh){font-size:4.05vw}.hero-copy h1:lang(en){font-size:3.6vw}.hero-visual{min-height:336px}.hero-visual figcaption{padding-inline:22px}.search-frame .choice-select{width:110px}.search-frame .button{padding-inline:10px}.search-frame .button svg{display:none}.portal[data-path=\/domains] [role=tablist]{height:auto}.portal[data-path=\/domains] [role=tab]{height:auto;min-height:28px;padding:4px;line-height:1.3}.portal[data-path=\/domains] .y-page-wide aside{width:248px}.portal[data-path=\/domains] .y-page-wide main{gap:20px}}
:root{--ease-out:cubic-bezier(.19,.8,.24,1);--ease-press:cubic-bezier(.2,.6,.35,1)}@media (max-width:1023px){html{scroll-padding-top:80px}}.mobile-brand span{text-overflow:ellipsis;min-width:0;overflow:hidden}.domain-heading{grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:6px 12px;display:grid}.domain-heading .y-domain{overflow-wrap:anywhere;min-width:0}.domain-heading p{grid-column:1/-1;line-height:1.8}.domain-heading .dropdown>[role=button]{background:var(--raised);width:38px;height:38px}.domain-heading .dropdown-content{max-width:calc(100vw - 40px)}.dashboard-welcome h1{overflow-wrap:anywhere}.view-toast{text-align:start;align-items:center;gap:10px;padding:7px 8px 7px 15px;display:flex}.view-toast>svg{flex:none}.view-toast[data-tone=success]>svg{color:var(--positive)}.view-toast[data-tone=warning]>svg{color:#e7a34e}.view-toast .icon-button{min-height:34px}.portal table[data-responsive] .btn-square{min-width:34px;min-height:34px}:where(a,button,input,select,summary){-webkit-tap-highlight-color:transparent}:where(button,a,summary){touch-action:manipulation}:where(.portal,.form-stack) :is(.input,.select,.textarea,input,select,textarea):focus-visible{outline:2px solid color-mix(in srgb, var(--accent) 68%, transparent);outline-offset:2px}@media (hover:hover){.feature:hover,.admin-grid a:hover,.portal a.y-link-tile:hover{border-color:color-mix(in srgb, var(--accent) 42%, var(--line))}.recent-domain:hover .domain-symbol{background:color-mix(in srgb, var(--accent) 16%, var(--raised))}.portal .y-table tbody tr:hover{background-color:color-mix(in srgb, var(--accent) 4%, transparent)}.dashboard-entry:hover,.button-quiet:hover{color:var(--accent)}}@media (max-width:640px){.portal table[data-responsive] .btn-square{min-width:40px;min-height:40px}.recent-domain{gap:7px}.recent-domain strong{min-width:0}.portal :where(input:not([type=checkbox],[type=radio]),select,textarea):focus{font-size:16px}.view-toast{max-width:calc(100vw - 26px)}}@media (prefers-reduced-motion:no-preference){::view-transition{pointer-events:none}::view-transition-old(root){mix-blend-mode:normal;animation:none}::view-transition-new(root){mix-blend-mode:normal;animation:none}::view-transition-old(root){opacity:0}::view-transition-group(feok-page){animation:none}::view-transition-old(feok-page){-o-object-fit:none;object-fit:none;-o-object-position:center top;object-position:center top;mix-blend-mode:normal;transform-origin:50% 12vh}::view-transition-new(feok-page){-o-object-fit:none;object-fit:none;-o-object-position:center top;object-position:center top;mix-blend-mode:normal;transform-origin:50% 12vh}::view-transition-old(feok-page){animation:.155s ease-in both page-leave}::view-transition-new(feok-page){animation:page-arrive .315s var(--ease-out) 45ms both}@keyframes page-leave{to{opacity:0;transform:translateY(-7px)scale(.994)}}@keyframes page-arrive{0%{opacity:0;transform:translateY(14px)scale(.995)}to{opacity:1;transform:none}}.page-arrival[data-arrive]:not(:has(.oauth-stage)){animation:page-arrive .285s var(--ease-out)}:root[data-theme-shift]::view-transition-old(root){opacity:1}:root[data-theme-shift]::view-transition-new(root){animation:.42s cubic-bezier(.25,.66,.35,1) both color-reveal}@keyframes color-reveal{0%{clip-path:circle(0 at var(--theme-x) var(--theme-y))}to{clip-path:circle(var(--theme-radius) at var(--theme-x) var(--theme-y))}}@supports not (view-transition-name:none){body,.panel,.mobile-bar,.mobile-sheet,.desktop-sidebar,.portal .y-panel{transition:background-color .22s,color .18s,border-color .2s}}@keyframes content-in{0%{opacity:0;translate:0 8px}to{opacity:1;translate:0}}@keyframes settle{0%{opacity:0;translate:0 6px;scale:.975}to{opacity:1;translate:0;scale:1}}@keyframes reveal{0%{opacity:0}to{opacity:1}}.account-card,.oauth-panel,.view-empty,.view-toast,.portal .modal-open .modal-box{animation:settle .24s var(--ease-out) backwards}.search-result,.feedback,.domain-detail,.recent-domains,.docs-body,.stat-grid>*,.feature-grid>*,.portal:not([data-path^=\/admin]) .y-link-tile,.portal .workspace-page .y-panel{animation:content-in .3s var(--ease-out) backwards}:is(.stat-grid,.feature-grid)>:nth-child(2){animation-delay:45ms}:is(.stat-grid,.feature-grid)>:nth-child(3){animation-delay:90ms}.recent-domains{animation-delay:.1s}.admin-content{animation:admin-enter .18s var(--ease-out)}@keyframes admin-enter{0%{opacity:.91;translate:0 4px}to{opacity:1;translate:none}}.portal:not([data-path^=\/admin]) .y-table tbody,.record-table tbody{animation:.2s ease-out reveal}.view-loader,.loading-shell{animation:.16s ease-out .1s backwards reveal}.portal .modal-box{transition:opacity .15s, transform .24s var(--ease-out)}.portal .dropdown:focus-within>.dropdown-content{animation:settle .18s var(--ease-out);transform-origin:top}.recent-domain svg,.recent-domain strong,.domain-symbol,.section-heading svg,.theme-button svg,.button svg:not(.spin),.docs-side-link,.y-table tr{transition:translate .2s var(--ease-out), rotate .25s, background-color .18s, color .18s}.button,.btn,.menu-trigger,.icon-button,.sidebar-identity,.examples button,.sheet-link,.domain-filters button,.domain-terms button,.hero-visual button,.portal .tab,.portal .y-link-tile,.feature{transition:scale .16s var(--ease-press), translate .22s var(--ease-out), background-color .18s, border-color .18s, box-shadow .18s, color .18s}:is(.search-frame,.form-stack input,.portal .input,.portal .select,.portal .textarea,.field){transition:border-color .16s,box-shadow .16s,outline-color .16s,background-color .16s}:is(.button,.btn,.icon-button,.menu-trigger,.examples button,.sheet-link,.domain-filters button,.domain-terms button,.hero-visual button):not(:disabled):active{transition-duration:80ms;scale:.965}@media (hover:hover){.button-primary:not(:disabled):hover,.examples button:hover,.portal a.y-link-tile:hover,.feature:hover{translate:0 -2px}.button-primary:not(:disabled):hover{box-shadow:0 5px 16px color-mix(in srgb, var(--accent) 20%, transparent)}.theme-button:hover svg{rotate:22deg}.recent-domain:hover>svg:last-child,.section-heading a:hover svg{translate:3px}}@supports (interpolate-size:allow-keywords){:is(.docs-fold,.y-faq details,details.collapse)::details-content{interpolate-size:allow-keywords;opacity:0;block-size:0;transition:block-size .24s var(--ease-out), opacity .18s, content-visibility .24s allow-discrete;overflow:clip}:is(.docs-fold,.y-faq details,details.collapse)[open]::details-content{opacity:1;block-size:auto}}}@media (prefers-reduced-motion:reduce){::view-transition-group(*){animation:none!important}::view-transition-old(*){animation:none!important}::view-transition-new(*){animation:none!important}html{scroll-behavior:auto}}
.lifetime-label{vertical-align:middle;white-space:nowrap;color:var(--positive);background:color-mix(in srgb, var(--positive) 10%, transparent);border-radius:6px;align-items:center;gap:5px;padding:2px 7px;font-size:12px;font-weight:550;display:inline-flex}body:has(.create-domain[open]){overflow:hidden}.create-domain{width:min(480px,100vw - 28px);max-width:none;max-height:calc(100dvh - 32px);color:var(--ink);background:var(--surface);border:1px solid var(--line-strong);--pad:24px;border-radius:22px;margin:auto;padding:0;position:fixed;inset:0;box-shadow:0 24px 90px #00051240}.create-domain::backdrop{background:#020714a1}.create-domain form{flex-direction:column;max-height:calc(100dvh - 36px);display:flex}.create-domain header,.create-domain footer{flex:none;align-items:center;gap:11px;display:flex}.create-domain header{padding:19px var(--pad) 16px;border-bottom:1px solid var(--line)}.create-domain header h2{letter-spacing:-.02em;font-size:19px;font-weight:650}.create-domain header button{margin-left:auto}.create-icon,.owner-initial{width:36px;height:36px;color:var(--accent);background:color-mix(in srgb, var(--accent) 11%, transparent);border-radius:11px;flex:none;place-items:center;display:grid}.create-domain footer{border-top:1px solid var(--line);padding:16px var(--pad);justify-content:flex-end}.create-domain footer .button{min-height:44px}.create-fields{overscroll-behavior:contain;min-width:0;min-height:0;padding:21px var(--pad);border:0;grid-template-columns:minmax(0,1fr);gap:18px;margin:0;display:grid;overflow-y:auto}.create-field{grid-template-columns:minmax(0,1fr);gap:7px;min-width:0;display:grid}.create-field>:is(label,span){font-size:14px;font-weight:550}.owner-search{position:relative}.owner-search>svg{color:var(--muted);position:absolute;top:15px;left:13px}.owner-search input,.domain-compose,.term-detail .choice-select,.owner-choice{background:var(--bg);border:1px solid var(--line-strong);border-radius:11px;min-width:0}.owner-search input{width:100%;height:46px;padding:0 12px 0 39px}.owner-options{z-index:2;border:1px solid var(--line-strong);background:var(--surface);border-radius:12px;width:100%;max-height:min(204px,32dvh);position:absolute;top:calc(100% + 5px);overflow-y:auto;box-shadow:0 8px 22px #0005102e}.owner-choice,.owner-options button,.owner-options p{text-align:left;align-items:center;gap:10px;width:100%;padding:10px 13px;font-size:14px;display:flex}.owner-options button:is(:hover,:focus-visible){outline-offset:-3px;background:var(--raised)}.owner-options p{color:var(--muted)}.owner-choice{min-height:58px;padding-block:7px}.owner-initial{border-radius:50%;width:32px;height:32px;font-weight:600}.owner-info{flex:1;min-width:0;display:grid}.owner-info>*{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}.owner-info small{color:var(--muted);font-size:12px}.domain-compose{height:46px;font-family:var(--geist-mono), monospace;align-items:center;display:flex}.domain-compose input,.domain-compose .choice-select{background:0 0;border:0;min-width:0;height:100%;padding:0 11px}.domain-compose input{flex:1;width:0}.domain-compose .choice-select{max-width:55%;color:var(--accent);border-left:1px solid var(--line)}.domain-compose:focus-within,.owner-search input:focus,.term-detail .choice-select:focus{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent)}.portal .create-domain :is(input,.choice-select):focus-visible{outline:none}.domain-terms{grid-template-columns:1fr 1fr;gap:9px;display:grid}.domain-terms button{min-width:0;min-height:44px;color:var(--muted);border:1px solid var(--line-strong);background:var(--bg);border-radius:11px;justify-content:center;align-items:center;gap:7px;font-size:14px;font-weight:550;display:flex}.domain-terms button:disabled{opacity:.55;cursor:not-allowed}.domain-terms button[aria-pressed=true]{color:var(--accent);border-color:var(--accent);background:color-mix(in srgb, var(--accent) 9%, transparent)}.term-detail,.domain-review{color:var(--muted);justify-content:space-between;align-items:center;gap:12px;min-height:44px;font-size:14px;display:flex}.term-detail .choice-select{min-width:100px;height:40px;color:var(--ink);padding:6px 12px}.domain-review{background:var(--raised);border-radius:11px;padding:12px 14px}.domain-review span{overflow-wrap:anywhere;color:var(--ink);font-size:13px}.domain-review strong{color:var(--accent);flex:none;font-weight:550}.create-fields .error{font-size:13px}@media (max-width:550px){.create-domain{--pad:18px;border-radius:23px 23px 0 0;width:100%;margin:auto 0 0}.create-domain header{padding-block:13px}.create-domain footer{padding:12px var(--pad) max(15px, env(safe-area-inset-bottom))}.create-domain footer .button-primary{flex:1}.create-domain :is(input,.choice-select){font-size:16px}.create-fields{gap:14px;padding-block:16px}.domain-terms button{gap:5px}.recent-domain .lifetime-label{padding-inline:4px;font-size:11px}}@media (prefers-reduced-motion:no-preference){.create-domain[open]{animation:settle .26s var(--ease-out)}.create-domain[open]::backdrop{animation:.18s ease-out reveal}.create-domain[open][data-closing]{animation:.16s ease-in both dismiss-dialog}.create-domain[open][data-closing]::backdrop{animation:.16s ease-in reverse both reveal}@keyframes dismiss-dialog{to{opacity:0;translate:0 14px}}.owner-options,.owner-choice,.term-detail{animation:content-in .2s var(--ease-out)}@media (max-width:550px){.create-domain[open]{animation:sheet-rise .32s var(--ease-out)}@keyframes sheet-rise{0%{opacity:0;translate:0 50px}}}}
.choice-select{text-align:start;min-width:0;color:var(--ink);background-image:none;justify-content:space-between;align-items:center;gap:8px;line-height:1.4;display:inline-flex}.choice-select.select{background-image:none;padding-right:12px}.choice-select>span{text-overflow:ellipsis;white-space:nowrap;min-width:0;overflow:hidden}.choice-select svg{color:var(--muted);flex:none}.choice-select[aria-expanded=true] svg{color:var(--accent);rotate:180deg}.choice-select[aria-expanded=true]:not(.suffix-choice){border-color:var(--accent)}.choice-select.suffix-choice{max-width:min(45vw,15rem)}.choice-popup{z-index:200;background:var(--surface);width:max-content;max-width:calc(100vw - 20px);color:var(--ink);border:1px solid var(--line-strong);font:400 14px/1.45 var(--geist), system-ui, sans-serif;transform-origin:top;border-radius:14px;flex-direction:column;padding:5px;display:flex;position:fixed;overflow:hidden;box-shadow:0 6px 18px #000a1e1a,0 16px 42px #000a1e1f}.choice-popup[data-side=top]{transform-origin:bottom}.choice-list{overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--line-strong) transparent;min-height:0;overflow-y:auto}.choice-option,.choice-search{align-items:center;gap:10px;min-height:38px;padding:8px 11px;display:flex}.choice-option{cursor:pointer;-webkit-user-select:none;user-select:none;border-radius:9px;justify-content:space-between}.choice-option span{overflow-wrap:anywhere}.choice-option svg,.choice-search svg{flex:none}.choice-option[aria-selected=true]{color:var(--accent);font-weight:600}.choice-option[data-active=true]{background:color-mix(in srgb, var(--accent) 11%, var(--surface))}.choice-search{color:var(--muted);border-bottom:1px solid var(--line);flex:none;margin-bottom:4px}.choice-search:focus-within{color:var(--accent);border-color:var(--accent)}.choice-search input{width:100%;min-width:0;color:var(--ink);background:0 0;border:0;outline:none;padding:0}.choice-empty{color:var(--muted)}.choice-search input::-moz-placeholder{color:var(--muted)}.choice-search input::placeholder,.choice-empty{color:var(--muted)}.choice-empty{text-align:center;padding:12px}@media (hover:hover){.choice-option:hover{background:var(--raised)}.choice-select:hover:not(:disabled) svg{color:var(--accent)}}@media (max-width:640px),(pointer:coarse){.choice-option{min-height:44px;font-size:15px}.choice-search input{font-size:16px}}@media (prefers-reduced-motion:no-preference){.choice-select>svg{transition:rotate .18s var(--ease-out), color .16s}.choice-popup{animation:choice-open .15s var(--ease-out)}@keyframes choice-open{0%{opacity:.4;scale:.985}}}


table{text-indent:0;border-color:inherit;border-collapse:collapse}
button,input,optgroup,select,textarea{font-feature-settings:inherit;font-variation-settings:inherit;font-family:inherit;font-size:100%;font-weight:inherit;line-height:inherit;letter-spacing:inherit;color:inherit;margin:0;padding:0}
button,select{text-transform:none}
button,input:where([type=button]),input:where([type=reset]),input:where([type=submit]){-webkit-appearance:button;background-color:#0000;background-image:none}
::-webkit-inner-spin-button{height:auto}
::-webkit-outer-spin-button{height:auto}
::-webkit-file-upload-button{-webkit-appearance:button;font:inherit}
blockquote,dl,dd,h1,h2,h3,h4,h5,h6,hr,figure,p,pre{margin:0}
ol,ul,menu{margin:0;padding:0;list-style:none}
textarea{resize:vertical}
input::-moz-placeholder{opacity:1;color:#9ca3af}
textarea::-moz-placeholder{opacity:1;color:#9ca3af}
input::placeholder,textarea::placeholder{opacity:1;color:#9ca3af}
button,[role=button]{cursor:pointer}
[hidden]:where(:not([hidden=until-found])){display:none}
::selection{background:rgb(var(--y-mint) / .28)}
.alert{text-align:center;border-radius:var(--rounded-box,1rem);--tw-border-opacity:1;border-width:1px;border-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-border-opacity)));--tw-text-opacity:1;width:100%;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)));--alert-bg:var(--fallback-b2,oklch(var(--b2)/1));--alert-bg-mix:var(--fallback-b1,oklch(var(--b1)/1));background-color:var(--alert-bg);grid-auto-flow:row;align-content:flex-start;place-items:center;gap:1rem;padding:1rem;display:grid}
@media (min-width:640px){.alert{text-align:start;grid-template-columns:auto minmax(auto,1fr);grid-auto-flow:column;justify-items:start}}
@media (hover:hover){.menu li>:not(ul,.menu-title,details,.btn):active,.menu li>:not(ul,.menu-title,details,.btn).active,.menu li>details>summary:active{--tw-bg-opacity:1;background-color:var(--fallback-n,oklch(var(--n)/var(--tw-bg-opacity)));--tw-text-opacity:1;color:var(--fallback-nc,oklch(var(--nc)/var(--tw-text-opacity)))}.\!menu li>:not(ul,.menu-title,details,.btn):active,.\!menu li>:not(ul,.menu-title,details,.btn).active,.\!menu li>details>summary:active{--tw-bg-opacity:1!important;background-color:var(--fallback-n,oklch(var(--n)/var(--tw-bg-opacity)))!important;--tw-text-opacity:1!important;color:var(--fallback-nc,oklch(var(--nc)/var(--tw-text-opacity)))!important}.tab:hover{--tw-text-opacity:1}.tabs-boxed :is(.tab-active,[aria-selected=true]):not(.tab-disabled):not([disabled]):hover,.tabs-boxed :is(input:checked):hover{--tw-text-opacity:1;color:var(--fallback-pc,oklch(var(--pc)/var(--tw-text-opacity)))}.table tr.hover:hover,.table tr.hover:nth-child(2n):hover{--tw-bg-opacity:1;background-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-bg-opacity)))}}
.\!btn{cursor:pointer!important;-webkit-user-select:none!important;user-select:none!important;border-radius:var(--rounded-btn,.5rem)!important;border-color:#0000!important;border-color:oklch(var(--btn-color,var(--b2)) / var(--tw-border-opacity))!important;text-align:center!important;border-width:var(--border-btn,1px)!important;--tw-text-opacity:1!important;height:3rem!important;min-height:3rem!important;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)))!important;--tw-shadow:0 1px 2px 0 #0000000d!important;--tw-shadow-colored:0 1px 2px 0 var(--tw-shadow-color)!important;box-shadow:var(--tw-ring-offset-shadow,0 0 #0000), var(--tw-ring-shadow,0 0 #0000), var(--tw-shadow)!important;outline-color:var(--fallback-bc,oklch(var(--bc)/1))!important;background-color:oklch(var(--btn-color,var(--b2)) / var(--tw-bg-opacity))!important;--tw-bg-opacity:1!important;--tw-border-opacity:1!important;flex-wrap:wrap!important;flex-shrink:0!important;justify-content:center!important;align-items:center!important;gap:.5rem!important;padding-left:1rem!important;padding-right:1rem!important;font-size:.875rem!important;font-weight:600!important;line-height:1em!important;text-decoration-line:none!important;transition-property:color,background-color,border-color,opacity,box-shadow,transform!important;transition-duration:.2s!important;transition-timing-function:cubic-bezier(0,0,.2,1)!important;display:inline-flex!important}
.btn{cursor:pointer;-webkit-user-select:none;user-select:none;border-radius:var(--rounded-btn,.5rem);border-color:#0000;border-color:oklch(var(--btn-color,var(--b2)) / var(--tw-border-opacity));text-align:center;border-width:var(--border-btn,1px);--tw-text-opacity:1;height:3rem;min-height:3rem;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)));--tw-shadow:0 1px 2px 0 #0000000d;--tw-shadow-colored:0 1px 2px 0 var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow,0 0 #0000), var(--tw-ring-shadow,0 0 #0000), var(--tw-shadow);outline-color:var(--fallback-bc,oklch(var(--bc)/1));background-color:oklch(var(--btn-color,var(--b2)) / var(--tw-bg-opacity));--tw-bg-opacity:1;--tw-border-opacity:1;flex-wrap:wrap;flex-shrink:0;justify-content:center;align-items:center;gap:.5rem;padding-left:1rem;padding-right:1rem;font-size:.875rem;font-weight:600;line-height:1em;text-decoration-line:none;transition-property:color,background-color,border-color,opacity,box-shadow,transform;transition-duration:.2s;transition-timing-function:cubic-bezier(0,0,.2,1);display:inline-flex}
.btn-disabled,.btn[disabled],.btn:disabled{pointer-events:none}
.\!btn[disabled],.\!btn:disabled{pointer-events:none!important}
.btn-square{width:3rem;height:3rem;padding:0}
:where(.btn:is(input[type=checkbox])),:where(.btn:is(input[type=radio])){appearance:none;width:auto}
:where(.\!btn:is(input[type=checkbox])),:where(.\!btn:is(input[type=radio])){appearance:none!important;width:auto!important}
.btn:is(input[type=checkbox]):after,.btn:is(input[type=radio]):after{--tw-content:attr(aria-label);content:var(--tw-content)}
.\!btn:is(input[type=checkbox]):after,.\!btn:is(input[type=radio]):after{--tw-content:attr(aria-label)!important;content:var(--tw-content)!important}
.checkbox{--chkbg:var(--fallback-bc,oklch(var(--bc)/1));--chkfg:var(--fallback-b1,oklch(var(--b1)/1));cursor:pointer;appearance:none;border-radius:var(--rounded-btn,.5rem);border-width:1px;border-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-border-opacity)));--tw-border-opacity:.2;flex-shrink:0;width:1.5rem;height:1.5rem}
.dropdown{display:inline-block;position:relative}
.dropdown>:not(summary):focus{outline-offset:2px;outline:2px solid #0000}
.dropdown .dropdown-content{position:absolute}
.dropdown:not(details) .dropdown-content{visibility:hidden;opacity:0;transform-origin:top;--tw-scale-x:.95;--tw-scale-y:.95;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,-webkit-backdrop-filter,backdrop-filter;transition-duration:.2s;transition-timing-function:cubic-bezier(0,0,.2,1)}
.dropdown-end .dropdown-content{inset-inline-end:0}
.dropdown-left .dropdown-content{bottom:auto;inset-inline-end:100%;transform-origin:100%;top:0}
.dropdown-right .dropdown-content{bottom:auto;inset-inline-start:100%;transform-origin:0;top:0}
.dropdown-bottom .dropdown-content{transform-origin:top;top:100%;bottom:auto}
.dropdown-top .dropdown-content{transform-origin:bottom;top:auto;bottom:100%}
.dropdown-end.dropdown-right .dropdown-content,.dropdown-end.dropdown-left .dropdown-content{top:auto;bottom:0}
.dropdown.dropdown-open .dropdown-content,.dropdown:not(.dropdown-hover):focus .dropdown-content,.dropdown:focus-within .dropdown-content{visibility:visible;opacity:1}
@media (hover:hover){.dropdown.dropdown-hover:hover .dropdown-content{visibility:visible;opacity:1}@supports (color:color-mix(in oklab, black, black)){.\!btn:hover{background-color:color-mix(in oklab, oklch(var(--btn-color,var(--b2)) / var(--tw-bg-opacity,1)) 90%, black)!important;border-color:color-mix(in oklab, oklch(var(--btn-color,var(--b2)) / var(--tw-border-opacity,1)) 90%, black)!important}}@supports not (color:oklch(0% 0 0)){.\!btn:hover{background-color:var(--btn-color,var(--fallback-b2))!important;border-color:var(--btn-color,var(--fallback-b2))!important}}.btn:hover{--tw-border-opacity:1;border-color:var(--fallback-b3,oklch(var(--b3)/var(--tw-border-opacity)));--tw-bg-opacity:1;background-color:var(--fallback-b3,oklch(var(--b3)/var(--tw-bg-opacity)))}@supports (color:color-mix(in oklab, black, black)){.btn:hover{background-color:color-mix(in oklab, oklch(var(--btn-color,var(--b2)) / var(--tw-bg-opacity,1)) 90%, black);border-color:color-mix(in oklab, oklch(var(--btn-color,var(--b2)) / var(--tw-border-opacity,1)) 90%, black)}}@supports not (color:oklch(0% 0 0)){.btn:hover{background-color:var(--btn-color,var(--fallback-b2));border-color:var(--btn-color,var(--fallback-b2))}}@supports (color:color-mix(in oklab, black, black)){.\!btn:hover{background-color:color-mix(in oklab, oklch(var(--btn-color,var(--b2)) / var(--tw-bg-opacity,1)) 90%, black)!important;border-color:color-mix(in oklab, oklch(var(--btn-color,var(--b2)) / var(--tw-border-opacity,1)) 90%, black)!important}}@supports not (color:oklch(0% 0 0)){.\!btn:hover{background-color:var(--btn-color,var(--fallback-b2))!important;border-color:var(--btn-color,var(--fallback-b2))!important}}.\!btn:hover{--tw-border-opacity:1!important;border-color:var(--fallback-b3,oklch(var(--b3)/var(--tw-border-opacity)))!important;--tw-bg-opacity:1!important;background-color:var(--fallback-b3,oklch(var(--b3)/var(--tw-bg-opacity)))!important}@supports (color:color-mix(in oklab, black, black)){.\!btn:hover{background-color:color-mix(in oklab, oklch(var(--btn-color,var(--b2)) / var(--tw-bg-opacity,1)) 90%, black)!important;border-color:color-mix(in oklab, oklch(var(--btn-color,var(--b2)) / var(--tw-border-opacity,1)) 90%, black)!important}}@supports not (color:oklch(0% 0 0)){.\!btn:hover{background-color:var(--btn-color,var(--fallback-b2))!important;border-color:var(--btn-color,var(--fallback-b2))!important}}.\!btn.glass:hover{--glass-opacity:25%!important;--glass-border-opacity:15%!important}.btn.glass:hover{--glass-opacity:25%;--glass-border-opacity:15%}.btn-ghost:hover{border-color:#0000}@supports (color:oklch(0% 0 0)){.btn-ghost:hover{background-color:var(--fallback-bc,oklch(var(--bc)/.2))}}.btn-outline:hover{--tw-border-opacity:1;border-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-border-opacity)));--tw-bg-opacity:1;background-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-bg-opacity)));--tw-text-opacity:1;color:var(--fallback-b1,oklch(var(--b1)/var(--tw-text-opacity)))}.btn-outline.btn-primary:hover{--tw-text-opacity:1;color:var(--fallback-pc,oklch(var(--pc)/var(--tw-text-opacity)))}@supports (color:color-mix(in oklab, black, black)){.btn-outline.btn-primary:hover{background-color:color-mix(in oklab, var(--fallback-p,oklch(var(--p)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-p,oklch(var(--p)/1)) 90%, black)}}.btn-outline.btn-secondary:hover{--tw-text-opacity:1;color:var(--fallback-sc,oklch(var(--sc)/var(--tw-text-opacity)))}@supports (color:color-mix(in oklab, black, black)){.btn-outline.btn-secondary:hover{background-color:color-mix(in oklab, var(--fallback-s,oklch(var(--s)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-s,oklch(var(--s)/1)) 90%, black)}}.btn-outline.btn-accent:hover{--tw-text-opacity:1;color:var(--fallback-ac,oklch(var(--ac)/var(--tw-text-opacity)))}@supports (color:color-mix(in oklab, black, black)){.btn-outline.btn-accent:hover{background-color:color-mix(in oklab, var(--fallback-a,oklch(var(--a)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-a,oklch(var(--a)/1)) 90%, black)}}.btn-outline.btn-success:hover{--tw-text-opacity:1;color:var(--fallback-suc,oklch(var(--suc)/var(--tw-text-opacity)))}@supports (color:color-mix(in oklab, black, black)){.btn-outline.btn-success:hover{background-color:color-mix(in oklab, var(--fallback-su,oklch(var(--su)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-su,oklch(var(--su)/1)) 90%, black)}}.btn-outline.btn-info:hover{--tw-text-opacity:1;color:var(--fallback-inc,oklch(var(--inc)/var(--tw-text-opacity)))}@supports (color:color-mix(in oklab, black, black)){.btn-outline.btn-info:hover{background-color:color-mix(in oklab, var(--fallback-in,oklch(var(--in)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-in,oklch(var(--in)/1)) 90%, black)}}.btn-outline.btn-warning:hover{--tw-text-opacity:1;color:var(--fallback-wac,oklch(var(--wac)/var(--tw-text-opacity)))}@supports (color:color-mix(in oklab, black, black)){.btn-outline.btn-warning:hover{background-color:color-mix(in oklab, var(--fallback-wa,oklch(var(--wa)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-wa,oklch(var(--wa)/1)) 90%, black)}}.btn-outline.btn-error:hover{--tw-text-opacity:1;color:var(--fallback-erc,oklch(var(--erc)/var(--tw-text-opacity)))}@supports (color:color-mix(in oklab, black, black)){.btn-outline.btn-error:hover{background-color:color-mix(in oklab, var(--fallback-er,oklch(var(--er)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-er,oklch(var(--er)/1)) 90%, black)}}.btn-disabled:hover,.btn[disabled]:hover,.btn:disabled:hover{--tw-border-opacity:0;background-color:var(--fallback-n,oklch(var(--n)/var(--tw-bg-opacity)));--tw-bg-opacity:.2;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)));--tw-text-opacity:.2}.\!btn[disabled]:hover,.\!btn:disabled:hover{--tw-border-opacity:0!important;background-color:var(--fallback-n,oklch(var(--n)/var(--tw-bg-opacity)))!important;--tw-bg-opacity:.2!important;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)))!important;--tw-text-opacity:.2!important}@supports (color:color-mix(in oklab, black, black)){.btn:is(input[type=checkbox]:checked):hover,.btn:is(input[type=radio]:checked):hover{background-color:color-mix(in oklab, var(--fallback-p,oklch(var(--p)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-p,oklch(var(--p)/1)) 90%, black)}.\!btn:is(input[type=checkbox]:checked):hover,.\!btn:is(input[type=radio]:checked):hover{background-color:color-mix(in oklab, var(--fallback-p,oklch(var(--p)/1)) 90%, black)!important;border-color:color-mix(in oklab, var(--fallback-p,oklch(var(--p)/1)) 90%, black)!important}}.dropdown.dropdown-hover:hover .dropdown-content{--tw-scale-x:1;--tw-scale-y:1;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}@supports (color:oklch(0% 0 0)){:where(.\!menu li:not(.menu-title,.disabled)>:not(ul,details,.menu-title)):not(.active,.btn):hover,:where(.\!menu li:not(.menu-title,.disabled)>details>summary:not(.menu-title)):not(.active,.btn):hover{background-color:var(--fallback-bc,oklch(var(--bc)/.1))!important}}:where(.menu li:not(.menu-title,.disabled)>:not(ul,details,.menu-title)):not(.active,.btn):hover,:where(.menu li:not(.menu-title,.disabled)>details>summary:not(.menu-title)):not(.active,.btn):hover{cursor:pointer;outline-offset:2px;outline:2px solid #0000}@supports (color:oklch(0% 0 0)){:where(.menu li:not(.menu-title,.disabled)>:not(ul,details,.menu-title)):not(.active,.btn):hover,:where(.menu li:not(.menu-title,.disabled)>details>summary:not(.menu-title)):not(.active,.btn):hover{background-color:var(--fallback-bc,oklch(var(--bc)/.1))}}@supports (color:oklch(0% 0 0)){:where(.\!menu li:not(.menu-title,.disabled)>:not(ul,details,.menu-title)):not(.active,.btn):hover,:where(.\!menu li:not(.menu-title,.disabled)>details>summary:not(.menu-title)):not(.active,.btn):hover{background-color:var(--fallback-bc,oklch(var(--bc)/.1))!important}}@supports (color:oklch(0% 0 0)){:where(.\!menu li:not(.menu-title,.disabled)>:not(ul,details,.menu-title)):not(.active,.btn):hover,:where(.\!menu li:not(.menu-title,.disabled)>details>summary:not(.menu-title)):not(.active,.btn):hover{background-color:var(--fallback-bc,oklch(var(--bc)/.1))!important}}:where(.\!menu li:not(.menu-title,.disabled)>:not(ul,details,.menu-title)):not(.active,.btn):hover,:where(.\!menu li:not(.menu-title,.disabled)>details>summary:not(.menu-title)):not(.active,.btn):hover{cursor:pointer!important;outline-offset:2px!important;outline:2px solid #0000!important}@supports (color:oklch(0% 0 0)){:where(.\!menu li:not(.menu-title,.disabled)>:not(ul,details,.menu-title)):not(.active,.btn):hover,:where(.\!menu li:not(.menu-title,.disabled)>details>summary:not(.menu-title)):not(.active,.btn):hover{background-color:var(--fallback-bc,oklch(var(--bc)/.1))!important}}.tab[disabled],.tab[disabled]:hover{cursor:not-allowed;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)));--tw-text-opacity:.2}}
.dropdown:is(details) summary::-webkit-details-marker{display:none}
.input{appearance:none;border-radius:var(--rounded-btn,.5rem);--tw-bg-opacity:1;background-color:var(--fallback-b1,oklch(var(--b1)/var(--tw-bg-opacity)));border-width:1px;border-color:#0000;flex-shrink:1;height:3rem;padding-left:1rem;padding-right:1rem;font-size:1rem;line-height:1.5rem}
.input[type=number]::-webkit-inner-spin-button{margin-top:-1rem;margin-bottom:-1rem;margin-inline-end:-1rem}
.input-md[type=number]::-webkit-inner-spin-button{margin-top:-1rem;margin-bottom:-1rem;margin-inline-end:-1rem}
.input-sm[type=number]::-webkit-inner-spin-button{margin-top:0;margin-bottom:0;margin-inline-end:0}
.join .dropdown .join-item:first-child:not(:last-child),.join :first-child:not(:last-child) .dropdown .join-item{border-start-end-radius:inherit;border-end-end-radius:inherit}
.\!menu{flex-flow:column wrap!important;padding:.5rem!important;font-size:.875rem!important;line-height:1.25rem!important;display:flex!important}
.menu{flex-flow:column wrap;padding:.5rem;font-size:.875rem;line-height:1.25rem;display:flex}
.\!menu :where(li ul){white-space:nowrap!important;margin-inline-start:1rem!important;padding-inline-start:.5rem!important;position:relative!important}
.menu :where(li ul){white-space:nowrap;margin-inline-start:1rem;padding-inline-start:.5rem;position:relative}
.menu :where(li:not(.menu-title)>:not(ul,details,.menu-title,.btn)),.menu :where(li:not(.menu-title)>details>summary:not(.menu-title)){-webkit-user-select:none;user-select:none;grid-auto-columns:minmax(auto,max-content) auto max-content;grid-auto-flow:column;align-content:flex-start;align-items:center;gap:.5rem;display:grid}
.\!menu :where(li:not(.menu-title)>:not(ul,details,.menu-title,.btn)),.\!menu :where(li:not(.menu-title)>details>summary:not(.menu-title)){-webkit-user-select:none!important;user-select:none!important;grid-auto-columns:minmax(auto,max-content) auto max-content!important;grid-auto-flow:column!important;align-content:flex-start!important;align-items:center!important;gap:.5rem!important;display:grid!important}
.\!menu li.disabled{cursor:not-allowed!important;-webkit-user-select:none!important;user-select:none!important;color:var(--fallback-bc,oklch(var(--bc)/.3))!important}
.menu li.disabled{cursor:not-allowed;-webkit-user-select:none;user-select:none;color:var(--fallback-bc,oklch(var(--bc)/.3))}
.\!menu :where(li>.menu-dropdown:not(.menu-dropdown-show)){display:none!important}
.menu :where(li>.menu-dropdown:not(.menu-dropdown-show)){display:none}
:where(.\!menu li){flex-flow:column wrap!important;flex-shrink:0!important;align-items:stretch!important;display:flex!important;position:relative!important}
:where(.menu li){flex-flow:column wrap;flex-shrink:0;align-items:stretch;display:flex;position:relative}
:where(.\!menu li) .badge{justify-self:end!important}
:where(.menu li) .badge{justify-self:end}
.modal{pointer-events:none;opacity:0;overscroll-behavior:contain;z-index:999;width:100%;max-width:none;height:100%;max-height:none;color:inherit;background-color:#0000;justify-items:center;margin:0;padding:0;transition-property:transform,opacity,visibility;transition-duration:.2s;transition-timing-function:cubic-bezier(0,0,.2,1);display:grid;position:fixed;inset:0;overflow-y:hidden}
:where(.modal){align-items:center}
.modal-box{--tw-scale-x:.9;--tw-scale-y:.9;width:91.6667%;max-width:32rem;max-height:calc(100vh - 5em);transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));border-bottom-right-radius:var(--rounded-box,1rem);border-bottom-left-radius:var(--rounded-box,1rem);border-top-left-radius:var(--rounded-box,1rem);border-top-right-radius:var(--rounded-box,1rem);--tw-bg-opacity:1;background-color:var(--fallback-b1,oklch(var(--b1)/var(--tw-bg-opacity)));overscroll-behavior:contain;grid-row-start:1;grid-column-start:1;padding:1.5rem;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,-webkit-backdrop-filter,backdrop-filter;transition-duration:.2s;transition-timing-function:cubic-bezier(0,0,.2,1);overflow-y:auto;box-shadow:0 25px 50px -12px #00000040}
.modal-open,.modal:target,.modal-toggle:checked+.modal,.modal[open]{pointer-events:auto;visibility:visible;opacity:1}
.modal-action{justify-content:flex-end;margin-top:1.5rem;display:flex}
:root:has(:is(.modal-open,.modal:target,.modal-toggle:checked+.modal,.modal[open])){scrollbar-gutter:stable;overflow:hidden}
.select{cursor:pointer;-webkit-user-select:none;user-select:none;appearance:none;border-radius:var(--rounded-btn,.5rem);--tw-bg-opacity:1;background-color:var(--fallback-b1,oklch(var(--b1)/var(--tw-bg-opacity)));background-image:linear-gradient(45deg,#0000 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,#0000 50%);background-position:calc(100% - 20px) calc(1px + 50%),calc(100% - 16.1px) calc(1px + 50%);background-repeat:no-repeat;background-size:4px 4px,4px 4px;border-width:1px;border-color:#0000;height:3rem;min-height:3rem;padding-inline:1rem 2.5rem;font-size:.875rem;line-height:2;display:inline-flex}
.select[multiple]{height:auto}
.\!stats{border-radius:var(--rounded-box,1rem)!important;--tw-bg-opacity:1!important;background-color:var(--fallback-b1,oklch(var(--b1)/var(--tw-bg-opacity)))!important;--tw-text-opacity:1!important;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)))!important;display:inline-grid!important}
.stats{border-radius:var(--rounded-box,1rem);--tw-bg-opacity:1;background-color:var(--fallback-b1,oklch(var(--b1)/var(--tw-bg-opacity)));--tw-text-opacity:1;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)));display:inline-grid}
:where(.\!stats){grid-auto-flow:column!important;overflow-x:auto!important}
:where(.stats){grid-auto-flow:column;overflow-x:auto}
.stat{-moz-column-gap:1rem;border-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-border-opacity)));--tw-border-opacity:.1;grid-template-columns:repeat(1,1fr);column-gap:1rem;width:100%;padding:1rem 1.5rem;display:inline-grid}
.tabs{align-items:flex-end;display:grid}
:is(.tabs-lifted:has(.tab-content[class^=rounded-]) .tab:first-child:not(:is(.tab-active,[aria-selected=true])),.tabs-lifted:has(.tab-content[class*=\ rounded-]) .tab:first-child:not(:is(.tab-active,[aria-selected=true]))){border-bottom-color:#0000}
.tab{cursor:pointer;-webkit-user-select:none;user-select:none;appearance:none;text-align:center;--tab-padding:1rem;--tw-text-opacity:.5;--tab-color:var(--fallback-bc,oklch(var(--bc)/1));--tab-bg:var(--fallback-b1,oklch(var(--b1)/1));--tab-border-color:var(--fallback-b3,oklch(var(--b3)/1));height:2rem;color:var(--tab-color);flex-wrap:wrap;grid-row-start:1;justify-content:center;align-items:center;padding-inline-start:var(--tab-padding,1rem);padding-inline-end:var(--tab-padding,1rem);font-size:.875rem;line-height:2;display:inline-flex;position:relative}
.tab:is(input[type=radio]){border-bottom-right-radius:0;border-bottom-left-radius:0;width:auto}
.tab:is(input[type=radio]):after{--tw-content:attr(aria-label);content:var(--tw-content)}
.tab:not(input):empty{cursor:default;grid-column-start:span 9999}
:checked+.tab-content:nth-child(2),:is(.tab-active,[aria-selected=true])+.tab-content:nth-child(2){border-start-start-radius:0}
input.tab:checked+.tab-content,:is(.tab-active,[aria-selected=true])+.tab-content{display:block}
.table{border-radius:var(--rounded-box,1rem);text-align:left;width:100%;font-size:.875rem;line-height:1.25rem;position:relative}
.table :where(.table-pin-rows thead tr){z-index:1;--tw-bg-opacity:1;background-color:var(--fallback-b1,oklch(var(--b1)/var(--tw-bg-opacity)));position:sticky;top:0}
.table :where(.table-pin-rows tfoot tr){z-index:1;--tw-bg-opacity:1;background-color:var(--fallback-b1,oklch(var(--b1)/var(--tw-bg-opacity)));position:sticky;bottom:0}
.table :where(.table-pin-cols tr th){--tw-bg-opacity:1;background-color:var(--fallback-b1,oklch(var(--b1)/var(--tw-bg-opacity)));position:sticky;left:0;right:0}
.textarea{border-radius:var(--rounded-btn,.5rem);--tw-bg-opacity:1;background-color:var(--fallback-b1,oklch(var(--b1)/var(--tw-bg-opacity)));border-width:1px;border-color:#0000;flex-shrink:1;min-height:3rem;padding:.5rem 1rem;font-size:.875rem;line-height:2}
.toggle{--tglbg:var(--fallback-b1,oklch(var(--b1)/1));--handleoffset:1.5rem;--handleoffsetcalculator:calc(var(--handleoffset) * -1);--togglehandleborder:0 0;cursor:pointer;appearance:none;border-radius:var(--rounded-badge,1.9rem);width:3rem;height:1.5rem;color:var(--fallback-bc,oklch(var(--bc)/.5));transition:background, box-shadow var(--animation-input,.2s) ease-out;box-shadow:var(--handleoffsetcalculator) 0 0 2px var(--tglbg) inset, 0 0 0 2px var(--tglbg) inset, var(--togglehandleborder);background-color:currentColor;border-width:1px;border-color:currentColor;flex-shrink:0}
.alert-info{border-color:var(--fallback-in,oklch(var(--in)/.2));--tw-text-opacity:1;color:var(--fallback-inc,oklch(var(--inc)/var(--tw-text-opacity)));--alert-bg:var(--fallback-in,oklch(var(--in)/1));--alert-bg-mix:var(--fallback-b1,oklch(var(--b1)/1))}
.alert-success{border-color:var(--fallback-su,oklch(var(--su)/.2));--tw-text-opacity:1;color:var(--fallback-suc,oklch(var(--suc)/var(--tw-text-opacity)));--alert-bg:var(--fallback-su,oklch(var(--su)/1));--alert-bg-mix:var(--fallback-b1,oklch(var(--b1)/1))}
.alert-warning{border-color:var(--fallback-wa,oklch(var(--wa)/.2));--tw-text-opacity:1;color:var(--fallback-wac,oklch(var(--wac)/var(--tw-text-opacity)));--alert-bg:var(--fallback-wa,oklch(var(--wa)/1));--alert-bg-mix:var(--fallback-b1,oklch(var(--b1)/1))}
.alert-error{border-color:var(--fallback-er,oklch(var(--er)/.2));--tw-text-opacity:1;color:var(--fallback-erc,oklch(var(--erc)/var(--tw-text-opacity)));--alert-bg:var(--fallback-er,oklch(var(--er)/1));--alert-bg-mix:var(--fallback-b1,oklch(var(--b1)/1))}
.avatar-group :where(.avatar){--tw-border-opacity:1;border-width:4px;border-color:var(--fallback-b1,oklch(var(--b1)/var(--tw-border-opacity)));border-radius:9999px;overflow:hidden}
@media (prefers-reduced-motion:no-preference){.\!btn{animation:button-pop var(--animation-btn,.25s) ease-out!important}.btn{animation:button-pop var(--animation-btn,.25s) ease-out}}
.btn:active:hover,.btn:active:focus{transform:scale(var(--btn-focus-scale,.97));animation:ease-out button-pop}
.\!btn:active:hover,.\!btn:active:focus{transform:scale(var(--btn-focus-scale,.97))!important;animation:ease-out button-pop!important}
@supports not (color:oklch(0% 0 0)){.\!btn{background-color:var(--btn-color,var(--fallback-b2))!important;border-color:var(--btn-color,var(--fallback-b2))!important}.btn{background-color:var(--btn-color,var(--fallback-b2));border-color:var(--btn-color,var(--fallback-b2))}.btn-primary{--btn-color:var(--fallback-p)}.btn-error{--btn-color:var(--fallback-er)}}
@supports (color:color-mix(in oklab, black, black)){.btn-outline.btn-primary.btn-active{background-color:color-mix(in oklab, var(--fallback-p,oklch(var(--p)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-p,oklch(var(--p)/1)) 90%, black)}.btn-outline.btn-secondary.btn-active{background-color:color-mix(in oklab, var(--fallback-s,oklch(var(--s)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-s,oklch(var(--s)/1)) 90%, black)}.btn-outline.btn-accent.btn-active{background-color:color-mix(in oklab, var(--fallback-a,oklch(var(--a)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-a,oklch(var(--a)/1)) 90%, black)}.btn-outline.btn-success.btn-active{background-color:color-mix(in oklab, var(--fallback-su,oklch(var(--su)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-su,oklch(var(--su)/1)) 90%, black)}.btn-outline.btn-info.btn-active{background-color:color-mix(in oklab, var(--fallback-in,oklch(var(--in)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-in,oklch(var(--in)/1)) 90%, black)}.btn-outline.btn-warning.btn-active{background-color:color-mix(in oklab, var(--fallback-wa,oklch(var(--wa)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-wa,oklch(var(--wa)/1)) 90%, black)}.btn-outline.btn-error.btn-active{background-color:color-mix(in oklab, var(--fallback-er,oklch(var(--er)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-er,oklch(var(--er)/1)) 90%, black)}}
.\!btn:focus-visible{outline-offset:2px!important;outline-width:2px!important;outline-style:solid!important}
.btn:focus-visible{outline-offset:2px;outline-width:2px;outline-style:solid}
.btn-primary{--tw-text-opacity:1;color:var(--fallback-pc,oklch(var(--pc)/var(--tw-text-opacity)));outline-color:var(--fallback-p,oklch(var(--p)/1))}
@supports (color:oklch(0% 0 0)){.btn-primary{--btn-color:var(--p)}.btn-error{--btn-color:var(--er)}}
.btn-error{--tw-text-opacity:1;color:var(--fallback-erc,oklch(var(--erc)/var(--tw-text-opacity)));outline-color:var(--fallback-er,oklch(var(--er)/1))}
.\!btn.glass{--tw-shadow:0 0 #0000!important;--tw-shadow-colored:0 0 #0000!important;box-shadow:var(--tw-ring-offset-shadow,0 0 #0000), var(--tw-ring-shadow,0 0 #0000), var(--tw-shadow)!important;outline-color:currentColor!important}
.btn.glass{--tw-shadow:0 0 #0000;--tw-shadow-colored:0 0 #0000;box-shadow:var(--tw-ring-offset-shadow,0 0 #0000), var(--tw-ring-shadow,0 0 #0000), var(--tw-shadow);outline-color:currentColor}
.\!btn.glass.btn-active{--glass-opacity:25%!important;--glass-border-opacity:15%!important}
.btn.glass.btn-active{--glass-opacity:25%;--glass-border-opacity:15%}
.btn-ghost{color:currentColor;--tw-shadow:0 0 #0000;--tw-shadow-colored:0 0 #0000;box-shadow:var(--tw-ring-offset-shadow,0 0 #0000), var(--tw-ring-shadow,0 0 #0000), var(--tw-shadow);background-color:#0000;border-width:1px;border-color:#0000;outline-color:currentColor}
.btn-ghost.btn-active{background-color:var(--fallback-bc,oklch(var(--bc)/.2));border-color:#0000}
.btn-outline{--tw-text-opacity:1;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)));--tw-shadow:0 0 #0000;--tw-shadow-colored:0 0 #0000;box-shadow:var(--tw-ring-offset-shadow,0 0 #0000), var(--tw-ring-shadow,0 0 #0000), var(--tw-shadow);background-color:#0000;border-color:currentColor}
.btn-outline.btn-active{--tw-border-opacity:1;border-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-border-opacity)));--tw-bg-opacity:1;background-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-bg-opacity)));--tw-text-opacity:1;color:var(--fallback-b1,oklch(var(--b1)/var(--tw-text-opacity)))}
.btn-outline.btn-primary{--tw-text-opacity:1;color:var(--fallback-p,oklch(var(--p)/var(--tw-text-opacity)))}
.btn-outline.btn-primary.btn-active{--tw-text-opacity:1;color:var(--fallback-pc,oklch(var(--pc)/var(--tw-text-opacity)))}
.btn-outline.btn-secondary{--tw-text-opacity:1;color:var(--fallback-s,oklch(var(--s)/var(--tw-text-opacity)))}
.btn-outline.btn-secondary.btn-active{--tw-text-opacity:1;color:var(--fallback-sc,oklch(var(--sc)/var(--tw-text-opacity)))}
.btn-outline.btn-accent{--tw-text-opacity:1;color:var(--fallback-a,oklch(var(--a)/var(--tw-text-opacity)))}
.btn-outline.btn-accent.btn-active{--tw-text-opacity:1;color:var(--fallback-ac,oklch(var(--ac)/var(--tw-text-opacity)))}
.btn-outline.btn-success{--tw-text-opacity:1;color:var(--fallback-su,oklch(var(--su)/var(--tw-text-opacity)))}
.btn-outline.btn-success.btn-active{--tw-text-opacity:1;color:var(--fallback-suc,oklch(var(--suc)/var(--tw-text-opacity)))}
.btn-outline.btn-info{--tw-text-opacity:1;color:var(--fallback-in,oklch(var(--in)/var(--tw-text-opacity)))}
.btn-outline.btn-info.btn-active{--tw-text-opacity:1;color:var(--fallback-inc,oklch(var(--inc)/var(--tw-text-opacity)))}
.btn-outline.btn-warning{--tw-text-opacity:1;color:var(--fallback-wa,oklch(var(--wa)/var(--tw-text-opacity)))}
.btn-outline.btn-warning.btn-active{--tw-text-opacity:1;color:var(--fallback-wac,oklch(var(--wac)/var(--tw-text-opacity)))}
.btn-outline.btn-error{--tw-text-opacity:1;color:var(--fallback-er,oklch(var(--er)/var(--tw-text-opacity)))}
.btn-outline.btn-error.btn-active{--tw-text-opacity:1;color:var(--fallback-erc,oklch(var(--erc)/var(--tw-text-opacity)))}
.btn.btn-disabled,.btn[disabled],.btn:disabled{--tw-border-opacity:0;background-color:var(--fallback-n,oklch(var(--n)/var(--tw-bg-opacity)));--tw-bg-opacity:.2;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)));--tw-text-opacity:.2}
.\!btn.btn-disabled,.\!btn[disabled],.\!btn:disabled{--tw-border-opacity:0!important;background-color:var(--fallback-n,oklch(var(--n)/var(--tw-bg-opacity)))!important;--tw-bg-opacity:.2!important;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)))!important;--tw-text-opacity:.2!important}
.btn:is(input[type=checkbox]:checked),.btn:is(input[type=radio]:checked){--tw-border-opacity:1;border-color:var(--fallback-p,oklch(var(--p)/var(--tw-border-opacity)));--tw-bg-opacity:1;background-color:var(--fallback-p,oklch(var(--p)/var(--tw-bg-opacity)));--tw-text-opacity:1;color:var(--fallback-pc,oklch(var(--pc)/var(--tw-text-opacity)))}
.\!btn:is(input[type=checkbox]:checked),.\!btn:is(input[type=radio]:checked){--tw-border-opacity:1!important;border-color:var(--fallback-p,oklch(var(--p)/var(--tw-border-opacity)))!important;--tw-bg-opacity:1!important;background-color:var(--fallback-p,oklch(var(--p)/var(--tw-bg-opacity)))!important;--tw-text-opacity:1!important;color:var(--fallback-pc,oklch(var(--pc)/var(--tw-text-opacity)))!important}
.btn:is(input[type=checkbox]:checked):focus-visible,.btn:is(input[type=radio]:checked):focus-visible{outline-color:var(--fallback-p,oklch(var(--p)/1))}
.\!btn:is(input[type=checkbox]:checked):focus-visible,.\!btn:is(input[type=radio]:checked):focus-visible{outline-color:var(--fallback-p,oklch(var(--p)/1))!important}
@keyframes button-pop{0%{transform:scale(var(--btn-focus-scale,.98))}40%{transform:scale(1.02)}to{transform:scale(1)}}
.card.bordered{--tw-border-opacity:1;border-width:1px;border-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-border-opacity)))}
.checkbox:focus{box-shadow:none}
.checkbox:focus-visible{outline-offset:2px;outline-width:2px;outline-style:solid;outline-color:var(--fallback-bc,oklch(var(--bc)/1))}
.checkbox:disabled{cursor:not-allowed;--tw-bg-opacity:1;background-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-bg-opacity)));opacity:.2;border-width:0;border-color:#0000}
.checkbox:checked,.checkbox[aria-checked=true]{animation:checkmark var(--animation-input,.2s) ease-out;background-repeat:no-repeat;background-color:var(--chkbg);background-image:linear-gradient(-45deg, transparent 65%, var(--chkbg) 65.99%), linear-gradient(45deg, transparent 75%, var(--chkbg) 75.99%), linear-gradient(-45deg, var(--chkbg) 40%, transparent 40.99%), linear-gradient(45deg, var(--chkbg) 30%, var(--chkfg) 30.99%, var(--chkfg) 40%, transparent 40.99%), linear-gradient(-45deg, var(--chkfg) 50%, var(--chkbg) 50.99%)}
.checkbox:indeterminate{--tw-bg-opacity:1;background-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-bg-opacity)));animation:checkmark var(--animation-input,.2s) ease-out;background-repeat:no-repeat;background-image:linear-gradient(90deg, transparent 80%, var(--chkbg) 80%), linear-gradient(-90deg, transparent 80%, var(--chkbg) 80%), linear-gradient(0deg, var(--chkbg) 43%, var(--chkfg) 43%, var(--chkfg) 57%, var(--chkbg) 57%)}
.dropdown.dropdown-open .dropdown-content,.dropdown:focus .dropdown-content,.dropdown:focus-within .dropdown-content{--tw-scale-x:1;--tw-scale-y:1;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}
.input input{--tw-bg-opacity:1;background-color:var(--fallback-p,oklch(var(--p)/var(--tw-bg-opacity)));background-color:#0000}
.input input:focus{outline-offset:2px;outline:2px solid #0000}
.input[list]::-webkit-calendar-picker-indicator{line-height:1em}
.input-bordered{border-color:var(--fallback-bc,oklch(var(--bc)/.2))}
.input:focus,.input:focus-within{box-shadow:none;border-color:var(--fallback-bc,oklch(var(--bc)/.2));outline-offset:2px;outline-width:2px;outline-style:solid;outline-color:var(--fallback-bc,oklch(var(--bc)/.2))}
.input-error{--tw-border-opacity:1;border-color:var(--fallback-er,oklch(var(--er)/var(--tw-border-opacity)))}
.input-error:focus,.input-error:focus-within{--tw-border-opacity:1;border-color:var(--fallback-er,oklch(var(--er)/var(--tw-border-opacity)));outline-color:var(--fallback-er,oklch(var(--er)/1))}
.input-disabled,.input:disabled,.input[disabled]{cursor:not-allowed;--tw-border-opacity:1;border-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-border-opacity)));--tw-bg-opacity:1;background-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-bg-opacity)));color:var(--fallback-bc,oklch(var(--bc)/.4))}
.input:has(>input[disabled]){cursor:not-allowed;--tw-border-opacity:1;border-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-border-opacity)));--tw-bg-opacity:1;background-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-bg-opacity)));color:var(--fallback-bc,oklch(var(--bc)/.4))}
.input:has(>input[disabled])::-moz-placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.input-disabled::-moz-placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.input:disabled::-moz-placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.input[disabled]::-moz-placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.input-disabled::placeholder,.input:disabled::placeholder,.input[disabled]::placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.input:has(>input[disabled])::placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.input:has(>input[disabled])>input[disabled]{cursor:not-allowed}
.input::-webkit-date-and-time-value{text-align:inherit}
.join>:where(:not(:first-child)).btn{margin-inline-start:calc(var(--border-btn) * -1)}
.join>:where(:not(:first-child)).\!btn{margin-inline-start:calc(var(--border-btn) * -1)!important}
.\!loading{pointer-events:none!important;aspect-ratio:1!important;background-color:currentColor!important;width:1.5rem!important;display:inline-block!important;-webkit-mask-image:url("data:image/svg+xml,%3Csvg width='24' height='24' stroke='black' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cg transform-origin='center'%3E%3Ccircle cx='12' cy='12' r='9.5' fill='none' stroke-width='3' stroke-linecap='round'%3E%3CanimateTransform attributeName='transform' type='rotate' from='0 12 12' to='360 12 12' dur='2s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dasharray' values='0,150;42,150;42,150' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dashoffset' values='0;-16;-59' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3C/circle%3E%3C/g%3E%3C/svg%3E")!important;mask-image:url("data:image/svg+xml,%3Csvg width='24' height='24' stroke='black' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cg transform-origin='center'%3E%3Ccircle cx='12' cy='12' r='9.5' fill='none' stroke-width='3' stroke-linecap='round'%3E%3CanimateTransform attributeName='transform' type='rotate' from='0 12 12' to='360 12 12' dur='2s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dasharray' values='0,150;42,150;42,150' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dashoffset' values='0;-16;-59' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3C/circle%3E%3C/g%3E%3C/svg%3E")!important;-webkit-mask-position:50%!important;mask-position:50%!important;-webkit-mask-size:100%!important;mask-size:100%!important;-webkit-mask-repeat:no-repeat!important;mask-repeat:no-repeat!important}
.loading{pointer-events:none;aspect-ratio:1;background-color:currentColor;width:1.5rem;display:inline-block;-webkit-mask-image:url("data:image/svg+xml,%3Csvg width='24' height='24' stroke='black' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cg transform-origin='center'%3E%3Ccircle cx='12' cy='12' r='9.5' fill='none' stroke-width='3' stroke-linecap='round'%3E%3CanimateTransform attributeName='transform' type='rotate' from='0 12 12' to='360 12 12' dur='2s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dasharray' values='0,150;42,150;42,150' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dashoffset' values='0;-16;-59' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3C/circle%3E%3C/g%3E%3C/svg%3E");mask-image:url("data:image/svg+xml,%3Csvg width='24' height='24' stroke='black' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cg transform-origin='center'%3E%3Ccircle cx='12' cy='12' r='9.5' fill='none' stroke-width='3' stroke-linecap='round'%3E%3CanimateTransform attributeName='transform' type='rotate' from='0 12 12' to='360 12 12' dur='2s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dasharray' values='0,150;42,150;42,150' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dashoffset' values='0;-16;-59' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3C/circle%3E%3C/g%3E%3C/svg%3E");-webkit-mask-position:50%;mask-position:50%;-webkit-mask-size:100%;mask-size:100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}
.loading-spinner{-webkit-mask-image:url("data:image/svg+xml,%3Csvg width='24' height='24' stroke='black' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cg transform-origin='center'%3E%3Ccircle cx='12' cy='12' r='9.5' fill='none' stroke-width='3' stroke-linecap='round'%3E%3CanimateTransform attributeName='transform' type='rotate' from='0 12 12' to='360 12 12' dur='2s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dasharray' values='0,150;42,150;42,150' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dashoffset' values='0;-16;-59' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3C/circle%3E%3C/g%3E%3C/svg%3E");mask-image:url("data:image/svg+xml,%3Csvg width='24' height='24' stroke='black' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cg transform-origin='center'%3E%3Ccircle cx='12' cy='12' r='9.5' fill='none' stroke-width='3' stroke-linecap='round'%3E%3CanimateTransform attributeName='transform' type='rotate' from='0 12 12' to='360 12 12' dur='2s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dasharray' values='0,150;42,150;42,150' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dashoffset' values='0;-16;-59' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3C/circle%3E%3C/g%3E%3C/svg%3E")}
.loading-xs{width:1rem}
.loading-sm{width:1.25rem}
:where(.\!menu li:empty){--tw-bg-opacity:1!important;background-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-bg-opacity)))!important;opacity:.1!important;height:1px!important;margin:.5rem 1rem!important}
:where(.menu li:empty){--tw-bg-opacity:1;background-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-bg-opacity)));opacity:.1;height:1px;margin:.5rem 1rem}
.\!menu :where(li ul):before{bottom:.75rem!important;inset-inline-start:0!important;--tw-bg-opacity:1!important;background-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-bg-opacity)))!important;opacity:.1!important;content:""!important;width:1px!important;position:absolute!important;top:.75rem!important}
.menu :where(li ul):before{bottom:.75rem;inset-inline-start:0;--tw-bg-opacity:1;background-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-bg-opacity)));opacity:.1;content:"";width:1px;position:absolute;top:.75rem}
.menu :where(li:not(.menu-title)>:not(ul,details,.menu-title,.btn)),.menu :where(li:not(.menu-title)>details>summary:not(.menu-title)){border-radius:var(--rounded-btn,.5rem);text-align:start;text-wrap:balance;padding:.5rem 1rem;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,-webkit-backdrop-filter,backdrop-filter;transition-duration:.2s;transition-timing-function:cubic-bezier(0,0,.2,1)}
.\!menu :where(li:not(.menu-title)>:not(ul,details,.menu-title,.btn)),.\!menu :where(li:not(.menu-title)>details>summary:not(.menu-title)){border-radius:var(--rounded-btn,.5rem)!important;text-align:start!important;text-wrap:balance!important;padding:.5rem 1rem!important;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,-webkit-backdrop-filter,backdrop-filter!important;transition-duration:.2s!important;transition-timing-function:cubic-bezier(0,0,.2,1)!important}
:where(.menu li:not(.menu-title,.disabled)>:not(ul,details,.menu-title)):not(summary,.active,.btn).focus,:where(.menu li:not(.menu-title,.disabled)>:not(ul,details,.menu-title)):not(summary,.active,.btn):focus,:where(.menu li:not(.menu-title,.disabled)>:not(ul,details,.menu-title)):is(summary):not(.active,.btn):focus-visible,:where(.menu li:not(.menu-title,.disabled)>details>summary:not(.menu-title)):not(summary,.active,.btn).focus,:where(.menu li:not(.menu-title,.disabled)>details>summary:not(.menu-title)):not(summary,.active,.btn):focus,:where(.menu li:not(.menu-title,.disabled)>details>summary:not(.menu-title)):is(summary):not(.active,.btn):focus-visible{cursor:pointer;background-color:var(--fallback-bc,oklch(var(--bc)/.1));--tw-text-opacity:1;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)));outline-offset:2px;outline:2px solid #0000}
:where(.\!menu li:not(.menu-title,.disabled)>:not(ul,details,.menu-title)):not(summary,.active,.btn).focus,:where(.\!menu li:not(.menu-title,.disabled)>:not(ul,details,.menu-title)):not(summary,.active,.btn):focus,:where(.\!menu li:not(.menu-title,.disabled)>:not(ul,details,.menu-title)):is(summary):not(.active,.btn):focus-visible,:where(.\!menu li:not(.menu-title,.disabled)>details>summary:not(.menu-title)):not(summary,.active,.btn).focus,:where(.\!menu li:not(.menu-title,.disabled)>details>summary:not(.menu-title)):not(summary,.active,.btn):focus,:where(.\!menu li:not(.menu-title,.disabled)>details>summary:not(.menu-title)):is(summary):not(.active,.btn):focus-visible{cursor:pointer!important;background-color:var(--fallback-bc,oklch(var(--bc)/.1))!important;--tw-text-opacity:1!important;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)))!important;outline-offset:2px!important;outline:2px solid #0000!important}
.menu li>:not(ul,.menu-title,details,.btn):active,.menu li>:not(ul,.menu-title,details,.btn).active,.menu li>details>summary:active{--tw-bg-opacity:1;background-color:var(--fallback-n,oklch(var(--n)/var(--tw-bg-opacity)));--tw-text-opacity:1;color:var(--fallback-nc,oklch(var(--nc)/var(--tw-text-opacity)))}
.\!menu li>:not(ul,.menu-title,details,.btn):active,.\!menu li>:not(ul,.menu-title,details,.btn).active,.\!menu li>details>summary:active{--tw-bg-opacity:1!important;background-color:var(--fallback-n,oklch(var(--n)/var(--tw-bg-opacity)))!important;--tw-text-opacity:1!important;color:var(--fallback-nc,oklch(var(--nc)/var(--tw-text-opacity)))!important}
.\!menu :where(li>details>summary)::-webkit-details-marker{display:none!important}
.menu :where(li>details>summary)::-webkit-details-marker{display:none}
.menu :where(li>details>summary):after,.menu :where(li>.menu-dropdown-toggle):after{content:"";transform-origin:75% 75%;pointer-events:none;justify-self:end;width:.5rem;height:.5rem;margin-top:-.5rem;transition-property:transform,margin-top;transition-duration:.3s;transition-timing-function:cubic-bezier(.4,0,.2,1);display:block;transform:rotate(45deg);box-shadow:2px 2px}
.\!menu :where(li>details>summary):after,.\!menu :where(li>.menu-dropdown-toggle):after{content:""!important;transform-origin:75% 75%!important;pointer-events:none!important;justify-self:end!important;width:.5rem!important;height:.5rem!important;margin-top:-.5rem!important;transition-property:transform,margin-top!important;transition-duration:.3s!important;transition-timing-function:cubic-bezier(.4,0,.2,1)!important;display:block!important;transform:rotate(45deg)!important;box-shadow:2px 2px!important}
.menu :where(li>details[open]>summary):after,.menu :where(li>.menu-dropdown-toggle.menu-dropdown-show):after{margin-top:0;transform:rotate(225deg)}
.\!menu :where(li>details[open]>summary):after,.\!menu :where(li>.menu-dropdown-toggle.menu-dropdown-show):after{margin-top:0!important;transform:rotate(225deg)!important}
.mockup-browser .mockup-browser-toolbar .input{text-overflow:ellipsis;white-space:nowrap;--tw-bg-opacity:1;background-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-bg-opacity)));direction:ltr;width:24rem;height:1.75rem;margin-left:auto;margin-right:auto;padding-left:2rem;display:block;position:relative;overflow:hidden}
.mockup-browser .mockup-browser-toolbar .input:before{content:"";aspect-ratio:1;--tw-translate-y:-50%;height:.75rem;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));opacity:.6;border-width:2px;border-color:currentColor;border-radius:9999px;position:absolute;top:50%;left:.5rem}
.mockup-browser .mockup-browser-toolbar .input:after{content:"";--tw-translate-y:25%;--tw-rotate:-45deg;height:.5rem;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));opacity:.6;border-width:1px;border-color:currentColor;border-radius:9999px;position:absolute;top:50%;left:1.25rem}
.modal:not(dialog:not(.modal-open)),.modal::backdrop{background-color:#0006;animation:.2s ease-out modal-pop}
.modal-backdrop{z-index:-1;color:#0000;grid-row-start:1;grid-column-start:1;place-self:stretch stretch;display:grid}
.modal-open .modal-box,.modal-toggle:checked+.modal .modal-box,.modal:target .modal-box,.modal[open] .modal-box{--tw-translate-y:0px;--tw-scale-x:1;--tw-scale-y:1;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}
.modal-action>:not([hidden])~:not([hidden]){--tw-space-x-reverse:0;margin-right:calc(.5rem * var(--tw-space-x-reverse));margin-left:calc(.5rem * calc(1 - var(--tw-space-x-reverse)))}
.modal-action:where([dir=rtl],[dir=rtl] *)>:not([hidden])~:not([hidden]){--tw-space-x-reverse:1}
@keyframes modal-pop{0%{opacity:0}}
@keyframes progress-loading{50%{background-position-x:-115%}}
.select-bordered{border-color:var(--fallback-bc,oklch(var(--bc)/.2))}
.select:focus{box-shadow:none;border-color:var(--fallback-bc,oklch(var(--bc)/.2));outline-offset:2px;outline-width:2px;outline-style:solid;outline-color:var(--fallback-bc,oklch(var(--bc)/.2))}
.select-error{--tw-border-opacity:1;border-color:var(--fallback-er,oklch(var(--er)/var(--tw-border-opacity)))}
.select-error:focus{--tw-border-opacity:1;border-color:var(--fallback-er,oklch(var(--er)/var(--tw-border-opacity)));outline-color:var(--fallback-er,oklch(var(--er)/1))}
.select-disabled,.select:disabled,.select[disabled]{cursor:not-allowed;--tw-border-opacity:1;border-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-border-opacity)));--tw-bg-opacity:1;background-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-bg-opacity)));color:var(--fallback-bc,oklch(var(--bc)/.4))}
.select-disabled::-moz-placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.select:disabled::-moz-placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.select[disabled]::-moz-placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.select-disabled::placeholder,.select:disabled::placeholder,.select[disabled]::placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.select-multiple,.select[multiple],.select[size].select:not([size="1"]){background-image:none;padding-right:1rem}
[dir=rtl] .select{background-position:12px calc(1px + 50%),16px calc(1px + 50%)}
:where(.\!stats)>:not([hidden])~:not([hidden]){--tw-divide-x-reverse:0!important;border-right-width:calc(1px * var(--tw-divide-x-reverse))!important;border-left-width:calc(1px * calc(1 - var(--tw-divide-x-reverse)))!important;--tw-divide-y-reverse:0!important;border-top-width:calc(0px * calc(1 - var(--tw-divide-y-reverse)))!important;border-bottom-width:calc(0px * var(--tw-divide-y-reverse))!important}
:where(.stats)>:not([hidden])~:not([hidden]){--tw-divide-x-reverse:0;border-right-width:calc(1px * var(--tw-divide-x-reverse));border-left-width:calc(1px * calc(1 - var(--tw-divide-x-reverse)));--tw-divide-y-reverse:0;border-top-width:calc(0px * calc(1 - var(--tw-divide-y-reverse)));border-bottom-width:calc(0px * var(--tw-divide-y-reverse))}
[dir=rtl] .\!stats>:not([hidden])~:not([hidden]){--tw-divide-x-reverse:1!important}
[dir=rtl] .stats>:not([hidden])~:not([hidden]){--tw-divide-x-reverse:1}
.tabs-lifted>.tab:focus-visible{border-end-end-radius:0;border-end-start-radius:0}
.tab:is(.tab-active,[aria-selected=true]):not(.tab-disabled):not([disabled]),.tab:is(input:checked){border-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-border-opacity)));--tw-border-opacity:1;--tw-text-opacity:1}
.tab:focus{outline-offset:2px;outline:2px solid #0000}
.tab:focus-visible{outline-offset:-5px;outline:2px solid}
.tab-disabled,.tab[disabled]{cursor:not-allowed;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)));--tw-text-opacity:.2}
.tabs-bordered>.tab{border-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-border-opacity)));--tw-border-opacity:.2;border-style:solid;border-bottom-width:calc(var(--tab-border,1px) + 1px)}
.tabs-lifted>.tab{border:var(--tab-border,1px) solid transparent;border-width:0 0 var(--tab-border,1px) 0;border-bottom-color:var(--tab-border-color);padding-inline-start:var(--tab-padding,1rem);padding-inline-end:var(--tab-padding,1rem);padding-top:var(--tab-border,1px);border-start-start-radius:var(--tab-radius,.5rem);border-start-end-radius:var(--tab-radius,.5rem)}
.tabs-lifted>.tab:is(.tab-active,[aria-selected=true]):not(.tab-disabled):not([disabled]),.tabs-lifted>.tab:is(input:checked){background-color:var(--tab-bg);border-width:var(--tab-border,1px) var(--tab-border,1px) 0 var(--tab-border,1px);border-inline-start-color:var(--tab-border-color);border-inline-end-color:var(--tab-border-color);border-top-color:var(--tab-border-color);padding-inline-start:calc(var(--tab-padding,1rem) - var(--tab-border,1px));padding-inline-end:calc(var(--tab-padding,1rem) - var(--tab-border,1px));padding-bottom:var(--tab-border,1px);padding-top:0}
.tabs-lifted>.tab:is(.tab-active,[aria-selected=true]):not(.tab-disabled):not([disabled]):before,.tabs-lifted>.tab:is(input:checked):before{z-index:1;content:"";width:calc(100% + var(--tab-radius,.5rem) * 2);height:var(--tab-radius,.5rem);background-size:var(--tab-radius,.5rem);--tab-grad:calc(69% - var(--tab-border,1px));--radius-start:radial-gradient(circle at top left, transparent var(--tab-grad), var(--tab-border-color) calc(var(--tab-grad) + .25px), var(--tab-border-color) calc(var(--tab-grad) + var(--tab-border,1px)), var(--tab-bg) calc(var(--tab-grad) + var(--tab-border,1px) + .25px));--radius-end:radial-gradient(circle at top right, transparent var(--tab-grad), var(--tab-border-color) calc(var(--tab-grad) + .25px), var(--tab-border-color) calc(var(--tab-grad) + var(--tab-border,1px)), var(--tab-bg) calc(var(--tab-grad) + var(--tab-border,1px) + .25px));background-position:0 0,100% 0;background-repeat:no-repeat;background-image:var(--radius-start), var(--radius-end);display:block;position:absolute;bottom:0}
.tabs-lifted>.tab:is(.tab-active,[aria-selected=true]):not(.tab-disabled):not([disabled]):first-child:before,.tabs-lifted>.tab:is(input:checked):first-child:before{background-image:var(--radius-end);background-position:100% 0}
[dir=rtl] .tabs-lifted>.tab:is(.tab-active,[aria-selected=true]):not(.tab-disabled):not([disabled]):first-child:before,[dir=rtl] .tabs-lifted>.tab:is(input:checked):first-child:before,.tabs-lifted>.tab:is(.tab-active,[aria-selected=true]):not(.tab-disabled):not([disabled]):last-child:before,.tabs-lifted>.tab:is(input:checked):last-child:before{background-image:var(--radius-start);background-position:0 0}
[dir=rtl] .tabs-lifted>.tab:is(.tab-active,[aria-selected=true]):not(.tab-disabled):not([disabled]):last-child:before,[dir=rtl] .tabs-lifted>.tab:is(input:checked):last-child:before,.tabs-lifted>:is(.tab-active,[aria-selected=true]):not(.tab-disabled):not([disabled])+.tabs-lifted :is(.tab-active,[aria-selected=true]):not(.tab-disabled):not([disabled]):before,.tabs-lifted>.tab:is(input:checked)+.tabs-lifted .tab:is(input:checked):before{background-image:var(--radius-end);background-position:100% 0}
.tabs-boxed{border-radius:var(--rounded-btn,.5rem);--tw-bg-opacity:1;background-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-bg-opacity)));padding:.25rem}
.tabs-boxed :is(.tab-active,[aria-selected=true]):not(.tab-disabled):not([disabled]),.tabs-boxed :is(input:checked){--tw-bg-opacity:1;background-color:var(--fallback-p,oklch(var(--p)/var(--tw-bg-opacity)));--tw-text-opacity:1;color:var(--fallback-pc,oklch(var(--pc)/var(--tw-text-opacity)))}
.table:where([dir=rtl],[dir=rtl] *){text-align:right}
.table :where(th,td){vertical-align:middle;padding:.75rem 1rem}
.table tr.active,.table tr.active:nth-child(2n),.table-zebra tbody tr:nth-child(2n){--tw-bg-opacity:1;background-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-bg-opacity)))}
.table-zebra tr.active,.table-zebra tr.active:nth-child(2n),.table-zebra-zebra tbody tr:nth-child(2n){--tw-bg-opacity:1;background-color:var(--fallback-b3,oklch(var(--b3)/var(--tw-bg-opacity)))}
.table :where(thead tr,tbody tr:not(:last-child),tbody tr:first-child:last-child){--tw-border-opacity:1;border-bottom-width:1px;border-bottom-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-border-opacity)))}
.table :where(thead,tfoot){white-space:nowrap;color:var(--fallback-bc,oklch(var(--bc)/.6));font-size:.75rem;font-weight:700;line-height:1rem}
.table :where(tfoot){--tw-border-opacity:1;border-top-width:1px;border-top-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-border-opacity)))}
.textarea-bordered{border-color:var(--fallback-bc,oklch(var(--bc)/.2))}
.textarea:focus{box-shadow:none;border-color:var(--fallback-bc,oklch(var(--bc)/.2));outline-offset:2px;outline-width:2px;outline-style:solid;outline-color:var(--fallback-bc,oklch(var(--bc)/.2))}
.textarea-error{--tw-border-opacity:1;border-color:var(--fallback-er,oklch(var(--er)/var(--tw-border-opacity)))}
.textarea-error:focus{--tw-border-opacity:1;border-color:var(--fallback-er,oklch(var(--er)/var(--tw-border-opacity)));outline-color:var(--fallback-er,oklch(var(--er)/1))}
.textarea-disabled,.textarea:disabled,.textarea[disabled]{cursor:not-allowed;--tw-border-opacity:1;border-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-border-opacity)));--tw-bg-opacity:1;background-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-bg-opacity)));color:var(--fallback-bc,oklch(var(--bc)/.4))}
.textarea-disabled::-moz-placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.textarea:disabled::-moz-placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.textarea[disabled]::-moz-placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.textarea-disabled::placeholder,.textarea:disabled::placeholder,.textarea[disabled]::placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
[dir=rtl] .toggle{--handleoffsetcalculator:calc(var(--handleoffset) * 1)}
.toggle:focus-visible{outline-offset:2px;outline-width:2px;outline-style:solid;outline-color:var(--fallback-bc,oklch(var(--bc)/.2))}
.toggle:hover{background-color:currentColor}
.toggle:checked,.toggle[aria-checked=true]{--handleoffsetcalculator:var(--handleoffset);--tw-text-opacity:1;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)));background-image:none}
[dir=rtl] .toggle:checked,[dir=rtl] .toggle[aria-checked=true]{--handleoffsetcalculator:calc(var(--handleoffset) * -1)}
.toggle:indeterminate{--tw-text-opacity:1;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)));box-shadow:calc(var(--handleoffset) / 2) 0 0 2px var(--tglbg) inset, calc(var(--handleoffset) / -2) 0 0 2px var(--tglbg) inset, 0 0 0 2px var(--tglbg) inset}
[dir=rtl] .toggle:indeterminate{box-shadow:calc(var(--handleoffset) / 2) 0 0 2px var(--tglbg) inset, calc(var(--handleoffset) / -2) 0 0 2px var(--tglbg) inset, 0 0 0 2px var(--tglbg) inset}
.toggle-primary:focus-visible{outline-color:var(--fallback-p,oklch(var(--p)/1))}
.toggle-primary:checked,.toggle-primary[aria-checked=true]{border-color:var(--fallback-p,oklch(var(--p)/var(--tw-border-opacity)));--tw-border-opacity:.1;--tw-bg-opacity:1;background-color:var(--fallback-p,oklch(var(--p)/var(--tw-bg-opacity)));--tw-text-opacity:1;color:var(--fallback-pc,oklch(var(--pc)/var(--tw-text-opacity)))}
.toggle:disabled{cursor:not-allowed;--tw-border-opacity:1;border-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-border-opacity)));opacity:.3;--togglehandleborder:0 0 0 3px var(--fallback-bc,oklch(var(--bc)/1)) inset, var(--handleoffsetcalculator) 0 0 3px var(--fallback-bc,oklch(var(--bc)/1)) inset;background-color:#0000}
.btn-xs{height:1.5rem;min-height:1.5rem;padding-left:.5rem;padding-right:.5rem;font-size:.75rem}
.btn-sm{height:2rem;min-height:2rem;padding-left:.75rem;padding-right:.75rem;font-size:.875rem}
.btn-square:where(.btn-xs){width:1.5rem;height:1.5rem;padding:0}
.btn-square:where(.btn-sm){width:2rem;height:2rem;padding:0}
.btn-square:where(.btn-md){width:3rem;height:3rem;padding:0}
.btn-square:where(.btn-lg){width:4rem;height:4rem;padding:0}
.btn-circle:where(.btn-xs){border-radius:9999px;width:1.5rem;height:1.5rem;padding:0}
.btn-circle:where(.btn-sm){border-radius:9999px;width:2rem;height:2rem;padding:0}
[type=checkbox].checkbox-sm{width:1.25rem;height:1.25rem}
.input-sm{height:2rem;padding-left:.75rem;padding-right:.75rem;font-size:.875rem;line-height:2rem}
.select-sm{height:2rem;min-height:2rem;padding-left:.75rem;padding-right:2rem;font-size:.875rem;line-height:2rem}
[dir=rtl] .select-sm{padding-left:2rem;padding-right:.75rem}
.tabs-md :where(.tab){--tab-padding:1rem;height:2rem;font-size:.875rem;line-height:2}
.tabs-lg :where(.tab){--tab-padding:1.25rem;height:3rem;font-size:1.125rem;line-height:2}
.tabs-sm :where(.tab){--tab-padding:.75rem;height:1.5rem;font-size:.875rem;line-height:.75rem}
.tabs-xs :where(.tab){--tab-padding:.5rem;height:1.25rem;font-size:.75rem;line-height:.75rem}
[type=checkbox].toggle-sm{--handleoffset:.75rem;width:2rem;height:1.25rem}
.join.join-vertical>:where(:not(:first-child)).btn{margin-top:calc(var(--border-btn) * -1)}
.join.join-vertical>:where(:not(:first-child)).\!btn{margin-top:calc(var(--border-btn) * -1)!important}
.join.join-horizontal>:where(:not(:first-child)).btn{margin-inline-start:calc(var(--border-btn) * -1);margin-top:0}
.join.join-horizontal>:where(:not(:first-child)).\!btn{margin-inline-start:calc(var(--border-btn) * -1)!important;margin-top:0!important}
.modal-top :where(.modal-box){--tw-translate-y:-2.5rem;--tw-scale-x:1;--tw-scale-y:1;width:100%;max-width:none;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));border-bottom-right-radius:var(--rounded-box,1rem);border-bottom-left-radius:var(--rounded-box,1rem);border-top-left-radius:0;border-top-right-radius:0}
.modal-middle :where(.modal-box){--tw-translate-y:0px;--tw-scale-x:.9;--tw-scale-y:.9;width:91.6667%;max-width:32rem;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));border-top-left-radius:var(--rounded-box,1rem);border-top-right-radius:var(--rounded-box,1rem);border-bottom-right-radius:var(--rounded-box,1rem);border-bottom-left-radius:var(--rounded-box,1rem)}
.modal-bottom :where(.modal-box){--tw-translate-y:2.5rem;--tw-scale-x:1;--tw-scale-y:1;width:100%;max-width:none;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));border-top-left-radius:var(--rounded-box,1rem);border-top-right-radius:var(--rounded-box,1rem);border-bottom-right-radius:0;border-bottom-left-radius:0}
.prose :where(a strong):not(:where([class~=not-prose],[class~=not-prose] *)),.prose :where(blockquote strong):not(:where([class~=not-prose],[class~=not-prose] *)),.prose :where(thead th strong):not(:where([class~=not-prose],[class~=not-prose] *)){color:inherit}
.prose :where(blockquote):not(:where([class~=not-prose],[class~=not-prose] *)){color:var(--tw-prose-quotes);border-inline-start-width:.25rem;border-inline-start-color:var(--tw-prose-quote-borders);quotes:"“""”""‘""’";margin-top:1.6em;margin-bottom:1.6em;padding-inline-start:1em;font-style:italic;font-weight:500}
.prose :where(blockquote p:first-of-type):not(:where([class~=not-prose],[class~=not-prose] *)):before{content:open-quote}
.prose :where(blockquote p:last-of-type):not(:where([class~=not-prose],[class~=not-prose] *)):after{content:close-quote}
.prose :where(h4 code):not(:where([class~=not-prose],[class~=not-prose] *)),.prose :where(blockquote code):not(:where([class~=not-prose],[class~=not-prose] *)),.prose :where(thead th code):not(:where([class~=not-prose],[class~=not-prose] *)){color:inherit}
.prose :where(table):not(:where([class~=not-prose],[class~=not-prose] *)){table-layout:auto;width:100%;margin-top:2em;margin-bottom:2em;font-size:.875em;line-height:1.71429}
.prose-sm :where(blockquote):not(:where([class~=not-prose],[class~=not-prose] *)){margin-top:1.33333em;margin-bottom:1.33333em;padding-inline-start:1.11111em}
.prose-sm :where(table):not(:where([class~=not-prose],[class~=not-prose] *)){font-size:.857143em;line-height:1.5}
.y-container{width:100%;max-width:1160px;margin-left:auto;margin-right:auto;padding-left:1.25rem;padding-right:1.25rem}
@media (min-width:640px){.y-container{padding-left:1.5rem;padding-right:1.5rem}}
.y-page{width:100%;max-width:1160px;margin-left:auto;margin-right:auto;padding-left:1.25rem;padding-right:1.25rem}
@media (min-width:640px){.y-page{padding-left:1.5rem;padding-right:1.5rem}}
.y-page{flex-direction:column;gap:2rem;padding-top:2rem;padding-bottom:2rem;display:flex}
@media (min-width:640px){.y-page{padding-top:2.5rem;padding-bottom:2.5rem}}
.y-eyebrow{letter-spacing:.08em;text-transform:uppercase;--tw-text-opacity:1;color:rgb(var(--y-mint-text) / var(--tw-text-opacity,1));font-family:Geist Mono,ui-monospace,SFMono-Regular,Menlo,Consolas,PingFang SC,Microsoft YaHei UI,Microsoft YaHei,Noto Sans CJK SC,Noto Sans SC,monospace;font-size:.75rem;line-height:1rem}
.y-label{letter-spacing:.08em;text-transform:uppercase;--tw-text-opacity:1;color:rgb(var(--y-faint) / var(--tw-text-opacity,1));font-family:Geist Mono,ui-monospace,SFMono-Regular,Menlo,Consolas,PingFang SC,Microsoft YaHei UI,Microsoft YaHei,Noto Sans CJK SC,Noto Sans SC,monospace;font-size:.75rem;line-height:1rem}
.y-h3{letter-spacing:-.01em;--tw-text-opacity:1;color:rgb(var(--y-text) / var(--tw-text-opacity,1));font-size:1.25rem;font-weight:600;line-height:1.75rem}
.y-domain{word-break:break-all;--tw-text-opacity:1;color:rgb(var(--y-text) / var(--tw-text-opacity,1));font-family:Geist Mono,ui-monospace,SFMono-Regular,Menlo,Consolas,PingFang SC,Microsoft YaHei UI,Microsoft YaHei,Noto Sans CJK SC,Noto Sans SC,monospace;font-weight:500}
.y-panel{--tw-border-opacity:1;border-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));--tw-bg-opacity:1;background-color:rgb(var(--y-surface) / var(--tw-bg-opacity,1));box-shadow:var(--y-shadow);border-radius:24px}
.y-inset{--tw-border-opacity:1;border-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));--tw-bg-opacity:1;background-color:rgb(var(--y-bg) / var(--tw-bg-opacity,1));border-radius:16px}
.y-panel-header{--tw-border-opacity:1;border-bottom-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.75rem;padding:1rem 1.25rem;display:flex}
.y-divider{--tw-border-opacity:1;border-top-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1))}
.y-link-tile{--tw-border-opacity:1;border-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));--tw-bg-opacity:1;background-color:rgb(var(--y-surface) / var(--tw-bg-opacity,1));box-shadow:var(--y-shadow);border-radius:24px;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke;transition-duration:.15s;transition-timing-function:cubic-bezier(.4,0,.2,1);display:block}
.y-link-tile:hover{--tw-border-opacity:1;border-color:rgb(var(--y-line-strong) / var(--tw-border-opacity,1));--tw-bg-opacity:1;background-color:rgb(var(--y-surface-2) / var(--tw-bg-opacity,1))}
.y-chip{--tw-border-opacity:1;border-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));--tw-bg-opacity:1;background-color:rgb(var(--y-surface-2) / var(--tw-bg-opacity,1));--tw-text-opacity:1;color:rgb(var(--y-muted) / var(--tw-text-opacity,1));border-radius:9999px;align-items:center;gap:.375rem;padding:.125rem .625rem;font-size:.75rem;line-height:1rem;display:inline-flex}
.y-chip-mint{--tw-text-opacity:1;color:rgb(var(--y-mint-text) / var(--tw-text-opacity,1));background:rgb(var(--y-mint) / .1);border-width:1px;border-color:rgb(var(--y-mint) / .35);border-radius:9999px;align-items:center;gap:.375rem;padding:.125rem .625rem;font-size:.75rem;font-weight:500;line-height:1rem;display:inline-flex}
.y-chip-danger{--tw-text-opacity:1;color:rgb(var(--y-danger-text) / var(--tw-text-opacity,1));background:rgb(var(--y-danger) / .1);border-width:1px;border-color:rgb(var(--y-danger) / .35);border-radius:9999px;align-items:center;gap:.375rem;padding:.125rem .625rem;font-size:.75rem;font-weight:500;line-height:1rem;display:inline-flex}
.y-chip-warn{--tw-text-opacity:1;color:rgb(var(--y-warn) / var(--tw-text-opacity,1));background:rgb(var(--y-warn) / .1);border-width:1px;border-color:rgb(var(--y-warn) / .35);border-radius:9999px;align-items:center;gap:.375rem;padding:.125rem .625rem;font-size:.75rem;font-weight:500;line-height:1rem;display:inline-flex}
.y-chip-info{--tw-text-opacity:1;color:rgb(var(--y-info) / var(--tw-text-opacity,1));background:rgb(var(--y-info) / .1);border-width:1px;border-color:rgb(var(--y-info) / .35);border-radius:9999px;align-items:center;gap:.375rem;padding:.125rem .625rem;font-size:.75rem;font-weight:500;line-height:1rem;display:inline-flex}
:is(button,a).y-chip,:is(button,a).y-chip-mint,:is(button,a).y-chip-danger,:is(button,a).y-chip-warn,:is(button,a).y-chip-info{transition-property:color,background-color,border-color,text-decoration-color,fill,stroke;transition-duration:.15s;transition-timing-function:cubic-bezier(.4,0,.2,1)}
:is(button,a).y-chip:hover,:is(button,a).y-chip-mint:hover,:is(button,a).y-chip-danger:hover,:is(button,a).y-chip-warn:hover,:is(button,a).y-chip-info:hover{--tw-border-opacity:1;border-color:rgb(var(--y-line-strong) / var(--tw-border-opacity,1))}
.y-tag{--tw-border-opacity:1;border-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));--tw-bg-opacity:1;background-color:rgb(var(--y-surface-2) / var(--tw-bg-opacity,1));text-transform:uppercase;letter-spacing:.025em;--tw-text-opacity:1;color:rgb(var(--y-mint-text) / var(--tw-text-opacity,1));border-radius:12px;align-items:center;padding:.125rem .375rem;font-family:Geist Mono,ui-monospace,SFMono-Regular,Menlo,Consolas,PingFang SC,Microsoft YaHei UI,Microsoft YaHei,Noto Sans CJK SC,Noto Sans SC,monospace;font-size:11px;font-weight:500;display:inline-flex}
.y-icon-tile{--tw-border-opacity:1;border-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));--tw-bg-opacity:1;background-color:rgb(var(--y-surface-2) / var(--tw-bg-opacity,1));--tw-text-opacity:1;width:2.75rem;height:2.75rem;color:rgb(var(--y-mint-text) / var(--tw-text-opacity,1));border-radius:9999px;flex-shrink:0;justify-content:center;align-items:center;display:inline-flex}
.y-dot{border-radius:9999px;flex-shrink:0;width:.5rem;height:.5rem;display:inline-block}
.y-table{text-align:left;width:100%;font-size:.875rem;line-height:1.25rem}
.y-table thead th{white-space:nowrap;--tw-border-opacity:1;border-bottom-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));text-transform:uppercase;letter-spacing:.08em;--tw-text-opacity:1;color:rgb(var(--y-faint) / var(--tw-text-opacity,1));padding:.75rem 1rem;font-family:Geist Mono,ui-monospace,SFMono-Regular,Menlo,Consolas,PingFang SC,Microsoft YaHei UI,Microsoft YaHei,Noto Sans CJK SC,Noto Sans SC,monospace;font-size:11px;font-weight:400}
.y-table tbody td{--tw-border-opacity:1;border-bottom-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));vertical-align:middle;--tw-text-opacity:1;color:rgb(var(--y-text) / var(--tw-text-opacity,1));padding:.75rem 1rem}
.y-table tbody tr:last-child td{border-bottom-width:0}
.y-table tbody tr{transition-property:color,background-color,border-color,text-decoration-color,fill,stroke;transition-duration:.1s;transition-timing-function:cubic-bezier(.4,0,.2,1)}
.y-table tbody tr:hover{background:rgb(var(--y-surface-2) / .6)}
.y-field{flex-direction:column;gap:.375rem;display:flex}
.y-field-label{--tw-text-opacity:1;color:rgb(var(--y-text) / var(--tw-text-opacity,1));font-size:.875rem;font-weight:500;line-height:1.25rem}
.y-field-hint{--tw-text-opacity:1;color:rgb(var(--y-faint) / var(--tw-text-opacity,1));font-size:.75rem;line-height:1rem}
.y-dot-grid{background-image:radial-gradient(rgb(var(--y-dot) / var(--y-dot-alpha)) 1px, transparent 1px);background-size:24px 24px;-webkit-mask-image:radial-gradient(#000 35%,#0000 78%);mask-image:radial-gradient(#000 35%,#0000 78%)}
.\!btn,.btn{text-transform:none;letter-spacing:0;--tw-shadow:0 0 #0000;--tw-shadow-colored:0 0 #0000;box-shadow:var(--tw-ring-offset-shadow,0 0 #0000), var(--tw-ring-shadow,0 0 #0000), var(--tw-shadow);border-radius:9999px;font-weight:600}
.\!btn{height:2.75rem!important;min-height:2.75rem!important}
.btn{height:2.75rem;min-height:2.75rem}
.btn-sm{height:2.125rem;min-height:2.125rem}
.btn-xs{height:1.625rem;min-height:1.625rem}
.btn-primary:hover{background-color:rgb(var(--y-mint-hover));border-color:rgb(var(--y-mint-hover))}
.btn:disabled,.btn.btn-disabled{background-color:rgb(var(--y-surface-2) / .6);color:rgb(var(--y-faint) / .8);border-color:#0000}
.\!btn:disabled,.\!btn.btn-disabled{background-color:rgb(var(--y-surface-2) / .6)!important;color:rgb(var(--y-faint) / .8)!important;border-color:#0000!important}
.btn-ghost:disabled,.btn-ghost.btn-disabled{background-color:#0000}
.btn-primary:disabled,.btn-primary.btn-disabled{background-color:rgb(var(--y-mint) / .22);color:rgb(var(--y-text) / .55);border-color:#0000}
.btn-ghost{--tw-text-opacity:1;color:rgb(var(--y-text) / var(--tw-text-opacity,1))}
.btn-outline{border-color:rgb(var(--y-line-strong));color:rgb(var(--y-text))}
.btn-outline:hover{background-color:rgb(var(--y-surface-2));border-color:rgb(var(--y-mint) / .45);color:rgb(var(--y-text))}
.input,.select,.textarea,.file-input{background-color:rgb(var(--y-surface-2) / .55);border-color:rgb(var(--y-line-strong));color:rgb(var(--y-text));border-radius:16px}
.input-bordered,.select-bordered,.textarea-bordered{border-color:rgb(var(--y-line-strong))}
.input:focus,.input:focus-within,.select:focus,.textarea:focus{outline:2px solid rgb(var(--y-mint) / .45);outline-offset:0;border-color:rgb(var(--y-mint) / .7)}
.input::-moz-placeholder{color:rgb(var(--y-faint))}
.textarea::-moz-placeholder{color:rgb(var(--y-faint))}
.input::placeholder,.textarea::placeholder{color:rgb(var(--y-faint))}
.dropdown-content,.modal-box{--tw-border-opacity:1;border-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));box-shadow:var(--y-shadow);background-color:rgb(var(--y-surface));border-radius:20px}
.modal-box{box-shadow:var(--y-shadow);border-radius:28px}
.modal-backdrop,.modal{background-color:#04050699}
.menu li>:not(ul,.menu-title,details,.btn):active,.menu li>:not(ul,.menu-title,details,.btn).active{background-color:rgb(var(--y-surface-2));color:rgb(var(--y-text))}
.\!menu li>:not(ul,.menu-title,details,.btn):active,.\!menu li>:not(ul,.menu-title,details,.btn).active{background-color:rgb(var(--y-surface-2))!important;color:rgb(var(--y-text))!important}
.toggle:checked,.checkbox:checked{--chkbg:rgb(var(--y-mint));--chkfg:rgb(var(--y-on-mint))}
.tabs-boxed{--tw-border-opacity:1;border-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));--tw-bg-opacity:1;background-color:rgb(var(--y-surface) / var(--tw-bg-opacity,1));border-radius:9999px;padding:.25rem}
.tabs-boxed .tab{border-radius:9999px}
.tabs-boxed .tab-active:not(.tab-disabled):not([disabled]){background-color:rgb(var(--y-surface-2));color:rgb(var(--y-text))}
.alert{--tw-border-opacity:1;border-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));--tw-bg-opacity:1;background-color:rgb(var(--y-surface) / var(--tw-bg-opacity,1));--tw-text-opacity:1;color:rgb(var(--y-text) / var(--tw-text-opacity,1));--tw-shadow:0 0 #0000;--tw-shadow-colored:0 0 #0000;box-shadow:var(--tw-ring-offset-shadow,0 0 #0000), var(--tw-ring-shadow,0 0 #0000), var(--tw-shadow);border-radius:24px}
.alert-success{color:rgb(var(--y-text));background:rgb(var(--y-mint) / .1);border-color:rgb(var(--y-mint) / .35)}
.alert-error{color:rgb(var(--y-danger-text));background:rgb(var(--y-danger) / .08);border-color:rgb(var(--y-danger) / .35)}
.alert-warning{color:rgb(var(--y-warn));background:rgb(var(--y-warn) / .08);border-color:rgb(var(--y-warn) / .35)}
.alert-info{color:rgb(var(--y-info));background:rgb(var(--y-info) / .08);border-color:rgb(var(--y-info) / .35)}
.table :where(thead,tfoot){text-transform:uppercase;letter-spacing:.08em;--tw-text-opacity:1;color:rgb(var(--y-faint) / var(--tw-text-opacity,1));font-family:Geist Mono,ui-monospace,SFMono-Regular,Menlo,Consolas,PingFang SC,Microsoft YaHei UI,Microsoft YaHei,Noto Sans CJK SC,Noto Sans SC,monospace;font-size:11px;font-weight:400}
.table :where(th,td){border-color:rgb(var(--y-line))}
.\!loading{color:rgb(var(--y-mint))!important}
.loading{color:rgb(var(--y-mint))}
.y-page-wide{flex-direction:column;gap:2rem;width:100%;max-width:1280px;margin-left:auto;margin-right:auto;padding:2rem 1.25rem;display:flex}
@media (min-width:640px){.y-page-wide{padding:2.5rem 1.5rem}}
.y-btn-ink{--tw-bg-opacity:1;background-color:rgb(var(--y-text) / var(--tw-bg-opacity,1));--tw-text-opacity:1;color:rgb(var(--y-bg) / var(--tw-text-opacity,1));border-radius:9999px;justify-content:center;align-items:center;gap:.5rem;min-height:2.5rem;padding-left:1.25rem;padding-right:1.25rem;font-size:.875rem;font-weight:700;line-height:1.25rem;transition-property:box-shadow;transition-duration:.15s;transition-timing-function:cubic-bezier(.4,0,.2,1);display:inline-flex}
.y-btn-ink:hover{box-shadow:0 0 0 4px rgb(var(--y-mint) / .25)}
.y-seg{--tw-border-opacity:1;border-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));--tw-bg-opacity:1;background-color:rgb(var(--y-surface) / var(--tw-bg-opacity,1));border-radius:9999px;gap:.125rem;padding:.25rem;display:inline-flex}
.y-seg>button,.y-seg>a{--tw-text-opacity:1;min-height:2.25rem;color:rgb(var(--y-muted) / var(--tw-text-opacity,1));border-radius:9999px;padding-left:1rem;padding-right:1rem;font-size:13px;font-weight:500;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke;transition-duration:.15s;transition-timing-function:cubic-bezier(.4,0,.2,1)}
.y-seg>button:hover,.y-seg>a:hover{--tw-text-opacity:1;color:rgb(var(--y-text) / var(--tw-text-opacity,1))}
.y-seg>.is-active,.y-seg>[aria-pressed=true]{--tw-bg-opacity:1;background-color:rgb(var(--y-line) / var(--tw-bg-opacity,1));--tw-text-opacity:1;color:rgb(var(--y-text) / var(--tw-text-opacity,1))}
a.y-card:hover,button.y-card:hover,.y-card.is-hoverable:hover{--tw-border-opacity:1;border-color:rgb(var(--y-line-strong) / var(--tw-border-opacity,1));--tw-bg-opacity:1;background-color:rgb(var(--y-surface-2) / var(--tw-bg-opacity,1));transform:translateY(-2px)}
.y-step-num-muted{--tw-bg-opacity:1;background-color:rgb(var(--y-surface-2) / var(--tw-bg-opacity,1));--tw-text-opacity:1;width:1.75rem;height:1.75rem;color:rgb(var(--y-muted) / var(--tw-text-opacity,1));border-radius:9999px;flex-shrink:0;justify-content:center;align-items:center;font-family:Geist Mono,ui-monospace,SFMono-Regular,Menlo,Consolas,PingFang SC,Microsoft YaHei UI,Microsoft YaHei,Noto Sans CJK SC,Noto Sans SC,monospace;font-size:13px;font-weight:600;display:inline-flex}
.y-dot-live{--tw-bg-opacity:1;background-color:rgb(var(--y-mint) / var(--tw-bg-opacity,1));width:.5rem;height:.5rem;box-shadow:0 0 10px rgb(var(--y-mint) / .7);border-radius:9999px;flex-shrink:0;display:inline-block}
.sr-only{clip:rect(0, 0, 0, 0);white-space:nowrap;border-width:0;width:1px;height:1px;margin:-1px;padding:0;position:absolute;overflow:hidden}
.pointer-events-none{pointer-events:none}
.absolute{position:absolute}
.relative{position:relative}
.-top-40{top:-10rem}
.-top-48{top:-12rem}
.left-3{left:.75rem}
.left-3\.5{left:.875rem}
.right-3{right:.75rem}
.top-1\/2{top:50%}
.top-3{top:.75rem}
.z-20{z-index:20}
.col-span-2{grid-column:span 2/span 2}
.m-0{margin:0}
.my-1{margin-top:.25rem;margin-bottom:.25rem}
.-ml-3{margin-left:-.75rem}
.ml-1\.5{margin-left:.375rem}
.ml-auto{margin-left:auto}
.mt-0\.5{margin-top:.125rem}
.mt-1{margin-top:.25rem}
.mt-1\.5{margin-top:.375rem}
.mt-10{margin-top:2.5rem}
.mt-12{margin-top:3rem}
.mt-2{margin-top:.5rem}
.mt-3{margin-top:.75rem}
.mt-4{margin-top:1rem}
.mt-5{margin-top:1.25rem}
.mt-6{margin-top:1.5rem}
.line-clamp-3{-webkit-line-clamp:3;-webkit-box-orient:vertical;display:-webkit-box;overflow:hidden}
.block{display:block}
.inline-block{display:inline-block}
.flex{display:flex}
.inline-flex{display:inline-flex}
.table{display:table}
.grid{display:grid}
.hidden{display:none}
.aspect-square{aspect-ratio:1}
.h-1{height:.25rem}
.h-1\.5{height:.375rem}
.h-10{height:2.5rem}
.h-11{height:2.75rem}
.h-12{height:3rem}
.h-14{height:3.5rem}
.h-20{height:5rem}
.h-24{height:6rem}
.h-8{height:2rem}
.h-9{height:2.25rem}
.h-\[7px\]{height:7px}
.h-full{height:100%}
.max-h-full{max-height:100%}
.min-h-0{min-height:0}
.min-h-11{min-height:2.75rem}
.w-11\/12{width:91.6667%}
.w-24{width:6rem}
.w-56{width:14rem}
.w-9{width:2.25rem}
.w-\[7px\]{width:7px}
.w-fit{width:fit-content}
.w-full{width:100%}
.w-max{width:max-content}
.min-w-0{min-width:0}
.min-w-\[14rem\]{min-width:14rem}
.min-w-\[7\.5rem\]{min-width:7.5rem}
.max-w-2xl{max-width:42rem}
.max-w-3xl{max-width:48rem}
.max-w-5xl{max-width:64rem}
.max-w-full{max-width:100%}
.max-w-md{max-width:28rem}
.max-w-xs{max-width:20rem}
.flex-1{flex:1}
.shrink-0{flex-shrink:0}
.grow{flex-grow:1}
.-translate-y-1\/2{--tw-translate-y:-50%;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}
.cursor-pointer{cursor:pointer}
.select-all{-webkit-user-select:all;user-select:all}
.scroll-mt-20{scroll-margin-top:5rem}
.scroll-mt-24{scroll-margin-top:6rem}
.scroll-mt-28{scroll-margin-top:7rem}
.grid-cols-1{grid-template-columns:repeat(1,minmax(0,1fr))}
.grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}
.grid-cols-5{grid-template-columns:repeat(5,minmax(0,1fr))}
.flex-col{flex-direction:column}
.flex-col-reverse{flex-direction:column-reverse}
.flex-wrap{flex-wrap:wrap}
.items-start{align-items:flex-start}
.items-end{align-items:flex-end}
.items-center{align-items:center}
.items-baseline{align-items:baseline}
.justify-end{justify-content:flex-end}
.justify-center{justify-content:center}
.justify-between{justify-content:space-between}
.gap-0\.5{gap:.125rem}
.gap-1{gap:.25rem}
.gap-1\.5{gap:.375rem}
.gap-10{gap:2.5rem}
.gap-12{gap:3rem}
.gap-2{gap:.5rem}
.gap-2\.5{gap:.625rem}
.gap-3{gap:.75rem}
.gap-3\.5{gap:.875rem}
.gap-4{gap:1rem}
.gap-5{gap:1.25rem}
.gap-6{gap:1.5rem}
.gap-8{gap:2rem}
.gap-px{gap:1px}
.gap-x-2{-moz-column-gap:.5rem;column-gap:.5rem}
.gap-x-2\.5{-moz-column-gap:.625rem;column-gap:.625rem}
.gap-x-3{-moz-column-gap:.75rem;column-gap:.75rem}
.gap-x-4{-moz-column-gap:1rem;column-gap:1rem}
.gap-y-1{row-gap:.25rem}
.gap-y-1\.5{row-gap:.375rem}
.gap-y-10{row-gap:2.5rem}
.gap-y-12{row-gap:3rem}
.gap-y-2{row-gap:.5rem}
.space-y-0\.5>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(.125rem * calc(1 - var(--tw-space-y-reverse)));margin-bottom:calc(.125rem * var(--tw-space-y-reverse))}
.space-y-1>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(.25rem * calc(1 - var(--tw-space-y-reverse)));margin-bottom:calc(.25rem * var(--tw-space-y-reverse))}
.space-y-1\.5>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(.375rem * calc(1 - var(--tw-space-y-reverse)));margin-bottom:calc(.375rem * var(--tw-space-y-reverse))}
.space-y-2>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(.5rem * calc(1 - var(--tw-space-y-reverse)));margin-bottom:calc(.5rem * var(--tw-space-y-reverse))}
.space-y-3>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(.75rem * calc(1 - var(--tw-space-y-reverse)));margin-bottom:calc(.75rem * var(--tw-space-y-reverse))}
.space-y-4>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(1rem * calc(1 - var(--tw-space-y-reverse)));margin-bottom:calc(1rem * var(--tw-space-y-reverse))}
.space-y-5>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(1.25rem * calc(1 - var(--tw-space-y-reverse)));margin-bottom:calc(1.25rem * var(--tw-space-y-reverse))}
.space-y-6>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(1.5rem * calc(1 - var(--tw-space-y-reverse)));margin-bottom:calc(1.5rem * var(--tw-space-y-reverse))}
.divide-y>:not([hidden])~:not([hidden]){--tw-divide-y-reverse:0;border-top-width:calc(1px * calc(1 - var(--tw-divide-y-reverse)));border-bottom-width:calc(1px * var(--tw-divide-y-reverse))}
.divide-y-line>:not([hidden])~:not([hidden]){--tw-divide-opacity:1;border-color:rgb(var(--y-line) / var(--tw-divide-opacity,1))}
.self-start{align-self:flex-start}
.overflow-hidden{overflow:hidden}
.overflow-x-auto{overflow-x:auto}
.truncate{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}
.whitespace-nowrap{white-space:nowrap}
.break-words{overflow-wrap:break-word}
.break-all{word-break:break-all}
.rounded-full{border-radius:9999px}
.rounded-md{border-radius:16px}
.rounded-sm{border-radius:12px}
.border{border-width:1px}
.border-0{border-width:0}
.border-b{border-bottom-width:1px}
.border-l{border-left-width:1px}
.border-t{border-top-width:1px}
.border-t-0{border-top-width:0}
.border-dashed{border-style:dashed}
.\!border-y-mint\/60{border-color:rgb(var(--y-mint) / .6)!important}
.border-y-danger-text\/70{border-color:rgb(var(--y-danger-text) / .7)}
.border-y-line{--tw-border-opacity:1;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1))}
.border-y-line-strong{--tw-border-opacity:1;border-color:rgb(var(--y-line-strong) / var(--tw-border-opacity,1))}
.bg-transparent{background-color:#0000}
.bg-y-bg{--tw-bg-opacity:1;background-color:rgb(var(--y-bg) / var(--tw-bg-opacity,1))}
.bg-y-danger{--tw-bg-opacity:1;background-color:rgb(var(--y-danger) / var(--tw-bg-opacity,1))}
.bg-y-faint{--tw-bg-opacity:1;background-color:rgb(var(--y-faint) / var(--tw-bg-opacity,1))}
.bg-y-info{--tw-bg-opacity:1;background-color:rgb(var(--y-info) / var(--tw-bg-opacity,1))}
.bg-y-line{--tw-bg-opacity:1;background-color:rgb(var(--y-line) / var(--tw-bg-opacity,1))}
.bg-y-mint{--tw-bg-opacity:1;background-color:rgb(var(--y-mint) / var(--tw-bg-opacity,1))}
.bg-y-surface{--tw-bg-opacity:1;background-color:rgb(var(--y-surface) / var(--tw-bg-opacity,1))}
.bg-y-surface-2{--tw-bg-opacity:1;background-color:rgb(var(--y-surface-2) / var(--tw-bg-opacity,1))}
.bg-y-warn{--tw-bg-opacity:1;background-color:rgb(var(--y-warn) / var(--tw-bg-opacity,1))}
.p-1\.5{padding:.375rem}
.p-3{padding:.75rem}
.p-4{padding:1rem}
.p-5{padding:1.25rem}
.\!py-0{padding-top:0!important;padding-bottom:0!important}
.px-3{padding-left:.75rem;padding-right:.75rem}
.px-3\.5{padding-left:.875rem;padding-right:.875rem}
.px-4{padding-left:1rem;padding-right:1rem}
.px-5{padding-left:1.25rem;padding-right:1.25rem}
.px-6{padding-left:1.5rem;padding-right:1.5rem}
.py-2{padding-top:.5rem;padding-bottom:.5rem}
.py-2\.5{padding-top:.625rem;padding-bottom:.625rem}
.py-3{padding-top:.75rem;padding-bottom:.75rem}
.py-3\.5{padding-top:.875rem;padding-bottom:.875rem}
.py-4{padding-top:1rem;padding-bottom:1rem}
.py-5{padding-top:1.25rem;padding-bottom:1.25rem}
.py-6{padding-top:1.5rem;padding-bottom:1.5rem}
.pl-6{padding-left:1.5rem}
.pl-9{padding-left:2.25rem}
.pr-10{padding-right:2.5rem}
.pt-1{padding-top:.25rem}
.pt-10{padding-top:2.5rem}
.pt-16{padding-top:4rem}
.pt-5{padding-top:1.25rem}
.pt-8{padding-top:2rem}
.text-left{text-align:left}
.text-right{text-align:right}
.font-mono{font-family:Geist Mono,ui-monospace,SFMono-Regular,Menlo,Consolas,PingFang SC,Microsoft YaHei UI,Microsoft YaHei,Noto Sans CJK SC,Noto Sans SC,monospace}
.text-2xl{font-size:1.5rem;line-height:2rem}
.text-3xl{font-size:1.875rem;line-height:2.25rem}
.text-\[11px\]{font-size:11px}
.text-\[13px\]{font-size:13px}
.text-\[14px\]{font-size:14px}
.text-\[15px\]{font-size:15px}
.text-\[17px\]{font-size:17px}
.text-\[26px\]{font-size:26px}
.text-base{font-size:1rem;line-height:1.5rem}
.text-lead,.text-lg{font-size:1.125rem;line-height:1.75rem}
.text-sm{font-size:.875rem;line-height:1.25rem}
.text-xl{font-size:1.25rem;line-height:1.75rem}
.text-xs{font-size:.75rem;line-height:1rem}
.\!font-normal{font-weight:400!important}
.font-medium{font-weight:500}
.font-normal{font-weight:400}
.font-semibold{font-weight:600}
.uppercase{text-transform:uppercase}
.leading-5{line-height:1.25rem}
.leading-6{line-height:1.5rem}
.leading-8{line-height:2rem}
.leading-\[26px\]{line-height:26px}
.tracking-\[-0\.02em\]{letter-spacing:-.02em}
.tracking-\[-0\.03em\]{letter-spacing:-.03em}
.tracking-\[0\.08em\]{letter-spacing:.08em}
.tracking-tight{letter-spacing:-.025em}
.tracking-wide{letter-spacing:.025em}
.tracking-wider{letter-spacing:.05em}
.\!text-y-danger-text{--tw-text-opacity:1!important;color:rgb(var(--y-danger-text) / var(--tw-text-opacity,1))!important}
.\!text-y-mint-text{--tw-text-opacity:1!important;color:rgb(var(--y-mint-text) / var(--tw-text-opacity,1))!important}
.\!text-y-muted{--tw-text-opacity:1!important;color:rgb(var(--y-muted) / var(--tw-text-opacity,1))!important}
.\!text-y-text{--tw-text-opacity:1!important;color:rgb(var(--y-text) / var(--tw-text-opacity,1))!important}
.\!text-y-warn{--tw-text-opacity:1!important;color:rgb(var(--y-warn) / var(--tw-text-opacity,1))!important}
.text-y-danger-text{--tw-text-opacity:1;color:rgb(var(--y-danger-text) / var(--tw-text-opacity,1))}
.text-y-faint{--tw-text-opacity:1;color:rgb(var(--y-faint) / var(--tw-text-opacity,1))}
.text-y-info{--tw-text-opacity:1;color:rgb(var(--y-info) / var(--tw-text-opacity,1))}
.text-y-mint-text{--tw-text-opacity:1;color:rgb(var(--y-mint-text) / var(--tw-text-opacity,1))}
.text-y-muted{--tw-text-opacity:1;color:rgb(var(--y-muted) / var(--tw-text-opacity,1))}
.text-y-text{--tw-text-opacity:1;color:rgb(var(--y-text) / var(--tw-text-opacity,1))}
.text-y-warn{--tw-text-opacity:1;color:rgb(var(--y-warn) / var(--tw-text-opacity,1))}
.underline-offset-2{text-underline-offset:2px}
.opacity-80{opacity:.8}
.outline-none{outline-offset:2px;outline:2px solid #0000}
.transition-\[width\]{transition-property:width;transition-duration:.15s;transition-timing-function:cubic-bezier(.4,0,.2,1)}
.transition-colors{transition-property:color,background-color,border-color,text-decoration-color,fill,stroke;transition-duration:.15s;transition-timing-function:cubic-bezier(.4,0,.2,1)}
.duration-300{transition-duration:.3s}
:lang(zh) :is(.y-eyebrow,.y-label){letter-spacing:.04em}
@media (min-width:640px){.sm\:prose-lg :where(blockquote):not(:where([class~=not-prose],[class~=not-prose] *)){margin-top:1.66667em;margin-bottom:1.66667em;padding-inline-start:1em}.sm\:prose-lg :where(table):not(:where([class~=not-prose],[class~=not-prose] *)){font-size:.888889em;line-height:1.5}}
.placeholder\:normal-case::placeholder{text-transform:none}
.placeholder\:tracking-normal::placeholder{letter-spacing:0}
.placeholder\:text-y-faint::placeholder{--tw-text-opacity:1;color:rgb(var(--y-faint) / var(--tw-text-opacity,1))}
.last\:border-b-0:last-child{border-bottom-width:0}
.focus-within\:border-y-mint\/70:focus-within{border-color:rgb(var(--y-mint) / .7)}
.hover\:border-y-line-strong:hover{--tw-border-opacity:1;border-color:rgb(var(--y-line-strong) / var(--tw-border-opacity,1))}
.hover\:bg-y-danger\/10:hover{background-color:rgb(var(--y-danger) / .1)}
.hover\:bg-y-surface-2:hover{--tw-bg-opacity:1;background-color:rgb(var(--y-surface-2) / var(--tw-bg-opacity,1))}
.hover\:text-y-mint-text:hover{--tw-text-opacity:1;color:rgb(var(--y-mint-text) / var(--tw-text-opacity,1))}
.hover\:text-y-text:hover{--tw-text-opacity:1;color:rgb(var(--y-text) / var(--tw-text-opacity,1))}
.hover\:underline:hover{text-decoration-line:underline}
.focus\:border-y-mint\/70:focus{border-color:rgb(var(--y-mint) / .7)}
.focus-visible\:outline-none:focus-visible{outline-offset:2px;outline:2px solid #0000}
.disabled\:border-transparent:disabled{border-color:#0000}
.disabled\:border-y-line:disabled{--tw-border-opacity:1;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1))}
.disabled\:bg-transparent:disabled{background-color:#0000}
.disabled\:text-y-faint:disabled{--tw-text-opacity:1;color:rgb(var(--y-faint) / var(--tw-text-opacity,1))}
.group:hover .group-hover\:text-y-mint-text{--tw-text-opacity:1;color:rgb(var(--y-mint-text) / var(--tw-text-opacity,1))}
.group:hover .group-hover\:text-y-muted{--tw-text-opacity:1;color:rgb(var(--y-muted) / var(--tw-text-opacity,1))}
@media (min-width:640px){.sm\:col-span-2{grid-column:span 2/span 2}.sm\:block{display:block}.sm\:inline-flex{display:inline-flex}.sm\:w-44{width:11rem}.sm\:w-fit{width:fit-content}.sm\:max-w-\[12rem\]{max-width:12rem}.sm\:max-w-md{max-width:28rem}.sm\:max-w-sm{max-width:24rem}.sm\:flex-1{flex:1}.sm\:flex-none{flex:none}.sm\:grid-cols-10{grid-template-columns:repeat(10,minmax(0,1fr))}.sm\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.sm\:grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.sm\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.sm\:flex-row{flex-direction:row}.sm\:items-center{align-items:center}.sm\:justify-end{justify-content:flex-end}.sm\:justify-between{justify-content:space-between}.sm\:gap-6{gap:1.5rem}.sm\:divide-x>:not([hidden])~:not([hidden]){--tw-divide-x-reverse:0;border-right-width:calc(1px * var(--tw-divide-x-reverse));border-left-width:calc(1px * calc(1 - var(--tw-divide-x-reverse)))}.sm\:divide-y-0>:not([hidden])~:not([hidden]){--tw-divide-y-reverse:0;border-top-width:calc(0px * calc(1 - var(--tw-divide-y-reverse)));border-bottom-width:calc(0px * var(--tw-divide-y-reverse))}.sm\:p-4{padding:1rem}.sm\:p-5{padding:1.25rem}.sm\:p-6{padding:1.5rem}.sm\:px-6{padding-left:1.5rem;padding-right:1.5rem}.sm\:py-20{padding-top:5rem;padding-bottom:5rem}.sm\:py-6{padding-top:1.5rem;padding-bottom:1.5rem}.sm\:text-right{text-align:right}}
@media (min-width:768px){.md\:col-span-2{grid-column:span 2/span 2}.md\:block{display:block}.md\:hidden{display:none}.md\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.md\:grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.md\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.md\:border-l{border-left-width:1px}.md\:border-t-0{border-top-width:0}}
@media (min-width:1024px){.lg\:col-span-1{grid-column:span 1/span 1}.lg\:w-56{width:14rem}.lg\:w-80{width:20rem}.lg\:shrink-0{flex-shrink:0}.lg\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.lg\:grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.lg\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.lg\:grid-cols-5{grid-template-columns:repeat(5,minmax(0,1fr))}.lg\:grid-cols-\[1\.1fr_1fr\]{grid-template-columns:1.1fr 1fr}.lg\:grid-cols-\[16rem_minmax\(0\,1fr\)\]{grid-template-columns:16rem minmax(0,1fr)}.lg\:grid-cols-\[1fr_1\.6fr\]{grid-template-columns:1fr 1.6fr}.lg\:grid-cols-\[minmax\(0\,1fr\)_360px\]{grid-template-columns:minmax(0,1fr) 360px}.lg\:grid-cols-\[minmax\(0\,380px\)_minmax\(0\,1fr\)\]{grid-template-columns:minmax(0,380px) minmax(0,1fr)}.lg\:grid-rows-\[auto_1fr\]{grid-template-rows:auto 1fr}.lg\:flex-row{flex-direction:row}.lg\:items-start{align-items:flex-start}.lg\:gap-10{gap:2.5rem}}
@media (min-width:1280px){.xl\:flex{display:flex}.xl\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}}`;

export const feokAdminScopedCss = String.raw`.feok-admin-stage .doc-section{border-top:1px solid rgb(var(--y-line));flex-direction:column;gap:14px;padding:32px 0;line-height:26px;display:flex}
.feok-admin-stage .doc-h2{letter-spacing:-.02em;color:rgb(var(--y-text));align-items:baseline;gap:14px;margin:0;font-size:24px;font-weight:700;line-height:32px;display:flex}
.feok-admin-stage .doc-h2 span{color:rgb(var(--y-mint-text));font-family:Geist Mono,ui-monospace,monospace;font-size:14px;font-weight:500}
.feok-admin-stage .doc-p{color:rgb(var(--y-muted));margin:0}
.feok-admin-stage .doc-list{color:rgb(var(--y-muted));flex-direction:column;gap:8px;margin:0;padding-left:20px;display:flex}
.feok-admin-stage .doc-list li::marker{color:rgb(var(--y-mint-text))}
.feok-admin-stage .doc-link{color:rgb(var(--y-mint-text));text-decoration:underline;-webkit-text-decoration-color:rgb(var(--y-mint-text) / .4);text-decoration-color:rgb(var(--y-mint-text) / .4);text-underline-offset:3px}
.feok-admin-stage .doc-link:hover{color:rgb(var(--y-mint-hover))}
.feok-admin-stage .input-error, .feok-admin-stage .input-error:focus, .feok-admin-stage .select-error, .feok-admin-stage .select-error:focus, .feok-admin-stage .textarea-error, .feok-admin-stage .textarea-error:focus{border-color:rgb(var(--y-danger) / .8);outline-color:rgb(var(--y-danger) / .4)}
.feok-admin-stage .partner-msg-collapsed{max-height:9rem;overflow:hidden;-webkit-mask-image:linear-gradient(#000 60%,#0000);mask-image:linear-gradient(#000 60%,#0000)}
.feok-admin-stage .docs-body{counter-reset:docs-h2;font-size:15px;line-height:26px}
.feok-admin-stage .docs-body h1{letter-spacing:-.015em;color:rgb(var(--y-text));margin:32px 0 0;scroll-margin-top:96px;font-size:22px;font-weight:700;line-height:30px}
.feok-admin-stage .docs-body h2{counter-increment:docs-h2;letter-spacing:-.02em;color:rgb(var(--y-text));align-items:center;gap:12px;margin:40px 0 0;scroll-margin-top:96px;font-size:26px;font-weight:700;line-height:32px;display:flex}
.feok-admin-stage .docs-body h2:before{content:counter(docs-h2);background:rgb(var(--y-mint));width:28px;height:28px;color:rgb(var(--y-on-mint));border-radius:999px;flex-shrink:0;justify-content:center;align-items:center;font-family:Geist Mono,ui-monospace,monospace;font-size:14px;font-weight:500;display:inline-flex}
.feok-admin-stage .docs-body h3{letter-spacing:-.01em;color:rgb(var(--y-text));margin:28px 0 0;scroll-margin-top:96px;font-size:19px;font-weight:600;line-height:26px}
.feok-admin-stage .docs-body p, .feok-admin-stage .docs-body ul, .feok-admin-stage .docs-body ol{margin:16px 0 0}
.feok-admin-stage .docs-body li{margin-top:6px}
.feok-admin-stage .docs-body ul>li::marker{color:rgb(var(--y-mint))}
.feok-admin-stage .docs-body ol>li::marker{color:rgb(var(--y-mint-text));font-family:Geist Mono,ui-monospace,monospace}
.feok-admin-stage .docs-body a{color:rgb(var(--y-mint-text))}
.feok-admin-stage .docs-body hr{border-color:rgb(var(--y-line));margin:32px 0}
.feok-admin-stage .docs-body code{font-size:.875em}
.feok-admin-stage .docs-body code:before, .feok-admin-stage .docs-body code:after{content:none}
.feok-admin-stage .docs-body .docs-pre{margin:20px 0 0;position:relative}
.feok-admin-stage .docs-body .docs-pre pre{border:1px solid rgb(var(--y-line));background:rgb(var(--y-bg));border-radius:12px;margin:0;padding:14px 72px 14px 16px;font-size:14px;line-height:22px;overflow-x:auto}
.feok-admin-stage .docs-body .docs-copy{cursor:pointer;border:1px solid rgb(var(--y-line-strong));min-height:30px;color:rgb(var(--y-muted));background:0 0;border-radius:6px;padding:4px 10px;font-family:Geist Mono,ui-monospace,monospace;font-size:12px;font-weight:500;line-height:16px;transition:background-color .15s,color .15s;position:absolute;top:10px;right:10px}
.feok-admin-stage .docs-body .docs-copy:hover{background:rgb(var(--y-surface-2));color:rgb(var(--y-text))}
.feok-admin-stage .docs-body .docs-copy.is-copied{color:rgb(var(--y-mint-text));border-color:rgb(var(--y-mint) / .5)}
.feok-admin-stage .docs-body .docs-table-card{border:1px solid rgb(var(--y-line));background:rgb(var(--y-surface));border-radius:12px;margin:20px 0 0;overflow:hidden}
.feok-admin-stage .docs-body .docs-table-head{border-bottom:1px solid rgb(var(--y-line));justify-content:flex-end;align-items:center;min-height:46px;padding:8px;display:flex;position:relative}
.feok-admin-stage .docs-body .docs-table-head .docs-copy{position:static}
.feok-admin-stage .docs-body .docs-table-scroll{overflow-x:auto}
.feok-admin-stage .docs-body .docs-table-card table{border-collapse:collapse;width:100%;margin:0;font-family:Geist Mono,ui-monospace,monospace;font-size:14px;line-height:20px}
.feok-admin-stage .docs-body .docs-table-card thead th{text-align:left;text-transform:uppercase;letter-spacing:.06em;color:rgb(var(--y-faint));white-space:nowrap;border:0;padding:12px 16px;font-size:12px;font-weight:500}
.feok-admin-stage .docs-body .docs-table-card tbody td{border:0;border-top:1px solid rgb(var(--y-line));color:rgb(var(--y-text));padding:12px 16px}
.feok-admin-stage .docs-body .docs-table-card tbody td:first-child{color:rgb(var(--y-mint-text))}
.feok-admin-stage .docs-body .docs-table-card thead{border:0}
.feok-admin-stage .docs-body blockquote{border:1px solid;border-radius:12px;margin:20px 0 0;padding:14px 16px;font-style:normal;font-weight:400}
.feok-admin-stage .docs-body blockquote.docs-quote-info{background:rgb(var(--y-mint) / .07);border-color:rgb(var(--y-mint) / .3)}
.feok-admin-stage .docs-body blockquote.docs-quote-warn{background:rgb(var(--y-warn) / .08);border-color:rgb(var(--y-warn) / .35)}
.feok-admin-stage .docs-body blockquote p{color:rgb(var(--y-text));margin:0}
.feok-admin-stage .docs-body blockquote p:before, .feok-admin-stage .docs-body blockquote p:after{content:none}
.feok-admin-stage .docs-body blockquote p+p{margin-top:8px}
.feok-admin-stage .docs-pn{border:1px solid rgb(var(--y-line));border-radius:12px;flex:240px;padding:16px 20px;transition:border-color .15s}
.feok-admin-stage .docs-pn:hover{border-color:rgb(var(--y-line-strong))}
.feok-admin-stage .whois-row{gap:.25rem;padding:.875rem 1.25rem;display:grid}
@media (min-width:640px){.feok-admin-stage .whois-row{grid-template-columns:11rem 1fr;align-items:center;gap:1rem}}
.feok-admin-stage .docs-search-input{outline:none;transition:border-color .15s}
.feok-admin-stage .docs-search-input:focus{border-color:rgb(var(--y-mint) / .7)}
.feok-admin-stage .docs-search-input::-webkit-search-cancel-button{display:none}
.feok-admin-stage .docs-side-link{color:rgb(var(--y-muted));border-radius:8px;padding:6px 12px;transition:color .15s,background-color .15s;display:block;position:relative}
.feok-admin-stage .docs-side-link:hover, .feok-admin-stage .docs-side-link.is-active{color:rgb(var(--y-text));background:rgb(var(--y-surface))}
.feok-admin-stage .docs-side-link.is-active:before{content:"";background:rgb(var(--y-mint));border-radius:2px;width:2px;position:absolute;top:6px;bottom:6px;left:0}
.feok-admin-stage .y-field-error{color:rgb(var(--y-danger-text));margin:0;font-size:.8125rem;line-height:1.25rem}
.feok-admin-stage .input-error, .feok-admin-stage .input-error:focus, .feok-admin-stage .textarea-error, .feok-admin-stage .textarea-error:focus{border-color:rgb(var(--y-danger) / .8);outline-color:rgb(var(--y-danger) / .4)}
.feok-admin-stage .partner-choice:focus-within{outline:2px solid rgb(var(--y-mint) / .6);outline-offset:2px}
.feok-admin-stage .partner-choice-error:not(.is-active){border-color:rgb(var(--y-danger) / .5)}
.feok-admin-stage .partner-hp{width:1px;height:1px;position:absolute;top:auto;left:-10000px;overflow:hidden}
.feok-admin-stage .sponsor-monogram{background:rgb(var(--y-mint) / .08);border-color:rgb(var(--y-mint) / .3)}
.feok-admin-stage{--lightningcss-light: ;--lightningcss-dark:initial;color-scheme:dark;--bg:#080b14;--surface:#0e1423;--raised:#141d30;--line:#22304a;--line-strong:#324563;--ink:#e8eefb;--muted:#a5b2c9;--faint:#8a9ab8;--accent:#83b5ff;--button:#83b5ff;--button-hover:#a9cbff;--on-button:#071b39;--positive:#a5e9dd;--danger:#ffafb2;--radius:16px;--gutter:clamp(20px, 4vw, 40px)}
.feok-admin-stage[data-theme=light]{--lightningcss-light:initial;--lightningcss-dark: ;color-scheme:light;--bg:#f7f9fd;--surface:#fff;--raised:#eef3fb;--line:#d9e2f0;--line-strong:#bdcbe1;--ink:#131e32;--muted:#445778;--faint:#576b8f;--accent:#205dad;--button:#245eb2;--button-hover:#194886;--on-button:#fff;--positive:#17695c;--danger:#96363a}
.feok-admin-stage *, .feok-admin-stage :before, .feok-admin-stage :after{box-sizing:border-box}
.feok-admin-stage{width:100%;max-width:100%}
.feok-admin-stage{background:var(--bg);width:100%;min-height:100vh;color:var(--ink);font:400 15px/1.6 var(--geist), system-ui, sans-serif;flex-direction:column;margin:0;display:flex;overflow-x:clip}
.feok-admin-stage main{flex:1;width:100%;min-width:0}
.feok-admin-stage .site-content{flex-direction:column;flex:1;min-width:0;display:flex}
.feok-admin-stage .site-footer{width:100%}
.feok-admin-stage h1, .feok-admin-stage h2, .feok-admin-stage h3, .feok-admin-stage p, .feok-admin-stage ul, .feok-admin-stage figure{margin:0}
.feok-admin-stage h1, .feok-admin-stage h2, .feok-admin-stage h3{letter-spacing:-.035em;line-height:1.22}
.feok-admin-stage a{color:var(--accent);text-decoration:none}
.feok-admin-stage a:hover{text-underline-offset:3px;text-decoration:underline}
.feok-admin-stage button, .feok-admin-stage input, .feok-admin-stage textarea{font:inherit;color:inherit}
.feok-admin-stage button{cursor:pointer}
.feok-admin-stage button:disabled, .feok-admin-stage input:disabled{cursor:default;opacity:.65}
.feok-admin-stage :focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.feok-admin-stage [hidden]{display:none!important}
.feok-admin-stage .container{width:100%;max-width:calc(1112px + 2 * var(--gutter));padding-inline:var(--gutter);margin-inline:auto}
.feok-admin-stage .mono{font-family:var(--geist-mono), ui-monospace, monospace}
.feok-admin-stage .break-word{overflow-wrap:anywhere}
.feok-admin-stage .muted{color:var(--muted)}
.feok-admin-stage .accent{color:var(--accent)}
.feok-admin-stage .positive{color:var(--positive)}
.feok-admin-stage .fine-print{color:var(--muted);font-size:.86rem}
.feok-admin-stage .full-width{width:100%}
.feok-admin-stage .footer-inner{justify-content:space-between;align-items:center;gap:22px;display:flex}
.feok-admin-stage .brand{min-width:0;color:var(--ink);letter-spacing:-.04em;white-space:nowrap;align-items:center;gap:8px;font-weight:800;display:inline-flex}
.feok-admin-stage .brand span{text-overflow:ellipsis;overflow:hidden}
.feok-admin-stage .brand img{border-radius:8px}
.feok-admin-stage .footer-inner nav{align-items:center;gap:19px;display:flex}
.feok-admin-stage .footer-inner a:not(.brand), .feok-admin-stage .docs-link{color:var(--muted);align-items:center;gap:5px;font-weight:600;display:inline-flex}
.feok-admin-stage .footer-inner a:hover, .feok-admin-stage .docs-link:hover{color:var(--ink)}
.feok-admin-stage .icon-button{min-width:36px;min-height:40px;color:var(--muted);background:0 0;border:0;border-radius:9px;justify-content:center;align-items:center;gap:4px;display:inline-flex}
.feok-admin-stage .icon-button:hover{background:var(--raised);color:var(--ink)}
.feok-admin-stage .skip-link{top:0;left:var(--gutter);z-index:55;background:var(--surface);padding:8px 12px;position:fixed;transform:translateY(-150%)}
.feok-admin-stage .skip-link:focus{transform:translateY(6px)}
.feok-admin-stage .site-footer{border-top:1px solid var(--line);color:var(--muted);margin-top:32px}
.feok-admin-stage .footer-inner{flex-wrap:wrap;min-height:90px;padding-block:16px}
.feok-admin-stage .button{border:1px solid #0000;border-radius:10px;justify-content:center;align-items:center;gap:7px;min-height:42px;padding:8px 15px;font-size:.89rem;font-weight:600;text-decoration:none;display:inline-flex}
.feok-admin-stage .button:hover{text-decoration:none}
.feok-admin-stage .button-primary{background:var(--button);color:var(--on-button)}
.feok-admin-stage .button-primary:hover:not(:disabled){background:var(--button-hover)}
.feok-admin-stage .button-quiet{border-color:var(--line-strong);background:var(--surface);color:var(--ink)}
.feok-admin-stage .button-quiet:hover:not(:disabled){background:var(--raised)}
.feok-admin-stage .button-danger{border-color:var(--line-strong);background:var(--surface);color:var(--danger)}
.feok-admin-stage .text-button{color:var(--accent);text-underline-offset:3px;background:0 0;border:0;padding:0;font-weight:600;text-decoration:underline}
.feok-admin-stage .panel{border:1px solid var(--line);border-radius:var(--radius);background:var(--surface);padding:clamp(16px,3vw,28px)}
.feok-admin-stage .form-stack{gap:12px;display:grid}
.feok-admin-stage .form-stack label{color:var(--ink);font-weight:600}
.feok-admin-stage .form-stack label:not([for]){gap:6px;display:grid}
.feok-admin-stage .form-stack input, .feok-admin-stage .form-stack .choice-select, .feok-admin-stage .form-stack textarea, .feok-admin-stage .field{border:1px solid var(--line-strong);background:var(--bg);border-radius:9px;width:100%;min-width:0;min-height:43px;padding:8px 11px;font-weight:400}
.feok-admin-stage .form-stack input[type=checkbox]{width:18px;min-height:unset;accent-color:var(--accent)}
.feok-admin-stage .feedback{border:1px solid var(--line-strong);background:var(--surface);overflow-wrap:anywhere;border-radius:10px;padding:11px 14px}
.feok-admin-stage .error{color:var(--danger)}
.feok-admin-stage .stack{grid-template-columns:minmax(0,1fr);gap:16px;display:grid}
.feok-admin-stage .row{flex-wrap:wrap;align-items:center;gap:10px;display:flex}
.feok-admin-stage .home-hero{background:radial-gradient(ellipse at 83% 4%, color-mix(in srgb, var(--accent) 8%, transparent), transparent 62%)}
.feok-admin-stage .hero-grid{grid-template-columns:minmax(0,1.02fr) minmax(0,1fr);align-items:center;gap:clamp(30px,4.5vw,64px);padding-block:clamp(56px,6vw,88px) 56px;display:grid}
.feok-admin-stage .kicker{color:var(--accent);align-items:center;gap:8px;font-size:.9rem;font-weight:600;display:flex}
.feok-admin-stage .hero-copy h1{letter-spacing:-.06em;margin-top:23px;font-size:clamp(2.6rem,5vw,4.55rem);font-weight:800;line-height:1.11}
.feok-admin-stage .hero-copy h1:lang(zh){letter-spacing:-.042em;font-size:clamp(2.2rem,4.65vw,4.2rem);line-height:1.23}
.feok-admin-stage .hero-copy h1 em{color:var(--accent);font-style:normal}
.feok-admin-stage .intro{max-width:34rem;color:var(--muted);margin-top:23px;font-size:1.02rem}
.feok-admin-stage .domain-search{gap:10px;margin-top:29px}
.feok-admin-stage .search-frame{border:1px solid var(--line-strong);background:var(--surface);border-radius:15px;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:stretch;min-height:62px;padding:6px;display:grid}
.feok-admin-stage .search-frame:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb, var(--accent) 15%, transparent)}
.feok-admin-stage .search-frame input, .feok-admin-stage .search-frame .choice-select{font-family:var(--geist-mono), monospace;background:0 0;border:0;border-radius:0}
.feok-admin-stage .search-frame input{min-width:0;padding-inline:0 6px;font-size:1rem}
.feok-admin-stage .search-frame input:focus{outline:none}
.feok-admin-stage .search-frame input::placeholder{color:var(--faint)}
.feok-admin-stage .search-frame .choice-select{border-left:1px solid var(--line);max-width:clamp(102px,13vw,145px);padding-right:6px;font-size:.81rem}
.feok-admin-stage .search-frame option{background:var(--surface)}
.feok-admin-stage .search-frame .button{white-space:nowrap}
.feok-admin-stage .search-icon{color:var(--faint);align-self:center;margin-inline:10px}
.feok-admin-stage .examples{color:var(--muted);flex-wrap:wrap;align-items:center;gap:6px;font-size:.8rem;display:flex}
.feok-admin-stage .examples button{border:1px solid var(--line);min-height:34px;font:.75rem var(--geist-mono), monospace;background:0 0;border-radius:7px;align-items:center;gap:4px;padding-inline:8px;display:inline-flex}
.feok-admin-stage .examples button:hover:not(:disabled){border-color:var(--accent);color:var(--accent)}
.feok-admin-stage .docs-link{min-height:44px;margin-top:15px;font-size:.9rem}
.feok-admin-stage .search-result{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;display:flex}
.feok-admin-stage .hero-visual{isolation:isolate;aspect-ratio:1.2;border:1px solid var(--line-strong);background:#0a1519;border-radius:24px;width:100%;min-width:0;min-height:390px;position:relative;overflow:hidden}
.feok-admin-stage .hero-visual img{-o-object-fit:cover;object-fit:cover;-o-object-position:58% 75%;object-position:58% 75%}
.feok-admin-stage .hero-visual figcaption{z-index:1;padding:clamp(24px,4vw,49px);color:#bed0d2;padding-top:clamp(52px,8vw,108px);font-size:.82rem;position:relative}
.feok-admin-stage .hero-visual button{color:#f2fffc;max-width:100%;min-height:58px;font:clamp(.8rem, 1.6vw, 1.2rem) var(--geist-mono), monospace;text-align:left;background:#102225ed;border:1px solid #4d7774;border-radius:12px;justify-content:flex-start;align-items:center;gap:12px;margin-block:9px;padding:8px 15px;display:inline-flex}
.feok-admin-stage .hero-visual button span{overflow-wrap:anywhere;min-width:0}
.feok-admin-stage .hero-visual button svg{flex:none}
.feok-admin-stage .hero-visual button:hover:not(:disabled){border-color:#a5e9dd}
.feok-admin-stage .hero-visual em, .feok-admin-stage .hero-visual button svg:first-child{color:#a5e9dd;font-style:normal}
.feok-admin-stage .capabilities{border-block:1px solid var(--line);background:color-mix(in srgb, var(--surface) 65%, var(--bg))}
.feok-admin-stage .capabilities ul{color:var(--muted);flex-wrap:wrap;gap:10px 27px;padding-block:21px;list-style:none;display:flex}
.feok-admin-stage .capabilities b{font-family:var(--geist-mono), monospace;color:var(--ink);font-weight:400}
.feok-admin-stage .home-features{padding-block:70px 45px}
.feok-admin-stage .home-features h2, .feok-admin-stage .page-title h1{font-size:clamp(1.9rem,4vw,3.1rem)}
.feok-admin-stage .feature-grid, .feok-admin-stage .stat-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:22px;display:grid}
.feok-admin-stage .feature{gap:8px;display:grid}
.feok-admin-stage .feature svg{color:var(--accent)}
.feok-admin-stage .feature p{color:var(--muted)}
.feok-admin-stage .account-shell{grid-template-columns:minmax(0,1fr);place-items:center;min-height:calc(100svh - 190px);padding-block:clamp(32px,8vw,100px);display:grid}
.feok-admin-stage .account-card{text-align:center;grid-template-columns:minmax(0,1fr);gap:17px;width:min(100%,440px);padding:clamp(22px,5vw,36px);display:grid}
.feok-admin-stage .account-card form{text-align:start}
.feok-admin-stage .account-card>svg{box-sizing:content-box;background:var(--raised);border-radius:16px;justify-self:center;padding:13px}
.feok-admin-stage .account-card h1{overflow-wrap:anywhere;font-size:clamp(1.65rem,4vw,2.2rem)}
@media (max-width:925px){.feok-admin-stage .hero-grid{grid-template-columns:minmax(0,1fr);gap:28px;padding-block:48px 36px}.feok-admin-stage .hero-visual{aspect-ratio:auto;min-height:285px;max-height:365px}.feok-admin-stage .hero-visual figcaption{padding-top:50px}}
@media (max-width:550px){.feok-admin-stage .hero-grid{padding-top:38px}.feok-admin-stage .hero-visual{border-radius:17px;min-height:240px}.feok-admin-stage .search-frame{grid-template-columns:auto minmax(0,1fr) auto}.feok-admin-stage .search-frame .button{grid-column:1/-1;margin-top:4px}.feok-admin-stage .capabilities ul{gap:7px 16px}.feok-admin-stage .feature-grid{grid-template-columns:1fr}.feok-admin-stage .home-features{padding-block:45px 30px}}
.feok-admin-stage .workspace-page{grid-template-columns:minmax(0,1fr);gap:22px;padding-block:28px 55px;display:grid}
.feok-admin-stage .page-title, .feok-admin-stage .section-heading{flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;min-width:0;display:flex}
.feok-admin-stage .page-title h1{overflow-wrap:anywhere}
.feok-admin-stage .page-title p, .feok-admin-stage .section-heading p{margin-top:5px}
.feok-admin-stage .stat-grid{margin-top:0}
.feok-admin-stage .stat{gap:7px;display:grid}
.feok-admin-stage .stat span, .feok-admin-stage .stat small{color:var(--muted)}
.feok-admin-stage .stat strong{font-size:2rem;font-family:var(--geist-mono), monospace}
.feok-admin-stage .stat small{font-size:1rem}
.feok-admin-stage .recent-domain{border-top:1px solid var(--line);justify-content:space-between;align-items:center;gap:10px;padding-block:11px 3px;display:flex}
.feok-admin-stage .empty-state{place-items:center;gap:14px;padding-block:38px;display:grid}
.feok-admin-stage .domain-workbench{grid-template-columns:minmax(195px,.9fr) minmax(0,2.6fr);align-items:start;gap:18px;min-width:0;display:grid}
.feok-admin-stage .domain-sidebar{padding:12px}
.feok-admin-stage .domain-filter{display:block;position:relative}
.feok-admin-stage .domain-filter svg{color:var(--faint);position:absolute;top:13px;left:10px}
.feok-admin-stage .domain-filter .field{padding-left:34px}
.feok-admin-stage .domain-list{gap:4px;margin-top:12px;display:grid}
.feok-admin-stage .domain-list a{color:var(--ink);border:1px solid #0000;border-radius:8px;justify-content:space-between;align-items:center;gap:4px;padding:8px 9px;font-size:.85rem;display:flex}
.feok-admin-stage .domain-list a:hover, .feok-admin-stage .domain-list a[aria-current]{background:var(--raised);border-color:var(--line);text-decoration:none}
.feok-admin-stage .status{white-space:nowrap;align-items:center;gap:5px;font-size:.76rem;font-weight:600;display:inline-flex}
.feok-admin-stage .status:before{content:"";background:currentColor;border-radius:50%;width:6px;height:6px}
.feok-admin-stage .domain-detail{min-width:0}
.feok-admin-stage .domain-summary h2{font-size:clamp(1.18rem,3vw,1.65rem)}
.feok-admin-stage .domain-meta{color:var(--muted);font-size:.89rem}
.feok-admin-stage .domain-meta b{color:var(--ink);margin-inline:3px 9px}
.feok-admin-stage .legacy-link{align-items:center;gap:5px;width:fit-content;display:inline-flex}
.feok-admin-stage .record-table{overflow:auto}
.feok-admin-stage .record-table table{table-layout:fixed;border-collapse:collapse;text-align:left;width:100%;min-width:555px}
.feok-admin-stage .record-table th, .feok-admin-stage .record-table td{border-bottom:1px solid var(--line);vertical-align:middle;padding:10px 8px}
.feok-admin-stage .record-table th{color:var(--muted);font-size:.83rem;font-weight:600}
.feok-admin-stage .record-table th:first-child{width:20%}
.feok-admin-stage .record-table th:nth-child(3){width:12%}
.feok-admin-stage .record-table th:nth-child(4), .feok-admin-stage .record-table th:nth-child(5){width:16%}
.feok-admin-stage .record-table td{font-size:.85rem}
.feok-admin-stage .record-type{border:1px solid var(--line-strong);background:var(--raised);color:var(--accent);border-radius:5px;margin-right:6px;padding:1px 5px;display:inline-block}
.feok-admin-stage .record-filter{max-width:300px}
.feok-admin-stage .record-form{border:1px solid var(--line-strong);background:var(--raised);border-radius:12px;padding:14px}
.feok-admin-stage .record-fields{grid-template-columns:minmax(84px,.7fr) minmax(100px,1.35fr) repeat(2,minmax(72px,.7fr));gap:10px;display:grid}
.feok-admin-stage .sync-button{justify-self:start}
.feok-admin-stage .ds-record{background:var(--bg);border-radius:8px;padding:9px 10px}
@media (max-width:1023px){.feok-admin-stage .mobile-brand span{text-overflow:ellipsis;overflow:hidden}.feok-admin-stage .mobile-sheet .icon-button{min-width:44px;min-height:44px}}
@media (max-width:800px){.feok-admin-stage .domain-workbench{grid-template-columns:minmax(0,1fr)}.feok-admin-stage .domain-list{max-height:220px;overflow:auto}}
@media (max-width:550px){.feok-admin-stage .record-fields{grid-template-columns:repeat(2,minmax(0,1fr))}.feok-admin-stage .workspace-page{gap:16px;padding-block:22px 28px}.feok-admin-stage .page-title h1{font-size:1.55rem}.feok-admin-stage .stat-grid{gap:7px}.feok-admin-stage .stat{border-radius:12px;align-content:space-between;padding:14px 9px;font-size:.8rem}.feok-admin-stage .stat strong{overflow-wrap:anywhere;font-size:1.3rem;line-height:1.3}.feok-admin-stage .stat small{font-size:.76rem}.feok-admin-stage .footer-inner nav{flex-wrap:wrap;gap:10px 16px}.feok-admin-stage .record-filter{max-width:none}.feok-admin-stage .domain-list{max-height:150px}.feok-admin-stage .field, .feok-admin-stage .form-stack input, .feok-admin-stage .form-stack .choice-select{font-size:16px}}
@media (max-width:680px){.feok-admin-stage .record-table table, .feok-admin-stage .record-table tbody{min-width:0;display:block}.feok-admin-stage .record-table thead{clip-path:inset(50%);width:1px;height:1px;position:absolute;overflow:hidden}.feok-admin-stage .record-table tr{border-top:1px solid var(--line);grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:7px 10px;padding-block:14px 4px;display:grid}.feok-admin-stage .record-table td{border:0;padding:0}.feok-admin-stage .record-table td:nth-child(2){grid-column:1/-1}.feok-admin-stage .record-table td:nth-child(3){color:var(--muted);font-size:.78rem}.feok-admin-stage .record-table td:nth-child(3):before{content:"TTL "}.feok-admin-stage .record-table td:nth-child(4){grid-area:1/2;justify-self:end;max-width:34vw}.feok-admin-stage .record-table td:last-child .text-button{min-height:44px}}
.feok-admin-stage .view-loader, .feok-admin-stage .view-empty{text-align:center;color:var(--muted);flex-direction:column;justify-content:center;align-items:center;gap:10px;padding:clamp(36px,6vw,72px) 22px;font-size:14px;display:flex}
.feok-admin-stage .view-loader svg{color:var(--accent)}
.feok-admin-stage .view-empty>div:first-child{color:var(--accent);background:var(--raised);border-radius:16px;padding:14px}
.feok-admin-stage .view-empty h3{color:var(--ink);font-size:18px}
.feok-admin-stage .view-empty p{max-width:31rem}
.feok-admin-stage .view-empty .btn{margin-top:8px}
.feok-admin-stage .view-heading{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px;display:flex}
.feok-admin-stage .view-heading>div{min-width:0}
.feok-admin-stage .view-heading h1{overflow-wrap:anywhere;margin-block:4px;font-size:clamp(24px,2.7vw,32px);font-weight:650}
.feok-admin-stage .view-description{color:var(--muted);max-width:45rem;font-size:14px}
.feok-admin-stage .view-actions{flex-wrap:wrap;align-items:center;gap:8px;display:flex}
.feok-admin-stage .view-toast{z-index:100;bottom:max(26px, env(safe-area-inset-bottom));overflow-wrap:anywhere;text-align:center;border:1px solid var(--line-strong);background:var(--raised);width:max-content;max-width:min(90vw,480px);color:var(--ink);border-radius:14px;padding:12px 18px;position:fixed;left:50%;transform:translate(-50%);box-shadow:0 6px 28px #04091833}
.feok-admin-stage .view-toast[data-tone=error]{color:var(--danger)}
.feok-admin-stage .portal{color:var(--ink);background:0 0;min-width:0}
.feok-admin-stage .portal .workspace-page :is(.y-page, .feok-admin-stage .y-page-wide){padding:0}
.feok-admin-stage .portal :is(.y-page, .feok-admin-stage .y-page-wide){gap:24px;min-width:0}
.feok-admin-stage .portal .y-page>*, .feok-admin-stage .portal .y-page-wide>*{min-width:0}
.feok-admin-stage .portal :is(.y-panel, .feok-admin-stage .y-tile, .feok-admin-stage .y-link-tile){border-radius:16px}
.feok-admin-stage .portal :is(.btn, .feok-admin-stage .input, .feok-admin-stage .select, .feok-admin-stage .textarea){border-radius:10px}
.feok-admin-stage .portal .btn-circle{border-radius:50%}
.feok-admin-stage .portal a.btn:hover, .feok-admin-stage .portal a.y-link-tile:hover, .feok-admin-stage .mobile-brand:hover{text-decoration:none}
.feok-admin-stage .portal .btn{height:auto;min-height:42px}
.feok-admin-stage .portal .btn-sm{min-height:35px}
.feok-admin-stage .portal .btn-xs{min-height:28px}
.feok-admin-stage .portal .modal-box{border-radius:18px;max-height:88dvh}
.feok-admin-stage .portal .modal{z-index:60}
.feok-admin-stage .docs-frame{grid-template-columns:218px minmax(0,1fr);align-items:start;gap:26px;display:grid}
.feok-admin-stage .docs-frame>aside{scrollbar-width:thin;scrollbar-color:var(--line-strong) transparent;max-height:calc(100dvh - 40px);padding:4px 12px 8px 0;position:sticky;top:20px;overflow:auto}
.feok-admin-stage .admin-content{min-width:0;max-width:1240px;padding:0 var(--gutter);margin-inline:auto}
.feok-admin-stage .admin-content .y-page{padding-inline:0}
.feok-admin-stage .admin-content .view-heading .y-eyebrow{display:none}
.feok-admin-stage .admin-grid, .feok-admin-stage .admin-metrics{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;display:grid}
.feok-admin-stage .admin-grid .y-link-tile{align-items:center;min-width:0;display:flex}
.feok-admin-stage .admin-grid .y-link-tile:hover{border-color:var(--accent)}
.feok-admin-stage .admin-grid .y-icon-tile{background:var(--raised);color:var(--accent);border-radius:12px}
.feok-admin-stage .metric-card{border:1px solid var(--line);background:var(--surface);border-radius:16px;align-content:start;gap:7px;min-width:0;padding:clamp(15px,2.1vw,25px);display:grid}
.feok-admin-stage .metric-card .y-label{color:var(--muted);font-size:14px;font-weight:500}
.feok-admin-stage .metric-card svg{color:var(--accent)}
.feok-admin-stage .metric-card:nth-child(2) svg{color:var(--positive)}
.feok-admin-stage .metric-card:nth-child(3) svg{color:#cf9a5a}
.feok-admin-stage .metric-card>p{overflow-wrap:anywhere}
.feok-admin-stage .docs-frame>aside{gap:24px;padding-top:16px;display:grid}
.feok-admin-stage .docs-frame>aside>div:first-child{z-index:2}
.feok-admin-stage .docs-fold{display:none}
@media (prefers-reduced-motion:no-preference){.feok-admin-stage .view-loader svg{animation:.95s linear infinite oauth-spin}.feok-admin-stage .admin-grid .y-link-tile{transition:background .2s,border-color .2s,transform .2s}.feok-admin-stage .admin-grid .y-link-tile:hover{transform:translateY(-2px)}.feok-admin-stage .portal .modal-box{transition:opacity .18s,transform .22s}}
@media (max-width:1179px){.feok-admin-stage .admin-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:1023px){.feok-admin-stage .docs-frame{grid-template-columns:minmax(0,1fr);gap:0}.feok-admin-stage .docs-index{display:none}.feok-admin-stage .docs-frame>aside{gap:12px;max-height:none;padding-right:0;position:relative;top:auto;overflow:visible}.feok-admin-stage .docs-fold{display:block}.feok-admin-stage .docs-fold summary{color:var(--muted);padding-block:7px}.feok-admin-stage .portal[data-path=\/domains] .y-page-wide aside{grid-template-columns:1fr auto;gap:12px;display:grid}.feok-admin-stage .portal[data-path=\/domains] aside>div{grid-column:1/-1;min-width:0}.feok-admin-stage .portal[data-path=\/domains] aside>a.btn{grid-area:1/2;min-height:36px;padding:5px 10px}.feok-admin-stage .portal[data-path=\/domains] aside [role=list]{max-height:160px;overflow:auto}.feok-admin-stage .portal[data-path=\/domains] aside [role=tablist]{display:flex;overflow:auto}.feok-admin-stage .portal[data-path=\/domains] aside .tab{min-width:max-content}}
@media (max-width:640px){.feok-admin-stage{--gutter:16px}.feok-admin-stage .portal .y-page, .feok-admin-stage .portal .y-page-wide{gap:18px;padding-block:22px}.feok-admin-stage .portal .y-panel-header{padding:15px}.feok-admin-stage .portal .y-page :is(input, .feok-admin-stage textarea, .feok-admin-stage .choice-select){max-width:100%}.feok-admin-stage .portal .view-heading{gap:12px}.feok-admin-stage .portal .view-actions{width:100%}.feok-admin-stage .admin-grid{grid-template-columns:minmax(0,1fr);gap:9px}.feok-admin-stage .admin-grid .y-link-tile{padding:12px}.feok-admin-stage .admin-metrics{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.feok-admin-stage .metric-card{gap:6px}.feok-admin-stage .metric-card>p:nth-child(2){font-size:22px;line-height:1.35}.feok-admin-stage .metric-card:last-child{grid-column:1/-1;grid-template-columns:1fr auto;align-items:center}.feok-admin-stage .metric-card:last-child>p:nth-child(2){grid-area:1/2/3}.feok-admin-stage .metric-card:last-child svg{display:none}.feok-admin-stage .portal .modal{padding:10px}.feok-admin-stage .portal .modal-box{width:100%;padding:18px}}
.feok-admin-stage .portal .y-table .y-domain{overflow-wrap:anywhere;min-width:10rem}
.feok-admin-stage .portal .y-table th{white-space:nowrap}
.feok-admin-stage .order-filters{scrollbar-width:thin;max-width:100%;overflow-x:auto}
.feok-admin-stage .order-filters .tabs{width:100%;display:flex}
.feok-admin-stage .order-filters .tab{flex:1;min-width:max-content;padding-inline:9px}
@media (max-width:760px){.feok-admin-stage .portal table[data-responsive=rows], .feok-admin-stage .portal table[data-responsive=rows] tbody{width:100%;min-width:0;display:block}.feok-admin-stage .portal table[data-responsive=rows] thead{clip-path:inset(50%);width:1px;height:1px;position:absolute;overflow:hidden}.feok-admin-stage .portal table[data-responsive=rows] tbody tr{border-bottom:1px solid var(--line);grid-template-columns:minmax(0,1fr);gap:9px;padding:16px;display:grid}.feok-admin-stage .portal table[data-responsive=rows] tbody tr:last-child{border:none}.feok-admin-stage .portal table[data-responsive=rows] td{white-space:normal;overflow-wrap:anywhere;text-align:start;border:0;grid-template-columns:minmax(0,30%) minmax(0,1fr);align-items:center;gap:10px;width:auto;padding:0;font-size:13px;display:grid}.feok-admin-stage .portal table[data-responsive=rows] td>*{min-width:0;max-width:100%}.feok-admin-stage .portal table[data-responsive=rows] td>.flex{flex-wrap:wrap;justify-content:flex-start}.feok-admin-stage .portal table[data-responsive=rows] td>:nth-child(n+2){grid-column:2}.feok-admin-stage .portal table[data-responsive=rows] td:before{content:attr(data-label);color:var(--muted);align-self:center;font:400 12px/1.55 system-ui,sans-serif}.feok-admin-stage .portal .domain-filters{flex-wrap:wrap;gap:8px;display:flex}.feok-admin-stage .portal .domain-filters button{border-radius:12px;flex:1 0 auto;justify-content:center;align-items:center;gap:7px;min-height:44px;padding:9px;display:flex}.feok-admin-stage .portal .domain-filters button>span:last-child{margin:0;font-size:14px;line-height:1.4}.feok-admin-stage .portal .domain-filters button[aria-pressed=true] .y-label{color:var(--accent)}}
.feok-admin-stage .account-shell{isolation:isolate;padding-block:42px;position:relative}
.feok-admin-stage .account-shell:before{content:"";z-index:-1;background:radial-gradient(ellipse at 50% 42%, color-mix(in srgb, var(--accent) 13%, transparent), transparent 64%);position:absolute;inset:0}
.feok-admin-stage .account-card{border-radius:22px;gap:18px;box-shadow:0 12px 52px #02153b12}
.feok-admin-stage .account-card img{border-radius:15px;justify-self:center}
.feok-admin-stage .account-card h1{font-size:clamp(24px,3vw,29px);font-weight:650}
.feok-admin-stage .account-card h1+p{margin-top:-10px;font-size:14px}
.feok-admin-stage .account-card .button-primary{min-height:46px}
.feok-admin-stage .account-card .fine-print a{color:var(--muted)}
.feok-admin-stage .search-frame .choice-select{width:clamp(112px,14vw,154px);max-width:none;padding-inline:10px 4px}
.feok-admin-stage .hero-visual figcaption{padding-top:clamp(35px,7vw,85px)}
.feok-admin-stage .hero-visual button{max-width:100%}
.feok-admin-stage .dashboard-welcome{align-items:center}
.feok-admin-stage .dashboard-welcome h1, .feok-admin-stage .recent-domains h2, .feok-admin-stage .domain-detail h2{font-weight:650}
.feok-admin-stage .dashboard-welcome h1{font-size:clamp(25px,3vw,32px)}
.feok-admin-stage .dashboard-welcome p{font-size:14px}
.feok-admin-stage .stat>span{align-items:center;gap:8px;display:flex}
.feok-admin-stage .stat svg{color:var(--accent)}
.feok-admin-stage .stat:nth-child(2) svg{color:var(--positive)}
.feok-admin-stage .stat:nth-child(3) svg{color:#ad98da}
.feok-admin-stage .recent-domains{gap:0;padding-block:6px}
.feok-admin-stage .recent-domains h2, .feok-admin-stage .domain-detail h2{font-size:18px}
.feok-admin-stage .recent-domains .section-heading{align-items:center;padding-block:14px}
.feok-admin-stage .recent-domains .section-heading a{align-items:center;gap:4px;font-size:13px;display:inline-flex}
.feok-admin-stage .recent-domain{padding-block:14px}
.feok-admin-stage .recent-domain strong{color:var(--ink);flex:1;font-weight:500}
.feok-admin-stage .recent-domain:hover{text-decoration:none}
.feok-admin-stage .recent-domain:hover strong{color:var(--accent)}
.feok-admin-stage .domain-symbol{background:var(--raised);border-radius:11px;flex:none;place-items:center;width:34px;height:34px;display:grid}
@media (max-width:550px){.feok-admin-stage .hero-grid{gap:22px;padding-top:30px}.feok-admin-stage .hero-copy h1{margin-top:15px}.feok-admin-stage .hero-copy .intro{margin-top:14px;font-size:15px}.feok-admin-stage .domain-search{margin-top:21px}.feok-admin-stage .hero-visual{min-height:192px}.feok-admin-stage .hero-visual figcaption{padding:22px}.feok-admin-stage .hero-visual button{min-height:45px}.feok-admin-stage .examples{gap:5px}.feok-admin-stage .examples button{padding-inline:6px}.feok-admin-stage .dashboard-welcome{grid-template-columns:minmax(0,1fr) auto;display:grid}.feok-admin-stage .dashboard-welcome p{display:none}.feok-admin-stage .dashboard-welcome .button{min-height:38px;padding:8px 10px;font-size:13px}.feok-admin-stage .stat{padding:15px 10px}.feok-admin-stage .stat>span{gap:10px;display:grid}.feok-admin-stage .stat strong{font-size:1.45rem}.feok-admin-stage .recent-domain strong{font-size:13px}.feok-admin-stage .footer-inner{gap:10px;font-size:13px}}
.feok-admin-stage .syncing{color:var(--muted);white-space:nowrap;align-items:center;gap:5px;display:inline-flex}
.feok-admin-stage .spin{animation:1s linear infinite feok-spin}
@keyframes feok-spin{to{transform:rotate(360deg)}}
.feok-admin-stage .loading-shell{place-items:center;min-height:46vh;display:grid}
.feok-admin-stage .l-loader{filter:drop-shadow(0 0 10px #2e9bff8c)drop-shadow(0 0 18px #2ee6a859)}
.feok-admin-stage .l-loader-track{stroke:#7fb3ff2e}
.feok-admin-stage .l-loader-stroke{stroke-dasharray:74;stroke-dashoffset:74px;animation:1.4s ease-in-out infinite feok-l-draw}
@keyframes feok-l-draw{0%{stroke-dashoffset:74px;opacity:.35}55%{stroke-dashoffset:0;opacity:1}to{stroke-dashoffset:0;opacity:.25}}
@media (prefers-reduced-motion:reduce){.feok-admin-stage .spin, .feok-admin-stage .l-loader-stroke{animation:none}.feok-admin-stage .l-loader-stroke{stroke-dashoffset:0;opacity:1}}
.feok-admin-stage .dnssec-hint{color:var(--ink);background:color-mix(in srgb, var(--danger) 10%, var(--surface));border:1px solid color-mix(in srgb, var(--danger) 35%, var(--line));border-radius:12px;align-items:flex-start;gap:8px;padding:11px 14px;font-size:.9rem;line-height:1.55;display:flex}
.feok-admin-stage .dnssec-hint svg{color:var(--danger);flex:none;margin-top:2px}
.feok-admin-stage .dnssec-dialog-scrim{z-index:80;background:#0307128f;place-items:center;padding:20px;animation:.18s ease-out dnssec-scrim-in;display:grid;position:fixed;inset:0}
.feok-admin-stage .dnssec-dialog{border:1px solid var(--line);background:var(--surface);width:min(460px,100%);max-height:88dvh;color:var(--ink);border-radius:28px;gap:14px;padding:26px 26px 20px;animation:.22s cubic-bezier(.2,0,0,1) dnssec-dialog-in;display:grid;overflow:auto;box-shadow:0 24px 64px #02061273,0 4px 16px #02061240}
.feok-admin-stage .dnssec-dialog-icon{width:52px;height:52px;color:var(--danger);background:color-mix(in srgb, var(--danger) 12%, var(--surface));border-radius:50%;place-items:center;display:grid}
.feok-admin-stage .dnssec-dialog h3{letter-spacing:-.02em;font-size:1.22rem;font-weight:700}
.feok-admin-stage .dnssec-dialog p{color:var(--muted);font-size:.95rem;line-height:1.65}
.feok-admin-stage .dnssec-dialog-actions{flex-wrap:wrap;justify-content:flex-end;gap:10px;margin-top:4px;display:flex}
.feok-admin-stage .dnssec-dialog-actions .button{border-radius:999px;min-height:44px;padding-inline:18px}
@keyframes dnssec-scrim-in{0%{opacity:0}}
@keyframes dnssec-dialog-in{0%{opacity:0;transform:translateY(10px)scale(.97)}}
@media (max-width:520px){.feok-admin-stage .dnssec-dialog{border-radius:24px;padding:22px 20px 16px}.feok-admin-stage .dnssec-dialog-actions{flex-direction:column-reverse}.feok-admin-stage .dnssec-dialog-actions .button{width:100%}}
@media (prefers-reduced-motion:reduce){.feok-admin-stage .dnssec-dialog-scrim, .feok-admin-stage .dnssec-dialog{animation:none}}
.feok-admin-stage .dashboard-entry{min-height:44px;color:var(--muted);white-space:nowrap;flex:none;align-items:center;gap:6px;padding-inline:5px;font-size:13px;font-weight:500;text-decoration:none;display:inline-flex}
.feok-admin-stage .dashboard-entry:hover, .feok-admin-stage .dashboard-entry:focus-visible{color:var(--ink);text-decoration:none}
.feok-admin-stage .mobile-bar{z-index:50;height:calc(60px + env(safe-area-inset-top));padding:env(safe-area-inset-top) 16px 0 10px;border-bottom:1px solid var(--line);background:var(--surface);align-items:center;gap:8px;display:flex;position:sticky;top:0}
.feok-admin-stage .mobile-brand{min-width:0;color:var(--ink);white-space:nowrap;align-items:center;gap:7px;font-size:15px;font-weight:800;text-decoration:none;display:flex}
.feok-admin-stage .mobile-brand img{border-radius:25%;flex:none}
.feok-admin-stage .mobile-bar>.dashboard-entry, .feok-admin-stage .mobile-bar>.mobile-signin{margin-left:auto}
.feok-admin-stage .mobile-signin{color:var(--accent);padding:10px 4px;font-size:14px;font-weight:600}
.feok-admin-stage .menu-trigger{width:44px;height:44px;color:var(--ink);cursor:pointer;background:0 0;border:none;border-radius:12px;flex:none;place-items:center;padding:0;display:grid}
.feok-admin-stage .menu-trigger:active, .feok-admin-stage .menu-trigger:hover{background:var(--raised)}
.feok-admin-stage html:has(.mobile-sheet[open]){overflow:hidden}
.feok-admin-stage .mobile-sheet{border:0;border-right:1px solid var(--line);width:min(330px,86vw);max-width:100%;height:100dvh;max-height:100%;color:var(--ink);background:var(--surface);margin:0;padding:0;position:fixed;inset:0 auto 0 0;overflow:hidden}
.feok-admin-stage .mobile-sheet::backdrop{background:#01061094}
.feok-admin-stage .sheet-body{height:100%;padding-top:env(safe-area-inset-top);flex-direction:column;display:flex}
.feok-admin-stage .sheet-top, .feok-admin-stage .sheet-tools{flex-shrink:0;justify-content:space-between;align-items:center;gap:8px;display:flex}
.feok-admin-stage .sheet-top{border-bottom:1px solid var(--line);padding:8px 10px 8px 20px}
.feok-admin-stage .sheet-tools{padding:10px 16px max(env(safe-area-inset-bottom), 12px);border-top:1px solid var(--line)}
.feok-admin-stage .sheet-controls{gap:6px;display:flex}
.feok-admin-stage .sheet-controls>.dropdown>.dropdown-content{inset:auto auto 100% 0}
.feok-admin-stage .sheet-scroll{overscroll-behavior:contain;flex:1;min-height:0;padding:8px 12px 22px;overflow-y:auto}
.feok-admin-stage .sheet-heading{color:var(--muted);margin:17px 12px 6px;font-size:12px;font-weight:500}
.feok-admin-stage .sheet-link, .feok-admin-stage .sheet-logout{min-height:44px;color:var(--ink);background:0 0;border:0;border-radius:10px;align-items:center;gap:12px;padding:8px 12px;font-size:15px;font-weight:500;text-decoration:none;display:flex}
.feok-admin-stage .sheet-link svg, .feok-admin-stage .sheet-logout{color:var(--muted)}
.feok-admin-stage .sheet-link:hover, .feok-admin-stage .sheet-link[aria-current=page], .feok-admin-stage .sheet-logout:hover{background:var(--raised);text-decoration:none}
.feok-admin-stage .sheet-link[aria-current=page], .feok-admin-stage .sheet-link[aria-current=page] svg{color:var(--accent)}
@media (min-width:1024px){.feok-admin-stage .mobile-bar{display:none}}
@media (prefers-reduced-motion:no-preference){.feok-admin-stage .mobile-sheet{transition:transform .23s ease, display .23s allow-discrete, overlay .23s allow-discrete;transform:translate(-100%)}.feok-admin-stage .mobile-sheet[open]{transform:translate(0)}.feok-admin-stage .mobile-sheet::backdrop{opacity:0;transition:opacity .21s ease, display .21s allow-discrete, overlay .21s allow-discrete}.feok-admin-stage .mobile-sheet[open]::backdrop{opacity:1}@starting-style{.feok-admin-stage .mobile-sheet[open]{transform:translate(-100%)}.feok-admin-stage .mobile-sheet[open]::backdrop{opacity:0}}.feok-admin-stage .dashboard-entry, .feok-admin-stage .menu-trigger, .feok-admin-stage .sheet-link{transition:color .15s,background-color .15s}}
.feok-admin-stage .oauth-stage{z-index:100;background:radial-gradient(ellipse at 50% 32%, color-mix(in srgb, var(--accent) 9%, transparent), transparent 65%), var(--bg);place-items:center;padding:24px 18px;display:grid;position:fixed;inset:0;overflow:auto}
.feok-admin-stage .oauth-panel{border:1px solid var(--line);background:var(--surface);text-align:center;border-radius:22px;justify-items:center;gap:12px;width:min(100%,390px);padding:38px 22px 30px;display:grid;box-shadow:0 18px 64px #000a2314}
.feok-admin-stage .oauth-panel h1{color:var(--ink);margin:0;font:600 21px/1.4 system-ui,sans-serif}
.feok-admin-stage .oauth-panel p{color:var(--muted);margin:0;font:400 14px/1.65 system-ui,sans-serif}
.feok-admin-stage .oauth-panel a{color:var(--accent);padding:10px;font-size:14px}
.feok-admin-stage .oauth-indicator{width:62px;height:62px;color:var(--accent);background:var(--raised);border-radius:50%;place-items:center;margin-bottom:8px;display:grid;position:relative}
.feok-admin-stage .oauth-indicator:after{content:"";border:2px solid var(--line);border-top-color:currentColor;border-radius:50%;position:absolute;inset:-2px}
.feok-admin-stage .oauth-indicator.failed{color:var(--danger)}
.feok-admin-stage .oauth-indicator.failed:after{display:none}
@media (prefers-reduced-motion:no-preference){.feok-admin-stage .oauth-indicator:after{animation:.9s linear infinite oauth-spin}@keyframes oauth-spin{to{transform:rotate(360deg)}}}
.feok-admin-stage .page-arrival:has(.oauth-stage){animation:none}
.feok-admin-stage body:has(.oauth-stage){overflow:hidden}
.feok-admin-stage .desktop-sidebar{display:none}
@media (min-width:1024px){.feok-admin-stage{scrollbar-gutter:stable;background:var(--bg);scroll-padding-top:20px}.feok-admin-stage{flex-direction:row}.feok-admin-stage .desktop-sidebar{--rail-width:clamp(222px, 18vw, 248px);z-index:5;width:var(--rail-width);background:var(--surface);border-right:1px solid var(--line);flex-direction:column;flex:none;align-self:flex-start;height:100dvh;display:flex;position:sticky;top:0}.feok-admin-stage .sidebar-top, .feok-admin-stage .sidebar-user, .feok-admin-stage .sidebar-tools{justify-content:space-between;align-items:center;gap:8px;display:flex}.feok-admin-stage .sidebar-top{flex:none;min-height:72px;padding:0 14px 0 22px}.feok-admin-stage .sidebar-top .brand{letter-spacing:-.035em;gap:9px;font-size:17px}.feok-admin-stage .sidebar-top .brand:hover, .feok-admin-stage .sidebar-identity:hover{text-decoration:none}.feok-admin-stage .sidebar-top img, .feok-admin-stage .desktop-sidebar svg{flex:none}.feok-admin-stage .desktop-sidebar .icon-button{flex:none;min-width:36px;min-height:36px}.feok-admin-stage .sidebar-menu{overscroll-behavior-y:contain;overflow-anchor:none;scrollbar-width:thin;scrollbar-color:var(--line-strong) transparent;flex:1;min-height:0;padding:8px 13px 18px;overflow:hidden auto}.feok-admin-stage .sidebar-menu .sheet-link{min-height:40px;color:var(--muted);white-space:nowrap;gap:12px;padding:7px 13px;font-size:14px;line-height:1.4;position:relative}.feok-admin-stage .sidebar-menu .sheet-link+.sheet-link{margin-top:2px}.feok-admin-stage .sidebar-menu .sheet-link svg{color:currentColor}.feok-admin-stage .sidebar-menu .nav-arrow{margin-left:auto}.feok-admin-stage .sidebar-menu .sheet-link:hover{color:var(--ink)}.feok-admin-stage .sidebar-menu .sheet-link[aria-current], .feok-admin-stage .sidebar-signin[aria-current]{background:color-mix(in srgb, var(--accent) 12%, var(--surface));color:var(--accent);font-weight:600}.feok-admin-stage .sidebar-menu .sheet-link[aria-current]:before{content:"";background:currentColor;border-radius:0 3px 3px 0;width:3px;height:18px;position:absolute;left:0}.feok-admin-stage .sidebar-menu .sheet-heading{color:var(--faint);letter-spacing:.045em;margin:17px 12px 6px;font-size:12px;font-weight:500;line-height:18px}.feok-admin-stage .sidebar-bottom{border-top:1px solid var(--line);flex:none;padding:10px 13px 14px}.feok-admin-stage .sidebar-tools{padding-inline:3px}.feok-admin-stage .sidebar-tools .language-button{gap:8px;padding-inline:9px;font-size:13px}.feok-admin-stage .sidebar-user, .feok-admin-stage .sidebar-signin{margin-top:7px}.feok-admin-stage .sidebar-signin{width:100%;min-height:40px}.feok-admin-stage .sidebar-user{padding-right:3px}.feok-admin-stage .sidebar-identity{min-width:0;color:var(--ink);border-radius:10px;flex:1;align-items:center;gap:10px;padding:7px 9px;line-height:1.4;display:flex}.feok-admin-stage .sidebar-identity:hover{background:var(--raised)}.feok-admin-stage .sidebar-identity svg{color:var(--accent)}.feok-admin-stage .sidebar-identity span{min-width:0}.feok-admin-stage .sidebar-identity strong, .feok-admin-stage .sidebar-identity small{text-overflow:ellipsis;white-space:nowrap;display:block;overflow:hidden}.feok-admin-stage .sidebar-identity strong{font-size:14px;font-weight:600}.feok-admin-stage .sidebar-identity small{color:var(--muted);font-size:12px}.feok-admin-stage .desktop-sidebar[data-compact=true]{width:76px}.feok-admin-stage .desktop-sidebar[data-compact=true] .sidebar-top{justify-content:center;padding:0}.feok-admin-stage .desktop-sidebar[data-compact=true] .brand, .feok-admin-stage .desktop-sidebar[data-compact=true] .nav-arrow{display:none}.feok-admin-stage .desktop-sidebar[data-compact=true] :is(.sheet-link, .feok-admin-stage .sidebar-identity, .feok-admin-stage .sidebar-signin, .feok-admin-stage .language-button) span{clip-path:inset(50%);width:1px;height:1px;position:absolute;overflow:hidden}.feok-admin-stage .desktop-sidebar[data-compact=true] .sheet-heading{color:#0000;background:var(--line);height:1px;margin:12px 8px;overflow:hidden}.feok-admin-stage .desktop-sidebar[data-compact=true] :is(.sidebar-user, .feok-admin-stage .sidebar-tools){flex-direction:column;gap:3px;padding:0}.feok-admin-stage .desktop-sidebar[data-compact=true] :is(.sheet-link, .feok-admin-stage .sidebar-signin, .feok-admin-stage .sidebar-identity){justify-content:center;padding-inline:0}.feok-admin-stage .desktop-sidebar[data-compact=true] .sidebar-menu{padding-inline:12px}.feok-admin-stage .desktop-sidebar[data-compact=true] .sidebar-identity{width:100%}@media (prefers-reduced-motion:no-preference){.feok-admin-stage .desktop-sidebar{transition:width .23s var(--ease-out)}.feok-admin-stage .desktop-sidebar[data-compact=false] :is(.sheet-link span, .feok-admin-stage .brand, .feok-admin-stage .sidebar-bottom span){animation:.17s ease-out 65ms backwards reveal}}}
@media (min-width:1024px) and (max-height:820px){.feok-admin-stage .sidebar-top{min-height:61px}.feok-admin-stage .sidebar-menu{padding-block:3px 9px}.feok-admin-stage .sidebar-menu .sheet-heading{margin-block:11px 5px}.feok-admin-stage .sidebar-menu .sheet-link{min-height:35px}.feok-admin-stage .sidebar-bottom{padding-block:7px 9px}}
@media (min-width:1024px) and (max-width:1279px){.feok-admin-stage{--gutter:24px}.feok-admin-stage .hero-grid{gap:26px;padding-top:50px}.feok-admin-stage .hero-copy h1:lang(zh){font-size:4.05vw}.feok-admin-stage .hero-copy h1:lang(en){font-size:3.6vw}.feok-admin-stage .hero-visual{min-height:336px}.feok-admin-stage .hero-visual figcaption{padding-inline:22px}.feok-admin-stage .search-frame .choice-select{width:110px}.feok-admin-stage .search-frame .button{padding-inline:10px}.feok-admin-stage .search-frame .button svg{display:none}.feok-admin-stage .portal[data-path=\/domains] [role=tablist]{height:auto}.feok-admin-stage .portal[data-path=\/domains] [role=tab]{height:auto;min-height:28px;padding:4px;line-height:1.3}.feok-admin-stage .portal[data-path=\/domains] .y-page-wide aside{width:248px}.feok-admin-stage .portal[data-path=\/domains] .y-page-wide main{gap:20px}}
.feok-admin-stage{--ease-out:cubic-bezier(.19,.8,.24,1);--ease-press:cubic-bezier(.2,.6,.35,1)}
@media (max-width:1023px){.feok-admin-stage{scroll-padding-top:80px}}
.feok-admin-stage .mobile-brand span{text-overflow:ellipsis;min-width:0;overflow:hidden}
.feok-admin-stage .domain-heading{grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:6px 12px;display:grid}
.feok-admin-stage .domain-heading .y-domain{overflow-wrap:anywhere;min-width:0}
.feok-admin-stage .domain-heading p{grid-column:1/-1;line-height:1.8}
.feok-admin-stage .domain-heading .dropdown>[role=button]{background:var(--raised);width:38px;height:38px}
.feok-admin-stage .domain-heading .dropdown-content{max-width:calc(100vw - 40px)}
.feok-admin-stage .dashboard-welcome h1{overflow-wrap:anywhere}
.feok-admin-stage .view-toast{text-align:start;align-items:center;gap:10px;padding:7px 8px 7px 15px;display:flex}
.feok-admin-stage .view-toast>svg{flex:none}
.feok-admin-stage .view-toast[data-tone=success]>svg{color:var(--positive)}
.feok-admin-stage .view-toast[data-tone=warning]>svg{color:#e7a34e}
.feok-admin-stage .view-toast .icon-button{min-height:34px}
.feok-admin-stage .portal table[data-responsive] .btn-square{min-width:34px;min-height:34px}
.feok-admin-stage :where(a, .feok-admin-stage button, .feok-admin-stage input, .feok-admin-stage select, .feok-admin-stage summary){-webkit-tap-highlight-color:transparent}
.feok-admin-stage :where(button, .feok-admin-stage a, .feok-admin-stage summary){touch-action:manipulation}
.feok-admin-stage :where(.portal, .feok-admin-stage .form-stack) :is(.input, .feok-admin-stage .select, .feok-admin-stage .textarea, .feok-admin-stage input, .feok-admin-stage select, .feok-admin-stage textarea):focus-visible{outline:2px solid color-mix(in srgb, var(--accent) 68%, transparent);outline-offset:2px}
@media (hover:hover){.feok-admin-stage .feature:hover, .feok-admin-stage .admin-grid a:hover, .feok-admin-stage .portal a.y-link-tile:hover{border-color:color-mix(in srgb, var(--accent) 42%, var(--line))}.feok-admin-stage .recent-domain:hover .domain-symbol{background:color-mix(in srgb, var(--accent) 16%, var(--raised))}.feok-admin-stage .portal .y-table tbody tr:hover{background-color:color-mix(in srgb, var(--accent) 4%, transparent)}.feok-admin-stage .dashboard-entry:hover, .feok-admin-stage .button-quiet:hover{color:var(--accent)}}
@media (max-width:640px){.feok-admin-stage .portal table[data-responsive] .btn-square{min-width:40px;min-height:40px}.feok-admin-stage .recent-domain{gap:7px}.feok-admin-stage .recent-domain strong{min-width:0}.feok-admin-stage .portal :where(input:not([type=checkbox], .feok-admin-stage [type=radio]), .feok-admin-stage select, .feok-admin-stage textarea):focus{font-size:16px}.feok-admin-stage .view-toast{max-width:calc(100vw - 26px)}}
@media (prefers-reduced-motion:no-preference){::view-transition{pointer-events:none}::view-transition-old(root){mix-blend-mode:normal;animation:none}::view-transition-new(root){mix-blend-mode:normal;animation:none}::view-transition-old(root){opacity:0}::view-transition-group(feok-page){animation:none}::view-transition-old(feok-page){-o-object-fit:none;object-fit:none;-o-object-position:center top;object-position:center top;mix-blend-mode:normal;transform-origin:50% 12vh}::view-transition-new(feok-page){-o-object-fit:none;object-fit:none;-o-object-position:center top;object-position:center top;mix-blend-mode:normal;transform-origin:50% 12vh}::view-transition-old(feok-page){animation:.155s ease-in both page-leave}::view-transition-new(feok-page){animation:page-arrive .315s var(--ease-out) 45ms both}@keyframes page-leave{to{opacity:0;transform:translateY(-7px)scale(.994)}}@keyframes page-arrive{0%{opacity:0;transform:translateY(14px)scale(.995)}to{opacity:1;transform:none}}.feok-admin-stage .page-arrival[data-arrive]:not(:has(.oauth-stage)){animation:page-arrive .285s var(--ease-out)}.feok-admin-stage[data-theme-shift]::view-transition-old(root){opacity:1}.feok-admin-stage[data-theme-shift]::view-transition-new(root){animation:.42s cubic-bezier(.25,.66,.35,1) both color-reveal}@keyframes color-reveal{0%{clip-path:circle(0 at var(--theme-x) var(--theme-y))}to{clip-path:circle(var(--theme-radius) at var(--theme-x) var(--theme-y))}}@supports not (view-transition-name:none){.feok-admin-stage, .feok-admin-stage .panel, .feok-admin-stage .mobile-bar, .feok-admin-stage .mobile-sheet, .feok-admin-stage .desktop-sidebar, .feok-admin-stage .portal .y-panel{transition:background-color .22s,color .18s,border-color .2s}}@keyframes content-in{0%{opacity:0;translate:0 8px}to{opacity:1;translate:0}}@keyframes settle{0%{opacity:0;translate:0 6px;scale:.975}to{opacity:1;translate:0;scale:1}}@keyframes reveal{0%{opacity:0}to{opacity:1}}.feok-admin-stage .account-card, .feok-admin-stage .oauth-panel, .feok-admin-stage .view-empty, .feok-admin-stage .view-toast, .feok-admin-stage .portal .modal-open .modal-box{animation:settle .24s var(--ease-out) backwards}.feok-admin-stage .search-result, .feok-admin-stage .feedback, .feok-admin-stage .domain-detail, .feok-admin-stage .recent-domains, .feok-admin-stage .docs-body, .feok-admin-stage .stat-grid>*, .feok-admin-stage .feature-grid>*, .feok-admin-stage .portal:not([data-path^=\/admin]) .y-link-tile, .feok-admin-stage .portal .workspace-page .y-panel{animation:content-in .3s var(--ease-out) backwards}.feok-admin-stage :is(.stat-grid, .feok-admin-stage .feature-grid)>:nth-child(2){animation-delay:45ms}.feok-admin-stage :is(.stat-grid, .feok-admin-stage .feature-grid)>:nth-child(3){animation-delay:90ms}.feok-admin-stage .recent-domains{animation-delay:.1s}.feok-admin-stage .admin-content{animation:admin-enter .18s var(--ease-out)}@keyframes admin-enter{0%{opacity:.91;translate:0 4px}to{opacity:1;translate:none}}.feok-admin-stage .portal:not([data-path^=\/admin]) .y-table tbody, .feok-admin-stage .record-table tbody{animation:.2s ease-out reveal}.feok-admin-stage .view-loader, .feok-admin-stage .loading-shell{animation:.16s ease-out .1s backwards reveal}.feok-admin-stage .portal .modal-box{transition:opacity .15s, transform .24s var(--ease-out)}.feok-admin-stage .portal .dropdown:focus-within>.dropdown-content{animation:settle .18s var(--ease-out);transform-origin:top}.feok-admin-stage .recent-domain svg, .feok-admin-stage .recent-domain strong, .feok-admin-stage .domain-symbol, .feok-admin-stage .section-heading svg, .feok-admin-stage .theme-button svg, .feok-admin-stage .button svg:not(.spin), .feok-admin-stage .docs-side-link, .feok-admin-stage .y-table tr{transition:translate .2s var(--ease-out), rotate .25s, background-color .18s, color .18s}.feok-admin-stage .button, .feok-admin-stage .btn, .feok-admin-stage .menu-trigger, .feok-admin-stage .icon-button, .feok-admin-stage .sidebar-identity, .feok-admin-stage .examples button, .feok-admin-stage .sheet-link, .feok-admin-stage .domain-filters button, .feok-admin-stage .domain-terms button, .feok-admin-stage .hero-visual button, .feok-admin-stage .portal .tab, .feok-admin-stage .portal .y-link-tile, .feok-admin-stage .feature{transition:scale .16s var(--ease-press), translate .22s var(--ease-out), background-color .18s, border-color .18s, box-shadow .18s, color .18s}.feok-admin-stage :is(.search-frame, .feok-admin-stage .form-stack input, .feok-admin-stage .portal .input, .feok-admin-stage .portal .select, .feok-admin-stage .portal .textarea, .feok-admin-stage .field){transition:border-color .16s,box-shadow .16s,outline-color .16s,background-color .16s}.feok-admin-stage :is(.button, .feok-admin-stage .btn, .feok-admin-stage .icon-button, .feok-admin-stage .menu-trigger, .feok-admin-stage .examples button, .feok-admin-stage .sheet-link, .feok-admin-stage .domain-filters button, .feok-admin-stage .domain-terms button, .feok-admin-stage .hero-visual button):not(:disabled):active{transition-duration:80ms;scale:.965}@media (hover:hover){.feok-admin-stage .button-primary:not(:disabled):hover, .feok-admin-stage .examples button:hover, .feok-admin-stage .portal a.y-link-tile:hover, .feok-admin-stage .feature:hover{translate:0 -2px}.feok-admin-stage .button-primary:not(:disabled):hover{box-shadow:0 5px 16px color-mix(in srgb, var(--accent) 20%, transparent)}.feok-admin-stage .theme-button:hover svg{rotate:22deg}.feok-admin-stage .recent-domain:hover>svg:last-child, .feok-admin-stage .section-heading a:hover svg{translate:3px}}@supports (interpolate-size:allow-keywords){.feok-admin-stage :is(.docs-fold, .feok-admin-stage .y-faq details, .feok-admin-stage details.collapse)::details-content{interpolate-size:allow-keywords;opacity:0;block-size:0;transition:block-size .24s var(--ease-out), opacity .18s, content-visibility .24s allow-discrete;overflow:clip}.feok-admin-stage :is(.docs-fold, .feok-admin-stage .y-faq details, .feok-admin-stage details.collapse)[open]::details-content{opacity:1;block-size:auto}}}
@media (prefers-reduced-motion:reduce){::view-transition-group(*){animation:none!important}::view-transition-old(*){animation:none!important}::view-transition-new(*){animation:none!important}.feok-admin-stage{scroll-behavior:auto}}
.feok-admin-stage .lifetime-label{vertical-align:middle;white-space:nowrap;color:var(--positive);background:color-mix(in srgb, var(--positive) 10%, transparent);border-radius:6px;align-items:center;gap:5px;padding:2px 7px;font-size:12px;font-weight:550;display:inline-flex}
.feok-admin-stage body:has(.create-domain[open]){overflow:hidden}
.feok-admin-stage .create-domain{width:min(480px,100vw - 28px);max-width:none;max-height:calc(100dvh - 32px);color:var(--ink);background:var(--surface);border:1px solid var(--line-strong);--pad:24px;border-radius:22px;margin:auto;padding:0;position:fixed;inset:0;box-shadow:0 24px 90px #00051240}
.feok-admin-stage .create-domain::backdrop{background:#020714a1}
.feok-admin-stage .create-domain form{flex-direction:column;max-height:calc(100dvh - 36px);display:flex}
.feok-admin-stage .create-domain header, .feok-admin-stage .create-domain footer{flex:none;align-items:center;gap:11px;display:flex}
.feok-admin-stage .create-domain header{padding:19px var(--pad) 16px;border-bottom:1px solid var(--line)}
.feok-admin-stage .create-domain header h2{letter-spacing:-.02em;font-size:19px;font-weight:650}
.feok-admin-stage .create-domain header button{margin-left:auto}
.feok-admin-stage .create-icon, .feok-admin-stage .owner-initial{width:36px;height:36px;color:var(--accent);background:color-mix(in srgb, var(--accent) 11%, transparent);border-radius:11px;flex:none;place-items:center;display:grid}
.feok-admin-stage .create-domain footer{border-top:1px solid var(--line);padding:16px var(--pad);justify-content:flex-end}
.feok-admin-stage .create-domain footer .button{min-height:44px}
.feok-admin-stage .create-fields{overscroll-behavior:contain;min-width:0;min-height:0;padding:21px var(--pad);border:0;grid-template-columns:minmax(0,1fr);gap:18px;margin:0;display:grid;overflow-y:auto}
.feok-admin-stage .create-field{grid-template-columns:minmax(0,1fr);gap:7px;min-width:0;display:grid}
.feok-admin-stage .create-field>:is(label, .feok-admin-stage span){font-size:14px;font-weight:550}
.feok-admin-stage .owner-search{position:relative}
.feok-admin-stage .owner-search>svg{color:var(--muted);position:absolute;top:15px;left:13px}
.feok-admin-stage .owner-search input, .feok-admin-stage .domain-compose, .feok-admin-stage .term-detail .choice-select, .feok-admin-stage .owner-choice{background:var(--bg);border:1px solid var(--line-strong);border-radius:11px;min-width:0}
.feok-admin-stage .owner-search input{width:100%;height:46px;padding:0 12px 0 39px}
.feok-admin-stage .owner-options{z-index:2;border:1px solid var(--line-strong);background:var(--surface);border-radius:12px;width:100%;max-height:min(204px,32dvh);position:absolute;top:calc(100% + 5px);overflow-y:auto;box-shadow:0 8px 22px #0005102e}
.feok-admin-stage .owner-choice, .feok-admin-stage .owner-options button, .feok-admin-stage .owner-options p{text-align:left;align-items:center;gap:10px;width:100%;padding:10px 13px;font-size:14px;display:flex}
.feok-admin-stage .owner-options button:is(:hover, .feok-admin-stage :focus-visible){outline-offset:-3px;background:var(--raised)}
.feok-admin-stage .owner-options p{color:var(--muted)}
.feok-admin-stage .owner-choice{min-height:58px;padding-block:7px}
.feok-admin-stage .owner-initial{border-radius:50%;width:32px;height:32px;font-weight:600}
.feok-admin-stage .owner-info{flex:1;min-width:0;display:grid}
.feok-admin-stage .owner-info>*{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.feok-admin-stage .owner-info small{color:var(--muted);font-size:12px}
.feok-admin-stage .domain-compose{height:46px;font-family:var(--geist-mono), monospace;align-items:center;display:flex}
.feok-admin-stage .domain-compose input, .feok-admin-stage .domain-compose .choice-select{background:0 0;border:0;min-width:0;height:100%;padding:0 11px}
.feok-admin-stage .domain-compose input{flex:1;width:0}
.feok-admin-stage .domain-compose .choice-select{max-width:55%;color:var(--accent);border-left:1px solid var(--line)}
.feok-admin-stage .domain-compose:focus-within, .feok-admin-stage .owner-search input:focus, .feok-admin-stage .term-detail .choice-select:focus{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent)}
.feok-admin-stage .portal .create-domain :is(input, .feok-admin-stage .choice-select):focus-visible{outline:none}
.feok-admin-stage .domain-terms{grid-template-columns:1fr 1fr;gap:9px;display:grid}
.feok-admin-stage .domain-terms button{min-width:0;min-height:44px;color:var(--muted);border:1px solid var(--line-strong);background:var(--bg);border-radius:11px;justify-content:center;align-items:center;gap:7px;font-size:14px;font-weight:550;display:flex}
.feok-admin-stage .domain-terms button:disabled{opacity:.55;cursor:not-allowed}
.feok-admin-stage .domain-terms button[aria-pressed=true]{color:var(--accent);border-color:var(--accent);background:color-mix(in srgb, var(--accent) 9%, transparent)}
.feok-admin-stage .term-detail, .feok-admin-stage .domain-review{color:var(--muted);justify-content:space-between;align-items:center;gap:12px;min-height:44px;font-size:14px;display:flex}
.feok-admin-stage .term-detail .choice-select{min-width:100px;height:40px;color:var(--ink);padding:6px 12px}
.feok-admin-stage .domain-review{background:var(--raised);border-radius:11px;padding:12px 14px}
.feok-admin-stage .domain-review span{overflow-wrap:anywhere;color:var(--ink);font-size:13px}
.feok-admin-stage .domain-review strong{color:var(--accent);flex:none;font-weight:550}
.feok-admin-stage .create-fields .error{font-size:13px}
@media (max-width:550px){.feok-admin-stage .create-domain{--pad:18px;border-radius:23px 23px 0 0;width:100%;margin:auto 0 0}.feok-admin-stage .create-domain header{padding-block:13px}.feok-admin-stage .create-domain footer{padding:12px var(--pad) max(15px, env(safe-area-inset-bottom))}.feok-admin-stage .create-domain footer .button-primary{flex:1}.feok-admin-stage .create-domain :is(input, .feok-admin-stage .choice-select){font-size:16px}.feok-admin-stage .create-fields{gap:14px;padding-block:16px}.feok-admin-stage .domain-terms button{gap:5px}.feok-admin-stage .recent-domain .lifetime-label{padding-inline:4px;font-size:11px}}
@media (prefers-reduced-motion:no-preference){.feok-admin-stage .create-domain[open]{animation:settle .26s var(--ease-out)}.feok-admin-stage .create-domain[open]::backdrop{animation:.18s ease-out reveal}.feok-admin-stage .create-domain[open][data-closing]{animation:.16s ease-in both dismiss-dialog}.feok-admin-stage .create-domain[open][data-closing]::backdrop{animation:.16s ease-in reverse both reveal}@keyframes dismiss-dialog{to{opacity:0;translate:0 14px}}.feok-admin-stage .owner-options, .feok-admin-stage .owner-choice, .feok-admin-stage .term-detail{animation:content-in .2s var(--ease-out)}@media (max-width:550px){.feok-admin-stage .create-domain[open]{animation:sheet-rise .32s var(--ease-out)}@keyframes sheet-rise{0%{opacity:0;translate:0 50px}}}}
.feok-admin-stage .choice-select{text-align:start;min-width:0;color:var(--ink);background-image:none;justify-content:space-between;align-items:center;gap:8px;line-height:1.4;display:inline-flex}
.feok-admin-stage .choice-select.select{background-image:none;padding-right:12px}
.feok-admin-stage .choice-select>span{text-overflow:ellipsis;white-space:nowrap;min-width:0;overflow:hidden}
.feok-admin-stage .choice-select svg{color:var(--muted);flex:none}
.feok-admin-stage .choice-select[aria-expanded=true] svg{color:var(--accent);rotate:180deg}
.feok-admin-stage .choice-select[aria-expanded=true]:not(.suffix-choice){border-color:var(--accent)}
.feok-admin-stage .choice-select.suffix-choice{max-width:min(45vw,15rem)}
.feok-admin-stage .choice-popup{z-index:200;background:var(--surface);width:max-content;max-width:calc(100vw - 20px);color:var(--ink);border:1px solid var(--line-strong);font:400 14px/1.45 var(--geist), system-ui, sans-serif;transform-origin:top;border-radius:14px;flex-direction:column;padding:5px;display:flex;position:fixed;overflow:hidden;box-shadow:0 6px 18px #000a1e1a,0 16px 42px #000a1e1f}
.feok-admin-stage .choice-popup[data-side=top]{transform-origin:bottom}
.feok-admin-stage .choice-list{overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--line-strong) transparent;min-height:0;overflow-y:auto}
.feok-admin-stage .choice-option, .feok-admin-stage .choice-search{align-items:center;gap:10px;min-height:38px;padding:8px 11px;display:flex}
.feok-admin-stage .choice-option{cursor:pointer;-webkit-user-select:none;user-select:none;border-radius:9px;justify-content:space-between}
.feok-admin-stage .choice-option span{overflow-wrap:anywhere}
.feok-admin-stage .choice-option svg, .feok-admin-stage .choice-search svg{flex:none}
.feok-admin-stage .choice-option[aria-selected=true]{color:var(--accent);font-weight:600}
.feok-admin-stage .choice-option[data-active=true]{background:color-mix(in srgb, var(--accent) 11%, var(--surface))}
.feok-admin-stage .choice-search{color:var(--muted);border-bottom:1px solid var(--line);flex:none;margin-bottom:4px}
.feok-admin-stage .choice-search:focus-within{color:var(--accent);border-color:var(--accent)}
.feok-admin-stage .choice-search input{width:100%;min-width:0;color:var(--ink);background:0 0;border:0;outline:none;padding:0}
.feok-admin-stage .choice-empty{color:var(--muted)}
.feok-admin-stage .choice-search input::-moz-placeholder{color:var(--muted)}
.feok-admin-stage .choice-search input::placeholder, .feok-admin-stage .choice-empty{color:var(--muted)}
.feok-admin-stage .choice-empty{text-align:center;padding:12px}
@media (hover:hover){.feok-admin-stage .choice-option:hover{background:var(--raised)}.feok-admin-stage .choice-select:hover:not(:disabled) svg{color:var(--accent)}}
@media (max-width:640px),(pointer:coarse){.feok-admin-stage .choice-option{min-height:44px;font-size:15px}.feok-admin-stage .choice-search input{font-size:16px}}
@media (prefers-reduced-motion:no-preference){.feok-admin-stage .choice-select>svg{transition:rotate .18s var(--ease-out), color .16s}.feok-admin-stage .choice-popup{animation:choice-open .15s var(--ease-out)}@keyframes choice-open{0%{opacity:.4;scale:.985}}}
.feok-admin-stage table{text-indent:0;border-color:inherit;border-collapse:collapse}
.feok-admin-stage button, .feok-admin-stage input, .feok-admin-stage optgroup, .feok-admin-stage select, .feok-admin-stage textarea{font-feature-settings:inherit;font-variation-settings:inherit;font-family:inherit;font-size:100%;font-weight:inherit;line-height:inherit;letter-spacing:inherit;color:inherit;margin:0;padding:0}
.feok-admin-stage button, .feok-admin-stage select{text-transform:none}
.feok-admin-stage button, .feok-admin-stage input:where([type=button]), .feok-admin-stage input:where([type=reset]), .feok-admin-stage input:where([type=submit]){-webkit-appearance:button;background-color:#0000;background-image:none}
.feok-admin-stage ::-webkit-inner-spin-button{height:auto}
.feok-admin-stage ::-webkit-outer-spin-button{height:auto}
.feok-admin-stage ::-webkit-file-upload-button{-webkit-appearance:button;font:inherit}
.feok-admin-stage blockquote, .feok-admin-stage dl, .feok-admin-stage dd, .feok-admin-stage h1, .feok-admin-stage h2, .feok-admin-stage h3, .feok-admin-stage h4, .feok-admin-stage h5, .feok-admin-stage h6, .feok-admin-stage hr, .feok-admin-stage figure, .feok-admin-stage p, .feok-admin-stage pre{margin:0}
.feok-admin-stage ol, .feok-admin-stage ul, .feok-admin-stage menu{margin:0;padding:0;list-style:none}
.feok-admin-stage textarea{resize:vertical}
.feok-admin-stage input::-moz-placeholder{opacity:1;color:#9ca3af}
.feok-admin-stage textarea::-moz-placeholder{opacity:1;color:#9ca3af}
.feok-admin-stage input::placeholder, .feok-admin-stage textarea::placeholder{opacity:1;color:#9ca3af}
.feok-admin-stage button, .feok-admin-stage [role=button]{cursor:pointer}
.feok-admin-stage [hidden]:where(:not([hidden=until-found])){display:none}
.feok-admin-stage ::selection{background:rgb(var(--y-mint) / .28)}
.feok-admin-stage .alert{text-align:center;border-radius:var(--rounded-box,1rem);--tw-border-opacity:1;border-width:1px;border-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-border-opacity)));--tw-text-opacity:1;width:100%;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)));--alert-bg:var(--fallback-b2,oklch(var(--b2)/1));--alert-bg-mix:var(--fallback-b1,oklch(var(--b1)/1));background-color:var(--alert-bg);grid-auto-flow:row;align-content:flex-start;place-items:center;gap:1rem;padding:1rem;display:grid}
@media (min-width:640px){.feok-admin-stage .alert{text-align:start;grid-template-columns:auto minmax(auto,1fr);grid-auto-flow:column;justify-items:start}}
@media (hover:hover){.feok-admin-stage .menu li>:not(ul, .feok-admin-stage .menu-title, .feok-admin-stage details, .feok-admin-stage .btn):active, .feok-admin-stage .menu li>:not(ul, .feok-admin-stage .menu-title, .feok-admin-stage details, .feok-admin-stage .btn).active, .feok-admin-stage .menu li>details>summary:active{--tw-bg-opacity:1;background-color:var(--fallback-n,oklch(var(--n)/var(--tw-bg-opacity)));--tw-text-opacity:1;color:var(--fallback-nc,oklch(var(--nc)/var(--tw-text-opacity)))}.feok-admin-stage .\!menu li>:not(ul, .feok-admin-stage .menu-title, .feok-admin-stage details, .feok-admin-stage .btn):active, .feok-admin-stage .\!menu li>:not(ul, .feok-admin-stage .menu-title, .feok-admin-stage details, .feok-admin-stage .btn).active, .feok-admin-stage .\!menu li>details>summary:active{--tw-bg-opacity:1!important;background-color:var(--fallback-n,oklch(var(--n)/var(--tw-bg-opacity)))!important;--tw-text-opacity:1!important;color:var(--fallback-nc,oklch(var(--nc)/var(--tw-text-opacity)))!important}.feok-admin-stage .tab:hover{--tw-text-opacity:1}.feok-admin-stage .tabs-boxed :is(.tab-active, .feok-admin-stage [aria-selected=true]):not(.tab-disabled):not([disabled]):hover, .feok-admin-stage .tabs-boxed :is(input:checked):hover{--tw-text-opacity:1;color:var(--fallback-pc,oklch(var(--pc)/var(--tw-text-opacity)))}.feok-admin-stage .table tr.hover:hover, .feok-admin-stage .table tr.hover:nth-child(2n):hover{--tw-bg-opacity:1;background-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-bg-opacity)))}}
.feok-admin-stage .\!btn{cursor:pointer!important;-webkit-user-select:none!important;user-select:none!important;border-radius:var(--rounded-btn,.5rem)!important;border-color:#0000!important;border-color:oklch(var(--btn-color,var(--b2)) / var(--tw-border-opacity))!important;text-align:center!important;border-width:var(--border-btn,1px)!important;--tw-text-opacity:1!important;height:3rem!important;min-height:3rem!important;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)))!important;--tw-shadow:0 1px 2px 0 #0000000d!important;--tw-shadow-colored:0 1px 2px 0 var(--tw-shadow-color)!important;box-shadow:var(--tw-ring-offset-shadow,0 0 #0000), var(--tw-ring-shadow,0 0 #0000), var(--tw-shadow)!important;outline-color:var(--fallback-bc,oklch(var(--bc)/1))!important;background-color:oklch(var(--btn-color,var(--b2)) / var(--tw-bg-opacity))!important;--tw-bg-opacity:1!important;--tw-border-opacity:1!important;flex-wrap:wrap!important;flex-shrink:0!important;justify-content:center!important;align-items:center!important;gap:.5rem!important;padding-left:1rem!important;padding-right:1rem!important;font-size:.875rem!important;font-weight:600!important;line-height:1em!important;text-decoration-line:none!important;transition-property:color,background-color,border-color,opacity,box-shadow,transform!important;transition-duration:.2s!important;transition-timing-function:cubic-bezier(0,0,.2,1)!important;display:inline-flex!important}
.feok-admin-stage .btn{cursor:pointer;-webkit-user-select:none;user-select:none;border-radius:var(--rounded-btn,.5rem);border-color:#0000;border-color:oklch(var(--btn-color,var(--b2)) / var(--tw-border-opacity));text-align:center;border-width:var(--border-btn,1px);--tw-text-opacity:1;height:3rem;min-height:3rem;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)));--tw-shadow:0 1px 2px 0 #0000000d;--tw-shadow-colored:0 1px 2px 0 var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow,0 0 #0000), var(--tw-ring-shadow,0 0 #0000), var(--tw-shadow);outline-color:var(--fallback-bc,oklch(var(--bc)/1));background-color:oklch(var(--btn-color,var(--b2)) / var(--tw-bg-opacity));--tw-bg-opacity:1;--tw-border-opacity:1;flex-wrap:wrap;flex-shrink:0;justify-content:center;align-items:center;gap:.5rem;padding-left:1rem;padding-right:1rem;font-size:.875rem;font-weight:600;line-height:1em;text-decoration-line:none;transition-property:color,background-color,border-color,opacity,box-shadow,transform;transition-duration:.2s;transition-timing-function:cubic-bezier(0,0,.2,1);display:inline-flex}
.feok-admin-stage .btn-disabled, .feok-admin-stage .btn[disabled], .feok-admin-stage .btn:disabled{pointer-events:none}
.feok-admin-stage .\!btn[disabled], .feok-admin-stage .\!btn:disabled{pointer-events:none!important}
.feok-admin-stage .btn-square{width:3rem;height:3rem;padding:0}
.feok-admin-stage :where(.btn:is(input[type=checkbox])), .feok-admin-stage :where(.btn:is(input[type=radio])){appearance:none;width:auto}
.feok-admin-stage :where(.\!btn:is(input[type=checkbox])), .feok-admin-stage :where(.\!btn:is(input[type=radio])){appearance:none!important;width:auto!important}
.feok-admin-stage .btn:is(input[type=checkbox]):after, .feok-admin-stage .btn:is(input[type=radio]):after{--tw-content:attr(aria-label);content:var(--tw-content)}
.feok-admin-stage .\!btn:is(input[type=checkbox]):after, .feok-admin-stage .\!btn:is(input[type=radio]):after{--tw-content:attr(aria-label)!important;content:var(--tw-content)!important}
.feok-admin-stage .checkbox{--chkbg:var(--fallback-bc,oklch(var(--bc)/1));--chkfg:var(--fallback-b1,oklch(var(--b1)/1));cursor:pointer;appearance:none;border-radius:var(--rounded-btn,.5rem);border-width:1px;border-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-border-opacity)));--tw-border-opacity:.2;flex-shrink:0;width:1.5rem;height:1.5rem}
.feok-admin-stage .dropdown{display:inline-block;position:relative}
.feok-admin-stage .dropdown>:not(summary):focus{outline-offset:2px;outline:2px solid #0000}
.feok-admin-stage .dropdown .dropdown-content{position:absolute}
.feok-admin-stage .dropdown:not(details) .dropdown-content{visibility:hidden;opacity:0;transform-origin:top;--tw-scale-x:.95;--tw-scale-y:.95;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,-webkit-backdrop-filter,backdrop-filter;transition-duration:.2s;transition-timing-function:cubic-bezier(0,0,.2,1)}
.feok-admin-stage .dropdown-end .dropdown-content{inset-inline-end:0}
.feok-admin-stage .dropdown-left .dropdown-content{bottom:auto;inset-inline-end:100%;transform-origin:100%;top:0}
.feok-admin-stage .dropdown-right .dropdown-content{bottom:auto;inset-inline-start:100%;transform-origin:0;top:0}
.feok-admin-stage .dropdown-bottom .dropdown-content{transform-origin:top;top:100%;bottom:auto}
.feok-admin-stage .dropdown-top .dropdown-content{transform-origin:bottom;top:auto;bottom:100%}
.feok-admin-stage .dropdown-end.dropdown-right .dropdown-content, .feok-admin-stage .dropdown-end.dropdown-left .dropdown-content{top:auto;bottom:0}
.feok-admin-stage .dropdown.dropdown-open .dropdown-content, .feok-admin-stage .dropdown:not(.dropdown-hover):focus .dropdown-content, .feok-admin-stage .dropdown:focus-within .dropdown-content{visibility:visible;opacity:1}
@media (hover:hover){.feok-admin-stage .dropdown.dropdown-hover:hover .dropdown-content{visibility:visible;opacity:1}@supports (color:color-mix(in oklab, black, black)){.feok-admin-stage .\!btn:hover{background-color:color-mix(in oklab, oklch(var(--btn-color,var(--b2)) / var(--tw-bg-opacity,1)) 90%, black)!important;border-color:color-mix(in oklab, oklch(var(--btn-color,var(--b2)) / var(--tw-border-opacity,1)) 90%, black)!important}}@supports not (color:oklch(0% 0 0)){.feok-admin-stage .\!btn:hover{background-color:var(--btn-color,var(--fallback-b2))!important;border-color:var(--btn-color,var(--fallback-b2))!important}}.feok-admin-stage .btn:hover{--tw-border-opacity:1;border-color:var(--fallback-b3,oklch(var(--b3)/var(--tw-border-opacity)));--tw-bg-opacity:1;background-color:var(--fallback-b3,oklch(var(--b3)/var(--tw-bg-opacity)))}@supports (color:color-mix(in oklab, black, black)){.feok-admin-stage .btn:hover{background-color:color-mix(in oklab, oklch(var(--btn-color,var(--b2)) / var(--tw-bg-opacity,1)) 90%, black);border-color:color-mix(in oklab, oklch(var(--btn-color,var(--b2)) / var(--tw-border-opacity,1)) 90%, black)}}@supports not (color:oklch(0% 0 0)){.feok-admin-stage .btn:hover{background-color:var(--btn-color,var(--fallback-b2));border-color:var(--btn-color,var(--fallback-b2))}}@supports (color:color-mix(in oklab, black, black)){.feok-admin-stage .\!btn:hover{background-color:color-mix(in oklab, oklch(var(--btn-color,var(--b2)) / var(--tw-bg-opacity,1)) 90%, black)!important;border-color:color-mix(in oklab, oklch(var(--btn-color,var(--b2)) / var(--tw-border-opacity,1)) 90%, black)!important}}@supports not (color:oklch(0% 0 0)){.feok-admin-stage .\!btn:hover{background-color:var(--btn-color,var(--fallback-b2))!important;border-color:var(--btn-color,var(--fallback-b2))!important}}.feok-admin-stage .\!btn:hover{--tw-border-opacity:1!important;border-color:var(--fallback-b3,oklch(var(--b3)/var(--tw-border-opacity)))!important;--tw-bg-opacity:1!important;background-color:var(--fallback-b3,oklch(var(--b3)/var(--tw-bg-opacity)))!important}@supports (color:color-mix(in oklab, black, black)){.feok-admin-stage .\!btn:hover{background-color:color-mix(in oklab, oklch(var(--btn-color,var(--b2)) / var(--tw-bg-opacity,1)) 90%, black)!important;border-color:color-mix(in oklab, oklch(var(--btn-color,var(--b2)) / var(--tw-border-opacity,1)) 90%, black)!important}}@supports not (color:oklch(0% 0 0)){.feok-admin-stage .\!btn:hover{background-color:var(--btn-color,var(--fallback-b2))!important;border-color:var(--btn-color,var(--fallback-b2))!important}}.feok-admin-stage .\!btn.glass:hover{--glass-opacity:25%!important;--glass-border-opacity:15%!important}.feok-admin-stage .btn.glass:hover{--glass-opacity:25%;--glass-border-opacity:15%}.feok-admin-stage .btn-ghost:hover{border-color:#0000}@supports (color:oklch(0% 0 0)){.feok-admin-stage .btn-ghost:hover{background-color:var(--fallback-bc,oklch(var(--bc)/.2))}}.feok-admin-stage .btn-outline:hover{--tw-border-opacity:1;border-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-border-opacity)));--tw-bg-opacity:1;background-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-bg-opacity)));--tw-text-opacity:1;color:var(--fallback-b1,oklch(var(--b1)/var(--tw-text-opacity)))}.feok-admin-stage .btn-outline.btn-primary:hover{--tw-text-opacity:1;color:var(--fallback-pc,oklch(var(--pc)/var(--tw-text-opacity)))}@supports (color:color-mix(in oklab, black, black)){.feok-admin-stage .btn-outline.btn-primary:hover{background-color:color-mix(in oklab, var(--fallback-p,oklch(var(--p)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-p,oklch(var(--p)/1)) 90%, black)}}.feok-admin-stage .btn-outline.btn-secondary:hover{--tw-text-opacity:1;color:var(--fallback-sc,oklch(var(--sc)/var(--tw-text-opacity)))}@supports (color:color-mix(in oklab, black, black)){.feok-admin-stage .btn-outline.btn-secondary:hover{background-color:color-mix(in oklab, var(--fallback-s,oklch(var(--s)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-s,oklch(var(--s)/1)) 90%, black)}}.feok-admin-stage .btn-outline.btn-accent:hover{--tw-text-opacity:1;color:var(--fallback-ac,oklch(var(--ac)/var(--tw-text-opacity)))}@supports (color:color-mix(in oklab, black, black)){.feok-admin-stage .btn-outline.btn-accent:hover{background-color:color-mix(in oklab, var(--fallback-a,oklch(var(--a)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-a,oklch(var(--a)/1)) 90%, black)}}.feok-admin-stage .btn-outline.btn-success:hover{--tw-text-opacity:1;color:var(--fallback-suc,oklch(var(--suc)/var(--tw-text-opacity)))}@supports (color:color-mix(in oklab, black, black)){.feok-admin-stage .btn-outline.btn-success:hover{background-color:color-mix(in oklab, var(--fallback-su,oklch(var(--su)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-su,oklch(var(--su)/1)) 90%, black)}}.feok-admin-stage .btn-outline.btn-info:hover{--tw-text-opacity:1;color:var(--fallback-inc,oklch(var(--inc)/var(--tw-text-opacity)))}@supports (color:color-mix(in oklab, black, black)){.feok-admin-stage .btn-outline.btn-info:hover{background-color:color-mix(in oklab, var(--fallback-in,oklch(var(--in)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-in,oklch(var(--in)/1)) 90%, black)}}.feok-admin-stage .btn-outline.btn-warning:hover{--tw-text-opacity:1;color:var(--fallback-wac,oklch(var(--wac)/var(--tw-text-opacity)))}@supports (color:color-mix(in oklab, black, black)){.feok-admin-stage .btn-outline.btn-warning:hover{background-color:color-mix(in oklab, var(--fallback-wa,oklch(var(--wa)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-wa,oklch(var(--wa)/1)) 90%, black)}}.feok-admin-stage .btn-outline.btn-error:hover{--tw-text-opacity:1;color:var(--fallback-erc,oklch(var(--erc)/var(--tw-text-opacity)))}@supports (color:color-mix(in oklab, black, black)){.feok-admin-stage .btn-outline.btn-error:hover{background-color:color-mix(in oklab, var(--fallback-er,oklch(var(--er)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-er,oklch(var(--er)/1)) 90%, black)}}.feok-admin-stage .btn-disabled:hover, .feok-admin-stage .btn[disabled]:hover, .feok-admin-stage .btn:disabled:hover{--tw-border-opacity:0;background-color:var(--fallback-n,oklch(var(--n)/var(--tw-bg-opacity)));--tw-bg-opacity:.2;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)));--tw-text-opacity:.2}.feok-admin-stage .\!btn[disabled]:hover, .feok-admin-stage .\!btn:disabled:hover{--tw-border-opacity:0!important;background-color:var(--fallback-n,oklch(var(--n)/var(--tw-bg-opacity)))!important;--tw-bg-opacity:.2!important;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)))!important;--tw-text-opacity:.2!important}@supports (color:color-mix(in oklab, black, black)){.feok-admin-stage .btn:is(input[type=checkbox]:checked):hover, .feok-admin-stage .btn:is(input[type=radio]:checked):hover{background-color:color-mix(in oklab, var(--fallback-p,oklch(var(--p)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-p,oklch(var(--p)/1)) 90%, black)}.feok-admin-stage .\!btn:is(input[type=checkbox]:checked):hover, .feok-admin-stage .\!btn:is(input[type=radio]:checked):hover{background-color:color-mix(in oklab, var(--fallback-p,oklch(var(--p)/1)) 90%, black)!important;border-color:color-mix(in oklab, var(--fallback-p,oklch(var(--p)/1)) 90%, black)!important}}.feok-admin-stage .dropdown.dropdown-hover:hover .dropdown-content{--tw-scale-x:1;--tw-scale-y:1;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}@supports (color:oklch(0% 0 0)){.feok-admin-stage :where(.\!menu li:not(.menu-title, .feok-admin-stage .disabled)>:not(ul, .feok-admin-stage details, .feok-admin-stage .menu-title)):not(.active, .feok-admin-stage .btn):hover, .feok-admin-stage :where(.\!menu li:not(.menu-title, .feok-admin-stage .disabled)>details>summary:not(.menu-title)):not(.active, .feok-admin-stage .btn):hover{background-color:var(--fallback-bc,oklch(var(--bc)/.1))!important}}.feok-admin-stage :where(.menu li:not(.menu-title, .feok-admin-stage .disabled)>:not(ul, .feok-admin-stage details, .feok-admin-stage .menu-title)):not(.active, .feok-admin-stage .btn):hover, .feok-admin-stage :where(.menu li:not(.menu-title, .feok-admin-stage .disabled)>details>summary:not(.menu-title)):not(.active, .feok-admin-stage .btn):hover{cursor:pointer;outline-offset:2px;outline:2px solid #0000}@supports (color:oklch(0% 0 0)){.feok-admin-stage :where(.menu li:not(.menu-title, .feok-admin-stage .disabled)>:not(ul, .feok-admin-stage details, .feok-admin-stage .menu-title)):not(.active, .feok-admin-stage .btn):hover, .feok-admin-stage :where(.menu li:not(.menu-title, .feok-admin-stage .disabled)>details>summary:not(.menu-title)):not(.active, .feok-admin-stage .btn):hover{background-color:var(--fallback-bc,oklch(var(--bc)/.1))}}@supports (color:oklch(0% 0 0)){.feok-admin-stage :where(.\!menu li:not(.menu-title, .feok-admin-stage .disabled)>:not(ul, .feok-admin-stage details, .feok-admin-stage .menu-title)):not(.active, .feok-admin-stage .btn):hover, .feok-admin-stage :where(.\!menu li:not(.menu-title, .feok-admin-stage .disabled)>details>summary:not(.menu-title)):not(.active, .feok-admin-stage .btn):hover{background-color:var(--fallback-bc,oklch(var(--bc)/.1))!important}}@supports (color:oklch(0% 0 0)){.feok-admin-stage :where(.\!menu li:not(.menu-title, .feok-admin-stage .disabled)>:not(ul, .feok-admin-stage details, .feok-admin-stage .menu-title)):not(.active, .feok-admin-stage .btn):hover, .feok-admin-stage :where(.\!menu li:not(.menu-title, .feok-admin-stage .disabled)>details>summary:not(.menu-title)):not(.active, .feok-admin-stage .btn):hover{background-color:var(--fallback-bc,oklch(var(--bc)/.1))!important}}.feok-admin-stage :where(.\!menu li:not(.menu-title, .feok-admin-stage .disabled)>:not(ul, .feok-admin-stage details, .feok-admin-stage .menu-title)):not(.active, .feok-admin-stage .btn):hover, .feok-admin-stage :where(.\!menu li:not(.menu-title, .feok-admin-stage .disabled)>details>summary:not(.menu-title)):not(.active, .feok-admin-stage .btn):hover{cursor:pointer!important;outline-offset:2px!important;outline:2px solid #0000!important}@supports (color:oklch(0% 0 0)){.feok-admin-stage :where(.\!menu li:not(.menu-title, .feok-admin-stage .disabled)>:not(ul, .feok-admin-stage details, .feok-admin-stage .menu-title)):not(.active, .feok-admin-stage .btn):hover, .feok-admin-stage :where(.\!menu li:not(.menu-title, .feok-admin-stage .disabled)>details>summary:not(.menu-title)):not(.active, .feok-admin-stage .btn):hover{background-color:var(--fallback-bc,oklch(var(--bc)/.1))!important}}.feok-admin-stage .tab[disabled], .feok-admin-stage .tab[disabled]:hover{cursor:not-allowed;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)));--tw-text-opacity:.2}}
.feok-admin-stage .dropdown:is(details) summary::-webkit-details-marker{display:none}
.feok-admin-stage .input{appearance:none;border-radius:var(--rounded-btn,.5rem);--tw-bg-opacity:1;background-color:var(--fallback-b1,oklch(var(--b1)/var(--tw-bg-opacity)));border-width:1px;border-color:#0000;flex-shrink:1;height:3rem;padding-left:1rem;padding-right:1rem;font-size:1rem;line-height:1.5rem}
.feok-admin-stage .input[type=number]::-webkit-inner-spin-button{margin-top:-1rem;margin-bottom:-1rem;margin-inline-end:-1rem}
.feok-admin-stage .input-md[type=number]::-webkit-inner-spin-button{margin-top:-1rem;margin-bottom:-1rem;margin-inline-end:-1rem}
.feok-admin-stage .input-sm[type=number]::-webkit-inner-spin-button{margin-top:0;margin-bottom:0;margin-inline-end:0}
.feok-admin-stage .join .dropdown .join-item:first-child:not(:last-child), .feok-admin-stage .join :first-child:not(:last-child) .dropdown .join-item{border-start-end-radius:inherit;border-end-end-radius:inherit}
.feok-admin-stage .\!menu{flex-flow:column wrap!important;padding:.5rem!important;font-size:.875rem!important;line-height:1.25rem!important;display:flex!important}
.feok-admin-stage .menu{flex-flow:column wrap;padding:.5rem;font-size:.875rem;line-height:1.25rem;display:flex}
.feok-admin-stage .\!menu :where(li ul){white-space:nowrap!important;margin-inline-start:1rem!important;padding-inline-start:.5rem!important;position:relative!important}
.feok-admin-stage .menu :where(li ul){white-space:nowrap;margin-inline-start:1rem;padding-inline-start:.5rem;position:relative}
.feok-admin-stage .menu :where(li:not(.menu-title)>:not(ul, .feok-admin-stage details, .feok-admin-stage .menu-title, .feok-admin-stage .btn)), .feok-admin-stage .menu :where(li:not(.menu-title)>details>summary:not(.menu-title)){-webkit-user-select:none;user-select:none;grid-auto-columns:minmax(auto,max-content) auto max-content;grid-auto-flow:column;align-content:flex-start;align-items:center;gap:.5rem;display:grid}
.feok-admin-stage .\!menu :where(li:not(.menu-title)>:not(ul, .feok-admin-stage details, .feok-admin-stage .menu-title, .feok-admin-stage .btn)), .feok-admin-stage .\!menu :where(li:not(.menu-title)>details>summary:not(.menu-title)){-webkit-user-select:none!important;user-select:none!important;grid-auto-columns:minmax(auto,max-content) auto max-content!important;grid-auto-flow:column!important;align-content:flex-start!important;align-items:center!important;gap:.5rem!important;display:grid!important}
.feok-admin-stage .\!menu li.disabled{cursor:not-allowed!important;-webkit-user-select:none!important;user-select:none!important;color:var(--fallback-bc,oklch(var(--bc)/.3))!important}
.feok-admin-stage .menu li.disabled{cursor:not-allowed;-webkit-user-select:none;user-select:none;color:var(--fallback-bc,oklch(var(--bc)/.3))}
.feok-admin-stage .\!menu :where(li>.menu-dropdown:not(.menu-dropdown-show)){display:none!important}
.feok-admin-stage .menu :where(li>.menu-dropdown:not(.menu-dropdown-show)){display:none}
.feok-admin-stage :where(.\!menu li){flex-flow:column wrap!important;flex-shrink:0!important;align-items:stretch!important;display:flex!important;position:relative!important}
.feok-admin-stage :where(.menu li){flex-flow:column wrap;flex-shrink:0;align-items:stretch;display:flex;position:relative}
.feok-admin-stage :where(.\!menu li) .badge{justify-self:end!important}
.feok-admin-stage :where(.menu li) .badge{justify-self:end}
.feok-admin-stage .modal{pointer-events:none;opacity:0;overscroll-behavior:contain;z-index:999;width:100%;max-width:none;height:100%;max-height:none;color:inherit;background-color:#0000;justify-items:center;margin:0;padding:0;transition-property:transform,opacity,visibility;transition-duration:.2s;transition-timing-function:cubic-bezier(0,0,.2,1);display:grid;position:fixed;inset:0;overflow-y:hidden}
.feok-admin-stage :where(.modal){align-items:center}
.feok-admin-stage .modal-box{--tw-scale-x:.9;--tw-scale-y:.9;width:91.6667%;max-width:32rem;max-height:calc(100vh - 5em);transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));border-bottom-right-radius:var(--rounded-box,1rem);border-bottom-left-radius:var(--rounded-box,1rem);border-top-left-radius:var(--rounded-box,1rem);border-top-right-radius:var(--rounded-box,1rem);--tw-bg-opacity:1;background-color:var(--fallback-b1,oklch(var(--b1)/var(--tw-bg-opacity)));overscroll-behavior:contain;grid-row-start:1;grid-column-start:1;padding:1.5rem;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,-webkit-backdrop-filter,backdrop-filter;transition-duration:.2s;transition-timing-function:cubic-bezier(0,0,.2,1);overflow-y:auto;box-shadow:0 25px 50px -12px #00000040}
.feok-admin-stage .modal-open, .feok-admin-stage .modal:target, .feok-admin-stage .modal-toggle:checked+.modal, .feok-admin-stage .modal[open]{pointer-events:auto;visibility:visible;opacity:1}
.feok-admin-stage .modal-action{justify-content:flex-end;margin-top:1.5rem;display:flex}
.feok-admin-stage :root:has(:is(.modal-open, .feok-admin-stage .modal:target, .feok-admin-stage .modal-toggle:checked+.modal, .feok-admin-stage .modal[open])){scrollbar-gutter:stable;overflow:hidden}
.feok-admin-stage .select{cursor:pointer;-webkit-user-select:none;user-select:none;appearance:none;border-radius:var(--rounded-btn,.5rem);--tw-bg-opacity:1;background-color:var(--fallback-b1,oklch(var(--b1)/var(--tw-bg-opacity)));background-image:linear-gradient(45deg,#0000 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,#0000 50%);background-position:calc(100% - 20px) calc(1px + 50%),calc(100% - 16.1px) calc(1px + 50%);background-repeat:no-repeat;background-size:4px 4px,4px 4px;border-width:1px;border-color:#0000;height:3rem;min-height:3rem;padding-inline:1rem 2.5rem;font-size:.875rem;line-height:2;display:inline-flex}
.feok-admin-stage .select[multiple]{height:auto}
.feok-admin-stage .\!stats{border-radius:var(--rounded-box,1rem)!important;--tw-bg-opacity:1!important;background-color:var(--fallback-b1,oklch(var(--b1)/var(--tw-bg-opacity)))!important;--tw-text-opacity:1!important;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)))!important;display:inline-grid!important}
.feok-admin-stage .stats{border-radius:var(--rounded-box,1rem);--tw-bg-opacity:1;background-color:var(--fallback-b1,oklch(var(--b1)/var(--tw-bg-opacity)));--tw-text-opacity:1;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)));display:inline-grid}
.feok-admin-stage :where(.\!stats){grid-auto-flow:column!important;overflow-x:auto!important}
.feok-admin-stage :where(.stats){grid-auto-flow:column;overflow-x:auto}
.feok-admin-stage .stat{-moz-column-gap:1rem;border-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-border-opacity)));--tw-border-opacity:.1;grid-template-columns:repeat(1,1fr);column-gap:1rem;width:100%;padding:1rem 1.5rem;display:inline-grid}
.feok-admin-stage .tabs{align-items:flex-end;display:grid}
.feok-admin-stage :is(.tabs-lifted:has(.tab-content[class^=rounded-]) .tab:first-child:not(:is(.tab-active, .feok-admin-stage [aria-selected=true])), .feok-admin-stage .tabs-lifted:has(.tab-content[class*=\ rounded-]) .tab:first-child:not(:is(.tab-active, .feok-admin-stage [aria-selected=true]))){border-bottom-color:#0000}
.feok-admin-stage .tab{cursor:pointer;-webkit-user-select:none;user-select:none;appearance:none;text-align:center;--tab-padding:1rem;--tw-text-opacity:.5;--tab-color:var(--fallback-bc,oklch(var(--bc)/1));--tab-bg:var(--fallback-b1,oklch(var(--b1)/1));--tab-border-color:var(--fallback-b3,oklch(var(--b3)/1));height:2rem;color:var(--tab-color);flex-wrap:wrap;grid-row-start:1;justify-content:center;align-items:center;padding-inline-start:var(--tab-padding,1rem);padding-inline-end:var(--tab-padding,1rem);font-size:.875rem;line-height:2;display:inline-flex;position:relative}
.feok-admin-stage .tab:is(input[type=radio]){border-bottom-right-radius:0;border-bottom-left-radius:0;width:auto}
.feok-admin-stage .tab:is(input[type=radio]):after{--tw-content:attr(aria-label);content:var(--tw-content)}
.feok-admin-stage .tab:not(input):empty{cursor:default;grid-column-start:span 9999}
.feok-admin-stage :checked+.tab-content:nth-child(2), .feok-admin-stage :is(.tab-active, .feok-admin-stage [aria-selected=true])+.tab-content:nth-child(2){border-start-start-radius:0}
.feok-admin-stage input.tab:checked+.tab-content, .feok-admin-stage :is(.tab-active, .feok-admin-stage [aria-selected=true])+.tab-content{display:block}
.feok-admin-stage .table{border-radius:var(--rounded-box,1rem);text-align:left;width:100%;font-size:.875rem;line-height:1.25rem;position:relative}
.feok-admin-stage .table :where(.table-pin-rows thead tr){z-index:1;--tw-bg-opacity:1;background-color:var(--fallback-b1,oklch(var(--b1)/var(--tw-bg-opacity)));position:sticky;top:0}
.feok-admin-stage .table :where(.table-pin-rows tfoot tr){z-index:1;--tw-bg-opacity:1;background-color:var(--fallback-b1,oklch(var(--b1)/var(--tw-bg-opacity)));position:sticky;bottom:0}
.feok-admin-stage .table :where(.table-pin-cols tr th){--tw-bg-opacity:1;background-color:var(--fallback-b1,oklch(var(--b1)/var(--tw-bg-opacity)));position:sticky;left:0;right:0}
.feok-admin-stage .textarea{border-radius:var(--rounded-btn,.5rem);--tw-bg-opacity:1;background-color:var(--fallback-b1,oklch(var(--b1)/var(--tw-bg-opacity)));border-width:1px;border-color:#0000;flex-shrink:1;min-height:3rem;padding:.5rem 1rem;font-size:.875rem;line-height:2}
.feok-admin-stage .toggle{--tglbg:var(--fallback-b1,oklch(var(--b1)/1));--handleoffset:1.5rem;--handleoffsetcalculator:calc(var(--handleoffset) * -1);--togglehandleborder:0 0;cursor:pointer;appearance:none;border-radius:var(--rounded-badge,1.9rem);width:3rem;height:1.5rem;color:var(--fallback-bc,oklch(var(--bc)/.5));transition:background, box-shadow var(--animation-input,.2s) ease-out;box-shadow:var(--handleoffsetcalculator) 0 0 2px var(--tglbg) inset, 0 0 0 2px var(--tglbg) inset, var(--togglehandleborder);background-color:currentColor;border-width:1px;border-color:currentColor;flex-shrink:0}
.feok-admin-stage .alert-info{border-color:var(--fallback-in,oklch(var(--in)/.2));--tw-text-opacity:1;color:var(--fallback-inc,oklch(var(--inc)/var(--tw-text-opacity)));--alert-bg:var(--fallback-in,oklch(var(--in)/1));--alert-bg-mix:var(--fallback-b1,oklch(var(--b1)/1))}
.feok-admin-stage .alert-success{border-color:var(--fallback-su,oklch(var(--su)/.2));--tw-text-opacity:1;color:var(--fallback-suc,oklch(var(--suc)/var(--tw-text-opacity)));--alert-bg:var(--fallback-su,oklch(var(--su)/1));--alert-bg-mix:var(--fallback-b1,oklch(var(--b1)/1))}
.feok-admin-stage .alert-warning{border-color:var(--fallback-wa,oklch(var(--wa)/.2));--tw-text-opacity:1;color:var(--fallback-wac,oklch(var(--wac)/var(--tw-text-opacity)));--alert-bg:var(--fallback-wa,oklch(var(--wa)/1));--alert-bg-mix:var(--fallback-b1,oklch(var(--b1)/1))}
.feok-admin-stage .alert-error{border-color:var(--fallback-er,oklch(var(--er)/.2));--tw-text-opacity:1;color:var(--fallback-erc,oklch(var(--erc)/var(--tw-text-opacity)));--alert-bg:var(--fallback-er,oklch(var(--er)/1));--alert-bg-mix:var(--fallback-b1,oklch(var(--b1)/1))}
.feok-admin-stage .avatar-group :where(.avatar){--tw-border-opacity:1;border-width:4px;border-color:var(--fallback-b1,oklch(var(--b1)/var(--tw-border-opacity)));border-radius:9999px;overflow:hidden}
@media (prefers-reduced-motion:no-preference){.feok-admin-stage .\!btn{animation:button-pop var(--animation-btn,.25s) ease-out!important}.feok-admin-stage .btn{animation:button-pop var(--animation-btn,.25s) ease-out}}
.feok-admin-stage .btn:active:hover, .feok-admin-stage .btn:active:focus{transform:scale(var(--btn-focus-scale,.97));animation:ease-out button-pop}
.feok-admin-stage .\!btn:active:hover, .feok-admin-stage .\!btn:active:focus{transform:scale(var(--btn-focus-scale,.97))!important;animation:ease-out button-pop!important}
@supports not (color:oklch(0% 0 0)){.feok-admin-stage .\!btn{background-color:var(--btn-color,var(--fallback-b2))!important;border-color:var(--btn-color,var(--fallback-b2))!important}.feok-admin-stage .btn{background-color:var(--btn-color,var(--fallback-b2));border-color:var(--btn-color,var(--fallback-b2))}.feok-admin-stage .btn-primary{--btn-color:var(--fallback-p)}.feok-admin-stage .btn-error{--btn-color:var(--fallback-er)}}
@supports (color:color-mix(in oklab, black, black)){.feok-admin-stage .btn-outline.btn-primary.btn-active{background-color:color-mix(in oklab, var(--fallback-p,oklch(var(--p)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-p,oklch(var(--p)/1)) 90%, black)}.feok-admin-stage .btn-outline.btn-secondary.btn-active{background-color:color-mix(in oklab, var(--fallback-s,oklch(var(--s)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-s,oklch(var(--s)/1)) 90%, black)}.feok-admin-stage .btn-outline.btn-accent.btn-active{background-color:color-mix(in oklab, var(--fallback-a,oklch(var(--a)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-a,oklch(var(--a)/1)) 90%, black)}.feok-admin-stage .btn-outline.btn-success.btn-active{background-color:color-mix(in oklab, var(--fallback-su,oklch(var(--su)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-su,oklch(var(--su)/1)) 90%, black)}.feok-admin-stage .btn-outline.btn-info.btn-active{background-color:color-mix(in oklab, var(--fallback-in,oklch(var(--in)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-in,oklch(var(--in)/1)) 90%, black)}.feok-admin-stage .btn-outline.btn-warning.btn-active{background-color:color-mix(in oklab, var(--fallback-wa,oklch(var(--wa)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-wa,oklch(var(--wa)/1)) 90%, black)}.feok-admin-stage .btn-outline.btn-error.btn-active{background-color:color-mix(in oklab, var(--fallback-er,oklch(var(--er)/1)) 90%, black);border-color:color-mix(in oklab, var(--fallback-er,oklch(var(--er)/1)) 90%, black)}}
.feok-admin-stage .\!btn:focus-visible{outline-offset:2px!important;outline-width:2px!important;outline-style:solid!important}
.feok-admin-stage .btn:focus-visible{outline-offset:2px;outline-width:2px;outline-style:solid}
.feok-admin-stage .btn-primary{--tw-text-opacity:1;color:var(--fallback-pc,oklch(var(--pc)/var(--tw-text-opacity)));outline-color:var(--fallback-p,oklch(var(--p)/1))}
@supports (color:oklch(0% 0 0)){.feok-admin-stage .btn-primary{--btn-color:var(--p)}.feok-admin-stage .btn-error{--btn-color:var(--er)}}
.feok-admin-stage .btn-error{--tw-text-opacity:1;color:var(--fallback-erc,oklch(var(--erc)/var(--tw-text-opacity)));outline-color:var(--fallback-er,oklch(var(--er)/1))}
.feok-admin-stage .\!btn.glass{--tw-shadow:0 0 #0000!important;--tw-shadow-colored:0 0 #0000!important;box-shadow:var(--tw-ring-offset-shadow,0 0 #0000), var(--tw-ring-shadow,0 0 #0000), var(--tw-shadow)!important;outline-color:currentColor!important}
.feok-admin-stage .btn.glass{--tw-shadow:0 0 #0000;--tw-shadow-colored:0 0 #0000;box-shadow:var(--tw-ring-offset-shadow,0 0 #0000), var(--tw-ring-shadow,0 0 #0000), var(--tw-shadow);outline-color:currentColor}
.feok-admin-stage .\!btn.glass.btn-active{--glass-opacity:25%!important;--glass-border-opacity:15%!important}
.feok-admin-stage .btn.glass.btn-active{--glass-opacity:25%;--glass-border-opacity:15%}
.feok-admin-stage .btn-ghost{color:currentColor;--tw-shadow:0 0 #0000;--tw-shadow-colored:0 0 #0000;box-shadow:var(--tw-ring-offset-shadow,0 0 #0000), var(--tw-ring-shadow,0 0 #0000), var(--tw-shadow);background-color:#0000;border-width:1px;border-color:#0000;outline-color:currentColor}
.feok-admin-stage .btn-ghost.btn-active{background-color:var(--fallback-bc,oklch(var(--bc)/.2));border-color:#0000}
.feok-admin-stage .btn-outline{--tw-text-opacity:1;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)));--tw-shadow:0 0 #0000;--tw-shadow-colored:0 0 #0000;box-shadow:var(--tw-ring-offset-shadow,0 0 #0000), var(--tw-ring-shadow,0 0 #0000), var(--tw-shadow);background-color:#0000;border-color:currentColor}
.feok-admin-stage .btn-outline.btn-active{--tw-border-opacity:1;border-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-border-opacity)));--tw-bg-opacity:1;background-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-bg-opacity)));--tw-text-opacity:1;color:var(--fallback-b1,oklch(var(--b1)/var(--tw-text-opacity)))}
.feok-admin-stage .btn-outline.btn-primary{--tw-text-opacity:1;color:var(--fallback-p,oklch(var(--p)/var(--tw-text-opacity)))}
.feok-admin-stage .btn-outline.btn-primary.btn-active{--tw-text-opacity:1;color:var(--fallback-pc,oklch(var(--pc)/var(--tw-text-opacity)))}
.feok-admin-stage .btn-outline.btn-secondary{--tw-text-opacity:1;color:var(--fallback-s,oklch(var(--s)/var(--tw-text-opacity)))}
.feok-admin-stage .btn-outline.btn-secondary.btn-active{--tw-text-opacity:1;color:var(--fallback-sc,oklch(var(--sc)/var(--tw-text-opacity)))}
.feok-admin-stage .btn-outline.btn-accent{--tw-text-opacity:1;color:var(--fallback-a,oklch(var(--a)/var(--tw-text-opacity)))}
.feok-admin-stage .btn-outline.btn-accent.btn-active{--tw-text-opacity:1;color:var(--fallback-ac,oklch(var(--ac)/var(--tw-text-opacity)))}
.feok-admin-stage .btn-outline.btn-success{--tw-text-opacity:1;color:var(--fallback-su,oklch(var(--su)/var(--tw-text-opacity)))}
.feok-admin-stage .btn-outline.btn-success.btn-active{--tw-text-opacity:1;color:var(--fallback-suc,oklch(var(--suc)/var(--tw-text-opacity)))}
.feok-admin-stage .btn-outline.btn-info{--tw-text-opacity:1;color:var(--fallback-in,oklch(var(--in)/var(--tw-text-opacity)))}
.feok-admin-stage .btn-outline.btn-info.btn-active{--tw-text-opacity:1;color:var(--fallback-inc,oklch(var(--inc)/var(--tw-text-opacity)))}
.feok-admin-stage .btn-outline.btn-warning{--tw-text-opacity:1;color:var(--fallback-wa,oklch(var(--wa)/var(--tw-text-opacity)))}
.feok-admin-stage .btn-outline.btn-warning.btn-active{--tw-text-opacity:1;color:var(--fallback-wac,oklch(var(--wac)/var(--tw-text-opacity)))}
.feok-admin-stage .btn-outline.btn-error{--tw-text-opacity:1;color:var(--fallback-er,oklch(var(--er)/var(--tw-text-opacity)))}
.feok-admin-stage .btn-outline.btn-error.btn-active{--tw-text-opacity:1;color:var(--fallback-erc,oklch(var(--erc)/var(--tw-text-opacity)))}
.feok-admin-stage .btn.btn-disabled, .feok-admin-stage .btn[disabled], .feok-admin-stage .btn:disabled{--tw-border-opacity:0;background-color:var(--fallback-n,oklch(var(--n)/var(--tw-bg-opacity)));--tw-bg-opacity:.2;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)));--tw-text-opacity:.2}
.feok-admin-stage .\!btn.btn-disabled, .feok-admin-stage .\!btn[disabled], .feok-admin-stage .\!btn:disabled{--tw-border-opacity:0!important;background-color:var(--fallback-n,oklch(var(--n)/var(--tw-bg-opacity)))!important;--tw-bg-opacity:.2!important;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)))!important;--tw-text-opacity:.2!important}
.feok-admin-stage .btn:is(input[type=checkbox]:checked), .feok-admin-stage .btn:is(input[type=radio]:checked){--tw-border-opacity:1;border-color:var(--fallback-p,oklch(var(--p)/var(--tw-border-opacity)));--tw-bg-opacity:1;background-color:var(--fallback-p,oklch(var(--p)/var(--tw-bg-opacity)));--tw-text-opacity:1;color:var(--fallback-pc,oklch(var(--pc)/var(--tw-text-opacity)))}
.feok-admin-stage .\!btn:is(input[type=checkbox]:checked), .feok-admin-stage .\!btn:is(input[type=radio]:checked){--tw-border-opacity:1!important;border-color:var(--fallback-p,oklch(var(--p)/var(--tw-border-opacity)))!important;--tw-bg-opacity:1!important;background-color:var(--fallback-p,oklch(var(--p)/var(--tw-bg-opacity)))!important;--tw-text-opacity:1!important;color:var(--fallback-pc,oklch(var(--pc)/var(--tw-text-opacity)))!important}
.feok-admin-stage .btn:is(input[type=checkbox]:checked):focus-visible, .feok-admin-stage .btn:is(input[type=radio]:checked):focus-visible{outline-color:var(--fallback-p,oklch(var(--p)/1))}
.feok-admin-stage .\!btn:is(input[type=checkbox]:checked):focus-visible, .feok-admin-stage .\!btn:is(input[type=radio]:checked):focus-visible{outline-color:var(--fallback-p,oklch(var(--p)/1))!important}
@keyframes button-pop{0%{transform:scale(var(--btn-focus-scale,.98))}40%{transform:scale(1.02)}to{transform:scale(1)}}
.feok-admin-stage .card.bordered{--tw-border-opacity:1;border-width:1px;border-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-border-opacity)))}
.feok-admin-stage .checkbox:focus{box-shadow:none}
.feok-admin-stage .checkbox:focus-visible{outline-offset:2px;outline-width:2px;outline-style:solid;outline-color:var(--fallback-bc,oklch(var(--bc)/1))}
.feok-admin-stage .checkbox:disabled{cursor:not-allowed;--tw-bg-opacity:1;background-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-bg-opacity)));opacity:.2;border-width:0;border-color:#0000}
.feok-admin-stage .checkbox:checked, .feok-admin-stage .checkbox[aria-checked=true]{animation:checkmark var(--animation-input,.2s) ease-out;background-repeat:no-repeat;background-color:var(--chkbg);background-image:linear-gradient(-45deg, transparent 65%, var(--chkbg) 65.99%), linear-gradient(45deg, transparent 75%, var(--chkbg) 75.99%), linear-gradient(-45deg, var(--chkbg) 40%, transparent 40.99%), linear-gradient(45deg, var(--chkbg) 30%, var(--chkfg) 30.99%, var(--chkfg) 40%, transparent 40.99%), linear-gradient(-45deg, var(--chkfg) 50%, var(--chkbg) 50.99%)}
.feok-admin-stage .checkbox:indeterminate{--tw-bg-opacity:1;background-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-bg-opacity)));animation:checkmark var(--animation-input,.2s) ease-out;background-repeat:no-repeat;background-image:linear-gradient(90deg, transparent 80%, var(--chkbg) 80%), linear-gradient(-90deg, transparent 80%, var(--chkbg) 80%), linear-gradient(0deg, var(--chkbg) 43%, var(--chkfg) 43%, var(--chkfg) 57%, var(--chkbg) 57%)}
.feok-admin-stage .dropdown.dropdown-open .dropdown-content, .feok-admin-stage .dropdown:focus .dropdown-content, .feok-admin-stage .dropdown:focus-within .dropdown-content{--tw-scale-x:1;--tw-scale-y:1;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}
.feok-admin-stage .input input{--tw-bg-opacity:1;background-color:var(--fallback-p,oklch(var(--p)/var(--tw-bg-opacity)));background-color:#0000}
.feok-admin-stage .input input:focus{outline-offset:2px;outline:2px solid #0000}
.feok-admin-stage .input[list]::-webkit-calendar-picker-indicator{line-height:1em}
.feok-admin-stage .input-bordered{border-color:var(--fallback-bc,oklch(var(--bc)/.2))}
.feok-admin-stage .input:focus, .feok-admin-stage .input:focus-within{box-shadow:none;border-color:var(--fallback-bc,oklch(var(--bc)/.2));outline-offset:2px;outline-width:2px;outline-style:solid;outline-color:var(--fallback-bc,oklch(var(--bc)/.2))}
.feok-admin-stage .input-error{--tw-border-opacity:1;border-color:var(--fallback-er,oklch(var(--er)/var(--tw-border-opacity)))}
.feok-admin-stage .input-error:focus, .feok-admin-stage .input-error:focus-within{--tw-border-opacity:1;border-color:var(--fallback-er,oklch(var(--er)/var(--tw-border-opacity)));outline-color:var(--fallback-er,oklch(var(--er)/1))}
.feok-admin-stage .input-disabled, .feok-admin-stage .input:disabled, .feok-admin-stage .input[disabled]{cursor:not-allowed;--tw-border-opacity:1;border-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-border-opacity)));--tw-bg-opacity:1;background-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-bg-opacity)));color:var(--fallback-bc,oklch(var(--bc)/.4))}
.feok-admin-stage .input:has(>input[disabled]){cursor:not-allowed;--tw-border-opacity:1;border-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-border-opacity)));--tw-bg-opacity:1;background-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-bg-opacity)));color:var(--fallback-bc,oklch(var(--bc)/.4))}
.feok-admin-stage .input:has(>input[disabled])::-moz-placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.feok-admin-stage .input-disabled::-moz-placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.feok-admin-stage .input:disabled::-moz-placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.feok-admin-stage .input[disabled]::-moz-placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.feok-admin-stage .input-disabled::placeholder, .feok-admin-stage .input:disabled::placeholder, .feok-admin-stage .input[disabled]::placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.feok-admin-stage .input:has(>input[disabled])::placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.feok-admin-stage .input:has(>input[disabled])>input[disabled]{cursor:not-allowed}
.feok-admin-stage .input::-webkit-date-and-time-value{text-align:inherit}
.feok-admin-stage .join>:where(:not(:first-child)).btn{margin-inline-start:calc(var(--border-btn) * -1)}
.feok-admin-stage .join>:where(:not(:first-child)).\!btn{margin-inline-start:calc(var(--border-btn) * -1)!important}
.feok-admin-stage .\!loading{pointer-events:none!important;aspect-ratio:1!important;background-color:currentColor!important;width:1.5rem!important;display:inline-block!important;-webkit-mask-image:url("data:image/svg+xml,%3Csvg width='24' height='24' stroke='black' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cg transform-origin='center'%3E%3Ccircle cx='12' cy='12' r='9.5' fill='none' stroke-width='3' stroke-linecap='round'%3E%3CanimateTransform attributeName='transform' type='rotate' from='0 12 12' to='360 12 12' dur='2s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dasharray' values='0,150;42,150;42,150' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dashoffset' values='0;-16;-59' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3C/circle%3E%3C/g%3E%3C/svg%3E")!important;mask-image:url("data:image/svg+xml,%3Csvg width='24' height='24' stroke='black' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cg transform-origin='center'%3E%3Ccircle cx='12' cy='12' r='9.5' fill='none' stroke-width='3' stroke-linecap='round'%3E%3CanimateTransform attributeName='transform' type='rotate' from='0 12 12' to='360 12 12' dur='2s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dasharray' values='0,150;42,150;42,150' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dashoffset' values='0;-16;-59' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3C/circle%3E%3C/g%3E%3C/svg%3E")!important;-webkit-mask-position:50%!important;mask-position:50%!important;-webkit-mask-size:100%!important;mask-size:100%!important;-webkit-mask-repeat:no-repeat!important;mask-repeat:no-repeat!important}
.feok-admin-stage .loading{pointer-events:none;aspect-ratio:1;background-color:currentColor;width:1.5rem;display:inline-block;-webkit-mask-image:url("data:image/svg+xml,%3Csvg width='24' height='24' stroke='black' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cg transform-origin='center'%3E%3Ccircle cx='12' cy='12' r='9.5' fill='none' stroke-width='3' stroke-linecap='round'%3E%3CanimateTransform attributeName='transform' type='rotate' from='0 12 12' to='360 12 12' dur='2s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dasharray' values='0,150;42,150;42,150' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dashoffset' values='0;-16;-59' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3C/circle%3E%3C/g%3E%3C/svg%3E");mask-image:url("data:image/svg+xml,%3Csvg width='24' height='24' stroke='black' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cg transform-origin='center'%3E%3Ccircle cx='12' cy='12' r='9.5' fill='none' stroke-width='3' stroke-linecap='round'%3E%3CanimateTransform attributeName='transform' type='rotate' from='0 12 12' to='360 12 12' dur='2s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dasharray' values='0,150;42,150;42,150' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dashoffset' values='0;-16;-59' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3C/circle%3E%3C/g%3E%3C/svg%3E");-webkit-mask-position:50%;mask-position:50%;-webkit-mask-size:100%;mask-size:100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}
.feok-admin-stage .loading-spinner{-webkit-mask-image:url("data:image/svg+xml,%3Csvg width='24' height='24' stroke='black' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cg transform-origin='center'%3E%3Ccircle cx='12' cy='12' r='9.5' fill='none' stroke-width='3' stroke-linecap='round'%3E%3CanimateTransform attributeName='transform' type='rotate' from='0 12 12' to='360 12 12' dur='2s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dasharray' values='0,150;42,150;42,150' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dashoffset' values='0;-16;-59' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3C/circle%3E%3C/g%3E%3C/svg%3E");mask-image:url("data:image/svg+xml,%3Csvg width='24' height='24' stroke='black' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cg transform-origin='center'%3E%3Ccircle cx='12' cy='12' r='9.5' fill='none' stroke-width='3' stroke-linecap='round'%3E%3CanimateTransform attributeName='transform' type='rotate' from='0 12 12' to='360 12 12' dur='2s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dasharray' values='0,150;42,150;42,150' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3Canimate attributeName='stroke-dashoffset' values='0;-16;-59' keyTimes='0;0.475;1' dur='1.5s' repeatCount='indefinite'/%3E%3C/circle%3E%3C/g%3E%3C/svg%3E")}
.feok-admin-stage .loading-xs{width:1rem}
.feok-admin-stage .loading-sm{width:1.25rem}
.feok-admin-stage :where(.\!menu li:empty){--tw-bg-opacity:1!important;background-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-bg-opacity)))!important;opacity:.1!important;height:1px!important;margin:.5rem 1rem!important}
.feok-admin-stage :where(.menu li:empty){--tw-bg-opacity:1;background-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-bg-opacity)));opacity:.1;height:1px;margin:.5rem 1rem}
.feok-admin-stage .\!menu :where(li ul):before{bottom:.75rem!important;inset-inline-start:0!important;--tw-bg-opacity:1!important;background-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-bg-opacity)))!important;opacity:.1!important;content:""!important;width:1px!important;position:absolute!important;top:.75rem!important}
.feok-admin-stage .menu :where(li ul):before{bottom:.75rem;inset-inline-start:0;--tw-bg-opacity:1;background-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-bg-opacity)));opacity:.1;content:"";width:1px;position:absolute;top:.75rem}
.feok-admin-stage .menu :where(li:not(.menu-title)>:not(ul, .feok-admin-stage details, .feok-admin-stage .menu-title, .feok-admin-stage .btn)), .feok-admin-stage .menu :where(li:not(.menu-title)>details>summary:not(.menu-title)){border-radius:var(--rounded-btn,.5rem);text-align:start;text-wrap:balance;padding:.5rem 1rem;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,-webkit-backdrop-filter,backdrop-filter;transition-duration:.2s;transition-timing-function:cubic-bezier(0,0,.2,1)}
.feok-admin-stage .\!menu :where(li:not(.menu-title)>:not(ul, .feok-admin-stage details, .feok-admin-stage .menu-title, .feok-admin-stage .btn)), .feok-admin-stage .\!menu :where(li:not(.menu-title)>details>summary:not(.menu-title)){border-radius:var(--rounded-btn,.5rem)!important;text-align:start!important;text-wrap:balance!important;padding:.5rem 1rem!important;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,-webkit-backdrop-filter,backdrop-filter!important;transition-duration:.2s!important;transition-timing-function:cubic-bezier(0,0,.2,1)!important}
.feok-admin-stage :where(.menu li:not(.menu-title, .feok-admin-stage .disabled)>:not(ul, .feok-admin-stage details, .feok-admin-stage .menu-title)):not(summary, .feok-admin-stage .active, .feok-admin-stage .btn).focus, .feok-admin-stage :where(.menu li:not(.menu-title, .feok-admin-stage .disabled)>:not(ul, .feok-admin-stage details, .feok-admin-stage .menu-title)):not(summary, .feok-admin-stage .active, .feok-admin-stage .btn):focus, .feok-admin-stage :where(.menu li:not(.menu-title, .feok-admin-stage .disabled)>:not(ul, .feok-admin-stage details, .feok-admin-stage .menu-title)):is(summary):not(.active, .feok-admin-stage .btn):focus-visible, .feok-admin-stage :where(.menu li:not(.menu-title, .feok-admin-stage .disabled)>details>summary:not(.menu-title)):not(summary, .feok-admin-stage .active, .feok-admin-stage .btn).focus, .feok-admin-stage :where(.menu li:not(.menu-title, .feok-admin-stage .disabled)>details>summary:not(.menu-title)):not(summary, .feok-admin-stage .active, .feok-admin-stage .btn):focus, .feok-admin-stage :where(.menu li:not(.menu-title, .feok-admin-stage .disabled)>details>summary:not(.menu-title)):is(summary):not(.active, .feok-admin-stage .btn):focus-visible{cursor:pointer;background-color:var(--fallback-bc,oklch(var(--bc)/.1));--tw-text-opacity:1;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)));outline-offset:2px;outline:2px solid #0000}
.feok-admin-stage :where(.\!menu li:not(.menu-title, .feok-admin-stage .disabled)>:not(ul, .feok-admin-stage details, .feok-admin-stage .menu-title)):not(summary, .feok-admin-stage .active, .feok-admin-stage .btn).focus, .feok-admin-stage :where(.\!menu li:not(.menu-title, .feok-admin-stage .disabled)>:not(ul, .feok-admin-stage details, .feok-admin-stage .menu-title)):not(summary, .feok-admin-stage .active, .feok-admin-stage .btn):focus, .feok-admin-stage :where(.\!menu li:not(.menu-title, .feok-admin-stage .disabled)>:not(ul, .feok-admin-stage details, .feok-admin-stage .menu-title)):is(summary):not(.active, .feok-admin-stage .btn):focus-visible, .feok-admin-stage :where(.\!menu li:not(.menu-title, .feok-admin-stage .disabled)>details>summary:not(.menu-title)):not(summary, .feok-admin-stage .active, .feok-admin-stage .btn).focus, .feok-admin-stage :where(.\!menu li:not(.menu-title, .feok-admin-stage .disabled)>details>summary:not(.menu-title)):not(summary, .feok-admin-stage .active, .feok-admin-stage .btn):focus, .feok-admin-stage :where(.\!menu li:not(.menu-title, .feok-admin-stage .disabled)>details>summary:not(.menu-title)):is(summary):not(.active, .feok-admin-stage .btn):focus-visible{cursor:pointer!important;background-color:var(--fallback-bc,oklch(var(--bc)/.1))!important;--tw-text-opacity:1!important;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)))!important;outline-offset:2px!important;outline:2px solid #0000!important}
.feok-admin-stage .menu li>:not(ul, .feok-admin-stage .menu-title, .feok-admin-stage details, .feok-admin-stage .btn):active, .feok-admin-stage .menu li>:not(ul, .feok-admin-stage .menu-title, .feok-admin-stage details, .feok-admin-stage .btn).active, .feok-admin-stage .menu li>details>summary:active{--tw-bg-opacity:1;background-color:var(--fallback-n,oklch(var(--n)/var(--tw-bg-opacity)));--tw-text-opacity:1;color:var(--fallback-nc,oklch(var(--nc)/var(--tw-text-opacity)))}
.feok-admin-stage .\!menu li>:not(ul, .feok-admin-stage .menu-title, .feok-admin-stage details, .feok-admin-stage .btn):active, .feok-admin-stage .\!menu li>:not(ul, .feok-admin-stage .menu-title, .feok-admin-stage details, .feok-admin-stage .btn).active, .feok-admin-stage .\!menu li>details>summary:active{--tw-bg-opacity:1!important;background-color:var(--fallback-n,oklch(var(--n)/var(--tw-bg-opacity)))!important;--tw-text-opacity:1!important;color:var(--fallback-nc,oklch(var(--nc)/var(--tw-text-opacity)))!important}
.feok-admin-stage .\!menu :where(li>details>summary)::-webkit-details-marker{display:none!important}
.feok-admin-stage .menu :where(li>details>summary)::-webkit-details-marker{display:none}
.feok-admin-stage .menu :where(li>details>summary):after, .feok-admin-stage .menu :where(li>.menu-dropdown-toggle):after{content:"";transform-origin:75% 75%;pointer-events:none;justify-self:end;width:.5rem;height:.5rem;margin-top:-.5rem;transition-property:transform,margin-top;transition-duration:.3s;transition-timing-function:cubic-bezier(.4,0,.2,1);display:block;transform:rotate(45deg);box-shadow:2px 2px}
.feok-admin-stage .\!menu :where(li>details>summary):after, .feok-admin-stage .\!menu :where(li>.menu-dropdown-toggle):after{content:""!important;transform-origin:75% 75%!important;pointer-events:none!important;justify-self:end!important;width:.5rem!important;height:.5rem!important;margin-top:-.5rem!important;transition-property:transform,margin-top!important;transition-duration:.3s!important;transition-timing-function:cubic-bezier(.4,0,.2,1)!important;display:block!important;transform:rotate(45deg)!important;box-shadow:2px 2px!important}
.feok-admin-stage .menu :where(li>details[open]>summary):after, .feok-admin-stage .menu :where(li>.menu-dropdown-toggle.menu-dropdown-show):after{margin-top:0;transform:rotate(225deg)}
.feok-admin-stage .\!menu :where(li>details[open]>summary):after, .feok-admin-stage .\!menu :where(li>.menu-dropdown-toggle.menu-dropdown-show):after{margin-top:0!important;transform:rotate(225deg)!important}
.feok-admin-stage .mockup-browser .mockup-browser-toolbar .input{text-overflow:ellipsis;white-space:nowrap;--tw-bg-opacity:1;background-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-bg-opacity)));direction:ltr;width:24rem;height:1.75rem;margin-left:auto;margin-right:auto;padding-left:2rem;display:block;position:relative;overflow:hidden}
.feok-admin-stage .mockup-browser .mockup-browser-toolbar .input:before{content:"";aspect-ratio:1;--tw-translate-y:-50%;height:.75rem;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));opacity:.6;border-width:2px;border-color:currentColor;border-radius:9999px;position:absolute;top:50%;left:.5rem}
.feok-admin-stage .mockup-browser .mockup-browser-toolbar .input:after{content:"";--tw-translate-y:25%;--tw-rotate:-45deg;height:.5rem;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));opacity:.6;border-width:1px;border-color:currentColor;border-radius:9999px;position:absolute;top:50%;left:1.25rem}
.feok-admin-stage .modal:not(dialog:not(.modal-open)), .feok-admin-stage .modal::backdrop{background-color:#0006;animation:.2s ease-out modal-pop}
.feok-admin-stage .modal-backdrop{z-index:-1;color:#0000;grid-row-start:1;grid-column-start:1;place-self:stretch stretch;display:grid}
.feok-admin-stage .modal-open .modal-box, .feok-admin-stage .modal-toggle:checked+.modal .modal-box, .feok-admin-stage .modal:target .modal-box, .feok-admin-stage .modal[open] .modal-box{--tw-translate-y:0px;--tw-scale-x:1;--tw-scale-y:1;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}
.feok-admin-stage .modal-action>:not([hidden])~:not([hidden]){--tw-space-x-reverse:0;margin-right:calc(.5rem * var(--tw-space-x-reverse));margin-left:calc(.5rem * calc(1 - var(--tw-space-x-reverse)))}
.feok-admin-stage .modal-action:where([dir=rtl], .feok-admin-stage [dir=rtl] *)>:not([hidden])~:not([hidden]){--tw-space-x-reverse:1}
@keyframes modal-pop{0%{opacity:0}}
@keyframes progress-loading{50%{background-position-x:-115%}}
.feok-admin-stage .select-bordered{border-color:var(--fallback-bc,oklch(var(--bc)/.2))}
.feok-admin-stage .select:focus{box-shadow:none;border-color:var(--fallback-bc,oklch(var(--bc)/.2));outline-offset:2px;outline-width:2px;outline-style:solid;outline-color:var(--fallback-bc,oklch(var(--bc)/.2))}
.feok-admin-stage .select-error{--tw-border-opacity:1;border-color:var(--fallback-er,oklch(var(--er)/var(--tw-border-opacity)))}
.feok-admin-stage .select-error:focus{--tw-border-opacity:1;border-color:var(--fallback-er,oklch(var(--er)/var(--tw-border-opacity)));outline-color:var(--fallback-er,oklch(var(--er)/1))}
.feok-admin-stage .select-disabled, .feok-admin-stage .select:disabled, .feok-admin-stage .select[disabled]{cursor:not-allowed;--tw-border-opacity:1;border-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-border-opacity)));--tw-bg-opacity:1;background-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-bg-opacity)));color:var(--fallback-bc,oklch(var(--bc)/.4))}
.feok-admin-stage .select-disabled::-moz-placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.feok-admin-stage .select:disabled::-moz-placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.feok-admin-stage .select[disabled]::-moz-placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.feok-admin-stage .select-disabled::placeholder, .feok-admin-stage .select:disabled::placeholder, .feok-admin-stage .select[disabled]::placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.feok-admin-stage .select-multiple, .feok-admin-stage .select[multiple], .feok-admin-stage .select[size].select:not([size="1"]){background-image:none;padding-right:1rem}
.feok-admin-stage [dir=rtl] .select{background-position:12px calc(1px + 50%),16px calc(1px + 50%)}
.feok-admin-stage :where(.\!stats)>:not([hidden])~:not([hidden]){--tw-divide-x-reverse:0!important;border-right-width:calc(1px * var(--tw-divide-x-reverse))!important;border-left-width:calc(1px * calc(1 - var(--tw-divide-x-reverse)))!important;--tw-divide-y-reverse:0!important;border-top-width:calc(0px * calc(1 - var(--tw-divide-y-reverse)))!important;border-bottom-width:calc(0px * var(--tw-divide-y-reverse))!important}
.feok-admin-stage :where(.stats)>:not([hidden])~:not([hidden]){--tw-divide-x-reverse:0;border-right-width:calc(1px * var(--tw-divide-x-reverse));border-left-width:calc(1px * calc(1 - var(--tw-divide-x-reverse)));--tw-divide-y-reverse:0;border-top-width:calc(0px * calc(1 - var(--tw-divide-y-reverse)));border-bottom-width:calc(0px * var(--tw-divide-y-reverse))}
.feok-admin-stage [dir=rtl] .\!stats>:not([hidden])~:not([hidden]){--tw-divide-x-reverse:1!important}
.feok-admin-stage [dir=rtl] .stats>:not([hidden])~:not([hidden]){--tw-divide-x-reverse:1}
.feok-admin-stage .tabs-lifted>.tab:focus-visible{border-end-end-radius:0;border-end-start-radius:0}
.feok-admin-stage .tab:is(.tab-active, .feok-admin-stage [aria-selected=true]):not(.tab-disabled):not([disabled]), .feok-admin-stage .tab:is(input:checked){border-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-border-opacity)));--tw-border-opacity:1;--tw-text-opacity:1}
.feok-admin-stage .tab:focus{outline-offset:2px;outline:2px solid #0000}
.feok-admin-stage .tab:focus-visible{outline-offset:-5px;outline:2px solid}
.feok-admin-stage .tab-disabled, .feok-admin-stage .tab[disabled]{cursor:not-allowed;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)));--tw-text-opacity:.2}
.feok-admin-stage .tabs-bordered>.tab{border-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-border-opacity)));--tw-border-opacity:.2;border-style:solid;border-bottom-width:calc(var(--tab-border,1px) + 1px)}
.feok-admin-stage .tabs-lifted>.tab{border:var(--tab-border,1px) solid transparent;border-width:0 0 var(--tab-border,1px) 0;border-bottom-color:var(--tab-border-color);padding-inline-start:var(--tab-padding,1rem);padding-inline-end:var(--tab-padding,1rem);padding-top:var(--tab-border,1px);border-start-start-radius:var(--tab-radius,.5rem);border-start-end-radius:var(--tab-radius,.5rem)}
.feok-admin-stage .tabs-lifted>.tab:is(.tab-active, .feok-admin-stage [aria-selected=true]):not(.tab-disabled):not([disabled]), .feok-admin-stage .tabs-lifted>.tab:is(input:checked){background-color:var(--tab-bg);border-width:var(--tab-border,1px) var(--tab-border,1px) 0 var(--tab-border,1px);border-inline-start-color:var(--tab-border-color);border-inline-end-color:var(--tab-border-color);border-top-color:var(--tab-border-color);padding-inline-start:calc(var(--tab-padding,1rem) - var(--tab-border,1px));padding-inline-end:calc(var(--tab-padding,1rem) - var(--tab-border,1px));padding-bottom:var(--tab-border,1px);padding-top:0}
.feok-admin-stage .tabs-lifted>.tab:is(.tab-active, .feok-admin-stage [aria-selected=true]):not(.tab-disabled):not([disabled]):before, .feok-admin-stage .tabs-lifted>.tab:is(input:checked):before{z-index:1;content:"";width:calc(100% + var(--tab-radius,.5rem) * 2);height:var(--tab-radius,.5rem);background-size:var(--tab-radius,.5rem);--tab-grad:calc(69% - var(--tab-border,1px));--radius-start:radial-gradient(circle at top left, transparent var(--tab-grad), var(--tab-border-color) calc(var(--tab-grad) + .25px), var(--tab-border-color) calc(var(--tab-grad) + var(--tab-border,1px)), var(--tab-bg) calc(var(--tab-grad) + var(--tab-border,1px) + .25px));--radius-end:radial-gradient(circle at top right, transparent var(--tab-grad), var(--tab-border-color) calc(var(--tab-grad) + .25px), var(--tab-border-color) calc(var(--tab-grad) + var(--tab-border,1px)), var(--tab-bg) calc(var(--tab-grad) + var(--tab-border,1px) + .25px));background-position:0 0,100% 0;background-repeat:no-repeat;background-image:var(--radius-start), var(--radius-end);display:block;position:absolute;bottom:0}
.feok-admin-stage .tabs-lifted>.tab:is(.tab-active, .feok-admin-stage [aria-selected=true]):not(.tab-disabled):not([disabled]):first-child:before, .feok-admin-stage .tabs-lifted>.tab:is(input:checked):first-child:before{background-image:var(--radius-end);background-position:100% 0}
.feok-admin-stage [dir=rtl] .tabs-lifted>.tab:is(.tab-active, .feok-admin-stage [aria-selected=true]):not(.tab-disabled):not([disabled]):first-child:before, .feok-admin-stage [dir=rtl] .tabs-lifted>.tab:is(input:checked):first-child:before, .feok-admin-stage .tabs-lifted>.tab:is(.tab-active, .feok-admin-stage [aria-selected=true]):not(.tab-disabled):not([disabled]):last-child:before, .feok-admin-stage .tabs-lifted>.tab:is(input:checked):last-child:before{background-image:var(--radius-start);background-position:0 0}
.feok-admin-stage [dir=rtl] .tabs-lifted>.tab:is(.tab-active, .feok-admin-stage [aria-selected=true]):not(.tab-disabled):not([disabled]):last-child:before, .feok-admin-stage [dir=rtl] .tabs-lifted>.tab:is(input:checked):last-child:before, .feok-admin-stage .tabs-lifted>:is(.tab-active, .feok-admin-stage [aria-selected=true]):not(.tab-disabled):not([disabled])+.tabs-lifted :is(.tab-active, .feok-admin-stage [aria-selected=true]):not(.tab-disabled):not([disabled]):before, .feok-admin-stage .tabs-lifted>.tab:is(input:checked)+.tabs-lifted .tab:is(input:checked):before{background-image:var(--radius-end);background-position:100% 0}
.feok-admin-stage .tabs-boxed{border-radius:var(--rounded-btn,.5rem);--tw-bg-opacity:1;background-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-bg-opacity)));padding:.25rem}
.feok-admin-stage .tabs-boxed :is(.tab-active, .feok-admin-stage [aria-selected=true]):not(.tab-disabled):not([disabled]), .feok-admin-stage .tabs-boxed :is(input:checked){--tw-bg-opacity:1;background-color:var(--fallback-p,oklch(var(--p)/var(--tw-bg-opacity)));--tw-text-opacity:1;color:var(--fallback-pc,oklch(var(--pc)/var(--tw-text-opacity)))}
.feok-admin-stage .table:where([dir=rtl], .feok-admin-stage [dir=rtl] *){text-align:right}
.feok-admin-stage .table :where(th, .feok-admin-stage td){vertical-align:middle;padding:.75rem 1rem}
.feok-admin-stage .table tr.active, .feok-admin-stage .table tr.active:nth-child(2n), .feok-admin-stage .table-zebra tbody tr:nth-child(2n){--tw-bg-opacity:1;background-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-bg-opacity)))}
.feok-admin-stage .table-zebra tr.active, .feok-admin-stage .table-zebra tr.active:nth-child(2n), .feok-admin-stage .table-zebra-zebra tbody tr:nth-child(2n){--tw-bg-opacity:1;background-color:var(--fallback-b3,oklch(var(--b3)/var(--tw-bg-opacity)))}
.feok-admin-stage .table :where(thead tr, .feok-admin-stage tbody tr:not(:last-child), .feok-admin-stage tbody tr:first-child:last-child){--tw-border-opacity:1;border-bottom-width:1px;border-bottom-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-border-opacity)))}
.feok-admin-stage .table :where(thead, .feok-admin-stage tfoot){white-space:nowrap;color:var(--fallback-bc,oklch(var(--bc)/.6));font-size:.75rem;font-weight:700;line-height:1rem}
.feok-admin-stage .table :where(tfoot){--tw-border-opacity:1;border-top-width:1px;border-top-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-border-opacity)))}
.feok-admin-stage .textarea-bordered{border-color:var(--fallback-bc,oklch(var(--bc)/.2))}
.feok-admin-stage .textarea:focus{box-shadow:none;border-color:var(--fallback-bc,oklch(var(--bc)/.2));outline-offset:2px;outline-width:2px;outline-style:solid;outline-color:var(--fallback-bc,oklch(var(--bc)/.2))}
.feok-admin-stage .textarea-error{--tw-border-opacity:1;border-color:var(--fallback-er,oklch(var(--er)/var(--tw-border-opacity)))}
.feok-admin-stage .textarea-error:focus{--tw-border-opacity:1;border-color:var(--fallback-er,oklch(var(--er)/var(--tw-border-opacity)));outline-color:var(--fallback-er,oklch(var(--er)/1))}
.feok-admin-stage .textarea-disabled, .feok-admin-stage .textarea:disabled, .feok-admin-stage .textarea[disabled]{cursor:not-allowed;--tw-border-opacity:1;border-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-border-opacity)));--tw-bg-opacity:1;background-color:var(--fallback-b2,oklch(var(--b2)/var(--tw-bg-opacity)));color:var(--fallback-bc,oklch(var(--bc)/.4))}
.feok-admin-stage .textarea-disabled::-moz-placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.feok-admin-stage .textarea:disabled::-moz-placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.feok-admin-stage .textarea[disabled]::-moz-placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.feok-admin-stage .textarea-disabled::placeholder, .feok-admin-stage .textarea:disabled::placeholder, .feok-admin-stage .textarea[disabled]::placeholder{color:var(--fallback-bc,oklch(var(--bc)/var(--tw-placeholder-opacity)));--tw-placeholder-opacity:.2}
.feok-admin-stage [dir=rtl] .toggle{--handleoffsetcalculator:calc(var(--handleoffset) * 1)}
.feok-admin-stage .toggle:focus-visible{outline-offset:2px;outline-width:2px;outline-style:solid;outline-color:var(--fallback-bc,oklch(var(--bc)/.2))}
.feok-admin-stage .toggle:hover{background-color:currentColor}
.feok-admin-stage .toggle:checked, .feok-admin-stage .toggle[aria-checked=true]{--handleoffsetcalculator:var(--handleoffset);--tw-text-opacity:1;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)));background-image:none}
.feok-admin-stage [dir=rtl] .toggle:checked, .feok-admin-stage [dir=rtl] .toggle[aria-checked=true]{--handleoffsetcalculator:calc(var(--handleoffset) * -1)}
.feok-admin-stage .toggle:indeterminate{--tw-text-opacity:1;color:var(--fallback-bc,oklch(var(--bc)/var(--tw-text-opacity)));box-shadow:calc(var(--handleoffset) / 2) 0 0 2px var(--tglbg) inset, calc(var(--handleoffset) / -2) 0 0 2px var(--tglbg) inset, 0 0 0 2px var(--tglbg) inset}
.feok-admin-stage [dir=rtl] .toggle:indeterminate{box-shadow:calc(var(--handleoffset) / 2) 0 0 2px var(--tglbg) inset, calc(var(--handleoffset) / -2) 0 0 2px var(--tglbg) inset, 0 0 0 2px var(--tglbg) inset}
.feok-admin-stage .toggle-primary:focus-visible{outline-color:var(--fallback-p,oklch(var(--p)/1))}
.feok-admin-stage .toggle-primary:checked, .feok-admin-stage .toggle-primary[aria-checked=true]{border-color:var(--fallback-p,oklch(var(--p)/var(--tw-border-opacity)));--tw-border-opacity:.1;--tw-bg-opacity:1;background-color:var(--fallback-p,oklch(var(--p)/var(--tw-bg-opacity)));--tw-text-opacity:1;color:var(--fallback-pc,oklch(var(--pc)/var(--tw-text-opacity)))}
.feok-admin-stage .toggle:disabled{cursor:not-allowed;--tw-border-opacity:1;border-color:var(--fallback-bc,oklch(var(--bc)/var(--tw-border-opacity)));opacity:.3;--togglehandleborder:0 0 0 3px var(--fallback-bc,oklch(var(--bc)/1)) inset, var(--handleoffsetcalculator) 0 0 3px var(--fallback-bc,oklch(var(--bc)/1)) inset;background-color:#0000}
.feok-admin-stage .btn-xs{height:1.5rem;min-height:1.5rem;padding-left:.5rem;padding-right:.5rem;font-size:.75rem}
.feok-admin-stage .btn-sm{height:2rem;min-height:2rem;padding-left:.75rem;padding-right:.75rem;font-size:.875rem}
.feok-admin-stage .btn-square:where(.btn-xs){width:1.5rem;height:1.5rem;padding:0}
.feok-admin-stage .btn-square:where(.btn-sm){width:2rem;height:2rem;padding:0}
.feok-admin-stage .btn-square:where(.btn-md){width:3rem;height:3rem;padding:0}
.feok-admin-stage .btn-square:where(.btn-lg){width:4rem;height:4rem;padding:0}
.feok-admin-stage .btn-circle:where(.btn-xs){border-radius:9999px;width:1.5rem;height:1.5rem;padding:0}
.feok-admin-stage .btn-circle:where(.btn-sm){border-radius:9999px;width:2rem;height:2rem;padding:0}
.feok-admin-stage [type=checkbox].checkbox-sm{width:1.25rem;height:1.25rem}
.feok-admin-stage .input-sm{height:2rem;padding-left:.75rem;padding-right:.75rem;font-size:.875rem;line-height:2rem}
.feok-admin-stage .select-sm{height:2rem;min-height:2rem;padding-left:.75rem;padding-right:2rem;font-size:.875rem;line-height:2rem}
.feok-admin-stage [dir=rtl] .select-sm{padding-left:2rem;padding-right:.75rem}
.feok-admin-stage .tabs-md :where(.tab){--tab-padding:1rem;height:2rem;font-size:.875rem;line-height:2}
.feok-admin-stage .tabs-lg :where(.tab){--tab-padding:1.25rem;height:3rem;font-size:1.125rem;line-height:2}
.feok-admin-stage .tabs-sm :where(.tab){--tab-padding:.75rem;height:1.5rem;font-size:.875rem;line-height:.75rem}
.feok-admin-stage .tabs-xs :where(.tab){--tab-padding:.5rem;height:1.25rem;font-size:.75rem;line-height:.75rem}
.feok-admin-stage [type=checkbox].toggle-sm{--handleoffset:.75rem;width:2rem;height:1.25rem}
.feok-admin-stage .join.join-vertical>:where(:not(:first-child)).btn{margin-top:calc(var(--border-btn) * -1)}
.feok-admin-stage .join.join-vertical>:where(:not(:first-child)).\!btn{margin-top:calc(var(--border-btn) * -1)!important}
.feok-admin-stage .join.join-horizontal>:where(:not(:first-child)).btn{margin-inline-start:calc(var(--border-btn) * -1);margin-top:0}
.feok-admin-stage .join.join-horizontal>:where(:not(:first-child)).\!btn{margin-inline-start:calc(var(--border-btn) * -1)!important;margin-top:0!important}
.feok-admin-stage .modal-top :where(.modal-box){--tw-translate-y:-2.5rem;--tw-scale-x:1;--tw-scale-y:1;width:100%;max-width:none;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));border-bottom-right-radius:var(--rounded-box,1rem);border-bottom-left-radius:var(--rounded-box,1rem);border-top-left-radius:0;border-top-right-radius:0}
.feok-admin-stage .modal-middle :where(.modal-box){--tw-translate-y:0px;--tw-scale-x:.9;--tw-scale-y:.9;width:91.6667%;max-width:32rem;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));border-top-left-radius:var(--rounded-box,1rem);border-top-right-radius:var(--rounded-box,1rem);border-bottom-right-radius:var(--rounded-box,1rem);border-bottom-left-radius:var(--rounded-box,1rem)}
.feok-admin-stage .modal-bottom :where(.modal-box){--tw-translate-y:2.5rem;--tw-scale-x:1;--tw-scale-y:1;width:100%;max-width:none;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));border-top-left-radius:var(--rounded-box,1rem);border-top-right-radius:var(--rounded-box,1rem);border-bottom-right-radius:0;border-bottom-left-radius:0}
.feok-admin-stage .prose :where(a strong):not(:where([class~=not-prose], .feok-admin-stage [class~=not-prose] *)), .feok-admin-stage .prose :where(blockquote strong):not(:where([class~=not-prose], .feok-admin-stage [class~=not-prose] *)), .feok-admin-stage .prose :where(thead th strong):not(:where([class~=not-prose], .feok-admin-stage [class~=not-prose] *)){color:inherit}
.feok-admin-stage .prose :where(blockquote):not(:where([class~=not-prose], .feok-admin-stage [class~=not-prose] *)){color:var(--tw-prose-quotes);border-inline-start-width:.25rem;border-inline-start-color:var(--tw-prose-quote-borders);quotes:"“""”""‘""’";margin-top:1.6em;margin-bottom:1.6em;padding-inline-start:1em;font-style:italic;font-weight:500}
.feok-admin-stage .prose :where(blockquote p:first-of-type):not(:where([class~=not-prose], .feok-admin-stage [class~=not-prose] *)):before{content:open-quote}
.feok-admin-stage .prose :where(blockquote p:last-of-type):not(:where([class~=not-prose], .feok-admin-stage [class~=not-prose] *)):after{content:close-quote}
.feok-admin-stage .prose :where(h4 code):not(:where([class~=not-prose], .feok-admin-stage [class~=not-prose] *)), .feok-admin-stage .prose :where(blockquote code):not(:where([class~=not-prose], .feok-admin-stage [class~=not-prose] *)), .feok-admin-stage .prose :where(thead th code):not(:where([class~=not-prose], .feok-admin-stage [class~=not-prose] *)){color:inherit}
.feok-admin-stage .prose :where(table):not(:where([class~=not-prose], .feok-admin-stage [class~=not-prose] *)){table-layout:auto;width:100%;margin-top:2em;margin-bottom:2em;font-size:.875em;line-height:1.71429}
.feok-admin-stage .prose-sm :where(blockquote):not(:where([class~=not-prose], .feok-admin-stage [class~=not-prose] *)){margin-top:1.33333em;margin-bottom:1.33333em;padding-inline-start:1.11111em}
.feok-admin-stage .prose-sm :where(table):not(:where([class~=not-prose], .feok-admin-stage [class~=not-prose] *)){font-size:.857143em;line-height:1.5}
.feok-admin-stage .y-container{width:100%;max-width:1160px;margin-left:auto;margin-right:auto;padding-left:1.25rem;padding-right:1.25rem}
@media (min-width:640px){.feok-admin-stage .y-container{padding-left:1.5rem;padding-right:1.5rem}}
.feok-admin-stage .y-page{width:100%;max-width:1160px;margin-left:auto;margin-right:auto;padding-left:1.25rem;padding-right:1.25rem}
@media (min-width:640px){.feok-admin-stage .y-page{padding-left:1.5rem;padding-right:1.5rem}}
.feok-admin-stage .y-page{flex-direction:column;gap:2rem;padding-top:2rem;padding-bottom:2rem;display:flex}
@media (min-width:640px){.feok-admin-stage .y-page{padding-top:2.5rem;padding-bottom:2.5rem}}
.feok-admin-stage .y-eyebrow{letter-spacing:.08em;text-transform:uppercase;--tw-text-opacity:1;color:rgb(var(--y-mint-text) / var(--tw-text-opacity,1));font-family:Geist Mono,ui-monospace,SFMono-Regular,Menlo,Consolas,PingFang SC,Microsoft YaHei UI,Microsoft YaHei,Noto Sans CJK SC,Noto Sans SC,monospace;font-size:.75rem;line-height:1rem}
.feok-admin-stage .y-label{letter-spacing:.08em;text-transform:uppercase;--tw-text-opacity:1;color:rgb(var(--y-faint) / var(--tw-text-opacity,1));font-family:Geist Mono,ui-monospace,SFMono-Regular,Menlo,Consolas,PingFang SC,Microsoft YaHei UI,Microsoft YaHei,Noto Sans CJK SC,Noto Sans SC,monospace;font-size:.75rem;line-height:1rem}
.feok-admin-stage .y-h3{letter-spacing:-.01em;--tw-text-opacity:1;color:rgb(var(--y-text) / var(--tw-text-opacity,1));font-size:1.25rem;font-weight:600;line-height:1.75rem}
.feok-admin-stage .y-domain{word-break:break-all;--tw-text-opacity:1;color:rgb(var(--y-text) / var(--tw-text-opacity,1));font-family:Geist Mono,ui-monospace,SFMono-Regular,Menlo,Consolas,PingFang SC,Microsoft YaHei UI,Microsoft YaHei,Noto Sans CJK SC,Noto Sans SC,monospace;font-weight:500}
.feok-admin-stage .y-panel{--tw-border-opacity:1;border-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));--tw-bg-opacity:1;background-color:rgb(var(--y-surface) / var(--tw-bg-opacity,1));box-shadow:var(--y-shadow);border-radius:24px}
.feok-admin-stage .y-inset{--tw-border-opacity:1;border-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));--tw-bg-opacity:1;background-color:rgb(var(--y-bg) / var(--tw-bg-opacity,1));border-radius:16px}
.feok-admin-stage .y-panel-header{--tw-border-opacity:1;border-bottom-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.75rem;padding:1rem 1.25rem;display:flex}
.feok-admin-stage .y-divider{--tw-border-opacity:1;border-top-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1))}
.feok-admin-stage .y-link-tile{--tw-border-opacity:1;border-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));--tw-bg-opacity:1;background-color:rgb(var(--y-surface) / var(--tw-bg-opacity,1));box-shadow:var(--y-shadow);border-radius:24px;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke;transition-duration:.15s;transition-timing-function:cubic-bezier(.4,0,.2,1);display:block}
.feok-admin-stage .y-link-tile:hover{--tw-border-opacity:1;border-color:rgb(var(--y-line-strong) / var(--tw-border-opacity,1));--tw-bg-opacity:1;background-color:rgb(var(--y-surface-2) / var(--tw-bg-opacity,1))}
.feok-admin-stage .y-chip{--tw-border-opacity:1;border-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));--tw-bg-opacity:1;background-color:rgb(var(--y-surface-2) / var(--tw-bg-opacity,1));--tw-text-opacity:1;color:rgb(var(--y-muted) / var(--tw-text-opacity,1));border-radius:9999px;align-items:center;gap:.375rem;padding:.125rem .625rem;font-size:.75rem;line-height:1rem;display:inline-flex}
.feok-admin-stage .y-chip-mint{--tw-text-opacity:1;color:rgb(var(--y-mint-text) / var(--tw-text-opacity,1));background:rgb(var(--y-mint) / .1);border-width:1px;border-color:rgb(var(--y-mint) / .35);border-radius:9999px;align-items:center;gap:.375rem;padding:.125rem .625rem;font-size:.75rem;font-weight:500;line-height:1rem;display:inline-flex}
.feok-admin-stage .y-chip-danger{--tw-text-opacity:1;color:rgb(var(--y-danger-text) / var(--tw-text-opacity,1));background:rgb(var(--y-danger) / .1);border-width:1px;border-color:rgb(var(--y-danger) / .35);border-radius:9999px;align-items:center;gap:.375rem;padding:.125rem .625rem;font-size:.75rem;font-weight:500;line-height:1rem;display:inline-flex}
.feok-admin-stage .y-chip-warn{--tw-text-opacity:1;color:rgb(var(--y-warn) / var(--tw-text-opacity,1));background:rgb(var(--y-warn) / .1);border-width:1px;border-color:rgb(var(--y-warn) / .35);border-radius:9999px;align-items:center;gap:.375rem;padding:.125rem .625rem;font-size:.75rem;font-weight:500;line-height:1rem;display:inline-flex}
.feok-admin-stage .y-chip-info{--tw-text-opacity:1;color:rgb(var(--y-info) / var(--tw-text-opacity,1));background:rgb(var(--y-info) / .1);border-width:1px;border-color:rgb(var(--y-info) / .35);border-radius:9999px;align-items:center;gap:.375rem;padding:.125rem .625rem;font-size:.75rem;font-weight:500;line-height:1rem;display:inline-flex}
.feok-admin-stage :is(button, .feok-admin-stage a).y-chip, .feok-admin-stage :is(button, .feok-admin-stage a).y-chip-mint, .feok-admin-stage :is(button, .feok-admin-stage a).y-chip-danger, .feok-admin-stage :is(button, .feok-admin-stage a).y-chip-warn, .feok-admin-stage :is(button, .feok-admin-stage a).y-chip-info{transition-property:color,background-color,border-color,text-decoration-color,fill,stroke;transition-duration:.15s;transition-timing-function:cubic-bezier(.4,0,.2,1)}
.feok-admin-stage :is(button, .feok-admin-stage a).y-chip:hover, .feok-admin-stage :is(button, .feok-admin-stage a).y-chip-mint:hover, .feok-admin-stage :is(button, .feok-admin-stage a).y-chip-danger:hover, .feok-admin-stage :is(button, .feok-admin-stage a).y-chip-warn:hover, .feok-admin-stage :is(button, .feok-admin-stage a).y-chip-info:hover{--tw-border-opacity:1;border-color:rgb(var(--y-line-strong) / var(--tw-border-opacity,1))}
.feok-admin-stage .y-tag{--tw-border-opacity:1;border-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));--tw-bg-opacity:1;background-color:rgb(var(--y-surface-2) / var(--tw-bg-opacity,1));text-transform:uppercase;letter-spacing:.025em;--tw-text-opacity:1;color:rgb(var(--y-mint-text) / var(--tw-text-opacity,1));border-radius:12px;align-items:center;padding:.125rem .375rem;font-family:Geist Mono,ui-monospace,SFMono-Regular,Menlo,Consolas,PingFang SC,Microsoft YaHei UI,Microsoft YaHei,Noto Sans CJK SC,Noto Sans SC,monospace;font-size:11px;font-weight:500;display:inline-flex}
.feok-admin-stage .y-icon-tile{--tw-border-opacity:1;border-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));--tw-bg-opacity:1;background-color:rgb(var(--y-surface-2) / var(--tw-bg-opacity,1));--tw-text-opacity:1;width:2.75rem;height:2.75rem;color:rgb(var(--y-mint-text) / var(--tw-text-opacity,1));border-radius:9999px;flex-shrink:0;justify-content:center;align-items:center;display:inline-flex}
.feok-admin-stage .y-dot{border-radius:9999px;flex-shrink:0;width:.5rem;height:.5rem;display:inline-block}
.feok-admin-stage .y-table{text-align:left;width:100%;font-size:.875rem;line-height:1.25rem}
.feok-admin-stage .y-table thead th{white-space:nowrap;--tw-border-opacity:1;border-bottom-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));text-transform:uppercase;letter-spacing:.08em;--tw-text-opacity:1;color:rgb(var(--y-faint) / var(--tw-text-opacity,1));padding:.75rem 1rem;font-family:Geist Mono,ui-monospace,SFMono-Regular,Menlo,Consolas,PingFang SC,Microsoft YaHei UI,Microsoft YaHei,Noto Sans CJK SC,Noto Sans SC,monospace;font-size:11px;font-weight:400}
.feok-admin-stage .y-table tbody td{--tw-border-opacity:1;border-bottom-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));vertical-align:middle;--tw-text-opacity:1;color:rgb(var(--y-text) / var(--tw-text-opacity,1));padding:.75rem 1rem}
.feok-admin-stage .y-table tbody tr:last-child td{border-bottom-width:0}
.feok-admin-stage .y-table tbody tr{transition-property:color,background-color,border-color,text-decoration-color,fill,stroke;transition-duration:.1s;transition-timing-function:cubic-bezier(.4,0,.2,1)}
.feok-admin-stage .y-table tbody tr:hover{background:rgb(var(--y-surface-2) / .6)}
.feok-admin-stage .y-field{flex-direction:column;gap:.375rem;display:flex}
.feok-admin-stage .y-field-label{--tw-text-opacity:1;color:rgb(var(--y-text) / var(--tw-text-opacity,1));font-size:.875rem;font-weight:500;line-height:1.25rem}
.feok-admin-stage .y-field-hint{--tw-text-opacity:1;color:rgb(var(--y-faint) / var(--tw-text-opacity,1));font-size:.75rem;line-height:1rem}
.feok-admin-stage .y-dot-grid{background-image:radial-gradient(rgb(var(--y-dot) / var(--y-dot-alpha)) 1px, transparent 1px);background-size:24px 24px;-webkit-mask-image:radial-gradient(#000 35%,#0000 78%);mask-image:radial-gradient(#000 35%,#0000 78%)}
.feok-admin-stage .\!btn, .feok-admin-stage .btn{text-transform:none;letter-spacing:0;--tw-shadow:0 0 #0000;--tw-shadow-colored:0 0 #0000;box-shadow:var(--tw-ring-offset-shadow,0 0 #0000), var(--tw-ring-shadow,0 0 #0000), var(--tw-shadow);border-radius:9999px;font-weight:600}
.feok-admin-stage .\!btn{height:2.75rem!important;min-height:2.75rem!important}
.feok-admin-stage .btn{height:2.75rem;min-height:2.75rem}
.feok-admin-stage .btn-sm{height:2.125rem;min-height:2.125rem}
.feok-admin-stage .btn-xs{height:1.625rem;min-height:1.625rem}
.feok-admin-stage .btn-primary:hover{background-color:rgb(var(--y-mint-hover));border-color:rgb(var(--y-mint-hover))}
.feok-admin-stage .btn:disabled, .feok-admin-stage .btn.btn-disabled{background-color:rgb(var(--y-surface-2) / .6);color:rgb(var(--y-faint) / .8);border-color:#0000}
.feok-admin-stage .\!btn:disabled, .feok-admin-stage .\!btn.btn-disabled{background-color:rgb(var(--y-surface-2) / .6)!important;color:rgb(var(--y-faint) / .8)!important;border-color:#0000!important}
.feok-admin-stage .btn-ghost:disabled, .feok-admin-stage .btn-ghost.btn-disabled{background-color:#0000}
.feok-admin-stage .btn-primary:disabled, .feok-admin-stage .btn-primary.btn-disabled{background-color:rgb(var(--y-mint) / .22);color:rgb(var(--y-text) / .55);border-color:#0000}
.feok-admin-stage .btn-ghost{--tw-text-opacity:1;color:rgb(var(--y-text) / var(--tw-text-opacity,1))}
.feok-admin-stage .btn-outline{border-color:rgb(var(--y-line-strong));color:rgb(var(--y-text))}
.feok-admin-stage .btn-outline:hover{background-color:rgb(var(--y-surface-2));border-color:rgb(var(--y-mint) / .45);color:rgb(var(--y-text))}
.feok-admin-stage .input, .feok-admin-stage .select, .feok-admin-stage .textarea, .feok-admin-stage .file-input{background-color:rgb(var(--y-surface-2) / .55);border-color:rgb(var(--y-line-strong));color:rgb(var(--y-text));border-radius:16px}
.feok-admin-stage .input-bordered, .feok-admin-stage .select-bordered, .feok-admin-stage .textarea-bordered{border-color:rgb(var(--y-line-strong))}
.feok-admin-stage .input:focus, .feok-admin-stage .input:focus-within, .feok-admin-stage .select:focus, .feok-admin-stage .textarea:focus{outline:2px solid rgb(var(--y-mint) / .45);outline-offset:0;border-color:rgb(var(--y-mint) / .7)}
.feok-admin-stage .input::-moz-placeholder{color:rgb(var(--y-faint))}
.feok-admin-stage .textarea::-moz-placeholder{color:rgb(var(--y-faint))}
.feok-admin-stage .input::placeholder, .feok-admin-stage .textarea::placeholder{color:rgb(var(--y-faint))}
.feok-admin-stage .dropdown-content, .feok-admin-stage .modal-box{--tw-border-opacity:1;border-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));box-shadow:var(--y-shadow);background-color:rgb(var(--y-surface));border-radius:20px}
.feok-admin-stage .modal-box{box-shadow:var(--y-shadow);border-radius:28px}
.feok-admin-stage .modal-backdrop, .feok-admin-stage .modal{background-color:#04050699}
.feok-admin-stage .menu li>:not(ul, .feok-admin-stage .menu-title, .feok-admin-stage details, .feok-admin-stage .btn):active, .feok-admin-stage .menu li>:not(ul, .feok-admin-stage .menu-title, .feok-admin-stage details, .feok-admin-stage .btn).active{background-color:rgb(var(--y-surface-2));color:rgb(var(--y-text))}
.feok-admin-stage .\!menu li>:not(ul, .feok-admin-stage .menu-title, .feok-admin-stage details, .feok-admin-stage .btn):active, .feok-admin-stage .\!menu li>:not(ul, .feok-admin-stage .menu-title, .feok-admin-stage details, .feok-admin-stage .btn).active{background-color:rgb(var(--y-surface-2))!important;color:rgb(var(--y-text))!important}
.feok-admin-stage .toggle:checked, .feok-admin-stage .checkbox:checked{--chkbg:rgb(var(--y-mint));--chkfg:rgb(var(--y-on-mint))}
.feok-admin-stage .tabs-boxed{--tw-border-opacity:1;border-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));--tw-bg-opacity:1;background-color:rgb(var(--y-surface) / var(--tw-bg-opacity,1));border-radius:9999px;padding:.25rem}
.feok-admin-stage .tabs-boxed .tab{border-radius:9999px}
.feok-admin-stage .tabs-boxed .tab-active:not(.tab-disabled):not([disabled]){background-color:rgb(var(--y-surface-2));color:rgb(var(--y-text))}
.feok-admin-stage .alert{--tw-border-opacity:1;border-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));--tw-bg-opacity:1;background-color:rgb(var(--y-surface) / var(--tw-bg-opacity,1));--tw-text-opacity:1;color:rgb(var(--y-text) / var(--tw-text-opacity,1));--tw-shadow:0 0 #0000;--tw-shadow-colored:0 0 #0000;box-shadow:var(--tw-ring-offset-shadow,0 0 #0000), var(--tw-ring-shadow,0 0 #0000), var(--tw-shadow);border-radius:24px}
.feok-admin-stage .alert-success{color:rgb(var(--y-text));background:rgb(var(--y-mint) / .1);border-color:rgb(var(--y-mint) / .35)}
.feok-admin-stage .alert-error{color:rgb(var(--y-danger-text));background:rgb(var(--y-danger) / .08);border-color:rgb(var(--y-danger) / .35)}
.feok-admin-stage .alert-warning{color:rgb(var(--y-warn));background:rgb(var(--y-warn) / .08);border-color:rgb(var(--y-warn) / .35)}
.feok-admin-stage .alert-info{color:rgb(var(--y-info));background:rgb(var(--y-info) / .08);border-color:rgb(var(--y-info) / .35)}
.feok-admin-stage .table :where(thead, .feok-admin-stage tfoot){text-transform:uppercase;letter-spacing:.08em;--tw-text-opacity:1;color:rgb(var(--y-faint) / var(--tw-text-opacity,1));font-family:Geist Mono,ui-monospace,SFMono-Regular,Menlo,Consolas,PingFang SC,Microsoft YaHei UI,Microsoft YaHei,Noto Sans CJK SC,Noto Sans SC,monospace;font-size:11px;font-weight:400}
.feok-admin-stage .table :where(th, .feok-admin-stage td){border-color:rgb(var(--y-line))}
.feok-admin-stage .\!loading{color:rgb(var(--y-mint))!important}
.feok-admin-stage .loading{color:rgb(var(--y-mint))}
.feok-admin-stage .y-page-wide{flex-direction:column;gap:2rem;width:100%;max-width:1280px;margin-left:auto;margin-right:auto;padding:2rem 1.25rem;display:flex}
@media (min-width:640px){.feok-admin-stage .y-page-wide{padding:2.5rem 1.5rem}}
.feok-admin-stage .y-btn-ink{--tw-bg-opacity:1;background-color:rgb(var(--y-text) / var(--tw-bg-opacity,1));--tw-text-opacity:1;color:rgb(var(--y-bg) / var(--tw-text-opacity,1));border-radius:9999px;justify-content:center;align-items:center;gap:.5rem;min-height:2.5rem;padding-left:1.25rem;padding-right:1.25rem;font-size:.875rem;font-weight:700;line-height:1.25rem;transition-property:box-shadow;transition-duration:.15s;transition-timing-function:cubic-bezier(.4,0,.2,1);display:inline-flex}
.feok-admin-stage .y-btn-ink:hover{box-shadow:0 0 0 4px rgb(var(--y-mint) / .25)}
.feok-admin-stage .y-seg{--tw-border-opacity:1;border-width:1px;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1));--tw-bg-opacity:1;background-color:rgb(var(--y-surface) / var(--tw-bg-opacity,1));border-radius:9999px;gap:.125rem;padding:.25rem;display:inline-flex}
.feok-admin-stage .y-seg>button, .feok-admin-stage .y-seg>a{--tw-text-opacity:1;min-height:2.25rem;color:rgb(var(--y-muted) / var(--tw-text-opacity,1));border-radius:9999px;padding-left:1rem;padding-right:1rem;font-size:13px;font-weight:500;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke;transition-duration:.15s;transition-timing-function:cubic-bezier(.4,0,.2,1)}
.feok-admin-stage .y-seg>button:hover, .feok-admin-stage .y-seg>a:hover{--tw-text-opacity:1;color:rgb(var(--y-text) / var(--tw-text-opacity,1))}
.feok-admin-stage .y-seg>.is-active, .feok-admin-stage .y-seg>[aria-pressed=true]{--tw-bg-opacity:1;background-color:rgb(var(--y-line) / var(--tw-bg-opacity,1));--tw-text-opacity:1;color:rgb(var(--y-text) / var(--tw-text-opacity,1))}
.feok-admin-stage a.y-card:hover, .feok-admin-stage button.y-card:hover, .feok-admin-stage .y-card.is-hoverable:hover{--tw-border-opacity:1;border-color:rgb(var(--y-line-strong) / var(--tw-border-opacity,1));--tw-bg-opacity:1;background-color:rgb(var(--y-surface-2) / var(--tw-bg-opacity,1));transform:translateY(-2px)}
.feok-admin-stage .y-step-num-muted{--tw-bg-opacity:1;background-color:rgb(var(--y-surface-2) / var(--tw-bg-opacity,1));--tw-text-opacity:1;width:1.75rem;height:1.75rem;color:rgb(var(--y-muted) / var(--tw-text-opacity,1));border-radius:9999px;flex-shrink:0;justify-content:center;align-items:center;font-family:Geist Mono,ui-monospace,SFMono-Regular,Menlo,Consolas,PingFang SC,Microsoft YaHei UI,Microsoft YaHei,Noto Sans CJK SC,Noto Sans SC,monospace;font-size:13px;font-weight:600;display:inline-flex}
.feok-admin-stage .y-dot-live{--tw-bg-opacity:1;background-color:rgb(var(--y-mint) / var(--tw-bg-opacity,1));width:.5rem;height:.5rem;box-shadow:0 0 10px rgb(var(--y-mint) / .7);border-radius:9999px;flex-shrink:0;display:inline-block}
.feok-admin-stage .sr-only{clip:rect(0, 0, 0, 0);white-space:nowrap;border-width:0;width:1px;height:1px;margin:-1px;padding:0;position:absolute;overflow:hidden}
.feok-admin-stage .pointer-events-none{pointer-events:none}
.feok-admin-stage .absolute{position:absolute}
.feok-admin-stage .relative{position:relative}
.feok-admin-stage .-top-40{top:-10rem}
.feok-admin-stage .-top-48{top:-12rem}
.feok-admin-stage .left-3{left:.75rem}
.feok-admin-stage .left-3\.5{left:.875rem}
.feok-admin-stage .right-3{right:.75rem}
.feok-admin-stage .top-1\/2{top:50%}
.feok-admin-stage .top-3{top:.75rem}
.feok-admin-stage .z-20{z-index:20}
.feok-admin-stage .col-span-2{grid-column:span 2/span 2}
.feok-admin-stage .m-0{margin:0}
.feok-admin-stage .my-1{margin-top:.25rem;margin-bottom:.25rem}
.feok-admin-stage .-ml-3{margin-left:-.75rem}
.feok-admin-stage .ml-1\.5{margin-left:.375rem}
.feok-admin-stage .ml-auto{margin-left:auto}
.feok-admin-stage .mt-0\.5{margin-top:.125rem}
.feok-admin-stage .mt-1{margin-top:.25rem}
.feok-admin-stage .mt-1\.5{margin-top:.375rem}
.feok-admin-stage .mt-10{margin-top:2.5rem}
.feok-admin-stage .mt-12{margin-top:3rem}
.feok-admin-stage .mt-2{margin-top:.5rem}
.feok-admin-stage .mt-3{margin-top:.75rem}
.feok-admin-stage .mt-4{margin-top:1rem}
.feok-admin-stage .mt-5{margin-top:1.25rem}
.feok-admin-stage .mt-6{margin-top:1.5rem}
.feok-admin-stage .line-clamp-3{-webkit-line-clamp:3;-webkit-box-orient:vertical;display:-webkit-box;overflow:hidden}
.feok-admin-stage .block{display:block}
.feok-admin-stage .inline-block{display:inline-block}
.feok-admin-stage .flex{display:flex}
.feok-admin-stage .inline-flex{display:inline-flex}
.feok-admin-stage .table{display:table}
.feok-admin-stage .grid{display:grid}
.feok-admin-stage .hidden{display:none}
.feok-admin-stage .aspect-square{aspect-ratio:1}
.feok-admin-stage .h-1{height:.25rem}
.feok-admin-stage .h-1\.5{height:.375rem}
.feok-admin-stage .h-10{height:2.5rem}
.feok-admin-stage .h-11{height:2.75rem}
.feok-admin-stage .h-12{height:3rem}
.feok-admin-stage .h-14{height:3.5rem}
.feok-admin-stage .h-20{height:5rem}
.feok-admin-stage .h-24{height:6rem}
.feok-admin-stage .h-8{height:2rem}
.feok-admin-stage .h-9{height:2.25rem}
.feok-admin-stage .h-\[7px\]{height:7px}
.feok-admin-stage .h-full{height:100%}
.feok-admin-stage .max-h-full{max-height:100%}
.feok-admin-stage .min-h-0{min-height:0}
.feok-admin-stage .min-h-11{min-height:2.75rem}
.feok-admin-stage .w-11\/12{width:91.6667%}
.feok-admin-stage .w-24{width:6rem}
.feok-admin-stage .w-56{width:14rem}
.feok-admin-stage .w-9{width:2.25rem}
.feok-admin-stage .w-\[7px\]{width:7px}
.feok-admin-stage .w-fit{width:fit-content}
.feok-admin-stage .w-full{width:100%}
.feok-admin-stage .w-max{width:max-content}
.feok-admin-stage .min-w-0{min-width:0}
.feok-admin-stage .min-w-\[14rem\]{min-width:14rem}
.feok-admin-stage .min-w-\[7\.5rem\]{min-width:7.5rem}
.feok-admin-stage .max-w-2xl{max-width:42rem}
.feok-admin-stage .max-w-3xl{max-width:48rem}
.feok-admin-stage .max-w-5xl{max-width:64rem}
.feok-admin-stage .max-w-full{max-width:100%}
.feok-admin-stage .max-w-md{max-width:28rem}
.feok-admin-stage .max-w-xs{max-width:20rem}
.feok-admin-stage .flex-1{flex:1}
.feok-admin-stage .shrink-0{flex-shrink:0}
.feok-admin-stage .grow{flex-grow:1}
.feok-admin-stage .-translate-y-1\/2{--tw-translate-y:-50%;transform:translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}
.feok-admin-stage .cursor-pointer{cursor:pointer}
.feok-admin-stage .select-all{-webkit-user-select:all;user-select:all}
.feok-admin-stage .scroll-mt-20{scroll-margin-top:5rem}
.feok-admin-stage .scroll-mt-24{scroll-margin-top:6rem}
.feok-admin-stage .scroll-mt-28{scroll-margin-top:7rem}
.feok-admin-stage .grid-cols-1{grid-template-columns:repeat(1,minmax(0,1fr))}
.feok-admin-stage .grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}
.feok-admin-stage .grid-cols-5{grid-template-columns:repeat(5,minmax(0,1fr))}
.feok-admin-stage .flex-col{flex-direction:column}
.feok-admin-stage .flex-col-reverse{flex-direction:column-reverse}
.feok-admin-stage .flex-wrap{flex-wrap:wrap}
.feok-admin-stage .items-start{align-items:flex-start}
.feok-admin-stage .items-end{align-items:flex-end}
.feok-admin-stage .items-center{align-items:center}
.feok-admin-stage .items-baseline{align-items:baseline}
.feok-admin-stage .justify-end{justify-content:flex-end}
.feok-admin-stage .justify-center{justify-content:center}
.feok-admin-stage .justify-between{justify-content:space-between}
.feok-admin-stage .gap-0\.5{gap:.125rem}
.feok-admin-stage .gap-1{gap:.25rem}
.feok-admin-stage .gap-1\.5{gap:.375rem}
.feok-admin-stage .gap-10{gap:2.5rem}
.feok-admin-stage .gap-12{gap:3rem}
.feok-admin-stage .gap-2{gap:.5rem}
.feok-admin-stage .gap-2\.5{gap:.625rem}
.feok-admin-stage .gap-3{gap:.75rem}
.feok-admin-stage .gap-3\.5{gap:.875rem}
.feok-admin-stage .gap-4{gap:1rem}
.feok-admin-stage .gap-5{gap:1.25rem}
.feok-admin-stage .gap-6{gap:1.5rem}
.feok-admin-stage .gap-8{gap:2rem}
.feok-admin-stage .gap-px{gap:1px}
.feok-admin-stage .gap-x-2{-moz-column-gap:.5rem;column-gap:.5rem}
.feok-admin-stage .gap-x-2\.5{-moz-column-gap:.625rem;column-gap:.625rem}
.feok-admin-stage .gap-x-3{-moz-column-gap:.75rem;column-gap:.75rem}
.feok-admin-stage .gap-x-4{-moz-column-gap:1rem;column-gap:1rem}
.feok-admin-stage .gap-y-1{row-gap:.25rem}
.feok-admin-stage .gap-y-1\.5{row-gap:.375rem}
.feok-admin-stage .gap-y-10{row-gap:2.5rem}
.feok-admin-stage .gap-y-12{row-gap:3rem}
.feok-admin-stage .gap-y-2{row-gap:.5rem}
.feok-admin-stage .space-y-0\.5>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(.125rem * calc(1 - var(--tw-space-y-reverse)));margin-bottom:calc(.125rem * var(--tw-space-y-reverse))}
.feok-admin-stage .space-y-1>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(.25rem * calc(1 - var(--tw-space-y-reverse)));margin-bottom:calc(.25rem * var(--tw-space-y-reverse))}
.feok-admin-stage .space-y-1\.5>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(.375rem * calc(1 - var(--tw-space-y-reverse)));margin-bottom:calc(.375rem * var(--tw-space-y-reverse))}
.feok-admin-stage .space-y-2>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(.5rem * calc(1 - var(--tw-space-y-reverse)));margin-bottom:calc(.5rem * var(--tw-space-y-reverse))}
.feok-admin-stage .space-y-3>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(.75rem * calc(1 - var(--tw-space-y-reverse)));margin-bottom:calc(.75rem * var(--tw-space-y-reverse))}
.feok-admin-stage .space-y-4>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(1rem * calc(1 - var(--tw-space-y-reverse)));margin-bottom:calc(1rem * var(--tw-space-y-reverse))}
.feok-admin-stage .space-y-5>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(1.25rem * calc(1 - var(--tw-space-y-reverse)));margin-bottom:calc(1.25rem * var(--tw-space-y-reverse))}
.feok-admin-stage .space-y-6>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(1.5rem * calc(1 - var(--tw-space-y-reverse)));margin-bottom:calc(1.5rem * var(--tw-space-y-reverse))}
.feok-admin-stage .divide-y>:not([hidden])~:not([hidden]){--tw-divide-y-reverse:0;border-top-width:calc(1px * calc(1 - var(--tw-divide-y-reverse)));border-bottom-width:calc(1px * var(--tw-divide-y-reverse))}
.feok-admin-stage .divide-y-line>:not([hidden])~:not([hidden]){--tw-divide-opacity:1;border-color:rgb(var(--y-line) / var(--tw-divide-opacity,1))}
.feok-admin-stage .self-start{align-self:flex-start}
.feok-admin-stage .overflow-hidden{overflow:hidden}
.feok-admin-stage .overflow-x-auto{overflow-x:auto}
.feok-admin-stage .truncate{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}
.feok-admin-stage .whitespace-nowrap{white-space:nowrap}
.feok-admin-stage .break-words{overflow-wrap:break-word}
.feok-admin-stage .break-all{word-break:break-all}
.feok-admin-stage .rounded-full{border-radius:9999px}
.feok-admin-stage .rounded-md{border-radius:16px}
.feok-admin-stage .rounded-sm{border-radius:12px}
.feok-admin-stage .border{border-width:1px}
.feok-admin-stage .border-0{border-width:0}
.feok-admin-stage .border-b{border-bottom-width:1px}
.feok-admin-stage .border-l{border-left-width:1px}
.feok-admin-stage .border-t{border-top-width:1px}
.feok-admin-stage .border-t-0{border-top-width:0}
.feok-admin-stage .border-dashed{border-style:dashed}
.feok-admin-stage .\!border-y-mint\/60{border-color:rgb(var(--y-mint) / .6)!important}
.feok-admin-stage .border-y-danger-text\/70{border-color:rgb(var(--y-danger-text) / .7)}
.feok-admin-stage .border-y-line{--tw-border-opacity:1;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1))}
.feok-admin-stage .border-y-line-strong{--tw-border-opacity:1;border-color:rgb(var(--y-line-strong) / var(--tw-border-opacity,1))}
.feok-admin-stage .bg-transparent{background-color:#0000}
.feok-admin-stage .bg-y-bg{--tw-bg-opacity:1;background-color:rgb(var(--y-bg) / var(--tw-bg-opacity,1))}
.feok-admin-stage .bg-y-danger{--tw-bg-opacity:1;background-color:rgb(var(--y-danger) / var(--tw-bg-opacity,1))}
.feok-admin-stage .bg-y-faint{--tw-bg-opacity:1;background-color:rgb(var(--y-faint) / var(--tw-bg-opacity,1))}
.feok-admin-stage .bg-y-info{--tw-bg-opacity:1;background-color:rgb(var(--y-info) / var(--tw-bg-opacity,1))}
.feok-admin-stage .bg-y-line{--tw-bg-opacity:1;background-color:rgb(var(--y-line) / var(--tw-bg-opacity,1))}
.feok-admin-stage .bg-y-mint{--tw-bg-opacity:1;background-color:rgb(var(--y-mint) / var(--tw-bg-opacity,1))}
.feok-admin-stage .bg-y-surface{--tw-bg-opacity:1;background-color:rgb(var(--y-surface) / var(--tw-bg-opacity,1))}
.feok-admin-stage .bg-y-surface-2{--tw-bg-opacity:1;background-color:rgb(var(--y-surface-2) / var(--tw-bg-opacity,1))}
.feok-admin-stage .bg-y-warn{--tw-bg-opacity:1;background-color:rgb(var(--y-warn) / var(--tw-bg-opacity,1))}
.feok-admin-stage .p-1\.5{padding:.375rem}
.feok-admin-stage .p-3{padding:.75rem}
.feok-admin-stage .p-4{padding:1rem}
.feok-admin-stage .p-5{padding:1.25rem}
.feok-admin-stage .\!py-0{padding-top:0!important;padding-bottom:0!important}
.feok-admin-stage .px-3{padding-left:.75rem;padding-right:.75rem}
.feok-admin-stage .px-3\.5{padding-left:.875rem;padding-right:.875rem}
.feok-admin-stage .px-4{padding-left:1rem;padding-right:1rem}
.feok-admin-stage .px-5{padding-left:1.25rem;padding-right:1.25rem}
.feok-admin-stage .px-6{padding-left:1.5rem;padding-right:1.5rem}
.feok-admin-stage .py-2{padding-top:.5rem;padding-bottom:.5rem}
.feok-admin-stage .py-2\.5{padding-top:.625rem;padding-bottom:.625rem}
.feok-admin-stage .py-3{padding-top:.75rem;padding-bottom:.75rem}
.feok-admin-stage .py-3\.5{padding-top:.875rem;padding-bottom:.875rem}
.feok-admin-stage .py-4{padding-top:1rem;padding-bottom:1rem}
.feok-admin-stage .py-5{padding-top:1.25rem;padding-bottom:1.25rem}
.feok-admin-stage .py-6{padding-top:1.5rem;padding-bottom:1.5rem}
.feok-admin-stage .pl-6{padding-left:1.5rem}
.feok-admin-stage .pl-9{padding-left:2.25rem}
.feok-admin-stage .pr-10{padding-right:2.5rem}
.feok-admin-stage .pt-1{padding-top:.25rem}
.feok-admin-stage .pt-10{padding-top:2.5rem}
.feok-admin-stage .pt-16{padding-top:4rem}
.feok-admin-stage .pt-5{padding-top:1.25rem}
.feok-admin-stage .pt-8{padding-top:2rem}
.feok-admin-stage .text-left{text-align:left}
.feok-admin-stage .text-right{text-align:right}
.feok-admin-stage .font-mono{font-family:Geist Mono,ui-monospace,SFMono-Regular,Menlo,Consolas,PingFang SC,Microsoft YaHei UI,Microsoft YaHei,Noto Sans CJK SC,Noto Sans SC,monospace}
.feok-admin-stage .text-2xl{font-size:1.5rem;line-height:2rem}
.feok-admin-stage .text-3xl{font-size:1.875rem;line-height:2.25rem}
.feok-admin-stage .text-\[11px\]{font-size:11px}
.feok-admin-stage .text-\[13px\]{font-size:13px}
.feok-admin-stage .text-\[14px\]{font-size:14px}
.feok-admin-stage .text-\[15px\]{font-size:15px}
.feok-admin-stage .text-\[17px\]{font-size:17px}
.feok-admin-stage .text-\[26px\]{font-size:26px}
.feok-admin-stage .text-base{font-size:1rem;line-height:1.5rem}
.feok-admin-stage .text-lead, .feok-admin-stage .text-lg{font-size:1.125rem;line-height:1.75rem}
.feok-admin-stage .text-sm{font-size:.875rem;line-height:1.25rem}
.feok-admin-stage .text-xl{font-size:1.25rem;line-height:1.75rem}
.feok-admin-stage .text-xs{font-size:.75rem;line-height:1rem}
.feok-admin-stage .\!font-normal{font-weight:400!important}
.feok-admin-stage .font-medium{font-weight:500}
.feok-admin-stage .font-normal{font-weight:400}
.feok-admin-stage .font-semibold{font-weight:600}
.feok-admin-stage .uppercase{text-transform:uppercase}
.feok-admin-stage .leading-5{line-height:1.25rem}
.feok-admin-stage .leading-6{line-height:1.5rem}
.feok-admin-stage .leading-8{line-height:2rem}
.feok-admin-stage .leading-\[26px\]{line-height:26px}
.feok-admin-stage .tracking-\[-0\.02em\]{letter-spacing:-.02em}
.feok-admin-stage .tracking-\[-0\.03em\]{letter-spacing:-.03em}
.feok-admin-stage .tracking-\[0\.08em\]{letter-spacing:.08em}
.feok-admin-stage .tracking-tight{letter-spacing:-.025em}
.feok-admin-stage .tracking-wide{letter-spacing:.025em}
.feok-admin-stage .tracking-wider{letter-spacing:.05em}
.feok-admin-stage .\!text-y-danger-text{--tw-text-opacity:1!important;color:rgb(var(--y-danger-text) / var(--tw-text-opacity,1))!important}
.feok-admin-stage .\!text-y-mint-text{--tw-text-opacity:1!important;color:rgb(var(--y-mint-text) / var(--tw-text-opacity,1))!important}
.feok-admin-stage .\!text-y-muted{--tw-text-opacity:1!important;color:rgb(var(--y-muted) / var(--tw-text-opacity,1))!important}
.feok-admin-stage .\!text-y-text{--tw-text-opacity:1!important;color:rgb(var(--y-text) / var(--tw-text-opacity,1))!important}
.feok-admin-stage .\!text-y-warn{--tw-text-opacity:1!important;color:rgb(var(--y-warn) / var(--tw-text-opacity,1))!important}
.feok-admin-stage .text-y-danger-text{--tw-text-opacity:1;color:rgb(var(--y-danger-text) / var(--tw-text-opacity,1))}
.feok-admin-stage .text-y-faint{--tw-text-opacity:1;color:rgb(var(--y-faint) / var(--tw-text-opacity,1))}
.feok-admin-stage .text-y-info{--tw-text-opacity:1;color:rgb(var(--y-info) / var(--tw-text-opacity,1))}
.feok-admin-stage .text-y-mint-text{--tw-text-opacity:1;color:rgb(var(--y-mint-text) / var(--tw-text-opacity,1))}
.feok-admin-stage .text-y-muted{--tw-text-opacity:1;color:rgb(var(--y-muted) / var(--tw-text-opacity,1))}
.feok-admin-stage .text-y-text{--tw-text-opacity:1;color:rgb(var(--y-text) / var(--tw-text-opacity,1))}
.feok-admin-stage .text-y-warn{--tw-text-opacity:1;color:rgb(var(--y-warn) / var(--tw-text-opacity,1))}
.feok-admin-stage .underline-offset-2{text-underline-offset:2px}
.feok-admin-stage .opacity-80{opacity:.8}
.feok-admin-stage .outline-none{outline-offset:2px;outline:2px solid #0000}
.feok-admin-stage .transition-\[width\]{transition-property:width;transition-duration:.15s;transition-timing-function:cubic-bezier(.4,0,.2,1)}
.feok-admin-stage .transition-colors{transition-property:color,background-color,border-color,text-decoration-color,fill,stroke;transition-duration:.15s;transition-timing-function:cubic-bezier(.4,0,.2,1)}
.feok-admin-stage .duration-300{transition-duration:.3s}
.feok-admin-stage :lang(zh) :is(.y-eyebrow, .feok-admin-stage .y-label){letter-spacing:.04em}
@media (min-width:640px){.feok-admin-stage .sm\:prose-lg :where(blockquote):not(:where([class~=not-prose], .feok-admin-stage [class~=not-prose] *)){margin-top:1.66667em;margin-bottom:1.66667em;padding-inline-start:1em}.feok-admin-stage .sm\:prose-lg :where(table):not(:where([class~=not-prose], .feok-admin-stage [class~=not-prose] *)){font-size:.888889em;line-height:1.5}}
.feok-admin-stage .placeholder\:normal-case::placeholder{text-transform:none}
.feok-admin-stage .placeholder\:tracking-normal::placeholder{letter-spacing:0}
.feok-admin-stage .placeholder\:text-y-faint::placeholder{--tw-text-opacity:1;color:rgb(var(--y-faint) / var(--tw-text-opacity,1))}
.feok-admin-stage .last\:border-b-0:last-child{border-bottom-width:0}
.feok-admin-stage .focus-within\:border-y-mint\/70:focus-within{border-color:rgb(var(--y-mint) / .7)}
.feok-admin-stage .hover\:border-y-line-strong:hover{--tw-border-opacity:1;border-color:rgb(var(--y-line-strong) / var(--tw-border-opacity,1))}
.feok-admin-stage .hover\:bg-y-danger\/10:hover{background-color:rgb(var(--y-danger) / .1)}
.feok-admin-stage .hover\:bg-y-surface-2:hover{--tw-bg-opacity:1;background-color:rgb(var(--y-surface-2) / var(--tw-bg-opacity,1))}
.feok-admin-stage .hover\:text-y-mint-text:hover{--tw-text-opacity:1;color:rgb(var(--y-mint-text) / var(--tw-text-opacity,1))}
.feok-admin-stage .hover\:text-y-text:hover{--tw-text-opacity:1;color:rgb(var(--y-text) / var(--tw-text-opacity,1))}
.feok-admin-stage .hover\:underline:hover{text-decoration-line:underline}
.feok-admin-stage .focus\:border-y-mint\/70:focus{border-color:rgb(var(--y-mint) / .7)}
.feok-admin-stage .focus-visible\:outline-none:focus-visible{outline-offset:2px;outline:2px solid #0000}
.feok-admin-stage .disabled\:border-transparent:disabled{border-color:#0000}
.feok-admin-stage .disabled\:border-y-line:disabled{--tw-border-opacity:1;border-color:rgb(var(--y-line) / var(--tw-border-opacity,1))}
.feok-admin-stage .disabled\:bg-transparent:disabled{background-color:#0000}
.feok-admin-stage .disabled\:text-y-faint:disabled{--tw-text-opacity:1;color:rgb(var(--y-faint) / var(--tw-text-opacity,1))}
.feok-admin-stage .group:hover .group-hover\:text-y-mint-text{--tw-text-opacity:1;color:rgb(var(--y-mint-text) / var(--tw-text-opacity,1))}
.feok-admin-stage .group:hover .group-hover\:text-y-muted{--tw-text-opacity:1;color:rgb(var(--y-muted) / var(--tw-text-opacity,1))}
@media (min-width:640px){.feok-admin-stage .sm\:col-span-2{grid-column:span 2/span 2}.feok-admin-stage .sm\:block{display:block}.feok-admin-stage .sm\:inline-flex{display:inline-flex}.feok-admin-stage .sm\:w-44{width:11rem}.feok-admin-stage .sm\:w-fit{width:fit-content}.feok-admin-stage .sm\:max-w-\[12rem\]{max-width:12rem}.feok-admin-stage .sm\:max-w-md{max-width:28rem}.feok-admin-stage .sm\:max-w-sm{max-width:24rem}.feok-admin-stage .sm\:flex-1{flex:1}.feok-admin-stage .sm\:flex-none{flex:none}.feok-admin-stage .sm\:grid-cols-10{grid-template-columns:repeat(10,minmax(0,1fr))}.feok-admin-stage .sm\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.feok-admin-stage .sm\:grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.feok-admin-stage .sm\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.feok-admin-stage .sm\:flex-row{flex-direction:row}.feok-admin-stage .sm\:items-center{align-items:center}.feok-admin-stage .sm\:justify-end{justify-content:flex-end}.feok-admin-stage .sm\:justify-between{justify-content:space-between}.feok-admin-stage .sm\:gap-6{gap:1.5rem}.feok-admin-stage .sm\:divide-x>:not([hidden])~:not([hidden]){--tw-divide-x-reverse:0;border-right-width:calc(1px * var(--tw-divide-x-reverse));border-left-width:calc(1px * calc(1 - var(--tw-divide-x-reverse)))}.feok-admin-stage .sm\:divide-y-0>:not([hidden])~:not([hidden]){--tw-divide-y-reverse:0;border-top-width:calc(0px * calc(1 - var(--tw-divide-y-reverse)));border-bottom-width:calc(0px * var(--tw-divide-y-reverse))}.feok-admin-stage .sm\:p-4{padding:1rem}.feok-admin-stage .sm\:p-5{padding:1.25rem}.feok-admin-stage .sm\:p-6{padding:1.5rem}.feok-admin-stage .sm\:px-6{padding-left:1.5rem;padding-right:1.5rem}.feok-admin-stage .sm\:py-20{padding-top:5rem;padding-bottom:5rem}.feok-admin-stage .sm\:py-6{padding-top:1.5rem;padding-bottom:1.5rem}.feok-admin-stage .sm\:text-right{text-align:right}}
@media (min-width:768px){.feok-admin-stage .md\:col-span-2{grid-column:span 2/span 2}.feok-admin-stage .md\:block{display:block}.feok-admin-stage .md\:hidden{display:none}.feok-admin-stage .md\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.feok-admin-stage .md\:grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.feok-admin-stage .md\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.feok-admin-stage .md\:border-l{border-left-width:1px}.feok-admin-stage .md\:border-t-0{border-top-width:0}}
@media (min-width:1024px){.feok-admin-stage .lg\:col-span-1{grid-column:span 1/span 1}.feok-admin-stage .lg\:w-56{width:14rem}.feok-admin-stage .lg\:w-80{width:20rem}.feok-admin-stage .lg\:shrink-0{flex-shrink:0}.feok-admin-stage .lg\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.feok-admin-stage .lg\:grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.feok-admin-stage .lg\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.feok-admin-stage .lg\:grid-cols-5{grid-template-columns:repeat(5,minmax(0,1fr))}.feok-admin-stage .lg\:grid-cols-\[1\.1fr_1fr\]{grid-template-columns:1.1fr 1fr}.feok-admin-stage .lg\:grid-cols-\[16rem_minmax\(0\, .feok-admin-stage 1fr\)\]{grid-template-columns:16rem minmax(0,1fr)}.feok-admin-stage .lg\:grid-cols-\[1fr_1\.6fr\]{grid-template-columns:1fr 1.6fr}.feok-admin-stage .lg\:grid-cols-\[minmax\(0\, .feok-admin-stage 1fr\)_360px\]{grid-template-columns:minmax(0,1fr) 360px}.feok-admin-stage .lg\:grid-cols-\[minmax\(0\, .feok-admin-stage 380px\)_minmax\(0\, .feok-admin-stage 1fr\)\]{grid-template-columns:minmax(0,380px) minmax(0,1fr)}.feok-admin-stage .lg\:grid-rows-\[auto_1fr\]{grid-template-rows:auto 1fr}.feok-admin-stage .lg\:flex-row{flex-direction:row}.feok-admin-stage .lg\:items-start{align-items:flex-start}.feok-admin-stage .lg\:gap-10{gap:2.5rem}}
@media (min-width:1280px){.feok-admin-stage .xl\:flex{display:flex}.feok-admin-stage .xl\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}}

/* Z.68 · 后台舞台本站接线层（非真源照抄，每条写明 why）
   真源 admin.css / admin-atoms.css 由 gen-feok-admin.py 加 .feok-admin-stage
   作用域；这里只补舞台令牌、与本站外壳的衔接、以及真实数据占位样式。 */

/* yunamo 工作区令牌：真源 admin.css 的 .y-* 组件用 rgb(var(--y-*))，
   而 --y-* 定义在本站 system.css 的 :root（作用域是首页舞台 / 导航层），
   后台舞台拿不到。数值逐字照抄 system.css 深色 :root，是本站那套蓝色。 */
.feok-admin-stage {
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
  --y-dot-alpha: .09;
  color-scheme: dark;
  /* 舞台挂在 .main-in .wrap 内，旧控制台是定宽卡片；门户要占满并贴齐侧栏 */
  width: 100%;
  max-width: 100%;
  margin-bottom: 28px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  color: var(--ink, #e8eefb);
  /* 真源 body{display:flex} 经 scope 变成 .feok-admin-stage{display:flex}：
     真源的 body 是「侧栏 + main」的横向壳，本站侧栏由全站壳提供，
     舞台只是内容容器。不覆盖就会把面包屑 / portal / 状态卡 / 分隔条
     横向排开压成窄条（Z.59 同款「两套 CSS 叠一坨」）。 */
  display: block !important;
  flex-direction: column !important;
  min-height: 0 !important;
  overflow: visible !important;
}
/* 真源 :root[data-theme=light] 会被 scope 成 .feok-admin-stage[data-theme=light]，
   本站强制黑夜（Z.65）不挂 light，这条只是双保险，防止外部脚本写出浅色。 */
.feok-admin-stage[data-theme="light"] {
  --bg: #080b14; --surface: #0e1423; --raised: #141d30;
  --line: #22304a; --line-strong: #324563; --ink: #e8eefb;
  --muted: #a5b2c9; --faint: #8a9ab8; --accent: #83b5ff;
  --button: #83b5ff; --button-hover: #a9cbff; --on-button: #071b39;
  --positive: #a5e9dd; --danger: #ffafb2;
  color-scheme: dark;
}

/* 面包屑：镜像 admin.html 桌机侧栏有「返回工作区」，内容区还有一层
   view-heading。这里补一条与本站壳一致的面包屑，不复制对方品牌文案。 */
.feok-admin-crumb {
  display: flex; align-items: center; gap: 8px;
  padding: 10px 0 18px; font-size: 12px; letter-spacing: .04em;
  color: var(--faint, #8a9ab8);
}
.feok-admin-crumb a { color: var(--accent, #83b5ff); text-decoration: none; }
.feok-admin-crumb a:hover { text-decoration: underline; }
.feok-admin-crumb span[aria-current] { color: var(--ink, #e8eefb); }

/* 概览三卡数字：初始是「—」，由 mountFeokAdminPortal 填真实 /api/admin/stats，
   绝不展示镜像里的演示数值（1280 / 1520 / NL12800.00）。 */
.feok-admin-stage [data-admin-metric] {
  font-variant-numeric: tabular-nums;
  min-height: 36px;
}
.feok-admin-stage [data-admin-metric="pending"] { color: var(--y-warn, #f2c14e); }

/* 状态筛选卡：照抄镜像 .domain-filters 五张卡，点击切「全部子域名」tab
   并按 status 过滤（本站 /api/admin/subdomains 返回全量，前端过滤不改后端）。 */
/* 与 Z.60 完全同款口径：撤销本站全局控件 !important，再按真源值逐项写回。
   后台舞台是独立作用域，不影响首页 .feok-stage / 导航层 / 经典控制台。 */
html body .feok-admin-stage .domain-filters button[data-no-glass] {
  display: flex !important;
  flex: 1 0 auto !important;
  align-items: center !important;
  justify-content: center !important;
  text-align: center !important;
  vertical-align: baseline !important;
  line-height: 1.4 !important;
  border: 1px solid rgb(var(--y-line) / .8) !important;
  border-radius: 12px !important;
  background: rgb(var(--y-surface)) !important;
  background-image: none !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  color: var(--ink, #e8eefb) !important;
  min-height: 44px !important;
  padding: 9px !important;
  gap: 7px !important;
  font-family: inherit;
  cursor: pointer;
}
html body .feok-admin-stage .domain-filters button[aria-pressed="true"] {
  border-color: rgb(var(--y-mint) / .6) !important;
  background: rgb(var(--y-surface-2)) !important;
}
html body .feok-admin-stage .domain-filters .y-label {
  font-size: 13px !important;
  letter-spacing: 0 !important;
  text-transform: none !important;
  color: var(--muted, #a5b2c9) !important;
  font-family: inherit !important;
}
/* Tailwind 的 .group 只是标记类，撞上本站 .group 的 10px 小写字母样式，
   把模块瓦片压成极小字；只在后台舞台内改回真源的 14px / 12px 节奏。 */
html body .feok-admin-stage .admin-grid .group {
  font-size: 14px !important;
  letter-spacing: normal !important;
  text-transform: none !important;
  font-family: inherit !important;
  color: inherit !important;
}
html body .feok-admin-stage .admin-grid .text-sm { font-size: 14px !important; }
html body .feok-admin-stage .admin-grid .text-xs { font-size: 12px !important; }
.feok-admin-stage .domain-filters .y-dot {
  width: 7px; height: 7px; border-radius: 999px; display: inline-block; flex: none;
}
.feok-admin-stage .domain-filters .bg-y-mint { background: rgb(var(--y-mint)); }
.feok-admin-stage .domain-filters .bg-y-danger { background: rgb(var(--y-danger)); }
.feok-admin-stage .domain-filters .y-dot.bg-y-warn { background: rgb(var(--y-warn)); }

/* 模块瓦片：本站没有独立后台子路由，全部指向 /admin?tab=xxx 的真实功能，
   点击后由接线触发对应 tab 并滚动到经典控制台，不摆死链。 */
.feok-admin-stage .admin-grid a { cursor: pointer; }
.feok-admin-stage .admin-grid a[data-admin-tab] { text-decoration: none; }

/* 经典控制台分隔条：门户在下、旧 12 tab 功能原样保留，明确告诉用户
   往下就是原来的完整后台，避免以为功能被删。 */
.feok-admin-classic {
  display: flex; align-items: center; gap: 12px;
  margin: 26px 0 14px; font-size: 13px; font-weight: 600;
  color: var(--muted, #a5b2c9); letter-spacing: .04em;
}
.feok-admin-classic::after {
  content: ''; flex: 1; height: 1px; background: var(--line, #22304a);
}

/* 手机：三张大数卡单列，状态卡两列沿用真源 Tailwind grid-cols-2，
   ≥1024 才展开 admin-metrics 三列 / admin-grid 多列（真源原子类已覆盖）。 */
@media (max-width: 640px) {
  .feok-admin-stage .admin-metrics { grid-template-columns: 1fr !important; }
  .feok-admin-stage .admin-grid { grid-template-columns: 1fr !important; }
  .feok-admin-stage .view-heading { flex-wrap: wrap; gap: 12px; }
  .feok-admin-stage .view-heading h1 { font-size: 26px; }
  .feok-admin-stage .domain-filters { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
  html body .feok-admin-stage .domain-filters button { min-height: 72px !important; }
}

/* ───────────── Z.103.5 · 后台搜索区尺寸锁（实机截图：巨大浅蓝放大镜） ─────────────
   glisseSkinCss 里那套 .gl-admin-search 规则自 Z.100 起就没有注入（四层纯皮肤
   已清空），搜索图标这个无 width/height 的 <svg> 于是被父容器撑成整屏宽，
   连带把 .gl-admin-panel-head / .gl-admin-panel 顶到上千像素高，实机看到
   一个巨大的蓝色放大镜圆环压在后台中间。这里在真正注入的接线层收口：
   锁死 16×16、绝对定位回搜索框左侧，并让搜索行恢复横排。只管尺寸与布局，
   不改真源配色 / 结构 / 任何业务逻辑。 */
html body .feok-admin-stage .gl-admin-panel-head {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 12px !important;
  flex-wrap: nowrap !important;
  padding: 16px 22px;
  border-bottom: 1px solid var(--line, #22304a);
}
html body .feok-admin-stage .gl-admin-search {
  position: relative;
  display: block;
  flex: 1 1 auto;
  max-width: 420px;
  min-width: 0;
  margin: 0;
}
html body .feok-admin-stage .gl-admin-search svg {
  position: absolute !important;
  left: 13px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px !important;
  height: 16px !important;
  max-width: 16px !important;
  max-height: 16px !important;
  min-width: 16px !important;
  min-height: 16px !important;
  flex: none !important;
  color: var(--faint, #8a9ab8) !important;
  pointer-events: none;
}
html body .feok-admin-stage .gl-admin-search input {
  display: block;
  width: 100% !important;
  height: 40px !important;
  min-height: 0 !important;
  padding: 0 14px 0 38px !important;
  border-radius: var(--radius, 10px) !important;
  background-color: var(--bg, #080b14) !important;
  background-image: none !important;
  border: 1px solid var(--line-strong, #324563) !important;
  color: var(--ink, #e8eefb) !important;
  font-size: 14px !important;
  box-shadow: none !important;
}
html body .feok-admin-stage .gl-admin-search input:focus {
  border-color: var(--accent, #83b5ff) !important;
  box-shadow: none !important;
  outline: none !important;
}
html body .feok-admin-stage .gl-admin-count {
  font-family: var(--geist-mono), ui-monospace, monospace;
  font-size: 12px;
  color: var(--faint, #8a9ab8);
  white-space: nowrap;
}
`;
