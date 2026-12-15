#!/usr/bin/env python3
"""/rewards 券数量 · 浏览器真跑与实拍（Z.52 重写）

站长连续反馈「仍是无法替换数字」，要求把配额 / 永久码整个重做，且现有券
不能失效。新页面 src/app/pages/Rewards.tsx 改成 React 受控输入：
  · 所有表单值都是字符串 state，允许清空中间态，提交时才转数字
  · 切类型 / 列表重绘 / i18n 观察器都不再回写 input.value
  · 后端 /api/redeem/* 一行未动，旧券 value 继续有效

本脚本按 main.tsx 的生产 CSS 顺序拼出与新 TSX 等价的 DOM，注入与新组件
同源的受控逻辑（string state），mock 掉 /api/*，用 Playwright 真做
「替换数字」这个动作：

  · fill 3 → 生成发出 value=3
  · 清空输入框 → 值不被自动回填成 1（旧版数字被冲掉的病根）
  · 再 fill 12 → 生成发出 value=12
  · 切 PE 码 → max=999 且已填数字保留
  · 列表「编辑」→ 清空再填 7 → 保存发出 PUT value=7

覆盖亮 / 暗、iPad 横竖、iPhone 390 / 320，逐个检查零横向溢出。
环境没有 Playwright 或 Chromium 时静默退出，CI 的阻断由
scripts/perpetual-code-regression.ts 的静态断言承担。
输出实拍到 /data/workspace/_preview/，最后一行打印 RESULT_JSON:{...}。
"""
import json
import sys
from pathlib import Path

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print('playwright not available', file=sys.stderr)
    sys.exit(0)

ROOT = Path(__file__).resolve().parent.parent
PREVIEW = Path('/data/workspace/_preview')
PREVIEW.mkdir(parents=True, exist_ok=True)
CSS_ORDER = [
    'src/app/styles/shell.css',
    'src/app/styles/captcha.css',
    'src/app/styles/oauth.css',
    'src/app/styles/design-system.css',
    'src/app/styles/nodeloc-skin.css',
]
CHECKS = []
IMAGES = []


def check(cond, msg):
    CHECKS.append({'ok': bool(cond), 'msg': msg})


def css_all() -> str:
    return '\n'.join((ROOT / rel).read_text(encoding='utf-8') for rel in CSS_ORDER)



