/* 審查總覽：列出所有教材、測驗與知識庫頁，可依單元、狀態、類型篩選，留意見並匯出 JSON */
(function () {
  'use strict';
  var A = CAP.app, h = A.h;

  A.mountPage('review', function (main) {
    main.appendChild(h('h1', null, '審查總覽'));
    main.appendChild(h('p', { class: 'lead' }, '每個內容區塊都有內容 ID、來源與頁碼、審查狀態。意見會自動存在這台電腦的瀏覽器，請用「匯出 JSON」交給製作團隊；團隊再依內容 ID 修改 llm-wiki/wiki/ 的頁面。'));
    if (!CAP.review.enabled()) {
      main.appendChild(h('div', { class: 'notice notice-review' }, '目前審查模式未開啟：本頁仍可留意見；若要在各單元頁看到審查資訊，請開啟審查模式。 ',
        h('button', { class: 'btn sm', type: 'button', onclick: function () { CAP.review.setEnabled(true); location.reload(); } }, '開啟審查模式')));
    }
    if (!CAP.review.persistent()) main.appendChild(h('div', { class: 'notice notice-warn' }, '此瀏覽器無法保存審查意見，請在關閉頁面前匯出。'));

    var items = CAP.content.reviewItems();
    var types = Array.from(new Set(items.map(function (i) { return i.type.replace(/ \d+$/, ''); })));
    var notes = CAP.review.notes();

    var fUnit = h('select', { id: 'f-unit' }, h('option', { value: '' }, '全部單元'), [1, 2, 3, 4, 5].map(function (u) { return h('option', { value: String(u) }, '第' + '一二三四五'.charAt(u - 1) + '部分'); }));
    var fStatus = h('select', { id: 'f-status' }, h('option', { value: '' }, '全部狀態'), h('option', { value: 'draft' }, 'draft（待審）'), h('option', { value: 'reviewed' }, 'reviewed（已審）'));
    var fType = h('select', { id: 'f-type' }, h('option', { value: '' }, '全部類型'), types.map(function (t) { return h('option', { value: t }, t); }));
    var fNote = h('select', { id: 'f-note' }, h('option', { value: '' }, '有無意見'), h('option', { value: 'has' }, '已留意見'), h('option', { value: 'none' }, '尚未留意見'));
    var fText = h('input', { id: 'f-text', type: 'search', placeholder: '搜尋文字或 ID' });
    var reviewer = h('input', { id: 'reviewer', type: 'text', placeholder: '審查者代碼（選填）' });
    reviewer.value = notes.reviewer || '';
    reviewer.addEventListener('change', function () { CAP.review.setReviewer(reviewer.value.trim()); });

    var counts = h('p', { class: 'muted', 'aria-live': 'polite' });
    var list = h('div', { class: 'rv-list' });

    function lab(id, text, el) { return h('label', { for: id, class: 'filter' }, h('span', null, text), el); }
    main.appendChild(h('div', { class: 'card filters' },
      lab('f-unit', '單元', fUnit), lab('f-status', '狀態', fStatus), lab('f-type', '類型', fType), lab('f-note', '意見', fNote), lab('f-text', '搜尋', fText),
      lab('reviewer', '審查者', reviewer),
      h('button', { class: 'btn primary', type: 'button', onclick: CAP.review.exportJSON }, '匯出審查意見 JSON')
    ));
    main.appendChild(counts);
    main.appendChild(list);

    [fUnit, fStatus, fType, fNote].forEach(function (el) { el.addEventListener('change', draw); });
    fText.addEventListener('input', draw);

    function draw() {
      var nn = CAP.review.notes().notes;
      var q = fText.value.trim().toLowerCase();
      var shown = items.filter(function (it) {
        if (fUnit.value && String(it.unit) !== fUnit.value) return false;
        if (fStatus.value && it.status !== fStatus.value) return false;
        if (fType.value && it.type.replace(/ \d+$/, '') !== fType.value) return false;
        if (fNote.value === 'has' && !nn[it.id]) return false;
        if (fNote.value === 'none' && nn[it.id]) return false;
        if (q && (it.id + it.title + it.text).toLowerCase().indexOf(q) < 0) return false;
        return true;
      });
      var draft = items.filter(function (i) { return i.status !== 'reviewed'; }).length;
      counts.textContent = '顯示 ' + shown.length + ' / ' + items.length + ' 項｜待審 ' + draft + ' 項｜已留意見 ' + Object.keys(nn).length + ' 項';
      list.replaceChildren();
      var lastVariant = null;
      shown.forEach(function (it) {
        if (it.variant && it.variant !== lastVariant && it.type === '案例') {
          list.appendChild(h('h2', { class: 'section-title' }, '單元 ' + it.unit + '｜案例變體 ' + it.variant));
        }
        lastVariant = it.variant || lastVariant;
        list.appendChild(h('article', { class: 'card rv-item' + (it.correct ? ' is-correct' : '') },
          h('p', { class: 'rv-type' }, '單元 ' + it.unit + '｜' + it.type),
          h('h3', null, it.title),
          it.text ? h('div', { class: 'prose small' }, A.markup(it.text)) : null,
          A.sourceChips(it.sources, { compact: true }),
          CAP.review.panel(it, true)
        ));
      });
    }
    draw();
  });
})();
