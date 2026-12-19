/* Bentuk chord per alat musik dan gambar diagramnya (SVG).
 *
 * Gitar dan ukulele memakai "bentuk dasar" (mis. bentuk C, A, G, E, D).
 * Untuk chord lain, bentuk itu digeser ke atas fret: senar lepas menjadi
 * barre. Dipilih geseran yang paling dekat ke kepala gitar.
 * Format bentuk: satu karakter per senar dari senar paling rendah, x = tidak dibunyikan.
 */
(function (global) {
  'use strict';

  var M = global.Music;

  var GUITAR_SHAPES = {
    maj: { C: 'x32010', A: 'x02220', G: '320003', E: '022100', D: 'xx0232' },
    m: { A: 'x02210', E: '022000', D: 'xx0231' },
    '5': { E: '022xxx', A: 'x022xx' },
    '7': { C: 'x32310', A: 'x02020', G: '320001', E: '020100', D: 'xx0212' },
    maj7: { C: 'x32000', A: 'x02120', G: '320002', E: '021100', D: 'xx0222' },
    m7: { A: 'x02010', E: '020000', D: 'xx0211' },
    mmaj7: { A: 'x02110', E: '021000' },
    '6': { C: 'x32210', A: 'x02222', G: '320000', E: '022120', D: 'xx0202' },
    m6: { A: 'x02212', E: '022020', D: 'xx0201' },
    sus2: { A: 'x02200', D: 'xx0230' },
    sus4: { A: 'x02230', E: '022200', D: 'xx0233' },
    '7sus4': { A: 'x02030', E: '020200', D: 'xx0213' },
    dim: { A: 'x0121x', E: '0120xx' },
    dim7: { C: 'x3424x', E: '012020' },
    m7b5: { B: 'x2323x', E: '010030', A: 'x01013' },
    aug: { C: 'x32110', E: '032110' },
    add9: { C: 'x32030' },
    '9': { C: 'x3233x', E: '020102' }
  };

  var UKULELE_SHAPES = {
    maj: { C: '0003', G: '0232', F: '2010', A: '2100', D: '2220' },
    m: { A: '2000', D: '2210', G: '0231', E: '0432', C: '0333' },
    '5': { C: '0033', D: '2255' },
    '7': { C: '0001', G: '0212', A: '0100', D: '2223', E: '1202', F: '2313' },
    maj7: { C: '0002', G: '0222', A: '1100', D: '2224', F: '2410' },
    m7: { A: '0000', D: '2213', E: '0202', G: '0211', C: '3333' },
    '6': { C: '0000', F: '2213', G: '0202', D: '2222', A: '2424' },
    m6: { A: '2423', D: '2212', E: '0102', G: '0201' },
    sus2: { G: '0230', D: '2200', C: '0233', A: '2452' },
    sus4: { C: '0013', G: '0233', A: '2200', D: '0230' },
    '7sus4': { G: '0213', A: '0200', C: '0011' },
    dim: { C: '5323', A: '2353', E: '0401' },
    dim7: { C: '2323', B: '1212' },
    m7b5: { A: '2333', B: '2212' },
    aug: { C: '1003', A: '2110' },
    add9: { C: '0203', G: '0252', F: '0010' }
  };

  // Kalau bentuk untuk suatu jenis chord tidak ada, mainkan versi yang lebih sederhana.
  var SIMPLER = {
    '13': '7', '11': '7sus4', '9': '7', m9: 'm7', maj9: 'maj7',
    add9: 'maj', madd9: 'm', mmaj7: 'm', '7sus4': 'sus4',
    m7b5: 'dim', dim7: 'dim', dim: 'm', aug: 'maj',
    '6': 'maj', m6: 'm', sus2: 'maj', sus4: 'maj', '5': 'maj',
    maj7: 'maj', m7: 'm', '7': 'maj', m: 'maj'
  };

  var INSTRUMENTS = {
    gitar: { label: 'Gitar', type: 'fret', tuning: [4, 9, 2, 7, 11, 4], names: 'EADGBE', shapes: GUITAR_SHAPES },
    ukulele: { label: 'Ukulele', type: 'fret', tuning: [7, 0, 4, 9], names: 'GCEA', shapes: UKULELE_SHAPES },
    piano: { label: 'Piano', type: 'piano' },
    bass: { label: 'Bass', type: 'bass', tuning: [4, 9, 2, 7], names: 'EADG' }
  };

  function parseShape(str) {
    return str.split('').map(function (c) { return c === 'x' ? -1 : parseInt(c, 10); });
  }

  function qualityLabel(q) {
    return q === 'maj' ? '' : q;
  }

  /* Cari penjarian terbaik untuk gitar/ukulele. */
  function voiceFretted(inst, parsed) {
    var q = parsed.quality;
    var simplified = null;
    while (!inst.shapes[q]) {
      if (!SIMPLER[q]) return null;
      q = SIMPLER[q];
      simplified = q;
    }
    var best = null;
    var set = inst.shapes[q];
    Object.keys(set).forEach(function (rootName) {
      var base = parseShape(set[rootName]);
      var d = M.mod12(parsed.root - M.noteToPc(rootName));
      [d, d - 12].forEach(function (shift) {
        // Geser turun hanya boleh kalau tidak ada senar yang jadi di bawah fret 0.
        if (base.some(function (f) { return f >= 0 && f + shift < 0; })) return;
        var frets = base.map(function (f) { return f < 0 ? -1 : f + shift; });
        var played = frets.filter(function (f) { return f >= 0; });
        var max = Math.max.apply(null, played);
        if (max > 15) return;
        var fretted = played.filter(function (f) { return f > 0; });
        var min = fretted.length ? Math.min.apply(null, fretted) : 0;
        var span = max - min;
        var score = max + (span > 3 ? 8 : 0);
        if (!best || score < best.score) {
          var barre = null;
          if (shift > 0) {
            var opens = [];
            base.forEach(function (f, i) { if (f === 0) opens.push(i); });
            if (opens.length >= 2) barre = { fret: shift, from: opens[0], to: opens[opens.length - 1] };
          }
          best = { frets: frets, barre: barre, score: score };
        }
      });
    });
    if (!best) return null;
    best.simplified = simplified;
    return best;
  }

  /* ---------- Gambar SVG ---------- */

  function svgOpen(w, h, label) {
    return '<svg class="dg-svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h +
      '" role="img" aria-label="' + label + '">';
  }

  /* Diagram fret vertikal. dots: [{s, f, kind}] kind = 'root' | 'note' | 'fifth' */
  function fretBoxSVG(opts) {
    var n = opts.strings;
    var gap = n > 4 ? 15 : 19;
    var rowH = 18;
    var padL = 24;
    var padR = 12;
    var padT = 24;
    var rows = opts.rows;
    var w = padL + gap * (n - 1) + padR;
    var h = padT + rowH * rows + 18;
    var x = function (s) { return padL + s * gap; };
    var yMid = function (f) { return padT + (f - opts.base + 0.5) * rowH; };
    var out = svgOpen(w, h, opts.label);

    for (var j = 0; j <= rows; j++) {
      var y = padT + j * rowH;
      out += '<line class="dg-fret" x1="' + x(0) + '" y1="' + y + '" x2="' + x(n - 1) + '" y2="' + y + '"/>';
    }
    if (opts.base === 1) {
      out += '<rect class="dg-nut" x="' + (x(0) - 1) + '" y="' + (padT - 4) + '" width="' + (x(n - 1) - x(0) + 2) + '" height="4"/>';
    } else {
      out += '<text class="dg-base" x="' + (padL - 8) + '" y="' + (padT + rowH * 0.5 + 4) + '" text-anchor="end">' + opts.base + 'fr</text>';
    }
    for (var s = 0; s < n; s++) {
      out += '<line class="dg-string" x1="' + x(s) + '" y1="' + padT + '" x2="' + x(s) + '" y2="' + (padT + rows * rowH) + '"/>';
      if (opts.stringNames) {
        out += '<text class="dg-sname" x="' + x(s) + '" y="' + (h - 4) + '" text-anchor="middle">' + opts.stringNames.charAt(s) + '</text>';
      }
    }
    (opts.muted || []).forEach(function (s) {
      var cx = x(s), cy = padT - 12;
      out += '<path class="dg-mute" d="M' + (cx - 4) + ' ' + (cy - 4) + 'L' + (cx + 4) + ' ' + (cy + 4) + 'M' + (cx + 4) + ' ' + (cy - 4) + 'L' + (cx - 4) + ' ' + (cy + 4) + '"/>';
    });
    (opts.opens || []).forEach(function (o) {
      out += '<circle class="dg-open ' + (o.kind || '') + '" cx="' + x(o.s) + '" cy="' + (padT - 12) + '" r="4.5"/>';
    });
    if (opts.barre) {
      var b = opts.barre;
      out += '<rect class="dg-barre" x="' + (x(b.from) - 7) + '" y="' + (yMid(b.fret) - 7) + '" width="' + (x(b.to) - x(b.from) + 14) + '" height="14" rx="7"/>';
    }
    (opts.dots || []).forEach(function (d) {
      out += '<circle class="dg-dot ' + d.kind + '" cx="' + x(d.s) + '" cy="' + yMid(d.f) + '" r="6.5"/>';
    });
    return out + '</svg>';
  }

  function fretWindow(frets) {
    var fretted = frets.filter(function (f) { return f > 0; });
    if (!fretted.length) return { base: 1, rows: 4 };
    var min = Math.min.apply(null, fretted);
    var max = Math.max.apply(null, fretted);
    var base = max <= 4 ? 1 : min;
    return { base: base, rows: Math.max(4, max - base + 1) };
  }

  function frettedDiagram(inst, parsed, name) {
    var v = voiceFretted(inst, parsed);
    if (!v) return null;
    var pcs = M.chordPitchClasses(parsed);
    var win = fretWindow(v.frets);
    var dots = [], opens = [], muted = [];
    v.frets.forEach(function (f, s) {
      if (f < 0) { muted.push(s); return; }
      var isRoot = M.mod12(inst.tuning[s] + f) === parsed.root;
      if (f === 0) { opens.push({ s: s, kind: isRoot ? 'root' : '' }); return; }
      if (v.barre && f === v.barre.fret && s >= v.barre.from && s <= v.barre.to && !isRoot) return;
      dots.push({ s: s, f: f, kind: isRoot ? 'root' : 'note' });
    });
    var code = v.frets.map(function (f) { return f < 0 ? 'x' : f; }).join(' ');
    var notes = [];
    if (v.simplified !== null) {
      notes.push('Disederhanakan menjadi ' + parsed.rootName + qualityLabel(v.simplified));
    }
    if (parsed.bassName) notes.push('Bass: ' + parsed.bassName);
    return {
      svg: fretBoxSVG({
        strings: inst.tuning.length,
        base: win.base,
        rows: win.rows,
        dots: dots,
        opens: opens,
        muted: muted,
        barre: v.barre,
        stringNames: inst.names,
        label: inst.label + ' ' + name + ': ' + code
      }),
      code: code,
      notes: notes,
      pcs: pcs
    };
  }

  function bassDiagram(inst, parsed, name) {
    var root = parsed.bass !== null ? parsed.bass : parsed.root;
    var fifth = M.mod12(root + 7);
    var dots = [], opens = [];
    inst.tuning.forEach(function (t, s) {
      for (var f = 0; f <= 5; f++) {
        var pc = M.mod12(t + f);
        var kind = pc === root ? 'root' : pc === fifth ? 'fifth' : null;
        if (!kind) continue;
        if (f === 0) opens.push({ s: s, kind: kind });
        else dots.push({ s: s, f: f, kind: kind });
      }
    });
    var flat = /b/.test(parsed.bassName || parsed.rootName);
    var rootName = M.pcToNote(root, flat);
    return {
      svg: fretBoxSVG({
        strings: 4, base: 1, rows: 5, dots: dots, opens: opens, muted: [],
        stringNames: inst.names,
        label: 'Bass ' + name + ': nada dasar ' + rootName
      }),
      notes: ['Nada dasar ' + rootName + ' · kuint ' + M.pcToNote(fifth, flat)]
    };
  }

  function pianoDiagram(parsed, name) {
    var W = 16, H = 64, BW = 10, BH = 40;
    var whitePcs = [0, 2, 4, 5, 7, 9, 11];
    var blackAfter = { 1: 0, 3: 1, 6: 3, 8: 4, 10: 5 }; // pc hitam -> indeks putih di kirinya
    var iv = (M.QUALITIES[parsed.quality] || M.QUALITIES.maj)
      .map(function (i) { return M.mod12(i); })
      .sort(function (a, b) { return a - b; });
    var on = {};
    iv.forEach(function (i) { on[parsed.root + i] = true; });
    var flat = /b/.test(parsed.rootName);
    var w = W * 14 + 1, h = H + 1;
    var out = svgOpen(w, h, 'Piano ' + name);
    for (var o = 0; o < 2; o++) {
      whitePcs.forEach(function (pc, idx) {
        var abs = o * 12 + pc;
        var cls = 'pk-white' + (on[abs] ? ' on' : '') + (on[abs] && pc === parsed.root ? ' root' : '');
        out += '<rect class="' + cls + '" x="' + ((o * 7 + idx) * W + 0.5) + '" y="0.5" width="' + W + '" height="' + H + '" rx="2"/>';
      });
    }
    for (var o2 = 0; o2 < 2; o2++) {
      Object.keys(blackAfter).forEach(function (k) {
        var pc = +k;
        var abs = o2 * 12 + pc;
        var cls = 'pk-black' + (on[abs] ? ' on' : '') + (on[abs] && pc === parsed.root ? ' root' : '');
        var xPos = (o2 * 7 + blackAfter[k] + 1) * W - BW / 2 + 0.5;
        out += '<rect class="' + cls + '" x="' + xPos + '" y="0.5" width="' + BW + '" height="' + BH + '" rx="1.5"/>';
      });
    }
    out += '</svg>';
    var names = iv.map(function (i) { return M.pcToNote(parsed.root + i, flat); });
    var notes = [names.join(' – ')];
    if (parsed.bassName) notes.push('Bass: ' + parsed.bassName);
    return { svg: out, notes: notes };
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* Hasilkan HTML <figure> berisi diagram chord untuk alat musik tertentu. */
  function renderDiagram(name, instrumentKey) {
    var inst = INSTRUMENTS[instrumentKey] || INSTRUMENTS.gitar;
    var parsed = M.parseChord(name);
    var d = null;
    if (parsed) {
      if (inst.type === 'fret') d = frettedDiagram(inst, parsed, name);
      else if (inst.type === 'bass') d = bassDiagram(inst, parsed, name);
      else d = pianoDiagram(parsed, name);
    }
    var safe = escapeHtml(name);
    if (!d) {
      return '<figure class="diagram diagram-missing"><figcaption>' + safe +
        '</figcaption><p class="dg-note">Diagram belum tersedia</p></figure>';
    }
    return '<figure class="diagram diagram-' + inst.type + '"><figcaption>' + safe + '</figcaption>' + d.svg +
      d.notes.map(function (t) { return '<p class="dg-note">' + escapeHtml(t) + '</p>'; }).join('') +
      '</figure>';
  }

  global.Chords = {
    INSTRUMENTS: INSTRUMENTS,
    GUITAR_SHAPES: GUITAR_SHAPES,
    UKULELE_SHAPES: UKULELE_SHAPES,
    voiceFretted: voiceFretted,
    renderDiagram: renderDiagram,
    escapeHtml: escapeHtml
  };
})(typeof window !== 'undefined' ? window : globalThis);
