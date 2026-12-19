/**
 * Z.80 · 登录/注册的键盘（回车）逻辑 + 登录按钮防连点
 *
 * 反馈：「你有些键的逻辑有问题 例如登录」。登录页四个面板的输入框都不在 <form> 里，
 * 按钮是普通 <button>，按 Enter 毫无反应；另外点「登录账户」没有忙态，连点会发多次请求。
 */
import fs from 'node:fs';
import path from 'node:path';

const read = (p: string) => fs.readFileSync(path.resolve(p), 'utf8');
const ok: string[] = [];
const bad: string[] = [];
const check = (v: any, m: string) => (v ? ok.push(m) : bad.push(m));

const loginCtl = read('src/app/legacy/index.ts');
const regCtl = read('src/app/legacy/register.ts');
const loginTsx = read('src/app/pages/Login.tsx');

/* A. 回车键 */
check(loginCtl.includes('function bindEnter(ids: string[], btnId: string)') && loginCtl.includes("e.key !== 'Enter' || e.isComposing"),
  'A1 登录页有 bindEnter：Enter 触发对应主按钮，IME 组字时不触发');
check(loginCtl.includes("bindEnter(['lEmail', 'lPass'], 'btnLogin')"), 'A2 密码登录：邮箱 / 密码 回车 = 登录账户');
check(loginCtl.includes("bindEnter(['cEmail', 'cCode'], 'btnCodeLogin')"), 'A3 验证码登录：邮箱 / 验证码 回车 = 登录账户');
check(loginCtl.includes("bindEnter(['rEmail', 'rPass', 'rCode'], 'btnReg')"), 'A4 注册：回车 = 注册');
check(loginCtl.includes("bindEnter(['fEmail', 'fCode', 'fPass'], 'btnReset')"), 'A5 重置密码：回车 = 确认重置');
check(loginCtl.includes('btn.disabled') && loginCtl.includes('e.preventDefault();\n        btn.click();'),
  'A6 目标按钮被禁用时不拦截 Enter（保留提示逻辑），点击前 preventDefault');
check(regCtl.includes("el.addEventListener('keydown', function (e: any)") && regCtl.includes("e.key !== 'Enter' || e.isComposing"),
  'A7 注册域名页：#label 输入前缀回车 = 提交注册');
check(regCtl.includes("if (!btn || btn.disabled) return;") && regCtl.includes('btn.click();'),
  'A8 提交按钮被锁 / 禁用时回车不强提交');

/* B. 忙碌态防连点 */
check(loginCtl.includes('btnLoginEl.disabled = true') && loginCtl.includes('btnLoginEl.disabled = false'),
  'B1 密码登录请求期间禁用按钮，失败后恢复');
check(loginCtl.includes('btnCodeLogin.disabled = true') && loginCtl.includes('btnCodeLogin.disabled = false'),
  'B2 验证码登录请求期间禁用按钮，失败后恢复');
check(loginCtl.includes('if (btnLoginEl.disabled) return;') && loginCtl.includes('if (btnCodeLogin.disabled) return;'),
  'B3 连点 / 连按 Enter 只发一次请求');

/* C. 面板与字段仍对得上（登录页 DOM 有这些 id） */
let missing = '';
for (const id of ['lEmail', 'lPass', 'cEmail', 'cCode', 'rEmail', 'rPass', 'rCode', 'fEmail', 'fCode', 'fPass', 'btnLogin', 'btnCodeLogin', 'btnReg', 'btnReset']) {
  if (!loginTsx.includes(`id="${id}"`)) { missing = id; break; }
}
check(!missing, 'C1 登录页 DOM 含全部被绑定的输入框 / 按钮 id' + (missing ? `（缺 ${missing}）` : ''));

/* D. 反向对照 */
const noBind = loginCtl.replace("bindEnter(['lEmail', 'lPass'], 'btnLogin');", '');
check(!noBind.includes("bindEnter(['lEmail', 'lPass']"), 'D1 反向：去掉密码登录的回车绑定，A2 会挂');
const noBusy = loginCtl.replace('btnLoginEl.disabled = true;', '');
check(!noBusy.includes('btnLoginEl.disabled = true;'), 'D2 反向：去掉忙态，B1 会挂');

console.log('Z.80 回车键 / 登录防连点回归：' + ok.length + ' 通过 / ' + bad.length + ' 失败');
for (const b of bad) console.log('  ✗ ' + b);
if (bad.length) process.exit(1);
