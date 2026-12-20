/* storage.js — localStorage 包裝。所有讀寫都包在 try/catch；
 * 讀寫失敗時退回記憶體，並以 persistent=false 讓頁面提示「此瀏覽器無法保存紀錄」。 */
(function (root) {
  'use strict';

  function createStore(key, opts) {
    opts = opts || {};
    var memory = null;
    var persistent = !opts.memoryOnly;
    var ls = null;
    if (persistent) {
      try {
        ls = root.localStorage;
        var probe = '__cap_probe__';
        ls.setItem(probe, '1');
        ls.removeItem(probe);
      } catch (e) {
        ls = null;
        persistent = false;
      }
    }
    return {
      key: key,
      get persistent() { return persistent; },
      load: function () {
        if (ls) {
          try {
            var raw = ls.getItem(key);
            return raw ? JSON.parse(raw) : null;
          } catch (e) {
            persistent = false;
          }
        }
        return memory ? JSON.parse(JSON.stringify(memory)) : null;
      },
      save: function (data) {
        memory = JSON.parse(JSON.stringify(data));
        if (ls) {
          try { ls.setItem(key, JSON.stringify(data)); return true; }
          catch (e) { persistent = false; }
        }
        return false;
      },
      clear: function () {
        memory = null;
        if (ls) { try { ls.removeItem(key); } catch (e) { persistent = false; } }
      }
    };
  }

  var api = { createStore: createStore };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.CAP = root.CAP || {}; root.CAP.storage = api; }
})(typeof window !== 'undefined' ? window : globalThis);
