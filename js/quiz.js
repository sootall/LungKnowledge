/* quiz.js — 肺炎風險自我評估（6 題）。
 * 題目、等級與建議都來自 llm-wiki/wiki/units/unit3.md 的 :::quiz 區塊（設計說明：wiki/design/risk-quiz-design.md）。
 * 計分：選項標籤 risk 的數量＝風險因子數；redflag／emergency 優先顯示就醫建議。答案不儲存、不上傳。 */
(function (root) {
  'use strict';
  var CAP = root.CAP = root.CAP || {};

  function render(q) {
    var A = CAP.app, h = A.h;
    var answers = {};
    var form = h('form', { class: 'quiz', novalidate: true, onsubmit: function (e) { e.preventDefault(); show(); } });
    var progress = h('div', { class: 'quiz-progress', 'aria-hidden': 'true' }, h('span'));
    var status = h('p', { class: 'quiz-count', 'aria-live': 'polite' });
    form.appendChild(h('div', { class: 'quiz-top' }, h('h3', null, q.title, ' ', A.draftTag(q.status)), status));
    form.appendChild(progress);

    q.questions.forEach(function (x, i) {
      var name = q.id + '-' + x.id;
      var fs = h('fieldset', { class: 'quiz-q' },
        h('legend', null, h('span', { class: 'q-no' }, String(i + 1)), x.text),
        h('div', { class: 'q-opts' }, x.answers.map(function (a, j) {
          var id = name + '-' + j;
          var input = h('input', { type: 'radio', name: name, id: id, value: String(j), onchange: function () { answers[x.id] = a; count(); fs.classList.add('done'); } });
          return h('label', { class: 'q-opt', for: id }, input, h('span', null, a.text));
        })));
      form.appendChild(fs);
    });

    var submit = h('button', { type: 'submit', class: 'btn primary lg' }, '看我的結果');
    var reset = h('button', { type: 'button', class: 'btn', onclick: function () {
      form.reset(); answers = {}; count(); result.replaceChildren(); result.hidden = true;
      form.querySelectorAll('.quiz-q').forEach(function (f) { f.classList.remove('done', 'missing'); });
    } }, '重新作答');
    form.appendChild(h('div', { class: 'quiz-actions' }, submit, reset));
    var result = h('div', { class: 'quiz-result', hidden: true, tabindex: '-1', 'aria-live': 'polite' });
    form.appendChild(result);
    count();

    function count() {
      var k = Object.keys(answers).length;
      status.textContent = '已回答 ' + k + ' / ' + q.questions.length + ' 題';
      progress.firstChild.style.width = (k / q.questions.length * 100) + '%';
    }

    function show() {
      var missing = q.questions.filter(function (x) { return !answers[x.id]; });
      form.querySelectorAll('.quiz-q').forEach(function (f, i) { f.classList.toggle('missing', !answers[q.questions[i].id]); });
      if (missing.length) {
        status.textContent = '還有 ' + missing.length + ' 題沒有回答（第 ' + missing.map(function (x) { return q.questions.indexOf(x) + 1; }).join('、') + ' 題）';
        var first = form.querySelector('.quiz-q.missing input'); if (first) first.focus();
        return;
      }
      var tags = [];
      q.questions.forEach(function (x) { tags = tags.concat(answers[x.id].tags); });
      var risk = tags.filter(function (t) { return t === 'risk'; }).length;
      var level = q.levels.slice().sort(function (a, b) { return b.min - a.min; }).filter(function (l) { return risk >= l.min; })[0] || q.levels[0];
      var li = q.levels.indexOf(level);
      var urgent = tags.indexOf('emergency') >= 0 ? 'emergency' : tags.indexOf('redflag') >= 0 ? 'redflag' : '';
      var order = ['emergency', 'redflag'];
      var adv = q.advice.filter(function (a) { return a.tag === 'all' || tags.indexOf(a.tag) >= 0; })
        .sort(function (a, b) { return (order.indexOf(a.tag) < 0 ? 9 : order.indexOf(a.tag)) - (order.indexOf(b.tag) < 0 ? 9 : order.indexOf(b.tag)); });
      // 去掉重複的建議（例如 50 歲與 65 歲的流感提醒只留一個）
      if (tags.indexOf('flu65') >= 0) adv = adv.filter(function (a) { return a.tag !== 'flu50'; });

      result.hidden = false;
      result.replaceChildren(
        urgent ? h('div', { class: 'quiz-urgent ' + urgent, role: 'alert' }, A.icon('alert'),
          h('strong', null, urgent === 'emergency' ? '請立刻就醫或叫救護車' : '建議盡快就醫')) : null,
        h('div', { class: 'quiz-card lv' + li },
          h('div', { class: 'quiz-card-head' },
            h('span', { class: 'lv-badge' }, level.label),
            h('span', { class: 'muted' }, '符合風險因子 ' + risk + ' 項')),
          h('p', null, level.text),
          h('h4', null, '我的預防建議卡'),
          h('ul', { class: 'advice' }, adv.map(function (a) { return h('li', { class: a.tag === 'emergency' || a.tag === 'redflag' ? 'warn' : null, html: A.inline(a.text) }); })),
          h('p', { class: 'muted small' }, '這個結果只計算您符合幾項文獻列出的風險因子，不是醫學診斷。製作日期：' + A.today()),
          h('div', { class: 'quiz-actions no-print' },
            h('button', { type: 'button', class: 'btn', onclick: function () { document.body.classList.add('print-quiz'); root.print(); setTimeout(function () { document.body.classList.remove('print-quiz'); }, 500); } }, '列印建議卡'))
        )
      );
      result.focus();
      result.scrollIntoView({ behavior: root.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
    return form;
  }

  CAP.quiz = { render: render };
})(window);
