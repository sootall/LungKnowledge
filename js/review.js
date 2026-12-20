/* review.js — 專家審查模式。
 * 開啟方式：頁首「審查模式」按鈕，或網址加 ?review=1（?review=0 關閉）。
 * 審查意見存在 localStorage，可匯出 JSON。 */
(function (root) {
  'use strict';
  var CAP = root.CAP = root.CAP || {};
  var MODE_KEY = 'cap-care-review-mode';
  var memMode = null;

  function cfg() { return CAP.content.config(); }
  function lsGet(k) { try { return root.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { root.localStorage.setItem(k, v); return true; } catch (e) { return false; } }

  (function initFromUrl() {
    var p = new URLSearchParams(root.location.search).get('review');
    if (p === '1' || p === '0') { memMode = p === '1'; lsSet(MODE_KEY, p); }
  })();

  var notesStore = null;
  function store() {
    if (!notesStore) notesStore = CAP.storage.createStore(cfg().reviewKey);
    return notesStore;
  }
  function loadNotes() {
    var d = store().load();
    if (!d || typeof d !== 'object') d = { version: 1, reviewer: '', notes: {} };
    d.notes = d.notes || {};
    return d;
  }

  var review = {
    enabled: function () { return false; }, // 審查模式已移除
    setEnabled: function (on) { memMode = !!on; lsSet(MODE_KEY, on ? '1' : '0'); },
    notes: loadNotes,
    setNote: function (id, patch) {
      var d = loadNotes();
      var cur = d.notes[id] || {};
      Object.keys(patch).forEach(function (k) { cur[k] = patch[k]; });
      cur.updatedAt = new Date().toISOString();
      if (!cur.note && !cur.decision) delete d.notes[id]; else d.notes[id] = cur;
      store().save(d);
    },
    setReviewer: function (name) { var d = loadNotes(); d.reviewer = name; store().save(d); },
    persistent: function () { store().load(); return store().persistent; },

    exportJSON: function () {
      var d = loadNotes();
      var items = CAP.content.reviewItems();
      var byId = {};
      items.forEach(function (i) { byId[i.id] = i; });
      var out = {
        exportedAt: new Date().toISOString(),
        reviewer: d.reviewer || '',
        note: '審查意見匯出；請製作團隊依內容 ID 修改 llm-wiki/wiki/ 頁面（status 改為 reviewed 須人工確認）。',
        comments: Object.keys(d.notes).map(function (id) {
          var it = byId[id] || {};
          return {
            id: id, unit: it.unit || null, type: it.type || '', title: it.title || '',
            currentStatus: it.status || '', decision: d.notes[id].decision || '',
            note: d.notes[id].note || '', updatedAt: d.notes[id].updatedAt
          };
        })
      };
      CAP.app.downloadFile('肺腑之言-審查意見-' + CAP.app.today() + '.json', JSON.stringify(out, null, 2));
    },

    /* 內容旁的審查面板：內容 ID、來源與頁碼、狀態、意見輸入框 */
    panel: function (item, force) {
      if (!force && !review.enabled()) return null;
      var h = CAP.app.h;
      var n = loadNotes().notes[item.id] || {};
      var tid = 'rv-' + item.id.replace(/[^a-z0-9-]/gi, '_') + '-' + Math.random().toString(36).slice(2, 6);
      var srcText = (item.sources || []).map(function (s) { return s.id + (s.locator ? '（' + s.locator + '）' : ''); }).join('、') || '（無）';
      var saved = h('span', { class: 'rv-saved', 'aria-live': 'polite' });
      var ta = h('textarea', { id: tid, rows: '2', placeholder: '審查意見（自動儲存）' });
      ta.value = n.note || '';
      var timer;
      ta.addEventListener('input', function () {
        clearTimeout(timer);
        timer = setTimeout(function () { review.setNote(item.id, { note: ta.value }); saved.textContent = '已儲存'; }, 400);
      });
      var sel = h('select', { 'aria-label': item.id + ' 審查結論' },
        h('option', { value: '' }, '審查結論…'),
        h('option', { value: 'ok' }, '同意'),
        h('option', { value: 'revise' }, '需修改'),
        h('option', { value: 'remove' }, '建議刪除')
      );
      sel.value = n.decision || '';
      sel.addEventListener('change', function () { review.setNote(item.id, { decision: sel.value }); saved.textContent = '已儲存'; });
      return h('aside', { class: 'rv-panel', 'aria-label': '審查資訊 ' + item.id },
        h('div', { class: 'rv-meta' },
          h('code', null, item.id),
          h('span', { class: 'rv-status ' + (item.status === 'reviewed' ? 'ok' : 'draft') }, item.status || 'draft'),
          h('span', { class: 'rv-src' }, '來源：' + srcText)
        ),
        item.reviewerNote ? h('p', { class: 'rv-prev' }, '製作團隊備註：' + item.reviewerNote) : null,
        h('label', { class: 'sr-only', for: tid }, item.id + ' 審查意見'),
        h('div', { class: 'rv-row' }, ta, sel, saved)
      );
    }
  };

  CAP.review = review;
})(window);
