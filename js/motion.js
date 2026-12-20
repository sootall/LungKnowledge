/* 肺腑之言：背景網點層（純裝飾，aria-hidden）。樣式與播放規則見 css/motion.css。
 * 沒有這個檔案時網站一切正常，只是少了兩側的網點太陽。 */
(function () {
  if (document.querySelector('.bgm')) return;
  var d = document.createElement('div');
  d.className = 'bgm';
  d.setAttribute('aria-hidden', 'true');
  d.innerHTML = '<div class="side left"><div class="dots"></div></div><div class="side right"><div class="dots"></div></div>';
  document.body.insertBefore(d, document.body.firstChild);
})();

/* 統計數字捲到時從 0 累加（與 css 的「數字套準」同時發生）。
 * 螢幕閱讀器讀的是完整原文（.sr-only），跳動的數字標為 aria-hidden；減少動態或沒有 IntersectionObserver 時不做。 */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  var nums = document.querySelectorAll('.stat-num');
  if (!nums.length) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); run(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });
  [].forEach.call(nums, function (el) {
    var txt = el.textContent, m = /\d[\d,]*/.exec(txt);
    if (!m) return;
    var target = Number(m[0].replace(/,/g, ''));
    var vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true');
    var sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = txt;
    el.textContent = ''; el.appendChild(vis); el.appendChild(sr);
    el._cu = { pre: txt.slice(0, m.index), post: txt.slice(m.index + m[0].length), target: target, vis: vis };
    vis.textContent = el._cu.pre + '0' + el._cu.post;
    io.observe(el);
  });
  function run(el) {
    var c = el._cu, t0 = null, dur = Math.min(1400, 500 + c.target * 6);
    function step(t) {
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / dur), v = Math.round(c.target * (1 - Math.pow(1 - k, 3)));
      c.vis.textContent = c.pre + v + c.post;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
})();

/* 單元插圖格：線條逐筆畫出（只在載入時一次） */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  [].forEach.call(document.querySelectorAll('.panel-art svg [stroke]'), function (el) {
    el.setAttribute('pathLength', '1');
    el.classList.add('draw');
  });
})();
