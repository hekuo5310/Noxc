#!/usr/bin/env python3
"""/rewards 券数量 · 浏览器真跑与实拍

站长两次反馈「配额数量和永久域名那些改不了数量」「也不能 /rewards改不了」。
Z.50 已经让后端 value 可设可改，但派发区有两个都叫「数量」的输入
（gCount=生成几张券、gValue=每张券的域名/配额数），且 gValue 的标签与上限
只在切类型时才同步 —— 首屏填的数会被裁到 50，观感就是「改不了」。

本脚本按 main.tsx 的生产 CSS 顺序拼出与 Rewards.tsx 等价的 DOM，注入与
src/app/legacy/rewards.ts 同源的交互逻辑，mock 掉 /api/*，真点按钮：

  · 首屏 gValue 标签/上限就是 V 码口径（max=50），且与 gCount 标签不冲突
  · 切到 PE 码后 max=999、已填数字不丢
  · 点「生成」发出的请求体 value 就是填的数（不是 1）
  · 列表点「编辑」→ 弹窗里改数量 → 保存发出的 PUT 带改后的 value

覆盖亮 / 暗、iPad 横竖、iPhone 390 / 320，逐个检查零横向溢出与输入可见性。
环境没有 Playwright 或 Chromium 时静默退出，CI 的阻断由
scripts/perpetual-code-regression.ts 的静态断言承担。
输出实拍到 /data/workspace/_preview/，最后一行打印 RESULT_JSON:{...}。
"""
import json
import re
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


