# Website Music — Lirik & Chord

Website lirik lagu dari berbagai genre, lengkap dengan chord. Pengunjung bisa memilih alat musik
(**Gitar, Ukulele, Piano, Bass**) dan melihat diagram cara memainkan setiap chord.

Dibuat dengan HTML, CSS, dan JavaScript biasa — tanpa framework dan tanpa proses build.

## Fitur

- Daftar lagu dengan pencarian (judul, artis, atau penggalan lirik) dan filter genre
- Halaman lagu dengan chord tepat di atas suku katanya
- Diagram chord untuk gitar, ukulele, piano, dan bass, dihitung otomatis untuk semua kunci
- Transpose naik/turun setengah nada (ejaan kres/mol menyesuaikan kunci)
- Klik chord di lirik untuk melihat diagramnya
- Ukuran teks, sembunyikan chord, gulir otomatis dengan 10 tingkat kecepatan
- Tema terang dan gelap, nyaman di HP maupun komputer, bisa dicetak
- Pilihan alat musik, ukuran teks, dan transpose tiap lagu diingat di browser

## Menjalankan di komputer

Cara paling mudah: buka `index.html` langsung di browser.

Atau jalankan server lokal kecil (butuh Node.js, tanpa install paket apa pun):

```
node tools/serve.js
```

Lalu buka http://localhost:5173

## Menambah lagu

Semua lagu ada di [`js/songs.js`](js/songs.js). Tambahkan satu objek baru ke dalam daftar `SONGS`:

```js
{
  id: 'judul-lagu',          // dipakai di alamat: song.html?id=judul-lagu (unik, huruf kecil, pakai tanda -)
  title: 'Judul Lagu',
  artist: 'Nama Artis',
  genre: 'Pop',              // genre baru otomatis muncul sebagai filter
  key: 'G',                  // kunci asli, mis. 'G', 'Am', 'Bb'
  tempo: 96,                 // opsional
  level: 'Mudah',            // opsional: Mudah / Sedang / Sulit
  capo: 2,                   // opsional
  body: [
    '{Verse 1}',
    '[G]Baris pertama [D]lagu',
    '[Em]Baris kedua [C]lagu',
    '',
    '{Chorus}',
    '[C]Reff [D]di sini'
  ].join('\n')
}
```

Aturan penulisan `body`:

| Tulisan | Artinya |
|---|---|
| `{Verse 1}` | Judul bagian lagu (Intro, Verse, Chorus, Bridge, Outro, …) |
| `[G]kata` | Chord ditulis di dalam kurung siku tepat sebelum suku kata tempat chord dimainkan |
| `te[G]lanjang` | Chord boleh di tengah kata |
| `[G] [D] [Em]` | Baris yang hanya berisi chord (intro/interlude) |
| `> teks` | Baris bantu di bawah baris lirik, mis. romaji atau terjemahan (bisa disembunyikan pengunjung) |
| baris kosong | Jeda antar kelompok baris |

### Lagu berbahasa Jepang (J-Pop) atau bahasa lain

Tambahkan `lang` dan, kalau perlu, `titleAlt` (judul dalam huruf latin, ikut dicari):

```js
{
  id: 'judul-lagu',
  title: 'ソーダ色の恋',
  titleAlt: 'Sōda-iro no Koi',
  lang: 'ja',
  genre: 'J-Pop',
  // ...
  body: [
    '{Verse 1}',
    '[D]夏の終わりの[A]帰り道',
    '> natsu no owari no kaerimichi'
  ].join('\n')
}
```

Teks Jepang tidak memakai spasi, jadi situs memecahnya per huruf supaya baris bisa turun di layar HP.
Pencarian juga mencari di baris romaji, jadi pengunjung bisa mencari dengan huruf latin.

Chord yang dikenali: mayor, `m`, `7`, `maj7`, `m7`, `6`, `m6`, `9`, `m9`, `maj9`, `add9`, `madd9`,
`sus2`, `sus4`, `7sus4`, `dim`, `dim7`, `m7b5`, `aug`, `5`, `11`, `13`, `mmaj7`, dan chord bass
(mis. `D/F#`).

Setelah menambah lagu, jalankan pemeriksaan otomatis untuk memastikan semua chord terbaca:

```
node tests/chords.test.js
```

## Mengganti nama situs

Ubah `name` di [`js/config.js`](js/config.js). Nama itu dipakai di header, footer, dan judul tab.

## Publikasi gratis dengan GitHub Pages

1. Push repo ini ke GitHub.
2. Buka **Settings → Pages** di repo.
3. Pada **Source** pilih **Deploy from a branch**, pilih branch `main` dan folder `/ (root)`, lalu **Save**.
4. Setelah satu-dua menit, situs tersedia di `https://<username>.github.io/Website-music/`.

## Struktur folder

```
index.html          Halaman depan (daftar lagu)
song.html           Halaman lagu
css/style.css       Semua tampilan, termasuk tema gelap
js/config.js        Nama situs
js/songs.js         Data lagu
js/music.js         Teori musik: baca chord, transpose
js/chords.js        Bentuk chord tiap alat musik + gambar diagram
js/home.js          Logika halaman depan
js/song.js          Logika halaman lagu
tests/              Pemeriksaan otomatis untuk chord dan data lagu
tools/serve.js      Server lokal sederhana
```

## Catatan hak cipta

Semua lagu bawaan adalah contoh: lirik dan nama artisnya karangan sendiri.
Lirik lagu yang sudah dirilis dilindungi hak cipta, jadi sebelum memasukkan lirik lagu orang lain
ke situs publik, pastikan kamu punya izin atau gunakan lagu yang sudah menjadi milik umum
(public domain), misalnya lagu daerah tradisional.
