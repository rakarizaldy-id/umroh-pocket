export const CHECKLIST_GROUPS = [
  { id: 'ibadah', title: 'Tas Ibadah / Selempang (Ke Masjid)', icon: 'mosque' },
  { id: 'dokumen', title: 'Dokumen & Keuangan', icon: 'doc' },
  { id: 'kabin', title: 'Tas Kabin Pesawat', icon: 'plane' },
  { id: 'bagasi', title: 'Koper Bagasi & Obat-obatan', icon: 'bag' },
  { id: 'pra', title: 'Persiapan Sebelum Berangkat', icon: 'check' },
];

export const DEFAULT_CHECKLIST = [
  // TAS IBADAH
  { id: 'c1', group: 'ibadah', gender: 'all', text: 'Kantong sandal serut / tote bag kecil (bawa sandal masuk masjid)', done: false },
  { id: 'c2', group: 'ibadah', gender: 'all', text: 'Botol minum kosong / botol semprot wajah (wudhu / pendingin)', done: false },
  { id: 'c3', group: 'ibadah', gender: 'all', text: 'Sajadah travel tipis (untuk sholat di pelataran)', done: false },
  { id: 'c4', group: 'ibadah', gender: 'all', text: 'Kacamata hitam (silau marmer Masjidil Haram siang hari)', done: false },
  { id: 'c5', group: 'ibadah', gender: 'all', text: 'Powerbank + kabel pendek untuk iPhone', done: false },
  { id: 'c6', group: 'ibadah', gender: 'all', text: 'Lip balm & hand cream TANPA pewangi (non-perfume untuk Ihram)', done: false },
  { id: 'c7', group: 'ibadah', gender: 'all', text: 'Tisu kering & tisu basah tanpa alkohol/pewangi', done: false },
  { id: 'c8-p', group: 'ibadah', gender: 'pria', text: 'Sabuk ihram / tas pinggang (aman simpan HP & uang saat pakai kain ihram)', done: false },
  { id: 'c8-w', group: 'ibadah', gender: 'wanita', text: 'Gunting lipat kecil (taruh bagasi saat terbang, bawa untuk Tahallul ± 1 ruas jari)', done: false },
  { id: 'c8-w2', group: 'ibadah', gender: 'wanita', text: 'Kaus kaki anti-slip cadangan & peniti/jarum pentul ekstra', done: false },

  // DOKUMEN & KEUANGAN
  { id: 'c9', group: 'dokumen', gender: 'all', text: 'Paspor asli (masa berlaku > 6 bulan) & fotokopi', done: false },
  { id: 'c10', group: 'dokumen', gender: 'all', text: 'Visa Umroh, tiket pesawat & voucher hotel (cetak + simpan di HP)', done: false },
  { id: 'c11', group: 'dokumen', gender: 'all', text: 'Kartu vaksin Meningitis / buku kuning (jika dipersyaratkan)', done: false },
  { id: 'c12', group: 'dokumen', gender: 'all', text: 'Uang tunai Riyal Saudi (SAR) pecahan kecil (5, 10, 50 SAR)', done: false },
  { id: 'c13', group: 'dokumen', gender: 'all', text: 'Kartu ATM/Debit berlogo Visa/Mastercard (aktif transaksi luar negeri)', done: false },
  { id: 'c14', group: 'dokumen', gender: 'all', text: 'ID Card / kalung identitas rombongan travel', done: false },

  // TAS KABIN
  { id: 'c15-p', group: 'kabin', gender: 'pria', text: 'Kain Ihram pria (2 lembar: izar & rida) + sabuk ihram / peniti besar', done: false },
  { id: 'c16-p', group: 'kabin', gender: 'pria', text: 'Sandal gunung / sandal jepit empuk (jari & mata kaki terbuka saat Ihram)', done: false },
  { id: 'c15-w', group: 'kabin', gender: 'wanita', text: 'Gamis / abaya ihram longgar & tidak menerawang + khimar menutup dada', done: false },
  { id: 'c16-w', group: 'kabin', gender: 'wanita', text: 'Mukena travel tipis, ciput & kaus kaki nyaman untuk di pesawat/Miqat', done: false },
  { id: 'c17', group: 'kabin', gender: 'all', text: 'Jaket tipis & kaus kaki hangat (AC pesawat dingin)', done: false },
  { id: 'c18', group: 'kabin', gender: 'all', text: 'Obat pribadi rutin & minyak angin / tolak angin', done: false },
  { id: 'c19', group: 'kabin', gender: 'all', text: 'Adaptor colokan kaki 3 Saudi (Tipe G / UK) + charger iPhone', done: false },

  // BAGASI
  { id: 'c20-p', group: 'bagasi', gender: 'pria', text: 'Baju koko / gamis pria, celana longgar & pakaian dalam (untuk setelah Tahallul)', done: false },
  { id: 'c21-p', group: 'bagasi', gender: 'pria', text: 'Peci / kopiah & sandal/sepatu jalan nyaman (dipakai setelah Tahallul)', done: false },
  { id: 'c20-w', group: 'bagasi', gender: 'wanita', text: 'Gamis / abaya harian menyerap keringat, manset tangan & legging dalaman', done: false },
  { id: 'c21-w', group: 'bagasi', gender: 'wanita', text: 'Pembalut / pantyliner & konsultasi obat penunda haid (bila diperlukan)', done: false },
  { id: 'c22', group: 'bagasi', gender: 'all', text: 'Sabun, sampo & deodoran non-perfume (untuk dipakai selama Ihram)', done: false },
  { id: 'c23', group: 'bagasi', gender: 'all', text: 'Obat batuk, flu, radang tenggorokan, diare, vitamin & koyo/counterpain', done: false },
  { id: 'c24', group: 'bagasi', gender: 'all', text: 'Plester luka / pelindung lecet kaki (banyak jalan kaki)', done: false },
  { id: 'c25', group: 'bagasi', gender: 'all', text: 'Masker medis (pelindung debu & mencegah tertular batuk di keramaian)', done: false },
  { id: 'c26', group: 'bagasi', gender: 'all', text: 'Tali jemuran travel / hanger lipat & detergen saset secukupnya', done: false },
  { id: 'c27', group: 'bagasi', gender: 'all', text: 'Tas lipat ekstra untuk oleh-oleh pulang', done: false },

  // PRA BERANGKAT
  { id: 'c28', group: 'pra', gender: 'all', text: 'Install & daftar akun aplikasi Nusuk (untuk izin masuk Raudhah Madinah)', done: false },
  { id: 'c29', group: 'pra', gender: 'all', text: 'Siapkan paket Roaming / eSIM Arab Saudi', done: false },
  { id: 'c30', group: 'pra', gender: 'all', text: 'Kumpulkan semua Titipan Doa keluarga & masukkan ke aplikasi ini', done: false },
  { id: 'c31', group: 'pra', gender: 'all', text: 'Isi data Hotel Makkah, Hotel Madinah & nomor Muthawif di Kartu Darurat', done: false },
];

