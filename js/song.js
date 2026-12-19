/* Halaman lagu: lirik + chord, pilihan alat musik, transpose, ukuran teks, gulir otomatis. */
(function () {
  'use strict';

  var M = window.Music;
  var C = window.Chords;
  var store = App.store;
  var esc = C.escapeHtml;
  var $ = function (id) { return document.getElementById(id); };

  var id = new URLSearchParams(location.search).get('id');
  var song = (window.SONGS || []).filter(function (s) { return s.id === id; })[0];

  if (!song) {
    $('missing').hidden = false;
    document.title = 'Lagu tidak ditemukan · ' + ((window.SITE && SITE.name) || 'Buku Chord');
    return;
  }

  var FONT_MIN = 14, FONT_MAX = 30;
  var SPEEDS = [8, 12, 16, 21, 27, 34, 42, 52, 64, 80]; // piksel per detik
  var instKeys = Object.keys(C.INSTRUMENTS);

  var state = {
    steps: store.get('tr:' + song.id, 0),
    inst: store.get('inst', 'gitar'),
    font: store.get('font', 18),
    showChords: store.get('chords', true),
    showSub: store.get('sub', true),
    speed: store.get('speed', 3)
  };
  if (instKeys.indexOf(state.inst) === -1) state.inst = 'gitar';

  /* ---------- Kepala lagu ---------- */
  document.title = song.title + ' — ' + song.artist + ' · ' + ((window.SITE && SITE.name) || 'Buku Chord');
  $('title').textContent = song.title;
  if (song.lang) $('title').lang = song.lang;
  if (song.titleAlt) {
    $('title-alt').textContent = song.titleAlt;
    $('title-alt').hidden = false;
  }
  $('artist').textContent = song.artist;
  var facts = [['Genre', song.genre], ['Kunci asli', song.key]];
  if (song.tempo) facts.push(['Tempo', song.tempo + ' bpm']);
  if (song.level) facts.push(['Tingkat', song.level]);
  if (song.capo) facts.push(['Capo', 'fret ' + song.capo]);
  $('facts').innerHTML = facts.map(function (f) {
    return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>';
  }).join('');
  $('song').hidden = false;
  $('scroller').hidden = false;

  /* ---------- Lirik ---------- */
  var lines = song.body.split(/\r?\n/);

  function useFlats() { return state.steps ? M.prefersFlats(song.key, state.steps) : false; }
  function tr(ch) { return M.transposeChord(ch, state.steps, useFlats()); }

  // Huruf Jepang/Tionghoa tidak memakai spasi, jadi dipecah per huruf supaya baris bisa turun.
  var CJK = '\u3000-\u303f\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uff00-\uffef';
  var TOKEN_RE = new RegExp('[' + CJK + ']\\s*|[^\\s' + CJK + ']+\\s*|\\s+', 'g');

  var CJK_START = new RegExp('^[' + CJK + ']');

  function words(text) {
    return text ? (text.match(TOKEN_RE) || []) : [];
  }

  // Satu huruf kanji lebih sempit dari nama chord, jadi gabungkan beberapa huruf
  // di bawah chord agar tidak muncul celah di tengah kata.
  function attachCjk(ws, chord) {
    if (!ws.length || !CJK_START.test(ws[0])) return ws;
    var need = Math.ceil(chord.length * 0.55 + 0.5);
    for (var n = 1; n < need && ws.length > 1 && CJK_START.test(ws[1]) && !/\s$/.test(ws[0]); n++) {
      ws[0] += ws[1];
      ws.splice(1, 1);
    }
    return ws;
  }

  function renderLine(line) {
    var parts = line.split(/\[([^\]]+)\]/);
    var hasChord = parts.length > 1;
    var textOnly = parts.filter(function (_, i) { return i % 2 === 0; }).join('');
    var chordOnly = hasChord && !textOnly.trim();
    var block = function (ch, w) {
      var top = hasChord
        ? '<span class="ch">' + (ch ? '<button type="button" class="chord" data-chord="' + esc(ch) + '">' + esc(ch) + '</button>' : '') + '</span>'
        : '';
      return '<span class="blk">' + top + '<span class="tx">' + esc(w) + '</span></span>';
    };
    var out = words(parts[0]).map(function (w) { return block(null, w); });
    for (var i = 1; i < parts.length; i += 2) {
      var name = tr(parts[i]);
      var ws = attachCjk(words(parts[i + 1]), name);
      if (!ws.length) ws = [''];
      out.push(block(name, ws[0]));
      ws.slice(1).forEach(function (w) { out.push(block(null, w)); });
    }
    var cls = 'line' + (hasChord ? '' : ' no-chords') + (chordOnly ? ' chord-only' : '');
    return '<div class="' + cls + '">' + out.join('') + '</div>';
  }

  function renderLyrics() {
    var html = '';
    var open = false;
    lines.forEach(function (line) {
      var sec = /^\s*\{(.+)\}\s*$/.exec(line);
      if (sec) {
        if (open) html += '</section>';
        html += '<section class="sec"><h2 class="sec-title">' + esc(sec[1]) + '</h2>';
        open = true;
        return;
      }
      if (!open) { html += '<section class="sec">'; open = true; }
      var sub = /^\s*>\s?(.*)$/.exec(line);
      if (sub) {
        html += '<p class="sub"' + (song.lang ? ' lang="' + esc(song.lang) + '-Latn"' : '') + '>' + esc(sub[1]) + '</p>';
        return;
      }
      html += line.trim() ? renderLine(line) : '<div class="gap" aria-hidden="true"></div>';
    });
    if (open) html += '</section>';
    var el = $('lyrics');
    el.innerHTML = html;
    el.classList.toggle('hide-chords', !state.showChords);
    el.classList.toggle('hide-sub', !state.showSub);
    el.style.setProperty('--lyric-size', state.font + 'px');
  }

  /* ---------- Diagram ---------- */
  function uniqueChords() {
    var seen = {};
    var list = [];
    var re = /\[([^\]]+)\]/g, m;
    while ((m = re.exec(song.body))) {
      var name = tr(m[1]);
      if (!seen[name]) { seen[name] = true; list.push(name); }
    }
    return list;
  }

  function renderDiagrams() {
    var el = $('diagrams');
    el.className = 'diagrams diagrams-' + C.INSTRUMENTS[state.inst].type;
    el.innerHTML = uniqueChords().map(function (ch) { return C.renderDiagram(ch, state.inst); }).join('');
  }

  /* ---------- Kontrol ---------- */
  $('instruments').innerHTML = instKeys.map(function (k) {
    return '<label class="seg"><input type="radio" name="inst" value="' + k + '"' + (k === state.inst ? ' checked' : '') +
      '><span>' + esc(C.INSTRUMENTS[k].label) + '</span></label>';
  }).join('');
  $('instruments').addEventListener('change', function (e) {
    state.inst = e.target.value;
    store.set('inst', state.inst);
    renderDiagrams();
    refreshPop();
  });

  function renderTranspose() {
    var key = tr(song.key);
    var sign = state.steps > 0 ? '+' + state.steps : String(state.steps).replace('-', '−');
    $('tr-value').innerHTML = 'Kunci <b>' + esc(key) + '</b>' + (state.steps ? ' <span class="muted">(' + sign + ')</span>' : '');
    $('tr-reset').hidden = state.steps === 0;
  }

  function setSteps(n) {
    if (n > 11) n -= 12;
    if (n < -11) n += 12;
    state.steps = n;
    store.set('tr:' + song.id, n);
    renderTranspose();
    renderLyrics();
    renderDiagrams();
    closePop();
  }
  $('tr-up').addEventListener('click', function () { setSteps(state.steps + 1); });
  $('tr-down').addEventListener('click', function () { setSteps(state.steps - 1); });
  $('tr-reset').addEventListener('click', function () { setSteps(0); $('tr-up').focus(); });

  function setFont(n) {
    state.font = Math.max(FONT_MIN, Math.min(FONT_MAX, n));
    store.set('font', state.font);
    $('lyrics').style.setProperty('--lyric-size', state.font + 'px');
    $('fs-down').disabled = state.font <= FONT_MIN;
    $('fs-up').disabled = state.font >= FONT_MAX;
  }
  $('fs-up').addEventListener('click', function () { setFont(state.font + 2); });
  $('fs-down').addEventListener('click', function () { setFont(state.font - 2); });

  $('show-chords').checked = state.showChords;
  $('show-chords').addEventListener('change', function (e) {
    state.showChords = e.target.checked;
    store.set('chords', state.showChords);
    $('lyrics').classList.toggle('hide-chords', !state.showChords);
    closePop();
  });

  if (song.lang) $('lyrics').lang = song.lang;
  if (lines.some(function (l) { return /^\s*>/.test(l); })) {
    $('sub-switch').hidden = false;
    $('show-sub').checked = state.showSub;
    $('show-sub').addEventListener('change', function (e) {
      state.showSub = e.target.checked;
      store.set('sub', state.showSub);
      $('lyrics').classList.toggle('hide-sub', !state.showSub);
    });
  }

  /* ---------- Popup diagram saat chord di lirik diklik ---------- */
  var pop = $('chord-pop');
  var popFor = null;

  function placePop(btn) {
    var r = btn.getBoundingClientRect();
    var pw = pop.offsetWidth, ph = pop.offsetHeight;
    var left = Math.min(Math.max(8, r.left + r.width / 2 - pw / 2), document.documentElement.clientWidth - pw - 8);
    var top = r.bottom + 8;
    if (top + ph > window.innerHeight - 8 && r.top - ph - 8 > 8) top = r.top - ph - 8;
    pop.style.left = (left + window.scrollX) + 'px';
    pop.style.top = (top + window.scrollY) + 'px';
  }

  function openPop(btn) {
    popFor = btn;
    var name = btn.getAttribute('data-chord');
    pop.innerHTML = C.renderDiagram(name, state.inst) +
      '<p class="pop-inst">' + esc(C.INSTRUMENTS[state.inst].label) + '</p>' +
      '<button type="button" class="pop-close" aria-label="Tutup diagram">×</button>';
    pop.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    placePop(btn);
  }

  function closePop(returnFocus) {
    if (pop.hidden) return;
    pop.hidden = true;
    if (popFor) {
      popFor.setAttribute('aria-expanded', 'false');
      if (returnFocus) popFor.focus();
    }
    popFor = null;
  }

  function refreshPop() {
    if (popFor && document.body.contains(popFor)) openPop(popFor);
  }

  $('lyrics').addEventListener('click', function (e) {
    var btn = e.target.closest('.chord');
    if (!btn) return;
    if (popFor === btn) closePop();
    else openPop(btn);
  });
  pop.addEventListener('click', function (e) {
    if (e.target.closest('.pop-close')) closePop(true);
  });
  document.addEventListener('click', function (e) {
    if (!pop.hidden && !pop.contains(e.target) && !e.target.closest('.chord')) closePop();
  });
  window.addEventListener('resize', function () { if (popFor) placePop(popFor); });

  /* ---------- Gulir otomatis ---------- */
  var playing = false, raf = null, last = null, acc = 0;
  var playBtn = $('scroll-play');

  function atBottom() {
    return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  }

  function tick(t) {
    if (!playing) return;
    if (last !== null) {
      acc += (t - last) / 1000 * SPEEDS[state.speed - 1];
      var px = Math.floor(acc);
      if (px >= 1) { window.scrollBy(0, px); acc -= px; }
    }
    last = t;
    if (atBottom()) { setPlaying(false); return; }
    raf = requestAnimationFrame(tick);
  }

  function setPlaying(on) {
    playing = on;
    playBtn.setAttribute('aria-pressed', String(on));
    $('scroll-label').textContent = on ? 'Jeda' : 'Gulir otomatis';
    if (on) {
      last = null; acc = 0;
      raf = requestAnimationFrame(tick);
    } else if (raf) {
      cancelAnimationFrame(raf);
    }
  }

  function renderSpeed() {
    $('scroll-speed').textContent = state.speed;
    $('scroll-slower').disabled = state.speed <= 1;
    $('scroll-faster').disabled = state.speed >= SPEEDS.length;
  }

  playBtn.addEventListener('click', function () {
    if (!playing && atBottom()) window.scrollTo(0, 0);
    setPlaying(!playing);
  });
  $('scroll-slower').addEventListener('click', function () {
    state.speed = Math.max(1, state.speed - 1); store.set('speed', state.speed); renderSpeed();
  });
  $('scroll-faster').addEventListener('click', function () {
    state.speed = Math.min(SPEEDS.length, state.speed + 1); store.set('speed', state.speed); renderSpeed();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closePop(true); return; }
    var tag = (e.target.tagName || '').toLowerCase();
    if (e.key === ' ' && (e.target === document.body || e.target.id === 'lyrics') && tag !== 'input') {
      e.preventDefault();
      playBtn.click();
    }
  });

  /* ---------- Mulai ---------- */
  renderTranspose();
  renderLyrics();
  renderDiagrams();
  setFont(state.font);
  renderSpeed();
})();
