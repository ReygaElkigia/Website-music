/* Fungsi bersama: nama situs, tema terang/gelap, penyimpanan preferensi. */
(function (global) {
  'use strict';

  var store = {
    get: function (key, fallback) {
      try {
        var v = localStorage.getItem('bc:' + key);
        return v === null ? fallback : JSON.parse(v);
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem('bc:' + key, JSON.stringify(value)); } catch (e) { /* mode privat */ }
    }
  };

  function applyTheme(theme) {
    if (theme === 'light' || theme === 'dark') document.documentElement.setAttribute('data-theme', theme);
    else document.documentElement.removeAttribute('data-theme');
  }

  function currentTheme() {
    var t = document.documentElement.getAttribute('data-theme');
    if (t) return t;
    return global.matchMedia && global.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  applyTheme(store.get('theme', null));

  function initShell() {
    var site = global.SITE || { name: 'Buku Chord' };
    document.querySelectorAll('[data-site-name]').forEach(function (el) { el.textContent = site.name; });
    document.title = document.title.replace('Buku Chord', site.name);
    var year = document.querySelector('[data-year]');
    if (year) year.textContent = new Date().getFullYear();

    var btn = document.getElementById('theme-toggle');
    if (btn) {
      var sync = function () {
        var dark = currentTheme() === 'dark';
        btn.setAttribute('aria-pressed', String(dark));
        btn.setAttribute('aria-label', dark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap');
        btn.title = btn.getAttribute('aria-label');
      };
      btn.addEventListener('click', function () {
        var next = currentTheme() === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        store.set('theme', next);
        sync();
      });
      sync();
    }
  }

  function normalize(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  global.App = { store: store, initShell: initShell, normalize: normalize };
  document.addEventListener('DOMContentLoaded', initShell);
})(window);