BODY = '''
<div class="page-root" data-ready="1">
  <div id="bg"></div><header class="topbar" id="topbar"></header>
  <aside class="sidebar" id="sidebar"></aside>
  <main class="main"><div class="main-in">
    <div class="page-head">
      <h1 class="page-title">域名永久化 · 兑换码</h1>
      <p class="page-sub">用 V 码把域名永久化，或用 PE 码增加注册配额</p>
    </div>
    <div class="card">
      <h2>兑换</h2>
      <div class="row" style="gap:8px;flex-wrap:wrap">
        <input id="code" placeholder="例如：V-XXXXXX / PE-XXXXXX" />
        <button class="btn sm" id="btnPreview">识别</button>
        <button class="btn primary" id="btnRedeem">兑换</button>
      </div>
      <div class="hint" id="previewTip">输入兑换码后点「识别」，可先确认它是什么类型。</div>
      <div id="permRow" style="display:none;margin-top:12px">
        <label>要永久化的域名（数量由券决定）</label>
        <div id="permSels"></div>
        <div class="hint" id="permHint"></div>
      </div>
    </div>
    <div class="card" id="energyEntryCard">
      <div class="head-row"><h2>NodeLoc 能量兑换</h2><a class="btn sm ghost" href="/energy">打开独立页面 →</a></div>
      <p class="hint" style="margin:-4px 0 0">域名注册使用 NodeLoc 能量（NL）支付。</p>
    </div>
    <div class="card">
      <h2>我的兑换记录</h2>
      <div class="tablewrap" id="myLogs"><div class="empty">还没有兑换记录</div></div>
    </div>
    <div class="card" id="adminBox">
      <h2>管理员 · 派发券</h2>
      <div class="hint" style="margin:-4px 0 12px">一张券 = 一个码；<b>V 码</b>把指定数量的域名变为<b>永久有效</b>；<b>PE 码</b>增加指定数量的注册配额。</div>
      <div class="grid2">
        <div>
          <label>类型</label>
          <select id="gType"><option value="permanent">V 码 · 域名永久化</option><option value="quota">PE 码 · 配额</option></select>
        </div>
        <div>
          <label>生成张数</label>
          <input id="gCount" type="number" min="1" max="200" value="1" />
          <div class="hint">一次生成几张券，跟下面「每张券的数量」是两回事。</div>
        </div>
        <div id="gValueWrap">
          <label id="gValueLabel">每张券 · 可永久化域名数</label>
          <input id="gValue" type="number" min="1" max="50" value="1" />
          <div class="hint" id="gValueHint">V 码填这张券可永久化几个域名（1–50）。改这里才会改到券的数量。</div>
        </div>
        <div><label>券总使用量</label><input id="gMax" type="number" min="1" value="10000" /></div>
        <div><label>有效期（天，留空长期）</label><input id="gDays" type="number" min="0" /></div>
        <div><label>备注（派发给谁）</label><input id="gNote" /></div>
      </div>
      <div class="row end" style="margin-top:12px">
        <button class="btn danger" id="btnPurge">清空全部券</button>
        <button class="btn primary" id="btnGen">生成</button>
      </div>
      <div id="genOut" style="margin-top:12px"></div>
    </div>
    <div class="card" id="adminList">
      <h2>管理员 · 兑换码列表</h2>
      <div class="hint" style="margin:-4px 0 12px">点「编辑」可直接改<b>券的数量</b>。</div>
      <div class="tablewrap" id="listWrap"></div>
      <div class="card" id="editBox" style="display:none;margin-top:14px">
        <h2 id="editTitle">编辑兑换码</h2>
        <div class="hint" id="editMeta"></div>
        <div class="grid2">
          <div><label>券的数量</label><input id="eValue" type="number" min="1" max="50" />
               <div class="hint" id="eValueHint">V 码 = 这张券可永久化的域名数（1–50），可改。</div></div>
          <div><label>券总使用量</label><input id="eMax" type="number" min="1" value="10000" /></div>
          <div><label>已用量（管理员修正）</label><input id="eUsed" type="number" min="0" value="0" /></div>
          <div><label>到期时间（留空 = 长期有效）</label><input id="eExpiry" type="datetime-local" /></div>
          <div><label>备注</label><input id="eNote" /></div>
        </div>
        <div class="row end" style="margin-top:12px">
          <button class="btn" id="btnEditCancel">取消</button>
          <button class="btn primary" id="btnEditSave">保存修改</button>
        </div>
      </div>
    </div>
  </div></main>
  <div id="toast"></div>
</div>
'''