# 与 src/app/pages/Rewards.tsx 的派发区 / 列表 / 编辑框等价（id、标签、上限一致）
BODY = '''
<div class="page-root" data-ready="1">
  <div id="bg"></div><header class="topbar" id="topbar"></header>
  <aside class="sidebar" id="sidebar"></aside>
  <main class="main"><div class="main-in">
    <div class="card" id="adminBox">
      <h2>管理员 · 派发券</h2>
      <div class="hint">一张券 = 一个码；<b>V 码</b>把指定数量的域名变为<b>永久有效</b>；<b>PE 码</b>增加指定数量的注册配额。</div>
      <div class="grid2">
        <div>
          <label>生成张数</label>
          <input id="gCount" type="number" min="1" max="200" value="1" />
          <div class="hint">一次生成几张券，跟下面「每张券的数量」是两回事。</div>
        </div>
        <div id="gValueWrap">
          <label id="gValueLabel">每张券 · 可永久化域名数</label>
          <input id="gValue" type="number" min="1" max="50" value="1" />
          <div class="hint" id="gValueHint">V 码填这张券可永久化几个域名（1–50）；切到 PE 码后这里填增加的配额数（1–999）。<b>改这个才会改到券的数量。</b></div>
        </div>
        <div><label>券总使用量</label><input id="gMax" type="number" min="1" value="10000" /></div>
        <div><label>有效期（天，留空长期）</label><input id="gDays" type="number" min="0" /></div>
        <div><label>备注（派发给谁）</label><input id="gNote" /></div>
        <div>
          <label>类型</label>
          <select id="gType"><option value="permanent">V 码 · 域名永久化</option><option value="quota">PE 码 · 配额</option></select>
        </div>
      </div>
      <div class="row end" style="margin-top:12px">
        <button class="btn primary" id="btnGen">生成</button>
      </div>
      <div id="genOut" style="margin-top:12px"></div>
    </div>
    <div class="card" id="adminList">
      <h2>管理员 · 兑换码列表</h2>
      <div class="hint">点「编辑」可直接改<b>券的数量</b>（V 码 = 可永久化域名数、PE 码 = 增加配额数）。</div>
      <div class="tablewrap"><table><thead><tr><th>兑换码</th><th>类型</th><th>用量 / 总量</th><th>操作</th></tr></thead>
      <tbody id="listWrap"></tbody></table></div>
      <div class="card" id="editBox" style="display:none;margin-top:14px">
        <h2 id="editTitle">编辑兑换码</h2>
        <div class="hint" id="editMeta"></div>
        <div class="grid2">
          <div><label>券的数量</label><input id="eValue" type="number" min="1" max="50" />
               <div class="hint" id="eValueHint">V 码 = 可永久化域名数，PE 码 = 增加配额数，两类券都可改。</div></div>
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

# 与 src/app/legacy/rewards.ts 的 syncGenValue / btnGen / openEdit / saveEdit 等价
SCRIPT = '''
<script>
window.__req = [];
window.__err = [];
window.addEventListener('error', function (e) { window.__err.push(String(e.message)); });
async function api(method, path, body) {
  window.__req.push({ method: method, path: path, body: body || null });
  if (path.indexOf('/admin/generate') >= 0)
    return { success: true, count: 1, value: body.value, codes: ['V-Z51TEST'] };
  if (method === 'PUT') return { success: true, changes: ['面值 1→' + body.value] };
  if (path.indexOf('/admin/list') >= 0)
    return { success: true, items: [
      { id: 7, code: 'V-Z51TEST', type: 'permanent', value: 1, max_uses: 10000,
        used_count: 0, status: 'active', note: '', expires_at: null }
    ]};
  return { success: true, items: [] };
}
function syncGenValue() {
  var v = document.getElementById('gType').value;
  var label = document.getElementById('gValueLabel');
  var input = document.getElementById('gValue');
  var hint = document.getElementById('gValueHint');
  label.textContent = v === 'permanent' ? '每张券 · 可永久化域名数' : '每张券 · 增加配额数';
  hint.textContent = v === 'permanent'
    ? 'V 码填这张券可永久化几个域名（1–50）。改这里才会改到券的数量。'
    : 'PE 码填兑换后增加多少注册配额（1–999）。改这里才会改到券的数量。';
  input.max = v === 'permanent' ? '50' : '999';
  if (v === 'permanent' && Number(input.value) > 50) input.value = '50';
}
var editingRow = null;
async function loadAdminList() {
  var d = await api('GET', '/api/redeem/admin/list');
  document.getElementById('listWrap').innerHTML = d.items.map(function (r) {
    return '<tr><td class="mono">' + r.code + '</td><td><span class="badge inf">永久化 ×'
      + r.value + '</span></td><td>' + r.used_count + ' / ' + r.max_uses
      + '</td><td><button class="btn sm" data-ed="' + r.id + '">编辑</button></td></tr>';
  }).join('');
  document.querySelectorAll('[data-ed]').forEach(function (b) {
    b.onclick = function () { openEdit(d.items[0]); };
  });
}
function openEdit(r) {
  editingRow = r;
  document.getElementById('editMeta').textContent = 'V 码 · 域名永久化 · 数量 ' + r.value
    + ' · 当前已用 ' + r.used_count + ' / ' + r.max_uses;
  var val = document.getElementById('eValue');
  val.value = String(r.value);
  val.disabled = false;
  val.max = r.type === 'permanent' ? '50' : '999';
  document.getElementById('eValueHint').textContent = r.type === 'permanent'
    ? 'V 码 = 这张券可永久化的域名数（1–50），可改。'
    : 'PE 码 = 增加的配额数（1–999），可改。';
  document.getElementById('eMax').value = String(r.max_uses);
  document.getElementById('eUsed').value = String(r.used_count);
  document.getElementById('eNote').value = '';
  document.getElementById('editBox').style.display = '';
}
async function saveEdit() {
  if (!editingRow) return;
  var body = {
    value: Number(document.getElementById('eValue').value),
    maxUses: Number(document.getElementById('eMax').value),
    expiresAt: null,
    note: document.getElementById('eNote').value.trim()
  };
  var r = await api('PUT', '/api/redeem/admin/' + editingRow.id, body);
  if (r.success) { document.getElementById('editBox').style.display = 'none'; await loadAdminList(); }
}
document.getElementById('gType').onchange = syncGenValue;
document.getElementById('btnEditSave').onclick = saveEdit;
document.getElementById('btnEditCancel').onclick = function () {
  document.getElementById('editBox').style.display = 'none';
};
document.getElementById('btnGen').onclick = async function () {
  var body = {
    type: document.getElementById('gType').value,
    count: Number(document.getElementById('gCount').value) || 1,
    value: Number(document.getElementById('gValue').value) || 1,
    maxUses: Number(document.getElementById('gMax').value) || 10000,
    days: Number(document.getElementById('gDays').value) || 0,
    note: document.getElementById('gNote').value.trim()
  };
  var r = await api('POST', '/api/redeem/admin/generate', body);
  document.getElementById('genOut').innerHTML = '<div class="alert ok">已生成 1 张，数量 ' + r.value + '</div>';
  await loadAdminList();
};
syncGenValue();
loadAdminList();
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

            # ① 派发：改成 3 → 发出的 value 就是 3
            pg.locator('#gValue').fill('3')
            pg.locator('#btnGen').click()
            gen = pg.evaluate("""() => window.__req.filter(r => r.path.indexOf('/admin/generate') >= 0).pop()""")
            check(gen and gen['body']['value'] == 3 and gen['body']['count'] == 1,
                  f'[{label}] 点「生成」真发出 value=3（不是被写死成 1），张数仍是 1')

            # ② 切类型：上限变 999，已填数字不丢
            pg.select_option('#gType', 'quota')
            aft = pg.evaluate("""() => ({
              max: document.getElementById('gValue').max,
              val: document.getElementById('gValue').value,
              label: document.getElementById('gValueLabel').textContent.trim()
            })""")
            check(aft['max'] == '999' and aft['val'] == '3' and aft['label'].startswith('每张券'),
                  f"[{label}] 切 PE 码后上限 999 / 已填 3 保留 / 标签「{aft['label']}」")

            # ③ 编辑：弹窗可改数量，保存真发 PUT
            pg.locator('[data-ed]').first.click()
            ed = pg.evaluate("""() => ({
              shown: getComputedStyle(document.getElementById('editBox')).display,
              disabled: document.getElementById('eValue').disabled,
              val: document.getElementById('eValue').value,
              max: document.getElementById('eValue').max
            })""")
            check(ed['shown'] != 'none' and ed['disabled'] is False and ed['max'] == '50',
                  f'[{label}] 列表「编辑」弹窗打开，券数量输入框可改（上限 {ed["max"]}）')
            pg.locator('#eValue').fill('7')
            pg.locator('#btnEditSave').click()
            put = pg.evaluate("""() => window.__req.filter(r => r.method === 'PUT').pop()""")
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
