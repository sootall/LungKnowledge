/* 知識庫：由 LLM Wiki（llm-wiki/wiki/concepts、design）產生的概念頁
 * wiki.html：目錄；wiki.html?c=<概念 id>：單一概念頁 */
(function () {
  'use strict';
  var A = CAP.app, h = A.h;
  var UNIT_NAME = { U1: '認識肺炎', U2: '症狀警訊', U3: '風險檢測', U4: '預防與疫苗', U5: '就醫與資源', D: '網站設計' };

  function usedLink(s) {
    var m = /^\[\[([A-Za-z0-9-]+)\]\]\s*(.*)$/.exec(s);
    if (!m) return h('span', null, s);
    if (/^S\d{2}$/.test(m[1])) {
      if (A.hiddenSrc(m[1])) return null;
      var src = CAP.content.source(m[1]);
      return h('a', { href: 'sources.html#' + m[1] }, '參考資料 ' + m[1] + (src ? '：' + src.short : ''));
    }
    var p = /^(u\d-p\d+)｜(.*)$/.exec(m[2]);
    if (/^unit\d$/.test(m[1]) && p) return h('a', { href: CAP.content.pageHref(p[1]) }, A.wikiTitle(m[1]) + '：' + p[2]);
    return h('a', { href: A.wikiHref(m[1]) }, '知識庫：' + (A.wikiTitle(m[1]) || m[2] || m[1]));
  }

  A.mountPage('wiki', function (main) {
    var W = (window.CONTENT && window.CONTENT.wiki) || { pages: {} };
    var pages = W.pages;
    var id = A.param('c');

    if (id && pages[id] && !A.hiddenWiki(id)) {
      var p = pages[id];
      main.appendChild(h('div', { class: 'crumbs' }, h('a', { href: 'wiki.html' }, '知識庫'), ' › ' + p.title));
      main.appendChild(h('article', { class: 'card wiki-page' },
        h('p', { class: 'eyebrow' }, '深入了解'),
        h('h1', null, p.title, ' ', A.draftTag(p.status)),
        h('dl', { class: 'wiki-meta' },
          h('dt', null, '相關單元'), h('dd', null, (p.units || []).map(function (u) { return UNIT_NAME[u] || u; }).join('、') || '—'),
          h('dt', null, '參考資料'), h('dd', null, A.sourceChips((p.sources || []).map(function (s) { return { id: s }; }), { compact: true, noLabel: true })),
          h('dt', null, '更新'), h('dd', null, p.updated || '—')
        ),
        h('div', { class: 'prose' }, A.markup(p.body)),
        p.usedIn && p.usedIn.length ? h('section', { class: 'used-in' }, h('h3', { class: 'md-h' }, '在本網站出現的位置'), h('ul', null, p.usedIn.map(usedLink).filter(Boolean).map(function (el) { return h('li', null, el); }))) : null,
        CAP.review.panel({ id: 'wiki:' + p.id, sources: (p.sources || []).map(function (s) { return { id: s }; }), status: p.status })
      ));
      main.appendChild(h('p', { class: 'muted small' }, '本頁由 AI 協助整理，內容依據上方「參考資料」列出的來源，點開可查看原始資料。'));
      return;
    }

    main.appendChild(h('section', { class: 'hero part' }, h('div', { class: 'hero-text' },
      h('p', { class: 'eyebrow' }, '知識庫'),
      h('h1', null, '深入了解肺炎'),
      h('p', { class: 'lead' }, '網站的每個重點都整理成一頁，每一句都標出來源，可以一路查回原始資料。'))));
    var q = h('input', { id: 'wq', type: 'search', placeholder: '搜尋，例如：疫苗、發燒、吞嚥' });
    main.appendChild(h('div', { class: 'card filters' }, h('label', { for: 'wq', class: 'filter wide' }, h('span', null, '搜尋'), q)));
    var list = h('div');
    main.appendChild(list);

    var groups = CAP.content.units().map(function (u) { return ['U' + u.unit, u.title]; });
    function draw() {
      var t = q.value.trim().toLowerCase();
      list.replaceChildren();
      var shown = 0;
      groups.forEach(function (g) {
        var items = Object.keys(pages).map(function (k) { return pages[k]; }).filter(function (p) {
          if (t) return (p.units || [])[0] === g[0] && (p.title + p.body).toLowerCase().indexOf(t) >= 0;
          return (p.units || [])[0] === g[0];
        });
        if (!items.length) return;
        shown += items.length;
        list.appendChild(h('h2', { class: 'section-title' }, g[1]));
        list.appendChild(h('ul', { class: 'wiki-list' }, items.map(function (p) {
          var first = (p.body.split('\n').filter(function (l) { return /^- /.test(l); })[0] || '').replace(/^- /, '').replace(/\[S\d{2}｜[^\]]+\]/g, '').replace(/\*\*/g, '').replace(/\[\[[^\]]+\]\]/g, '').trim();
          return h('li', null, h('a', { class: 'wiki-card', href: 'wiki.html?c=' + p.id },
            h('strong', null, p.title), ' ', A.draftTag(p.status),
            h('span', { class: 'muted small' }, first.length > 60 ? first.slice(0, 60) + '…' : first),
            h('span', { class: 'wiki-src' }, (p.sources || []).filter(function (s) { return !A.hiddenSrc(s); }).join('・'))));
        })));
      });
      if (!shown) list.appendChild(h('p', { class: 'muted' }, '找不到符合的內容。'));
    }
    q.addEventListener('input', draw);
    draw();
  });
})();