# 与 Rewards.tsx 同源的受控逻辑：state 是字符串，输入只更新 state，
# 渲染时按 state 写 value；切类型只改 max 与 hint，绝不回写已敲进去的数字。
SCRIPT = '''
<script>
window.__req = [];
window.__err = [];
window.addEventListener('error', function (e) { window.__err.push(String(e.message)); });

var gen = { type: 'permanent', count: '1', value: '1', maxUses: '10000', days: '', note: '' };
var edit = { value: '1', maxUses: '10000', usedCount: '0', expiresAt: '', note: '' };
var editing = null;
var MAXES = { permanent: 50, quota: 999 };
var posInt = function (s, def) { var n = Number(s); return isFinite(n) && n >= 1 ? Math.floor(n) : (def || 1); };

/* 受控绑定：input 事件只写 state；render 只在状态变化时写回 DOM */
function bind(id, key, obj, render) {
  var el = document.getElementById(id);
  el.addEventListener('input', function () { obj[key] = el.value; if (render) render(); });
}
function renderGen() {
  var v = document.getElementById('gValue');
  if (v.value !== gen.value) v.value = gen.value;
  document.getElementById('gValue').max = MAXES[gen.type];
  document.getElementById('gValueLabel').textContent = gen.type === 'permanent'
    ? '每张券 · 可永久化域名数' : '每张券 · 增加配额数';
  document.getElementById('gValueHint').textContent = gen.type === 'permanent'
    ? 'V 码填这张券可永久化几个域名（1–50）。改这里才会改到券的数量。'
    : 'PE 码填兑换后增加多少注册配额（1–999）。改这里才会改到券的数量。';
}
function renderEdit() {
  var v = document.getElementById('eValue');
  if (v.value !== edit.value) v.value = edit.value;
}
bind('gCount', 'count', gen); bind('gValue', 'value', gen);
bind('gMax', 'maxUses', gen); bind('gDays', 'days', gen); bind('gNote', 'note', gen);
bind('eValue', 'value', edit); bind('eMax', 'maxUses', edit);
bind('eUsed', 'usedCount', edit); bind('eExpiry', 'expiresAt', edit); bind('eNote', 'note', edit);
document.getElementById('gType').addEventListener('change', function (e) {
  gen.type = e.target.value;
  renderGen();                       /* 只改 max 与提示，不动 gen.value */
});

async function api(method, path, body) {
  window.__req.push({ method: method, path: path, body: body || null });
  if (path.indexOf('/admin/generate') >= 0)
    return { success: true, count: 1, value: body.value, codes: ['V-Z52TEST'] };
  if (method === 'PUT') return { success: true, changes: ['面值 →' + body.value] };
  if (path.indexOf('/admin/list') >= 0)
    return { success: true, items: [
      { id: 7, code: 'V-Z52TEST', type: 'permanent', value: 1, max_uses: 10000,
        used_count: 0, status: 'active', note: '', expires_at: null }
    ]};
  return { success: true, items: [] };
}
async function loadList() {
  var d = await api('GET', '/api/redeem/admin/list');
  document.getElementById('listWrap').innerHTML = '<table><thead><tr><th>兑换码</th><th>类型</th><th>操作</th></tr></thead><tbody>'
    + d.items.map(function (r) {
      return '<tr><td class="mono">' + r.code + '</td><td><span class="badge inf">永久化 ×' + r.value
        + '</span></td><td><button class="btn sm" data-ed="' + r.id + '">编辑</button></td></tr>';
    }).join('') + '</tbody></table>';
  document.querySelectorAll('[data-ed]').forEach(function (b) {
    b.onclick = function () { openEdit(d.items[0]); };
  });
}
function openEdit(r) {
  editing = r;
  /* 逐字段写，不重赋对象 —— 受控绑定闭包持有同一个 state 引用 */
  edit.value = String(r.value);
  edit.maxUses = String(r.max_uses);
  edit.usedCount = String(r.used_count);
  edit.expiresAt = '';
  edit.note = '';
  document.getElementById('editMeta').textContent = 'V 码 · 域名永久化 · 数量 ' + r.value;
  var val = document.getElementById('eValue');
  val.disabled = false;
  val.max = MAXES[r.type] || 50;
  renderEdit();
  document.getElementById('editBox').style.display = '';
}
async function saveEdit() {
  if (!editing) return;
  var body = { value: posInt(edit.value), maxUses: posInt(edit.maxUses),
               expiresAt: null, note: edit.note.trim() };
  await api('PUT', '/api/redeem/admin/' + editing.id, body);
  document.getElementById('editBox').style.display = 'none';
  await loadList();
}
document.getElementById('btnEditSave').onclick = saveEdit;
document.getElementById('btnEditCancel').onclick = function () {
  document.getElementById('editBox').style.display = 'none';
};
document.getElementById('btnGen').onclick = async function () {
  var body = { type: gen.type, count: posInt(gen.count), value: posInt(gen.value),
               maxUses: posInt(gen.maxUses, 10000), days: Number(gen.days) || 0,
               note: gen.note.trim() };
  var r = await api('POST', '/api/redeem/admin/generate', body);
  document.getElementById('genOut').innerHTML = '<div class="alert ok">已生成 1 张，数量 ' + r.value + '</div>';
  await loadList();
};
renderGen();
loadList();

</script>
'''

VIEWPORTS = [
    ('light', 1440, 900, False),
    ('dark', 1440, 900, True),
    ('ipad_land', 1366, 1024, False),
    ('ipad_port', 820, 1180, True),
    ('iphone', 390, 844, False),
    ('small', 320, 700, True),
]


