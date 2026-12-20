/* page-part.js — 五個單元頁（index / symptoms / risk / prevention / care）。
 * <body data-unit="N">；內容來自 content/units.js（由 llm-wiki/wiki/units/unitN.md 產生）。
 * 每個教材頁是一張卡片；:::meta 的「互動:」決定特殊呈現方式。 */
(function () {
  'use strict';
  var A = CAP.app, h = A.h;
  var n = Number(document.body.getAttribute('data-unit')) || 1;

  A.mountPage('u' + n, function (main) {
    var unit = CAP.content.unit(n);
    if (!unit) { main.appendChild(h('p', null, '找不到內容，請先執行 llm-wiki/tools/build.mjs。')); return; }
    var units = CAP.content.units();

    main.appendChild(n === 1 ? homeHero(unit) : partHero(unit));

    /* 本頁內容：右下角懸浮選單（滑鼠移上去展開；觸控與鍵盤用點按／Enter；Esc 關閉） */
    main.appendChild(pageFab(unit.pages));

    unit.pages.forEach(function (p) { main.appendChild(pageCard(p)); });

    /* 上一單元／下一單元 */
    var prev = units.filter(function (u) { return u.unit === n - 1; })[0];
    var next = units.filter(function (u) { return u.unit === n + 1; })[0];
    main.appendChild(h('nav', { class: 'part-nav', 'aria-label': '單元切換' },
      prev ? h('a', { class: 'btn', href: prev.page }, '‹ 第' + cn(prev.unit) + '部分：' + prev.title) : h('span'),
      next ? h('a', { class: 'btn primary', href: next.page }, '下一部分：' + next.title + ' ›') : h('a', { class: 'btn', href: 'sources.html' }, '查看參考資料 ›')
    ));

    if (location.hash) {
      var t = document.getElementById(location.hash.slice(1));
      if (t) setTimeout(function () { t.scrollIntoView(); t.classList.add('target'); }, 50);
    }
  });

  function reduceMotion() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function cn(k) { return '一二三四五六'.charAt(k - 1); }

  /* ---------- 本頁內容懸浮選單 ---------- */
  function pageFab(pages) {
    var R = 27, C = 2 * Math.PI * R;
    var wrap = h('div', { class: 'fab' });
    var panelId = 'fab-panel';
    var btn = h('button', { type: 'button', class: 'fab-btn', 'aria-expanded': 'false', 'aria-controls': panelId });
    var dial = h('span', { class: 'fab-dial' }); btn.appendChild(dial);
    dial.appendChild(A.svg('<svg class="fab-ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="' + R + '" class="fab-track"/><circle cx="32" cy="32" r="' + R + '" class="fab-prog" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + C.toFixed(1) + '"/></svg>'));
    dial.appendChild(A.svg('<svg class="fab-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="6.5" r="1.8" fill="currentColor"/><circle cx="5" cy="12" r="1.8" fill="currentColor"/><circle cx="5" cy="17.5" r="1.8" fill="currentColor"/><path d="M10 6.5h10M10 12h10M10 17.5h7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'));
    btn.appendChild(h('span', { class: 'fab-txt' }, '本頁內容'));
    var links = pages.map(function (p, i) {
      return h('a', { href: '#' + p.id, 'data-id': p.id, style: '--i:' + i, onclick: function (e) { go(e, p.id); } },
        h('span', { class: 'fab-no' }, (i < 9 ? '0' : '') + (i + 1)), h('span', null, p.title));
    });
    var top = h('a', { href: '#main', class: 'fab-top', style: '--i:' + pages.length, onclick: function (e) {
      e.preventDefault(); set(false); window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
      var h1 = document.querySelector('.hero h1'); if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
    } }, '↑ 回到頂端');
    var panel = h('nav', { class: 'fab-panel', id: panelId, 'aria-label': '本頁內容' },
      h('div', { class: 'fab-headrow' }, h('p', { class: 'fab-head', 'aria-hidden': 'true' }, '本頁內容'), h('button', { type: 'button', class: 'fab-close', onclick: function () { close(true); } }, '關閉 ✕')), h('div', { class: 'fab-list' }, links), top);
    wrap.appendChild(btn); wrap.appendChild(panel);

    var open = false, timer = null, byHover = false;
    function set(v) { if (!v) byHover = false; open = v; wrap.classList.toggle('open', v); btn.setAttribute('aria-expanded', v ? 'true' : 'false'); }
    function close(focusBtn) { set(false); if (focusBtn) btn.focus({ preventScroll: true }); }
    function go(e, id) {
      var t = document.getElementById(id); if (!t) return;
      e.preventDefault(); set(false);
      t.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
      try { history.replaceState(null, '', '#' + id); } catch (er) { /* file:// */ }
      var hd = t.querySelector('h2'); if (hd) hd.focus({ preventScroll: true });
    }
    var hoverable = window.matchMedia('(hover: hover) and (pointer: fine)');
    wrap.addEventListener('mouseenter', function () { if (!hoverable.matches) return; clearTimeout(timer); timer = setTimeout(function () { if (!open) byHover = true; set(true); }, 180); });
    wrap.addEventListener('mouseleave', function () { if (!hoverable.matches) return; clearTimeout(timer); timer = setTimeout(function () { set(false); }, 350); });
    btn.addEventListener('click', function (e) { clearTimeout(timer); if (byHover && open && e.detail) { byHover = false; return; } byHover = false; set(!open); if (open && (!hoverable.matches || !e.detail)) { var a = panel.querySelector('a.on') || links[0]; if (a) a.focus({ preventScroll: true }); } });
    wrap.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && open) { close(true); return; }
      if (!open || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
      var items = links.concat([top]), i = items.indexOf(document.activeElement);
      e.preventDefault();
      i = i < 0 ? 0 : (i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length;
      items[i].focus();
    });
    wrap.addEventListener('focusout', function () { setTimeout(function () { if (open && !wrap.contains(document.activeElement)) set(false); }, 0); });
    document.addEventListener('click', function (e) { if (open && !wrap.contains(e.target)) set(false); });

    /* 閱讀進度環＋目前段落標示 */
    var prog = btn.querySelector('.fab-prog'), ticking = false, idle = null, scrolling = false;
    function update() {
      ticking = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var r = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      prog.setAttribute('stroke-dashoffset', (C * (1 - r)).toFixed(1));
      // 捲過首屏後收成圓鈕：桌機滑鼠移上去會再出現文字；觸控裝置沒有滑鼠，只在捲動中收起，停下 1.2 秒後文字再出現
      var far = window.scrollY > 500;
      if (hoverable.matches) wrap.classList.toggle('compact', far);
      else {
        clearTimeout(idle);
        if (!far) wrap.classList.remove('compact');
        else if (scrolling) { wrap.classList.add('compact'); idle = setTimeout(function () { wrap.classList.remove('compact'); }, 1200); }
      }
      scrolling = false;
      var cur = null, line = window.innerHeight * 0.35;
      pages.forEach(function (p) { var el = document.getElementById(p.id); if (el && el.getBoundingClientRect().top <= line) cur = p.id; });
      links.forEach(function (a) { var on = a.getAttribute('data-id') === cur; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
    }
    function onScroll() { scrolling = true; if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    setTimeout(update, 0);
    return wrap;
  }

  /* ---------- 頁首主視覺 ---------- */
  function homeHero(unit) {
    var cfg = CAP.content.config();
    return h('section', { class: 'hero home' },
      h('div', { class: 'hero-text' },
        h('p', { class: 'eyebrow' }, '社區型肺炎衛教互動網'),
        h('h1', null, cfg.siteName, h('span', { class: 'hero-sub' }, cfg.tagline)),
        h('p', { class: 'lead' }, unit.intro),
        h('div', { class: 'hero-actions' },
          h('a', { class: 'btn primary lg', href: 'risk.html#u3-p3' }, '一分鐘風險自我檢測'),
          h('a', { class: 'btn lg', href: 'symptoms.html' }, '感冒還是肺炎？'))
      ),
      breathingArt()
    );
  }
  function partHero(unit) {
    return h('section', { class: 'hero part' },
      h('div', { class: 'hero-text' },
        h('p', { class: 'eyebrow' }, '第' + cn(unit.unit) + '部分'),
        h('h1', null, unit.title),
        h('p', { class: 'lead' }, unit.intro),
        unit.goals && unit.goals.length ? h('ul', { class: 'goals' }, unit.goals.map(function (g) { return h('li', null, A.icon('check'), g); })) : null
      ),
      partArt(unit.unit)
    );
  }
  /* 單元插圖格（純裝飾）：漫畫分格＋網點，網點只在格子裡 */
  function partArt(k) {
    var PART_ART = {
      1: '<path d="M60 8v36M60 44c-6 0-10 4-10 10M60 44c6 0 10 4 10 10" fill="none" stroke="#23323C" stroke-width="6" stroke-linecap="round"/><path d="M42 26C22 28 12 58 13 82c1 14 12 20 24 16 10-3 13-12 13-26V36c0-6-3-10-8-10zM78 26c20 2 30 32 29 56-1 14-12 20-24 16-10-3-13-12-13-26V36c0-6 3-10 8-10z" fill="#fff" stroke="#23323C" stroke-width="5"/>',
      2: '<rect x="50" y="10" width="20" height="70" rx="10" fill="#fff" stroke="#23323C" stroke-width="5"/><circle cx="60" cy="88" r="17" fill="#D9633F" stroke="#23323C" stroke-width="5"/><path d="M60 40v44" stroke="#D9633F" stroke-width="8" stroke-linecap="round"/><path d="M78 26h12M78 42h8M78 58h12" stroke="#23323C" stroke-width="4" stroke-linecap="round"/>',
      3: '<rect x="24" y="14" width="72" height="86" rx="4" fill="#fff" stroke="#23323C" stroke-width="5"/><rect x="44" y="8" width="32" height="14" rx="3" fill="#F2C14E" stroke="#23323C" stroke-width="4"/><path d="M36 42l6 6 10-12M36 64l6 6 10-12M36 86l6 6 10-12" fill="none" stroke="#1F7A8C" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M60 46h24M60 68h24M60 90h16" stroke="#23323C" stroke-width="4" stroke-linecap="round"/>',
      4: '<path d="M60 10l40 14v30c0 26-18 42-40 50-22-8-40-24-40-50V24z" fill="#fff" stroke="#23323C" stroke-width="5" stroke-linejoin="round"/><path d="M42 58l12 12 24-26" fill="none" stroke="#1F7A8C" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
      5: '<path d="M14 54L60 16l46 38" fill="none" stroke="#23323C" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><rect x="26" y="50" width="68" height="52" fill="#fff" stroke="#23323C" stroke-width="5"/><path d="M60 60v30M45 75h30" stroke="#D9633F" stroke-width="9" stroke-linecap="round"/>'
    };
    if (!PART_ART[k]) return null;
    var box = h('div', { class: 'panel-art' + (k === 2 || k === 5 ? ' warm' : ''), 'aria-hidden': 'true' },
      h('span', { class: 'panel-tag' }, '第' + cn(k) + '格'));
    box.appendChild(A.svg('<svg viewBox="0 0 120 110">' + PART_ART[k] + '</svg>'));
    return box;
  }
  /* 呼吸節奏的肺部插圖（純裝飾）：網點太陽＋單色肺 */
  function breathingArt() {
    return A.svg('<svg class="breath-art" viewBox="0 0 320 300" aria-hidden="true">' +
      '<defs><pattern id="g-dot" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="3.6" fill="#D9633F"/></pattern>' +
      '<radialGradient id="g-fade"><stop offset=".45" stop-color="#fff"/><stop offset=".8" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<mask id="g-mask"><circle cx="160" cy="150" r="146" fill="url(#g-fade)"/></mask></defs>' +
      '<g class="air"><rect width="320" height="300" fill="url(#g-dot)" mask="url(#g-mask)"/></g>' +
      '<g class="lung">' +
      '<path d="M160 40v95M160 135c-14 0-24 10-24 24M160 135c14 0 24 10 24 24" fill="none" stroke="#155A68" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M130 82c-34 6-62 52-62 112 0 28 18 46 40 46s34-18 34-40v-98c0-12-5-20-12-20z" fill="#1F7A8C"/>' +
      '<path d="M190 82c34 6 62 52 62 112 0 28-18 46-40 46s-34-18-34-40v-98c0-12 5-20 12-20z" fill="#1F7A8C"/>' +
      '<path d="M108 150l-14 24M116 160l2 30M212 150l14 24M204 160l-2 30" fill="none" stroke="#F6F1E6" stroke-width="5" stroke-linecap="round"/>' +
      '</g></svg>');
  }

  /* ---------- 教材卡片 ---------- */
  function pageCard(p) {
    var kind = p.interactive || '';
    var card = h('section', { id: p.id, class: 'card page-card reveal' + (kind ? ' k-' + kind : ''), 'aria-labelledby': p.id + '-t' });
    card.appendChild(h('h2', { id: p.id + '-t', tabindex: '-1' }, p.title, ' ', A.draftTag(p.status)));

    function put(el) { if (el) card.appendChild(el); }
    var split = splitList(p.body);
    switch (kind) {
      case 'stats': put(stats(p)); put(prose(p.body)); break;
      case 'compare': put(prose(p.body)); put(compare(p.table)); break;
      case 'finder': put(prose(p.body)); put(finder(p.table)); break;
      case 'triage': put(prose(p.body)); put(triage(p.table)); break;
      case 'redflags': case 'groups': case 'habits': case 'resources':
        put(prose(split.before));
        put(listCards(split.items, kind));
        put(prose(split.after));
        break;
      case 'parts': put(prose(p.body)); put(partCards()); break;
      case 'emergency': put(h('div', { class: 'emergency-banner' }, A.icon('alert'), h('span', null, '危急狀況'))); put(prose(p.body)); break;
      default:
        put(prose(p.body));
        if (p.table) put(A.table(p.table.head, p.table.rows));
    }
    if (p.quiz) put(CAP.quiz.render(p.quiz));

    var foot = h('div', { class: 'card-foot' }, A.sourceChips(p.sources));
    var concepts = (p.concepts || []).filter(function (c) { return !A.hiddenWiki(c); });
    if (concepts.length) {
      foot.appendChild(h('div', { class: 'chips' }, h('span', { class: 'chips-label' }, '深入了解'),
        concepts.map(function (c) { return h('a', { class: 'chip concept', href: A.wikiHref(c) }, A.wikiTitle(c) || c); })));
    }
    if (foot.textContent.trim()) card.appendChild(foot);
    var rv = CAP.review.panel({ id: p.id, sources: p.sources, status: p.status, reviewerNote: p.reviewerNote });
    if (rv) card.appendChild(rv);
    if (p.quiz) { var rq = CAP.review.panel({ id: p.quiz.id, sources: p.quiz.sources, status: p.quiz.status }); if (rq) card.appendChild(rq); }
    return card;
  }
  function prose(text) { return text && text.trim() ? h('div', { class: 'prose' }, A.markup(text)) : null; }

  /* 把本文中「- **標題**｜說明」的條列抽出來做成卡片 */
  function splitList(body) {
    var lines = String(body || '').split('\n'), before = [], items = [], after = [], stage = 0;
    lines.forEach(function (l) {
      var m = /^-\s+\*\*(.+?)\*\*｜(.*)$/.exec(l);
      if (m && stage < 2) { stage = 1; items.push({ title: m[1], text: m[2] }); }
      else if (stage === 0) before.push(l);
      else { stage = 2; after.push(l); }
    });
    return { before: before.join('\n'), items: items, after: after.join('\n') };
  }
  function listCards(items, kind) {
    var CARD_ICON = { redflags: 'alert', groups: 'shield', habits: 'shield', resources: 'check' };
    return h('ul', { class: 'icards ' + kind }, items.map(function (it, i) {
      return h('li', { class: 'icard reveal', style: '--i:' + i },
        h('span', { class: 'icard-ico' }, kind === 'redflags' ? String(i + 1) : A.icon(CARD_ICON[kind] || 'check')),
        h('div', null, h('strong', null, it.title), h('p', { html: A.inline(it.text) })));
    }));
  }

  /* 數據卡（u1-p1） */
  function stats(p) {
    if (!p.table) return null;
    return h('div', { class: 'stats' }, p.table.rows.map(function (r, i) {
      return h('div', { class: 'stat reveal', style: '--i:' + i }, h('span', { class: 'stat-num' }, r[0]), h('p', { html: A.inline(r[1]) }));
    }));
  }

  /* 五個部分的入口卡（u1-p5） */
  function partCards() {
    return h('ol', { class: 'parts' }, CAP.content.units().map(function (u) {
      return h('li', null, h('a', { class: 'part-card', href: u.page },
        h('span', { class: 'part-no' }, cn(u.unit)), h('strong', null, u.title), h('span', { class: 'muted small' }, u.intro)));
    }));
  }

  /* 感冒 vs. 肺炎比較器（u2-p2）：可切換檢視、點選列逐項揭曉 */
  function compare(t) {
    if (!t) return null;
    var mode = 'both';
    var wrap = h('div', { class: 'compare' });
    var tabs = h('div', { class: 'seg', role: 'group', 'aria-label': '比較方式' });
    [['both', '並排比較'], ['cold', '只看' + t.head[1]], ['cap', '只看' + t.head[2]]].forEach(function (m) {
      var b = h('button', { type: 'button', 'aria-pressed': m[0] === mode ? 'true' : 'false', onclick: function () {
        mode = m[0];
        tabs.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        wrap.setAttribute('data-mode', mode);
      } }, m[1]);
      tabs.appendChild(b);
    });
    var revealAll = h('button', { type: 'button', class: 'btn sm', onclick: function () {
      rows.forEach(function (r) { r.open(true); });
    } }, '全部展開');
    wrap.setAttribute('data-mode', mode);
    wrap.appendChild(h('div', { class: 'compare-tools' }, tabs, revealAll));
    wrap.appendChild(h('div', { class: 'compare-head', 'aria-hidden': 'true' }, h('span'), h('span', { class: 'c-cold' }, t.head[1]), h('span', { class: 'c-cap' }, t.head[2])));
    var rows = t.rows.map(function (r) {
      var cells = h('div', { class: 'compare-cells' },
        h('div', { class: 'c-cold' }, h('span', { class: 'c-tag' }, t.head[1]), h('span', { html: A.inline(r[1]) })),
        h('div', { class: 'c-cap' }, h('span', { class: 'c-tag' }, t.head[2]), h('span', { html: A.inline(r[2]) })));
      var btn = h('button', { type: 'button', class: 'compare-row-btn', 'aria-expanded': 'false', onclick: function () { open(btn.getAttribute('aria-expanded') !== 'true'); } },
        h('span', null, r[0]), h('span', { class: 'chev', 'aria-hidden': 'true' }, '＋'));
      var row = h('div', { class: 'compare-row' }, btn, cells);
      function open(on) { btn.setAttribute('aria-expanded', on ? 'true' : 'false'); row.classList.toggle('open', on); }
      wrap.appendChild(row);
      return { open: open };
    });
    rows[0] && rows[0].open(true);
    return wrap;
  }

  /* 公費疫苗查詢（u4-p2）：點選身分看對應的疫苗 */
  function finder(t) {
    if (!t) return null;
    var out = h('div', { class: 'finder-out', 'aria-live': 'polite' });
    var pills = h('div', { class: 'pills', role: 'group', 'aria-label': t.head[0] });
    t.rows.forEach(function (r, i) {
      var b = h('button', { type: 'button', class: 'pill', 'aria-pressed': 'false', onclick: function () { pick(i, b); } }, r[0]);
      pills.appendChild(b);
    });
    function pick(i, b) {
      pills.querySelectorAll('.pill').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      var r = t.rows[i];
      out.replaceChildren(h('div', { class: 'finder-grid' }, t.head.slice(1).map(function (hd, j) {
        return h('div', { class: 'finder-card reveal in' }, h('span', { class: 'finder-k' }, hd), h('p', { html: A.inline(r[j + 1]) }));
      })));
    }
    var all = h('details', { class: 'finder-all' }, h('summary', null, '看完整對照表'), A.table(t.head, t.rows));
    out.appendChild(h('p', { class: 'muted' }, '請先點選上面的身分。'));
    return h('div', { class: 'finder' }, h('p', { class: 'finder-q' }, t.head[0]), pills, out, all);
  }

  /* 就醫分級（u5-p1） */
  function triage(t) {
    if (!t) return null;
    var lv = ['now', 'soon', 'visit', 'visit'];
    return h('ol', { class: 'triage' }, t.rows.map(function (r, i) {
      return h('li', { class: 'tri ' + (lv[i] || 'visit') },
        h('div', { class: 'tri-do', html: A.inline(r[1]) }),
        h('div', { class: 'tri-when', html: A.inline(r[0]) }));
    }));
  }
})();
