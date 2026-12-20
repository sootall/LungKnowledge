/* app.js — 共用元件：DOM 小工具、文字格式、頁首（字體放大、高對比）、頁尾、來源標籤、審查標示。 */
(function (root) {
  'use strict';
  var CAP = root.CAP = root.CAP || {};

  /* ---------- DOM 小工具 ---------- */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k === 'html') el.innerHTML = v;
        else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
        else if (v === true) el.setAttribute(k, '');
        else el.setAttribute(k, v);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, c) {
    if (c === null || c === undefined || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { append(el, x); }); return; }
    el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  }
  function svg(markup) {
    var t = document.createElement('template');
    t.innerHTML = markup.trim();
    return t.content.firstChild;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function wikiTitle(id) {
    var w = (root.CONTENT && root.CONTENT.wiki && root.CONTENT.wiki.pages) || {};
    if (w[id]) return w[id].title;
    var m = /^unit(\d)$/.exec(id || '');
    var u = m && CAP.content.unit(m[1]);
    return u ? u.title : null;
  }
  function wikiHref(id) {
    var m = /^unit(\d)$/.exec(id || '');
    if (m) { var u = CAP.content.unit(m[1]); return u ? u.page : 'index.html'; }
    if (/^S\d{2}$/.test(id)) return 'sources.html#' + id;
    return 'wiki.html?c=' + encodeURIComponent(id);
  }
  /* 行內格式：**粗體**、[[Wiki 連結]]、[S01｜位置] 引用、[文字](網址)、【待補】標示 */
  /* 「設計參考」類來源（本專題企畫書）只作網站製作依據，不在網站上顯示 */
  /* 「網站設計依據」類知識庫頁（type design）是開發者參考，不在網站上顯示 */
  function hiddenWiki(id) { var w = (root.CONTENT && root.CONTENT.wiki && root.CONTENT.wiki.pages) || {}; return !!(w[id] && w[id].type === 'design'); }
  function hiddenSrc(id) { var s = CAP.content.source(id); return !!(s && s.group === '設計參考'); }
  function inline(s) {
    return esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\[\[([A-Za-z0-9-]+)\]\]/g, function (_, id) {
        if (hiddenWiki(id)) return esc(wikiTitle(id) || id);
        return '<a class="wlink" href="' + wikiHref(id) + '">' + esc(wikiTitle(id) || id) + '</a>';
      })
      // 句中的出處標籤（S05 等）不在網頁上顯示：來源統一列在各區塊下方的「參考資料」（2026-12-12 使用者要求）
      .replace(/\s*\[(S\d{2})｜([^\]]+)\]/g, '')
      // 同一來源連續引用兩次（不同位置）只顯示一個標籤
      .replace(/(<a class="cite" href="sources\.html#(S\d{2})" title="[^"]*">\2<\/a>)(?:\s*<a class="cite" href="sources\.html#\2" title="[^"]*">\2<\/a>)+/g, '$1')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      .replace(/【([^】]*待[^】]*)】/g, '<span class="todo" title="此處內容尚無可用的文獻依據，待臨床專家補充">【$1】</span>');
  }
  function mdTable(lines) {
    var cells = function (l) { return l.trim().replace(/^\||\|$/g, '').split('|').map(function (c) { return c.trim(); }); };
    return table(cells(lines[0]), lines.slice(2).map(cells));
  }
  function table(head, rows) {
    return h('div', { class: 'table-scroll' }, h('table', { class: 'data-table' },
      h('thead', null, h('tr', null, head.map(function (c) { return h('th', { scope: 'col', html: inline(c) }); }))),
      h('tbody', null, rows.map(function (r) {
        return h('tr', null, r.map(function (c, j) { return h(j === 0 ? 'th' : 'td', j === 0 ? { scope: 'row', html: inline(c) } : { html: inline(c) }); }));
      }))));
  }
  /* 本文：空行分段、「- 」條列、「## 」小標、Markdown 表格 */
  function markup(text) {
    var frag = document.createDocumentFragment();
    String(text || '').split(/\n\s*\n/).forEach(function (block) {
      var lines = block.split('\n');
      if (lines.length >= 2 && /^\s*\|/.test(lines[0]) && /^\s*\|[-:| ]+\|\s*$/.test(lines[1])) { frag.appendChild(mdTable(lines)); return; }
      if (/^#{2,3} /.test(lines[0])) { frag.appendChild(h('h3', { class: 'md-h' }, lines[0].replace(/^#+ /, ''))); lines = lines.slice(1); }
      var list = null, para = [];
      function flush() { if (para.length) { frag.appendChild(h('p', { html: para.map(inline).join('<br>') })); para = []; } }
      lines.forEach(function (ln) {
        if (/^\s*-\s+/.test(ln)) {
          flush();
          if (!list) { list = h('ul'); frag.appendChild(list); }
          list.appendChild(h('li', { html: inline(ln.replace(/^\s*-\s+/, '')) }));
        } else {
          list = null;
          if (ln.trim()) para.push(ln);
        }
      });
      flush();
    });
    return frag;
  }
  function param(name) { return new URLSearchParams(root.location.search).get(name); }

  /* ---------- 圖示（內嵌 SVG，currentColor） ---------- */
  var ICON = {
    lungs: '<svg viewBox="0 0 48 48" aria-hidden="true" class="ico"><path d="M24 6v17M24 23c-3 0-5 2-5 5M24 23c3 0 5 2 5 5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M18 14c-6 1-11 9-11 19 0 5 3 8 7 8s6-3 6-7V18c0-2-1-4-2-4zM30 14c6 1 11 9 11 19 0 5-3 8-7 8s-6-3-6-7V18c0-2 1-4 2-4z" fill="currentColor" opacity=".9"/></svg>',
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8.5 12l2.5 2.5L15.5 10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    alert: '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><path d="M12 3l10 18H2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v5M12 18v.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    text: '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><path d="M4 19l5-14 5 14M6 14h6M15 19l3-8 3 8M16 16.5h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    contrast: '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.5a8.5 8.5 0 010 17z" fill="currentColor"/></svg>',
    pencil: '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><path d="M4 20l4-1L19 8l-3-3L5 16z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><path d="M8.5 5v14M15.5 5v14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'
  };
  function icon(name) { return svg(ICON[name]); }

  /* ---------- 閱讀偏好：字體放大、高對比（存在 localStorage） ---------- */
  function lsGet(k) { try { return JSON.parse(root.localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function lsSet(k, v) { try { root.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 無法保存就只在本頁生效 */ } }
  // 字體放大、高對比、暫停動畫按鈕已移除；清掉舊的設定，避免訪客先前存的設定無法關閉
  function applyPrefs() {
    var de = document.documentElement;
    de.classList.remove('fs-large', 'hc', 'motion-paused');
    try { root.localStorage.removeItem(CAP.content.config().prefsKey); } catch (e) { /* 忽略 */ }
  }
  applyPrefs();

  /* ---------- 來源標籤與審查標示 ---------- */
  function sourceChips(sources, opts) {
    opts = opts || {};
    var wrap = h('div', { class: 'chips' + (opts.compact ? ' compact' : '') });
    sources = (sources || []).filter(function (s) { return !hiddenSrc(s.id); });
    if (!sources.length) return wrap;
    if (!opts.noLabel) wrap.appendChild(h('span', { class: 'chips-label' }, '參考資料'));
    var seen = {};
    sources.forEach(function (s) {
      if (seen[s.id]) return; seen[s.id] = 1;
      var src = CAP.content.source(s.id);
      var locs = sources.filter(function (x) { return x.id === s.id && x.locator; }).map(function (x) { return x.locator; });
      wrap.appendChild(h('a', {
        class: 'chip', href: 'sources.html#' + s.id,
        title: src ? src.short + (locs.length ? '：' + locs.join('；') : '') : '找不到此來源'
      }, s.id + (src ? ' ' + src.short : '')));
    });
    return wrap;
  }
  function draftTag(status) {
    return null; // 內容已由使用者檢查，不再顯示「審查中」標籤
  }

  /* ---------- 頁首與頁尾 ---------- */
  function header(active) {
    var cfg = CAP.content.config();
    var rv = CAP.review && CAP.review.enabled();
    var links = CAP.content.units().map(function (u) {
      return { href: u.page, text: u.short, key: 'u' + u.unit };
    }).concat([{ href: 'wiki.html', text: '知識庫', key: 'wiki' }, { href: 'sources.html', text: '參考資料', key: 'sources' }]);
    if (rv) links.push({ href: 'review.html', text: '審查總覽', key: 'review' });
    var nav = h('nav', { class: 'topnav', id: 'topnav', 'aria-label': '主要導覽' },
      links.map(function (l) {
        var on = l.key === active;
        return h('a', { href: l.href, class: on ? 'on' : null, 'aria-current': on ? 'page' : null }, l.text);
      }));
    var menuBtn = h('button', { type: 'button', class: 'tool menu-btn', 'aria-label': '選單', 'aria-expanded': 'false', 'aria-controls': 'topnav',
      onclick: function () {
        var open = document.body.classList.toggle('nav-open');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      } }, icon('menu'), h('span', null, '選單'));
    return h('header', { class: 'topbar' },
      h('div', { class: 'topbar-in' },
        h('a', { class: 'brand', href: 'index.html' },
          h('span', { class: 'brand-mark' }, icon('lungs')),
          h('span', null, h('strong', null, cfg.siteName), h('small', null, '社區型肺炎介紹網'))
        ),
        h('div', { class: 'tools' },
          menuBtn
        )
      ),
      nav
    );
  }

  function footer() {
    var rv = CAP.review && CAP.review.enabled();
    return h('footer', { class: 'site-footer' },
      h('div', { class: 'footer-in' },
        h('p', null, h('strong', null, '本網站為衛教資訊，不能取代醫師診斷，也不提供處方建議。'), '身體不舒服或有疑問，請就醫；情況危急請立刻就醫或叫救護車。'),
        h('p', null, '內容依據衛生福利部、疾病管制署、國民健康署、英國 NHS 與美國 CDC 等官方資料整理，每段下方都列出參考資料，點開可查看原始資料。'),
        h('p', { class: 'muted small' }, '國立臺北護理健康大學 醫護教育暨數位學習系《醫護網頁設計與創作》期末專題｜',
          h('a', { href: 'sources.html' }, '參考資料'))
      )
    );
  }

  /* 捲動淡入（「從混沌到明朗」）；系統設定減少動態時不做 */
  function reveal(scope) {
    var els = (scope || document).querySelectorAll('.reveal');
    if (!('IntersectionObserver' in root) || root.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach(function (e) { e.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { io.observe(e); });
    // 備援：直接以位置判斷（網址帶 #錨點跳轉、背景分頁時 IntersectionObserver 可能延遲）
    var pending = Array.prototype.slice.call(els), ticking = false;
    function check() {
      ticking = false;
      var vh = root.innerHeight;
      pending = pending.filter(function (e) {
        if (e.classList.contains('in')) return false;
        var r = e.getBoundingClientRect();
        if (r.top < vh * 0.95 && r.bottom > 0) { e.classList.add('in'); return false; }
        return true;
      });
      if (!pending.length) { root.removeEventListener('scroll', onScroll); root.removeEventListener('resize', onScroll); }
    }
    function onScroll() { if (!ticking) { ticking = true; root.requestAnimationFrame ? root.requestAnimationFrame(check) : check(); } }
    root.addEventListener('scroll', onScroll, { passive: true });
    root.addEventListener('resize', onScroll);
    setTimeout(check, 120);
  }

  function mountPage(active, build) {
    var app = document.getElementById('app');
    app.appendChild(header(active));
    var main = h('main', { id: 'main', class: 'main', tabindex: '-1' });
    app.appendChild(main);
    if (CAP.review && CAP.review.enabled()) {
      main.appendChild(h('div', { class: 'notice notice-review', role: 'status' }, icon('pencil'), ' 審查模式：每段內容下方會顯示內容 ID、來源與意見欄。'));
    }
    build(main);
    app.appendChild(footer());
    reveal(app);
  }

  function downloadFile(name, text, type) {
    var blob = new Blob([text], { type: type || 'application/json' });
    var a = h('a', { href: URL.createObjectURL(blob), download: name });
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  CAP.app = {
    h: h, svg: svg, esc: esc, markup: markup, inline: inline, table: table, wikiTitle: wikiTitle, wikiHref: wikiHref, hiddenWiki: hiddenWiki, param: param, icon: icon,
    hiddenSrc: hiddenSrc, sourceChips: sourceChips, draftTag: draftTag, reveal: reveal,
    mountPage: mountPage, downloadFile: downloadFile, today: today
  };
})(window);