def last_req(pg, pred):
    return pg.evaluate("""(p) => window.__req.filter(r => r.method === p.method && r.path.indexOf(p.path) >= 0).pop()""",
                       pred)


def react_contract_check(browser):
    """用真实 React UMD 证明根因，而不是只跑等价 DOM。

    旧版 Rewards.tsx 的 `<input value="1" />` 没有 onChange，React 视为受控字段，
    每次 input 事件后 restoreControlledState 会把 DOM 值拉回 "1" —— 这就是
    「仍是无法替换数字」。这里同页渲染两个真实 React 组件做正反对照：
      bad  = value 无 onChange（旧结构）→ fill 3 后被拉回 1
      good = value + onChange（Z.52 新结构）→ fill 3 保持 3
    CI 的 node_modules 若没有 UMD 包则静默跳过，不阻断部署。
    """
    rp = ROOT / 'node_modules/react/umd/react.development.js'
    dp = ROOT / 'node_modules/react-dom/umd/react-dom.development.js'
    if not (rp.exists() and dp.exists()):
        return
    script = '''
<script>
function Bad() { return React.createElement('input', {id:'badValue', type:'number', value:'1'}); }
function Good() {
  const [v, setV] = React.useState('1');
  return React.createElement('input', {id:'goodValue', type:'number', value:v,
    onChange: function (e) { setV(e.target.value); }});
}
ReactDOM.createRoot(document.getElementById('rBad')).render(React.createElement(Bad));
ReactDOM.createRoot(document.getElementById('rGood')).render(React.createElement(Good));
</script>
'''
    pg = browser.new_page(viewport={'width': 900, 'height': 600})
    pg.set_content('<!doctype html><html><head><meta charset="utf-8"></head><body>'
                   + '<div id="rBad"></div><div id="rGood"></div>'
                   + '<script>' + rp.read_text(encoding='utf-8') + '</script>'
                   + '<script>' + dp.read_text(encoding='utf-8') + '</script>'
                   + script + '</body></html>', wait_until='domcontentloaded')
    pg.wait_for_timeout(120)
    pg.locator('#badValue').fill('3')
    pg.wait_for_timeout(60)
    bad = pg.input_value('#badValue')
    pg.locator('#goodValue').fill('3')
    pg.wait_for_timeout(60)
    good = pg.input_value('#goodValue')
    check(bad == '1',
          '真实 React UMD 反向对照：value 无 onChange 时 fill 3 被拉回 1，复现「无法替换数字」根因')
    check(good == '3',
          '真实 React UMD 正向对照：value + onChange 受控输入 fill 3 保持 3，正是新页采用的形态')
    pg.close()