export const IHRAM_RULES = {
  all: [
    { title: 'Wewangian / Parfum', desc: 'Dilarang memakai parfum, sabun wangi, sampo wangi, tisu basah berpewangi, atau lip balm beraroma di badan maupun pakaian.' },
    { title: 'Memotong Rambut & Kuku', desc: 'Dilarang mencabut/memotong rambut, bulu badan, atau menggunting kuku (kecuali kuku patah yang menyakitkan).' },
    { title: 'Hubungan Suami Istri & Bercumbu', desc: 'Dilarang berhubungan badan, mencium dengan syahwat, atau melakukan akad nikah/lamaran.' },
    { title: 'Berburu & Mematahkan Tumbuhan Haram', desc: 'Dilarang berburu hewan darat serta memotong/mencabut pohon di Tanah Haram.' },
    { title: 'Berdebat, Berkata Kotor & Maksiat', desc: 'Jaga lisan, kesabaran, dan hindari pertengkaran di tengah padatnya jemaah.' },
  ],
  pria: [
    { title: 'Pakaian Berjahit (Membentuk Tubuh)', desc: 'Dilarang memakai celana dalam, kaus, kemeja, atau celana biasa. Hanya 2 lembar kain ihram (izar & rida).' },
    { title: 'Penutup Kepala yang Menempel', desc: 'Dilarang memakai peci, topi, sorban, atau menarik kain ihram untuk menutupi kepala.' },
    { title: 'Alas Kaki Menutup Mata Kaki', desc: 'Dilarang memakai sepatu tertutup atau kaus kaki. Gunakan sandal yang menampakkan mata kaki & bagian atas kaki.' },
  ],
  wanita: [
    { title: 'Cadar (Niqab) & Sarung Tangan', desc: 'Dilarang memakai cadar yang diikat ke wajah dan sarung tangan (HR. Bukhari). Boleh menurunkan ujung kerudung menutupi wajah sejenak saat berpapasan dengan non-mahram.' },
    { title: 'Pakaian Syar\'i Biasa Tetap Boleh', desc: 'Wanita tetap memakai pakaian berjahit harian yang longgar & menutup aurat, memakai kaus kaki & sepatu/sandal nyaman, dan tidak harus berwarna putih.' },
  ],
  allowedByGender: {
    pria: [
      'Mandi & keramas dengan air saja atau sabun/sampo TANPA pewangi',
      'Mengganti kain ihram jika kotor, basah, atau berkeringat',
      'Memakai sabuk ihram, tas pinggang, jam tangan, kacamata, dan membawa iPhone',
      'Menggunakan payung atau berteduh di bawah atap/mobil (tidak menempel langsung di kepala)',
      'Menggaruk kepala/badan dengan lembut asal tidak sengaja mencabut rambut',
      'Memakai vaseline / lip balm murni tanpa pewangi untuk bibir pecah-pecah',
      'Memakai masker medis jika diperlukan untuk kesehatan',
    ],
    wanita: [
      'Memakai pakaian berjahit biasa yang syar\'i, longgar, dan tidak menerawang (bebas warna)',
      'Memakai kaus kaki, sandal tertutup/sepatu nyaman, jam tangan, kacamata, dan membawa tas selempang',
      'Mandi & keramas dengan air saja atau sabun/sampo TANPA pewangi',
      'Menyisir pelan dengan jari atau mengikat rambut dengan lembut (jika rambut rontok tidak sengaja tidak berdosa)',
      'Menurunkan ujung khimar menutupi wajah sejenak saat berpapasan dengan non-mahram (tanpa diikat seperti cadar)',
      'Memakai vaseline / lip balm / pelembap murni TANPA pewangi untuk kulit & bibir kering',
      'Memakai masker medis jika sangat diperlukan untuk kesehatan (hindari cadar ikat khusus)',
    ],
  },
};

