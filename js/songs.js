/* Data lagu.
 *
 * Semua lagu di bawah adalah CONTOH: lirik dan nama artisnya karangan sendiri.
 * Ganti atau tambahkan lagu dengan format yang sama (lihat README.md).
 *
 * Format body:
 *   {Verse 1}            -> judul bagian lagu
 *   [G]Kata [D]kata      -> chord ditulis di dalam kurung siku, tepat sebelum suku kata
 *   baris kosong         -> jeda antar baris
 */
var SONGS = [
  {
    id: 'pagi-di-jendela',
    title: 'Pagi di Jendela',
    artist: 'Rana Aksara',
    genre: 'Pop',
    key: 'G',
    tempo: 96,
    level: 'Mudah',
    body: [
      '{Intro}',
      '[G] [D] [Em] [C]',
      '',
      '{Verse 1}',
      '[G]Cahaya pagi [D]masuk pelan',
      '[Em]Lewat jendela [C]kamar kita',
      '[G]Kopi hangat [D]di atas meja',
      '[C]Hari baru [D]sudah tiba',
      '',
      '{Chorus}',
      '[C]Biar [D]dunia berlari',
      '[G]Kita [D/F#]tetap di [Em]sini',
      '[C]Satu [D]lagu sederhana',
      '[G]Cukup untuk [D]bahagia [G]',
      '',
      '{Verse 2}',
      '[G]Langit biru [D]tanpa awan',
      '[Em]Burung kecil [C]bernyanyi riang',
      '[G]Tak perlu [D]banyak alasan',
      '[C]Untuk ter[D]senyum hari ini'
    ].join('\n')
  },
  {
    id: 'jalan-raya-malam',
    title: 'Jalan Raya Malam',
    artist: 'Garis Depan',
    genre: 'Rock',
    key: 'E',
    tempo: 140,
    level: 'Sedang',
    body: [
      '{Intro}',
      '[E5] [G5] [A5] [E5]',
      '',
      '{Verse 1}',
      '[E5]Lampu kota [G5]menyala [A5]terang',
      '[E5]Mesin menderu [G5]di jalan [A5]panjang',
      '[C#m]Angin malam [A]menampar wajah',
      '[B]Tak ada kata [B7]menyerah',
      '',
      '{Chorus}',
      '[A]Lari, [B]lari, [E]terus lari',
      '[C#m]Kejar [A]mimpi sampai [B]pagi',
      '[A]Teriak[B]kan sekeras [E]hati',
      '[C#m]Malam [A]ini milik [B]kita [E5]'
    ].join('\n')
  },
  {
    id: 'surat-terakhir',
    title: 'Surat Terakhir',
    artist: 'Dimas Prawira',
    genre: 'Balada',
    key: 'C',
    tempo: 72,
    level: 'Mudah',
    body: [
      '{Verse 1}',
      '[C]Kutulis surat [G/B]di bawah lampu',
      '[Am]Tinta yang luntur [Em]oleh air mata',
      '[F]Semua cerita [C]tentang kita',
      '[Dm]Tersimpan rapi [G]dalam kata',
      '',
      '{Chorus}',
      '[F]Jika [G]esok kau [Em]membaca',
      '[Am]Ingatlah [F]kita pernah [G]ada',
      '[F]Walau [G]jarak me[Em]misahkan',
      '[Am]Hati [Dm]tetap [G]satu ar[C]ah',
      '',
      '{Verse 2}',
      '[C]Kulipat pelan [G/B]lalu kusimpan',
      '[Am]Di laci tua [Em]dekat jendela',
      '[F]Bila kau rindu [C]bukalah saja',
      '[Dm]Aku ada [G]di sana'
    ].join('\n')
  },
  {
    id: 'hujan-di-kafe',
    title: 'Hujan di Kafe',
    artist: 'Trio Senandika',
    genre: 'Jazz',
    key: 'F',
    tempo: 84,
    level: 'Sulit',
    body: [
      '{Intro}',
      '[Fmaj7] [Dm7] [Gm7] [C7]',
      '',
      '{Verse 1}',
      '[Fmaj7]Rintik hujan [Dm7]di kaca kafe',
      '[Gm7]Lagu lama [C7]mengalun pelan',
      '[Am7]Secangkir [D7]teh mulai dingin',
      '[Gm7]Menunggu [C9]kau datang',
      '',
      '{Chorus}',
      '[Bbmaj7]Waktu [Bbm6]berhenti se[Am7]jenak',
      '[D7]Saat kau [Gm7]menyapa',
      '[Gm7]Dunia [C7]menjadi [Fmaj7]jazz',
      '[Dm7]Dan kita [Gm7]berdua [C7sus4] [C7]'
    ].join('\n')
  },
  {
    id: 'ladang-ilalang',
    title: 'Ladang Ilalang',
    artist: 'Kirana Wulan',
    genre: 'Folk',
    key: 'D',
    tempo: 88,
    level: 'Mudah',
    body: [
      '{Verse 1}',
      '[D]Di ujung [Dsus4]ladang [D]ilalang',
      '[G]Angin sore [D]menyapa',
      '[Bm]Kakiku te[G]lanjang menapak',
      '[A]Tanah yang [Asus4]penuh [A]cerita',
      '',
      '{Chorus}',
      '[G]Pulanglah, [D]pulanglah',
      '[A]Rumah selalu [Bm]menanti',
      '[G]Lampu kecil [D]di beranda',
      '[A]Menyala [D]setiap hari',
      '',
      '{Outro}',
      '[D] [Dsus2] [D] [Dsus4] [D]'
    ].join('\n')
  },
  {
    id: 'santai-saja',
    title: 'Santai Saja',
    artist: 'Ombak Selatan',
    genre: 'Reggae',
    key: 'A',
    tempo: 76,
    level: 'Mudah',
    body: [
      '{Verse 1}',
      '[A]Matahari [D]tepat di atas kepala',
      '[A]Pasir putih [E]hangat di kaki',
      '[A]Tak perlu [D]buru-buru, kawan',
      '[E]Santai saja [A]hari ini',
      '',
      '{Chorus}',
      '[D]Santai, [E]santai [A]saja',
      '[F#m]Hidup tak [D]usah [E]dipaksa',
      '[D]Ikuti [E]irama [A]ombak',
      '[F#m]Semua [E]akan [A]baik saja'
    ].join('\n')
  },
  {
    id: 'kereta-pukul-lima',
    title: 'Kereta Pukul Lima',
    artist: 'Bayu & Para Senar',
    genre: 'Blues',
    key: 'A',
    tempo: 66,
    level: 'Sedang',
    body: [
      '{Verse 1}',
      '[A7]Kereta pukul lima, berangkat tanpa [A7]aku',
      '[D7]Kereta pukul lima, berangkat tanpa [A7]aku',
      '[E7]Tiket di saku, tapi [D7]hatiku tertinggal di [A7]situ [E7]',
      '',
      '{Verse 2}',
      '[A7]Stasiun mulai sepi, lampu redup satu-[A7]satu',
      '[D7]Stasiun mulai sepi, lampu redup satu-[A7]satu',
      '[E7]Kupetik gitar tua, me[D7]nyanyikan lagu [A7]rindu [E9]'
    ].join('\n')
  },
  {
    id: 'goyang-pelan',
    title: 'Goyang Pelan',
    artist: 'Neng Sari',
    genre: 'Dangdut',
    key: 'Am',
    tempo: 120,
    level: 'Mudah',
    body: [
      '{Verse 1}',
      '[Am]Malam minggu [Dm]bulan purnama',
      '[G]Musik mengalun [C]di balai desa',
      '[F]Semua datang [Dm]bersuka ria',
      '[E]Tua dan muda [E7]bersama',
      '',
      '{Chorus}',
      '[Am]Goyang [Dm]pelan, goyang [Am]pelan',
      '[G]Ikuti suara [C]gendang',
      '[F]Jangan [Dm]malu, ayo [Am]turun',
      '[E7]Kita berdendang [Am]senang'
    ].join('\n')
  }
];

if (typeof globalThis !== 'undefined') globalThis.SONGS = SONGS;