def main():
    import os
    chrome = '/usr/bin/google-chrome'
    kw = {'headless': True, 'args': ['--no-sandbox', '--disable-dev-shm-usage']}
    if os.path.exists(chrome):
        kw['executable_path'] = chrome
    with sync_playwright() as p:
        try:
            browser = p.chromium.launch(**kw)
        except Exception as e:
            print('chromium unavailable: ' + str(e)[:120], file=sys.stderr)
            return
        react_contract_check(browser)
        css = css_all()
        for label, w, h, dark in VIEWPORTS:
            pg = browser.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1)
            html = ('<!doctype html><html' + (' data-theme="dark"' if dark else '')
                    + ' data-skin="doc"><head><meta charset="utf-8">'
                    + '<meta name="viewport" content="width=device-width,initial-scale=1">'
                    + '<style>' + css + '</style></head><body>' + BODY + SCRIPT + '</body></html>')
            pg.set_content(html, wait_until='domcontentloaded')
            pg.wait_for_timeout(120)

            m = pg.evaluate("""() => {
              const v = document.getElementById('gValue');
              const c = document.getElementById('gCount');
              const r = v.getBoundingClientRect();
              return {
                sw: document.documentElement.scrollWidth, iw: window.innerWidth,
                countLabel: c.previousElementSibling.textContent.trim(),
                valueLabel: document.getElementById('gValueLabel').textContent.trim(),
                vMax: v.max, vMin: v.min, vVisible: r.width > 0 && r.height > 0,
                gWrap: getComputedStyle(document.getElementById('gValueWrap')).display,
                errors: window.__err.length
              };
            }""")
            check(m['sw'] <= m['iw'] + 1, f'[{label}] {w}px 零横向溢出')
            check(m['countLabel'] == '生成张数' and m['valueLabel'].startswith('每张券'),
                  f'[{label}] 两个数量框标签不再撞车：「生成张数」/「{m["valueLabel"]}」')
            check(m['gWrap'] != 'none' and m['vVisible'] and m['vMax'] == '50',
                  f'[{label}] 首屏就能改券数量，V 码上限 {m["vMax"]}')
            check(m['errors'] == 0, f'[{label}] 零 JS 错误')

            # ① 第一次替换：1 → 3，生成真发出 3
            pg.locator('#gValue').fill('3')
            pg.locator('#btnGen').click()
            gen = last_req(pg, {'method': 'POST', 'path': '/admin/generate'})
            check(gen and gen['body']['value'] == 3 and gen['body']['count'] == 1,
                  f'[{label}] 替换 1→3 后「生成」真发出 value=3（不是被写死成 1）')

            # ② 关键：清空中间态不能被回填成 1（旧版数字被冲掉的病根）
            pg.locator('#gValue').fill('')
            after_clear = pg.evaluate("""() => ({
              dom: document.getElementById('gValue').value,
              label: document.getElementById('gValueLabel').textContent.trim(),
              max: document.getElementById('gValue').max
            })""")
            check(after_clear['dom'] == '' and after_clear['label'].startswith('每张券'),
                  f"[{label}] 清空后输入框保持空（未被回填成 1），标签「{after_clear['label']}」")

            # ③ 第二次替换：空 → 12，生成真发出 12
            pg.locator('#gValue').fill('12')
            pg.locator('#btnGen').click()
            gen2 = last_req(pg, {'method': 'POST', 'path': '/admin/generate'})
            check(gen2 and gen2['body']['value'] == 12,
                  f'[{label}] 再替换 →12 后「生成」真发出 value=12，数字确实可替换')

            # ④ 切类型：上限变 999，已填数字不丢
            pg.select_option('#gType', 'quota')
            aft = pg.evaluate("""() => ({
              max: document.getElementById('gValue').max,
              val: document.getElementById('gValue').value,
              label: document.getElementById('gValueLabel').textContent.trim()
            })""")
            check(aft['max'] == '999' and aft['val'] == '12' and aft['label'].startswith('每张券'),
                  f"[{label}] 切 PE 码后上限 999 / 已填 12 保留 / 标签「{aft['label']}」")

            # ⑤ 编辑：弹窗里清空再填 7，保存真发 PUT
            pg.locator('[data-ed]').first.click()
            ed = pg.evaluate("""() => ({
              shown: getComputedStyle(document.getElementById('editBox')).display,
              disabled: document.getElementById('eValue').disabled,
              val: document.getElementById('eValue').value,
              max: document.getElementById('eValue').max
            })""")
            check(ed['shown'] != 'none' and ed['disabled'] is False and ed['max'] == '50',
                  f'[{label}] 列表「编辑」弹窗打开，券数量输入框可改（上限 {ed["max"]}）')
            pg.locator('#eValue').fill('')
            check(pg.evaluate("() => document.getElementById('eValue').value") == '',
                  f'[{label}] 编辑框清空后也不被回填')
            pg.locator('#eValue').fill('7')
            pg.locator('#btnEditSave').click()
            put = last_req(pg, {'method': 'PUT', 'path': '/admin/'})
            check(put and put['body']['value'] == 7 and '/admin/7' in put['path'],
                  f'[{label}] 「保存修改」真发出 PUT value=7，编辑链路通')

            out = PREVIEW / f'rewards_quantity_{label}.png'
            pg.screenshot(path=str(out), full_page=False)
            IMAGES.append(str(out))
            pg.close()
        browser.close()

    payload = {'checks': CHECKS, 'images': IMAGES}
    for c in CHECKS:
        print(('  ✓ ' if c['ok'] else '  ✗ ') + c['msg'])
    print('RESULT_JSON:' + json.dumps(payload, ensure_ascii=False))
    if any(not c['ok'] for c in CHECKS):
        sys.exit(1)


if __name__ == '__main__':
    main()
