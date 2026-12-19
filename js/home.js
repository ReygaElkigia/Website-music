/* Halaman depan: pencarian, filter genre, dan daftar lagu. */
(function () {
  'use strict';

  var songs = (window.SONGS || []).slice().sort(function (a, b) {
    return a.title.localeCompare(b.title, 'id');
  });
  var norm = App.normalize;
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  // Teks yang bisa dicari: judul, artis, genre, dan lirik tanpa chord.
  songs.forEach(function (s) {
    var lyrics = s.body.replace(/\[[^\]]*\]/g, '').replace(/\{[^}]*\}/g, ' ');
    s._search = norm([s.title, s.titleAlt || '', s.artist, s.genre, lyrics].join(' ')).replace(/\s+/g, ' ');
  });

  var qInput = document.getElementById('q');
  var genresEl = document.getElementById('genres');
  var listEl = document.getElementById('list');
  var countEl = document.getElementById('count');
  var emptyEl = document.getElementById('empty');

  var params = new URLSearchParams(location.search);
  var state = { q: params.get('q') || '', genre: params.get('genre') || '' };

  var genres = [];
  songs.forEach(function (s) { if (genres.indexOf(s.genre) === -1) genres.push(s.genre); });
  genres.sort(function (a, b) { return a.localeCompare(b, 'id'); });
  if (state.genre && genres.indexOf(state.genre) === -1) state.genre = '';

  function renderGenres() {
    var all = [{ value: '', label: 'Semua', n: songs.length }].concat(genres.map(function (g) {
      return { value: g, label: g, n: songs.filter(function (s) { return s.genre === g; }).length };
    }));
    genresEl.innerHTML = all.map(function (g) {
      return '<button type="button" class="chip" data-genre="' + esc(g.value) + '" aria-pressed="' +
        (state.genre === g.value) + '">' + esc(g.label) + ' <span class="chip-n">' + g.n + '</span></button>';
    }).join('');
  }

  function matches(s) {
    if (state.genre && s.genre !== state.genre) return false;
    var terms = norm(state.q).trim().split(/\s+/).filter(Boolean);
    return terms.every(function (t) { return s._search.indexOf(t) !== -1; });
  }

  function renderList() {
    var shown = songs.filter(matches);
    listEl.innerHTML = shown.map(function (s) {
      return '<li><a class="song-row" href="song.html?id=' + encodeURIComponent(s.id) + '">' +
        '<span class="song-main"><span class="song-title"' + (s.lang ? ' lang="' + esc(s.lang) + '"' : '') + '>' + esc(s.title) +
        (s.titleAlt ? ' <span class="song-title-alt">' + esc(s.titleAlt) + '</span>' : '') + '</span>' +
        '<span class="song-artist">' + esc(s.artist) + '</span></span>' +
        '<span class="song-meta"><span class="tag">' + esc(s.genre) + '</span>' +
        '<span class="meta-key">Kunci <b>' + esc(s.key) + '</b></span>' +
        '<span class="meta-level">' + esc(s.level || '') + '</span></span>' +
        '</a></li>';
    }).join('');
    emptyEl.hidden = shown.length > 0;
    listEl.hidden = shown.length === 0;
    countEl.textContent = shown.length === songs.length
      ? songs.length + ' lagu'
      : shown.length + ' dari ' + songs.length + ' lagu';
  }

  function syncUrl() {
    var p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    if (state.genre) p.set('genre', state.genre);
    var qs = p.toString();
    history.replaceState(null, '', qs ? '?' + qs : location.pathname);
  }

  qInput.value = state.q;
  qInput.addEventListener('input', function () {
    state.q = qInput.value;
    renderList();
    syncUrl();
  });

  genresEl.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-genre]');
    if (!btn) return;
    state.genre = btn.getAttribute('data-genre');
    renderGenres();
    renderList();
    syncUrl();
  });

  document.getElementById('reset').addEventListener('click', function () {
    state.q = '';
    state.genre = '';
    qInput.value = '';
    renderGenres();
    renderList();
    syncUrl();
    qInput.focus();
  });

  renderGenres();
  renderList();
})();