export function getUmrohPillars(gender = 'pria') {
  const isWanita = gender === 'wanita';
  return [
    {
      step: 1,
      title: 'Ihram (Niat dari Miqat)',
      desc: isWanita
        ? 'Mandi sunnah, pakai pakaian syar\'i (tanpa cadar ikat & sarung tangan), lalu niat "Labbaika Allāhumma ‘Umratan" (boleh tambah niat Isytirat jika khawatir haid) & perbanyak Talbiyah dengan suara lirih.'
        : 'Mandi sunnah, pakai 2 lembar kain ihram tanpa pakaian berjahit, lalu niat "Labbaika Allāhumma ‘Umratan" di Miqat & perbanyak Talbiyah dengan suara lantang dan tenang.',
    },
    {
      step: 2,
      title: 'Tawaf (7 Putaran)',
      desc: isWanita
        ? 'Dalam keadaan suci (berwudhu). Berjalan tenang 7 putaran (Ka\'bah di sisi kiri, tanpa raml/idhtiba\'), lalu sholat sunnah 2 rakaat di area yang aman & minum Zamzam.'
        : 'Dalam keadaan suci (berwudhu). Lakukan Idhtiba\' (buka bahu kanan) & sunnah Raml (jalan cepat di 3 putaran awal bila lapang). Usai 7 putaran, tutup kembali bahu kanan, sholat 2 rakaat di belakang Maqam Ibrahim & minum Zamzam.',
    },
    {
      step: 3,
      title: 'Sa\'i (7 Kali Safa ↔ Marwah)',
      desc: isWanita
        ? 'Dimulai di Bukit Safa (putaran 1: Safa→Marwah) dan berakhir di Marwah (putaran 7). Wanita tetap berjalan biasa saat melewati area 2 lampu hijau.'
        : 'Dimulai di Bukit Safa (putaran 1: Safa→Marwah) dan berakhir di Marwah (putaran 7). Pria sunnah berlari kecil di area 2 lampu hijau jika lapang dan aman.',
    },
    {
      step: 4,
      title: isWanita ? 'Tahallul (Potong Ujung Rambut)' : 'Tahallul (Cukur Gundul / Pendek Merata)',
      desc: isWanita
        ? 'Potong ujung rambut sepanjang ± 1 ruas jari (± 1–2 cm) di tempat tertutup agar aurat terjaga (wanita tidak mencukur gundul). Selesai Umroh & seluruh larangan Ihram berakhir!'
        : 'Mencukur gundul (halq, lebih utama) atau memendekkan rambut merata seluruh kepala (taqshir). Selesai Umroh & seluruh larangan Ihram berakhir!',
    },
  ];
}
