/* Jalankan: node tests/chords.test.js
 * Memeriksa bahwa setiap bentuk jari membunyikan nada yang benar,
 * dan bahwa transpose serta penjarian otomatis menghasilkan chord yang tepat. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = { console };
ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of ['music.js', 'chords.js', 'songs.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8'), ctx, { filename: f });
}
const { Music: M, Chords: C } = ctx;

let failures = 0;
let checks = 0;
function check(ok, msg) {
  checks++;
  if (!ok) { failures++; console.error('GAGAL:', msg); }
}

function soundedPcs(tuning, frets) {
  return frets.map((f, s) => (f < 0 ? null : M.mod12(tuning[s] + f))).filter((x) => x !== null);
}

function verifyVoicing(inst, chordName, frets) {
  const p = M.parseChord(chordName);
  const allowed = new Set(M.chordPitchClasses(p));
  const sounded = soundedPcs(inst.tuning, frets);
  check(sounded.every((pc) => allowed.has(pc)), `${inst.label} ${chordName} [${frets}] berisi nada di luar chord`);
  check(sounded.includes(p.root), `${inst.label} ${chordName} [${frets}] tidak membunyikan nada dasar`);
}

// 1. Semua bentuk dasar di kamus benar.
for (const key of ['gitar', 'ukulele']) {
  const inst = C.INSTRUMENTS[key];
  for (const [q, roots] of Object.entries(inst.shapes)) {
    check(M.QUALITIES[q], `${key}: jenis chord ${q} tidak dikenal`);
    for (const [root, shape] of Object.entries(roots)) {
      check(shape.length === inst.tuning.length, `${key} ${root}${q}: jumlah senar salah`);
      const frets = shape.split('').map((c) => (c === 'x' ? -1 : +c));
      verifyVoicing(inst, root + (q === 'maj' ? '' : q), frets);
    }
  }
}

// 2. Penjarian otomatis untuk 12 nada x semua jenis chord yang punya bentuk.
for (const key of ['gitar', 'ukulele']) {
  const inst = C.INSTRUMENTS[key];
  for (const q of Object.keys(inst.shapes)) {
    for (const root of M.SHARP) {
      const name = root + (q === 'maj' ? '' : q);
      const v = C.voiceFretted(inst, M.parseChord(name));
      check(v && !v.simplified, `${key} ${name}: tidak ada penjarian`);
      if (v) {
        verifyVoicing(inst, name, v.frets);
        const fretted = v.frets.filter((f) => f > 0);
        if (fretted.length) {
          const span = Math.max(...fretted) - Math.min(...fretted);
          check(span <= 4, `${key} ${name} [${v.frets}]: rentang jari ${span} fret, terlalu lebar`);
        }
      }
    }
  }
}

// 3. Contoh terkenal.
const expect = { gitar: { F: '1 3 3 2 1 1', Bm: 'x 2 4 4 3 2', G: '3 2 0 0 0 3', 'C#m': 'x 4 6 6 5 4' }, ukulele: { C: '0 0 0 3', Bb: '3 2 1 1' } };
for (const [key, list] of Object.entries(expect)) {
  for (const [name, want] of Object.entries(list)) {
    const v = C.voiceFretted(C.INSTRUMENTS[key], M.parseChord(name));
    const got = v.frets.map((f) => (f < 0 ? 'x' : f)).join(' ');
    check(got === want, `${key} ${name}: dapat ${got}, harusnya ${want}`);
  }
}

// 4. Transpose dan ejaan.
const t = [
  ['C', 2, false, 'D'], ['Am', 3, false, 'Cm'], ['D/F#', 2, false, 'E/G#'],
  ['G', 3, true, 'Bb'], ['Fmaj7', -1, false, 'Emaj7'], ['C#m7', 1, false, 'Dm7'], ['Eb', 0, true, 'Eb']
];
for (const [chord, n, flat, want] of t) {
  const got = M.transposeChord(chord, n, flat);
  check(got === want, `transpose ${chord} ${n}: dapat ${got}, harusnya ${want}`);
}
check(M.prefersFlats('C', 5) === true, 'kunci F harus pakai mol');
check(M.prefersFlats('C', 2) === false, 'kunci D harus pakai kres');
check(M.prefersFlats('Am', 5) === true, 'kunci Dm harus pakai mol');

// 5. Semua chord di data lagu bisa dibaca dan punya diagram untuk tiap alat musik.
for (const song of ctx.SONGS) {
  for (const k of ['id', 'title', 'artist', 'genre', 'key', 'body']) check(song[k], `lagu ${song.id}: kolom ${k} kosong`);
  const chords = [...song.body.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]);
  for (const ch of chords) {
    const p = M.parseChord(ch);
    check(p && p.known, `lagu ${song.id}: chord "${ch}" tidak dikenal`);
    for (const inst of Object.keys(C.INSTRUMENTS)) {
      const html = C.renderDiagram(ch, inst);
      check(!html.includes('diagram-missing'), `lagu ${song.id}: tidak ada diagram ${inst} untuk ${ch}`);
    }
  }
}
const ids = ctx.SONGS.map((s) => s.id);
check(new Set(ids).size === ids.length, 'ada id lagu yang dobel');

console.log(failures ? `${failures} dari ${checks} pemeriksaan GAGAL` : `Semua ${checks} pemeriksaan lolos`);
process.exit(failures ? 1 : 0);
