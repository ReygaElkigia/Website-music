/* Teori musik dasar: membaca nama chord, nada penyusunnya, dan transpose. */
(function (global) {
  'use strict';

  var SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  var FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  var LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  // Interval (dalam semitone dari akar) untuk tiap jenis chord.
  var QUALITIES = {
    maj: [0, 4, 7],
    m: [0, 3, 7],
    '5': [0, 7],
    '7': [0, 4, 7, 10],
    maj7: [0, 4, 7, 11],
    m7: [0, 3, 7, 10],
    mmaj7: [0, 3, 7, 11],
    '6': [0, 4, 7, 9],
    m6: [0, 3, 7, 9],
    sus2: [0, 2, 7],
    sus4: [0, 5, 7],
    '7sus4': [0, 5, 7, 10],
    dim: [0, 3, 6],
    dim7: [0, 3, 6, 9],
    m7b5: [0, 3, 6, 10],
    aug: [0, 4, 8],
    add9: [0, 4, 7, 2],
    madd9: [0, 3, 7, 2],
    '9': [0, 4, 7, 10, 2],
    m9: [0, 3, 7, 10, 2],
    maj9: [0, 4, 7, 11, 2],
    '11': [0, 4, 7, 10, 2, 5],
    '13': [0, 4, 7, 10, 2, 9]
  };

  // Cara penulisan lain yang sering dipakai di buku chord.
  var ALIASES = {
    '': 'maj', M: 'maj', maj: 'maj', major: 'maj',
    m: 'm', min: 'm', '-': 'm', minor: 'm',
    '5': '5',
    '7': '7', dom7: '7',
    maj7: 'maj7', M7: 'maj7', Maj7: 'maj7', 'Δ': 'maj7', 'Δ7': 'maj7',
    m7: 'm7', min7: 'm7', '-7': 'm7',
    mmaj7: 'mmaj7', mM7: 'mmaj7', 'm(maj7)': 'mmaj7', minmaj7: 'mmaj7',
    '6': '6', m6: 'm6', min6: 'm6',
    sus2: 'sus2', '2': 'add9',
    sus: 'sus4', sus4: 'sus4',
    '7sus4': '7sus4', '7sus': '7sus4',
    dim: 'dim', 'o': 'dim', '°': 'dim',
    dim7: 'dim7', 'o7': 'dim7', '°7': 'dim7',
    m7b5: 'm7b5', 'm7-5': 'm7b5', 'ø': 'm7b5', 'ø7': 'm7b5',
    aug: 'aug', '+': 'aug',
    add9: 'add9', add2: 'add9',
    madd9: 'madd9', 'm(add9)': 'madd9',
    '9': '9', m9: 'm9', maj9: 'maj9', M9: 'maj9',
    '11': '11', '13': '13'
  };

  // Akord yang memakai tanda mol (b) lebih enak dibaca dengan nama mol.
  var FLAT_MAJOR_ROOTS = [5, 10, 3, 8, 1, 6]; // F Bb Eb Ab Db Gb
  var FLAT_MINOR_ROOTS = [2, 7, 0, 5, 10, 3]; // Dm Gm Cm Fm Bbm Ebm

  function mod12(n) { return ((n % 12) + 12) % 12; }

  function noteToPc(name) {
    if (!name) return null;
    var pc = LETTER[name.charAt(0)];
    if (pc === undefined) return null;
    for (var i = 1; i < name.length; i++) {
      if (name.charAt(i) === '#') pc++;
      else if (name.charAt(i) === 'b') pc--;
    }
    return mod12(pc);
  }

  function pcToNote(pc, flat) {
    return (flat ? FLAT : SHARP)[mod12(pc)];
  }

  function guessQuality(suffix) {
    if (/^m(?!aj)/.test(suffix)) return /^m7/.test(suffix) ? 'm7' : 'm';
    if (/maj7|M7/.test(suffix)) return 'maj7';
    if (/^(7|9|11|13)/.test(suffix)) return '7';
    return 'maj';
  }

  var CHORD_RE = /^([A-G](?:#|b)?)([^/]*)(?:\/([A-G](?:#|b)?))?$/;

  function parseChord(text) {
    var m = CHORD_RE.exec(String(text).trim());
    if (!m) return null;
    var suffix = m[2];
    var known = Object.prototype.hasOwnProperty.call(ALIASES, suffix);
    return {
      text: m[0],
      rootName: m[1],
      root: noteToPc(m[1]),
      suffix: suffix,
      quality: known ? ALIASES[suffix] : guessQuality(suffix),
      known: known,
      bassName: m[3] || null,
      bass: m[3] ? noteToPc(m[3]) : null
    };
  }

  function chordPitchClasses(parsed) {
    var iv = QUALITIES[parsed.quality] || QUALITIES.maj;
    return iv.map(function (i) { return mod12(parsed.root + i); });
  }

  function prefersFlats(keyText, steps) {
    var key = parseChord(keyText);
    if (!key) return false;
    var pc = mod12(key.root + steps);
    var list = key.quality === 'm' ? FLAT_MINOR_ROOTS : FLAT_MAJOR_ROOTS;
    return list.indexOf(pc) !== -1;
  }

  function transposeChord(text, steps, flat) {
    if (!steps) return text;
    var p = parseChord(text);
    if (!p) return text;
    var out = pcToNote(p.root + steps, flat) + p.suffix;
    if (p.bass !== null) out += '/' + pcToNote(p.bass + steps, flat);
    return out;
  }

  global.Music = {
    SHARP: SHARP,
    FLAT: FLAT,
    QUALITIES: QUALITIES,
    mod12: mod12,
    noteToPc: noteToPc,
    pcToNote: pcToNote,
    parseChord: parseChord,
    chordPitchClasses: chordPitchClasses,
    prefersFlats: prefersFlats,
    transposeChord: transposeChord
  };
})(typeof window !== 'undefined' ? window : globalThis);
