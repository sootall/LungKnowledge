/* content.js — 內容讀取模組。
 * 從 window.CONTENT（content/*.js 以 <script> 載入）讀取；
 * 之後若改成從 API 讀取，只要改這個檔案。 */
(function (root) {
  'use strict';

  function C() { return root.CONTENT || {}; }

  var content = {
    config: function () {
      var c = C().config || {};
      return {
        siteName: c.siteName || '肺腑之言',
        siteFull: c.siteFull || '肺腑之言：社區型肺炎介紹網',
        tagline: c.tagline || '',
        prefsKey: c.prefsKey || 'cap-care-prefs-v1',
        reviewKey: c.reviewKey || 'cap-care-review-v1'
      };
    },
    sources: function () { return C().sources || {}; },
    source: function (id) { return (C().sources || {})[id] || null; },
    units: function () { return C().units || []; },
    unit: function (n) {
      return (C().units || []).filter(function (u) { return u.unit === Number(n); })[0] || null;
    },
    /* 教材頁 id（u2-p3）→ 網址（symptoms.html#u2-p3） */
    pageHref: function (pid) {
      var m = /^u(\d)-p\d+$/.exec(pid || '');
      var u = m && content.unit(m[1]);
      return u ? (u.page || 'index.html') + '#' + pid : 'index.html';
    },

    /* 把所有可審查的內容攤平成清單（審查模式與 review.html 使用） */
    reviewItems: function () {
      var items = [];
      content.units().forEach(function (u) {
        u.pages.forEach(function (p) {
          var text = p.body + (p.table ? '\n\n' + [p.table.head].concat(p.table.rows).map(function (r) { return '| ' + r.join(' | ') + ' |'; }).join('\n') : '');
          items.push({ id: p.id, unit: u.unit, type: '教材', title: p.title, text: text, sources: p.sources || [], status: p.status || 'draft', reviewerNote: p.reviewerNote || '' });
          if (p.quiz) {
            var q = p.quiz;
            items.push({ id: q.id, unit: u.unit, type: '測驗', title: q.title,
              text: q.questions.map(function (x, i) { return (i + 1) + '. ' + x.text + '\n' + x.answers.map(function (a) { return '- ' + a.text + (a.tags.length ? '（' + a.tags.join('、') + '）' : ''); }).join('\n'); }).join('\n\n') +
                '\n\n' + q.levels.map(function (l) { return '- 等級 ' + l.min + '｜' + l.label + '：' + l.text; }).join('\n') +
                '\n\n' + q.advice.map(function (a) { return '- 建議（' + a.tag + '）：' + a.text; }).join('\n'),
              sources: q.sources || [], status: q.status || 'draft' });
          }
        });
      });
      var wp = (C().wiki && C().wiki.pages) || {};
      Object.keys(wp).forEach(function (k) {
        var p = wp[k];
        var u = (p.units || []).map(function (x) { return /^U(\d)$/.exec(x); }).filter(Boolean)[0];
        items.push({ id: 'wiki:' + p.id, unit: u ? Number(u[1]) : '—', type: '知識庫', title: p.title, text: p.body, sources: (p.sources || []).map(function (s) { return { id: s }; }), status: p.status || 'draft' });
      });
      return items;
    }
  };

  root.CAP = root.CAP || {};
  root.CAP.content = content;
})(window);
