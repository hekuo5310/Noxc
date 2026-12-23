/**
 * Z.108 · 「哪里是 logo 了」——开通表单 Logo 入口专项回归
 *
 * 站长实机截图：/ads 开通表单只有标题 / 文案 / 支付按钮，没有 Logo 上传控件，
 * 点提交才报「请上传 Logo」。修复口径：
 *   · 表单第一行改成显眼的 Logo 上传区（预览框 + 选择图片 + 地址输入 + 必填标记）
 *   · 没 Logo 时按钮禁用并就地提示，不等服务端报红字
 *   · 高特异性 CSS 收口，任何皮肤层都不能把 ads-wide 三行隐藏
 *   · R2 未绑定时明确引导到「粘贴图片地址」兜底
 * 浏览器级真跑在 scripts/ads-logo-form-render.py（含低特异性 display:none 反向压测）。
 */
import fs from 'node:fs';
import { safeLogo, parseDraft } from '../src/lib/ads.js';

const read = (p: string) => fs.readFileSync(p, 'utf8');
const ok: string[] = [];
const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));

const page = read('src/app/pages/Ads.tsx');
const css = read('src/html/adsCss.ts');
const main = read('src/app/main.tsx');
const route = read('src/routes/ads.ts');
const ci = read('.github/workflows/deploy.yml');

/* ── A. 表单结构：Logo 必须是第一行且显眼 ── */
check(/className="ads-field ads-wide ads-logo-field"/.test(page) &&
  page.indexOf('ads-logo-field') < page.indexOf('② 广告标题'),
  'A1 表单第一行就是 Logo 上传区，排在标题之前');
check(/id="adLogoFile"/.test(page) && /type="file"/.test(page) &&
  /htmlFor="adLogoFile"/.test(page) && /className="ads-btn ads-file-label"/.test(page),
  'A2 真 file input + 可点的「选择图片…」按钮');
check(/className="ads-logo-preview"/.test(page) && /alt="Logo 预览"/.test(page),
  'A3 有可见的 Logo 预览框，不再是抽象的一行文字');
check(/className="ads-req"/.test(page) && /必填/.test(page),
  'A4 明确标「必填」');
check(/ads-logo-url/.test(page) && /或粘贴 Logo 图片地址/.test(page),
  'A5 保留「粘贴图片地址」兜底入口（R2 未绑定时可用）');
check(/② 广告标题/.test(page) && /③ 文案/.test(page) && /④ 跳转链接/.test(page),
  'A6 四个字段有序号，顺序不会看错');

/* ── B. 前端预校验：不再提交后才报红字 ── */
check(/disabled=\{busy \|\| !String\(form\.logoUrl \|\| ''\)\.trim\(\)\}/.test(page),
  'B1 没有 Logo 时支付按钮禁用');
check(/请先上传 Logo 或粘贴图片地址/.test(page) &&
  /title=\{!form\.logoUrl \? '请先上传 Logo 或粘贴图片地址' : ''\}/.test(page),
  'B2 禁用时说明原因，不再让人猜');
check(/还没有 Logo：选一张图片或粘贴地址后才能开通/.test(page),
  'B3 就地提示，不等提交后的服务端红字');
check(/if \(!String\(form\.logoUrl \|\| ''\)\.trim\(\)\) \{[\s\S]{0,200}请先选择图片上传/.test(page),
  'B4 submit 里再做一次前端兜底并聚焦上传区');
check(/setLogoMsg\('Logo 已上传 ✓'\)/.test(page) && /<img src=\{form\.logoUrl\} alt="Logo 预览" \/>/.test(page),
  'B5 上传成功就地反馈 + 预览刷新');
check(/可在下方粘贴图片地址|或直接在下方粘贴图片地址/.test(page),
  'B6 上传失败 / R2 未绑定时明确引导到地址输入');

/* ── C. 样式收口：不被任何层吃掉 ── */
check(/html body \.ads-page \.ads-form \.ads-field\.ads-logo-field\{display:flex/.test(css) &&
  /html body \.ads-page \.ads-form \.ads-field\.ads-wide\{display:flex;grid-column:1\/-1\}/.test(css),
  'C1 高特异性收口钉死 display 与整行跨度');
check(/\.ads-page \.ads-logo-preview\{width:64px;height:64px/.test(css) &&
  /\.ads-page \.ads-file\{position:absolute;width:1px;height:1px;opacity:0/.test(css),
  'C2 预览框尺寸与 file input 视觉隐藏（不 display:none，保证 label 可触发）');
check(/@media \(max-width:640px\)/.test(css) && /ads-logo-preview\{width:54px/.test(css),
  'C3 手机 390 预览框缩小不越屏');
check(main.includes("adsStyle.id = 'noxc-ads-css'") && main.indexOf('adsStyle.textContent = adsCss') >
  main.indexOf('feokSkin.textContent = feokSkinCss'),
  'C4 adsCss 在所有真源/皮肤注入层之后加载，不会被覆盖');
check(ci.includes('ads-logo-form-render.py') && ci.includes('ads-logo-form-regression.ts'),
  'C5 CI 真跑 Chromium 实拍 + 静态回归');

/* ── D. 服务端契约不变 ── */
check(/POST \/api\/ads\/logo/.test(route) && /LOGO_KEY_RE/.test(route) && /magicOk/.test(route),
  'D1 上传接口与魔数校验仍在');
check(parseDraft({ title: 't', copy: 'c' }).ok === false &&
  /Logo/.test(parseDraft({ title: 't', copy: 'c' }).ok === false
    ? (parseDraft({ title: 't', copy: 'c' }) as any).message : ''),
  'D2 服务端仍要求 Logo（前后端口径一致）');
check(parseDraft({ logoUrl: '/api/ads/logo/ad-1-a.png', title: 't', copy: 'c' }).ok === true,
  'D3 上传后自动填入的地址能通过校验');
check(safeLogo('https://x/a.svg') === '' && safeLogo('https://x/a.png') !== '',
  'D4 仍拒 SVG、放行真实图片地址');

/* ── E. 反向对照 ── */
const brokenFirst = page.replace('className="ads-field ads-wide ads-logo-field"', 'className="ads-field"');
check(brokenFirst !== page && !/className="ads-field ads-wide ads-logo-field"/.test(brokenFirst),
  'E1 反向：撤掉 Logo 区独立类会被 A1 抓到');
const brokenDisable = page.replace("disabled={busy || !String(form.logoUrl || '').trim()}", 'disabled={busy}');
check(brokenDisable !== page && !/disabled=\{busy \|\| !String\(form\.logoUrl/.test(brokenDisable),
  'E2 反向：去掉前端预校验会被 B1 抓到');
const brokenCss = css.replace('html body .ads-page .ads-form .ads-field.ads-wide{display:flex;grid-column:1/-1}', '');
check(brokenCss !== css && !/html body \.ads-page \.ads-form \.ads-field\.ads-wide\{display:flex/.test(brokenCss),
  'E3 反向：撤掉高特异性收口会被 C1 抓到');
const brokenUpload = page.replace("setLogoMsg((d.message || '上传失败') + '，可在下方粘贴图片地址');", '');
check(brokenUpload !== page && !/可在下方粘贴图片地址/.test(brokenUpload),
  'E4 反向：撤掉 R2 降级引导会被 B6 抓到');

for (const m of bad) console.log('  ✗ ' + m);
console.log(`Z.108 Logo 上传表单回归：${ok.length} 通过，${bad.length} 失败`);
if (bad.length) process.exit(1);
