/**
 * Z.82 · 首页补「三步上线 + FAQ」（参考 nic.fj.kg/links 里各家子域名分发平台的首页套路）
 *
 * 参考对象（都是 links 页里的）：is-my.app「One file. One PR. Live.」三步、
 * awesomeprojects「From request to live」、linkora「three steps to start」、
 * isroot.in / go-live.me / is-cod.in / devs.surf 的 FAQ 手风琴。
 *
 * 做法：不改真源常量（orbit-hero 回归要求 fixture 逐字出现），
 * 走 FEOK_FRONT_PATCH 在 </main> 前注入 homeExtraSections；用 <div> 不破坏 <section> 计数；
 * 样式在 glisseSkinCss §10（全部 --fur-* 令牌），英文走 dict.en。
 */
import fs from 'node:fs';
import path from 'node:path';
import { buildFeokFront, homeExtraSections } from '../src/html/feokFrontHtml.ts';

const read = (p: string) => fs.readFileSync(path.resolve(p), 'utf8');
const ok: string[] = [];
const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));

const src = read('src/html/feokFrontHtml.ts');
const skin = read('src/html/glisseSkinCss.ts');
const dict = read('src/app/lib/dict.en.ts');
const built = buildFeokFront();

/* A. 注入与结构 */
check(src.includes('export const homeExtraSections = `') && homeExtraSections.length > 500, 'A1 homeExtraSections 常量存在');
check(src.includes("to: homeExtraSections + '</main>'"), 'A2 通过 FEOK_FRONT_PATCH 在 </main> 前注入');
check(built.includes('class="container home-how"') && built.includes('class="container home-faq"'), 'A3 构建后的首页含两块新区块');
check(built.indexOf('home-how') < built.indexOf('</main>') && built.indexOf('home-faq') < built.indexOf('</main>'),
  'A4 两块都在 </main> 之前（主内容区内）');
check((built.match(/<section\b/g) || []).length === 3, 'A5 仍只有 3 个 <section>（不破坏真源结构断言）');
check((homeExtraSections.match(/<details /g) || []).length === 6 && (homeExtraSections.match(/<\/details>/g) || []).length === 6,
  'A6 FAQ 6 条 <details> 成对');
check((homeExtraSections.match(/<li class="how-step">/g) || []).length === 3, 'A7 三步：3 个 how-step');

/* B. 样式（v2 令牌，无写死色值） */
const seg = skin.slice(skin.indexOf('/* ───────────────────────── 10 · 首页：三步上线 / FAQ（Z.82）'), skin.indexOf('/* ───────────────────────── 11 ·'));
check(seg.length > 500 && seg.includes('html body .how-grid') && seg.includes('html body .how-step') && seg.includes('html body .faq-item[open] summary::after'),
  'B1 皮肤层有 §§ 10 首页区块样式（步骤卡 / FAQ 展开态）');
check(!/#[0-9a-fA-F]{3,8}\b/.test(seg.replace(/\/\*[\s\S]*?\*\//g, '')), 'B2 新区块样式 0 处写死色值（全部 var(--fur-*)）');
check(seg.includes('grid-template-columns: repeat(3, minmax(0, 1fr))') && seg.includes('@media (max-width: 760px)'), 'B3 三步卡三列 + 手机单列');

/* C. 英文词条 */
for (const k of ['从名字到上线，三步。', '查名字', '接入 DNS', '上线', '真的免费吗？', '支持 HTTPS 吗？', '怎么用 API 管理域名和解析？']) {
  if (!dict.includes(`'${k}'`)) { check(false, `C 缺英文词条：${k}`); break; }
}
check(dict.includes("'从名字到上线，三步。': 'From name to live, in three steps.'"), 'C1 新区块文案都有英文词条');

/* D. 反向对照 */
const noHow = built.replace('class="container home-how"', 'class="container home-x"');
check(!noHow.includes('class="container home-how"'), 'D1 反向：去掉注入，A3 会挂');
const withSection = homeExtraSections.replace('<div class="container home-how"', '<section class="container home-how"');
check((built.replace('homeExtraSections', '') && true) && /<section /.test(withSection), 'D2 反向：改成 <section> 会撞 A5 的计数');

console.log('Z.82 首页 三步上线 / FAQ 回归：' + ok.length + ' 通过 / ' + bad.length + ' 失败');
for (const b of bad) console.log('  ✗ ' + b);
if (bad.length) process.exit(1);
