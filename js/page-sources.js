/* 參考資料頁：sources.html#S01 */
(function () {
  'use strict';
  var A = CAP.app, h = A.h;
  var VER = { 'content-verified': '已對照原文', 'bib-verified': '書目已查證', pending: '待補齊' };

  function citedIn(id) {
    var W = window.CONTENT && window.CONTENT.wiki;
    var list = ((W && W.citedBy && W.citedBy[id]) || []).filter(function (s) { var m = /^\[\[([A-Za-z0-9-]+)\]\]/.exec(s); return !(m && A.hiddenWiki(m[1])); });
    if (!list || !list.length) return null;
    return h('details', { class: 'cited-in' }, h('summary', null, '本網站引用位置（' + list.length + '）'),
      h('ul', null, list.map(function (s) {
        var m = /^\[\[([A-Za-z0-9-]+)\]\]\s*(.*)$/.exec(s) || [];
        var p = /^(u\d-p\d+)｜(.*)$/.exec(m[2] || '');
        if (p) return h('li', null, h('a', { href: CAP.content.pageHref(p[1]) }, A.wikiTitle(m[1]) + '：' + p[2]));
        return h('li', null, h('a', { href: A.wikiHref(m[1] || '') }, '知識庫：' + (A.wikiTitle(m[1]) || m[2] || s)));
      })));
  }

  A.mountPage('sources', function (main) {
    main.appendChild(h('section', { class: 'hero part' }, h('div', { class: 'hero-text' },
      h('p', { class: 'eyebrow' }, '參考資料'),
      h('h1', null, '資料從哪裡來'),
      h('p', { class: 'lead' }, '網站的每段內容都標有來源編號（例如 S02）。這裡列出所有來源；英文資料的中文是製作團隊的翻譯改寫，以原文為準。'))));
    var srcs = CAP.content.sources();
    var groups = {};
    Object.keys(srcs).forEach(function (id) { var g = srcs[id].group || '其他'; (groups[g] = groups[g] || []).push(id); });
    ['臺灣官方資料', '國際衛教資料', '學術文獻', '其他'].forEach(function (g) {
      if (!groups[g]) return;
      main.appendChild(h('h2', { class: 'section-title' }, g));
      main.appendChild(h('ol', { class: 'src-list' }, groups[g].map(function (id) {
        var s = srcs[id];
        return h('li', { id: id, class: 'card src-item', tabindex: '-1' },
          h('div', { class: 'src-head' },
            h('span', { class: 'src-id' }, id),
            h('strong', null, s.short),
            h('span', { class: 'ver ' + s.verification }, VER[s.verification] || s.verification)
          ),
          h('p', { class: 'citation' }, s.citation),
          s.note ? h('p', { class: 'small' }, '說明：' + s.note) : null,
          citedIn(id),
          s.url ? h('p', { class: 'small' }, h('a', { href: s.url, target: '_blank', rel: 'noopener' }, '開啟原始網頁 ↗')) : null,
          CAP.review.enabled() ? h('p', { class: 'small muted' }, '資料庫：' + s.database + '｜' + (s.verificationNote || '') + '｜摘要卡：' + s.card) : null
        );
      })));
    });
    if (location.hash) {
      var t = document.getElementById(location.hash.slice(1));
      if (t) { t.classList.add('target'); t.focus(); }
    }
  });
})();
