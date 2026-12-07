export const CHECKLIST_GROUPS = [
  { id: 'ibadah', title: 'Tas Ibadah / Selempang (Ke Masjid)', icon: 'mosque' },
  { id: 'dokumen', title: 'Dokumen & Keuangan', icon: 'doc' },
  { id: 'kabin', title: 'Tas Kabin Pesawat', icon: 'plane' },
  { id: 'bagasi', title: 'Koper Bagasi & Obat-obatan', icon: 'bag' },
  { id: 'pra', title: 'Persiapan Sebelum Berangkat', icon: 'check' },
];

export const DEFAULT_CHECKLIST = [
  // TAS IBADAH
  { id: 'c1', group: 'ibadah', text: 'Kantong sandal serut / tote bag kecil (bawa sandal masuk masjid)', done: false },
  { id: 'c2', group: 'ibadah', text: 'Botol minum kosong / botol semprot wajah (wudhu / pendingin)', done: false },
  { id: 'c3', group: 'ibadah', text: 'Sajadah travel tipis (untuk sholat di pelataran)', done: false },
  { id: 'c4', group: 'ibadah', text: 'Kacamata hitam (silau marmer Masjidil Haram siang hari)', done: false },
  { id: 'c5', group: 'ibadah', text: 'Powerbank + kabel pendek untuk iPhone', done: false },
  { id: 'c6', group: 'ibadah', text: 'Lip balm & hand cream TANPA pewangi (non-perfume untuk Ihram)', done: false },
  { id: 'c7', group: 'ibadah', text: 'Tisu kering & tisu basah tanpa alkohol/pewangi', done: false },
  { id: 'c8', group: 'ibadah', text: 'Gunting lipat kecil (taruh di bagasi saat terbang, bawa ke Marwah untuk Tahallul)', done: false },

  // DOKUMEN & KEUANGAN
  { id: 'c9', group: 'dokumen', text: 'Paspor asli (masa berlaku > 6 bulan) & fotokopi', done: false },
  { id: 'c10', group: 'dokumen', text: 'Visa Umroh, tiket pesawat & voucher hotel (cetak + simpan di HP)', done: false },
  { id: 'c11', group: 'dokumen', text: 'Kartu vaksin Meningitis / buku kuning (jika dipersyaratkan)', done: false },
  { id: 'c12', group: 'dokumen', text: 'Uang tunai Riyal Saudi (SAR) pecahan kecil (5, 10, 50 SAR)', done: false },
  { id: 'c13', group: 'dokumen', text: 'Kartu ATM/Debit berlogo Visa/Mastercard (aktif transaksi luar negeri)', done: false },
  { id: 'c14', group: 'dokumen', text: 'ID Card / kalung identitas rombongan travel', done: false },

  // TAS KABIN
  { id: 'c15', group: 'kabin', text: 'Kain Ihram (pria: 2 lembar + sabuk ihram) / Mukena & gamis ihram (wanita)', done: false },
  { id: 'c16', group: 'kabin', text: 'Sandal gunung / sandal jepit empuk (pria: jari & mata kaki terbuka saat Ihram)', done: false },
  { id: 'c17', group: 'kabin', text: 'Jaket tipis & kaus kaki hangat (AC pesawat dingin)', done: false },
  { id: 'c18', group: 'kabin', text: 'Obat pribadi rutin & minyak angin / tolak angin', done: false },
  { id: 'c19', group: 'kabin', text: 'Adaptor colokan kaki 3 Saudi (Tipe G / UK) + charger iPhone', done: false },

  // BAGASI
  { id: 'c20', group: 'bagasi', text: 'Pakaian harian nyaman & menyerap keringat (baju koko / gamis / abaya)', done: false },
  { id: 'c21', group: 'bagasi', text: 'Kaus kaki anti-slip cadangan (lantai marmer bisa licin & dingin)', done: false },
  { id: 'c22', group: 'bagasi', text: 'Sabun, sampo & deodoran non-perfume (untuk dipakai selama Ihram)', done: false },
  { id: 'c23', group: 'bagasi', text: 'Obat batuk, flu, radang tenggorokan, diare, vitamin & koyo/counterpain', done: false },
  { id: 'c24', group: 'bagasi', text: 'Plester luka / pelindung lecet kaki (banyak jalan kaki)', done: false },
  { id: 'c25', group: 'bagasi', text: 'Masker medis (pelindung debu & mencegah tertular batuk di keramaian)', done: false },
  { id: 'c26', group: 'bagasi', text: 'Tali jemuran travel / hanger lipat & detergen saset secukupnya', done: false },
  { id: 'c27', group: 'bagasi', text: 'Tas lipat ekstra untuk oleh-oleh pulang', done: false },

  // PRA BERANGKAT
  { id: 'c28', group: 'pra', text: 'Install & daftar akun aplikasi Nusuk (untuk izin masuk Raudhah Madinah)', done: false },
  { id: 'c29', group: 'pra', text: 'Siapkan paket Roaming / eSIM Arab Saudi', done: false },
  { id: 'c30', group: 'pra', text: 'Kumpulkan semua Titipan Doa keluarga & masukkan ke aplikasi ini', done: false },
  { id: 'c31', group: 'pra', text: 'Isi data Hotel Makkah, Hotel Madinah & nomor Muthawif di Kartu Darurat', done: false },
];

export const IHRAM_RULES = {
  all: [
    { title: 'Wewangian / Parfum', desc: 'Dilarang memakai parfum, sabun wangi, sampo wangi, tisu basah berpewangi, atau lip balm beraroma di badan maupun pakaian.' },
    { title: 'Memotong Rambut & Kuku', desc: 'Dilarang mencabut/memotong rambut, bulu badan, atau menggunting kuku (kecuali kuku patah yang menyakitkan).' },
    { title: 'Hubungan Suami Istri & Bercumbu', desc: 'Dilarang berhubungan badan, mencium dengan syahwat, atau melakukan akad nikah/lamaran.' },
    { title: 'Berburu & Mematahkan Tumbuhan Haram', desc: 'Dilarang berburu hewan darat serta memotong/mencabut pohon di Tanah Haram.' },
    { title: 'Berdebat, Berkata Kotor & Maksiat', desc: 'Jaga lisan, kesabaran, dan hindari pertengkaran di tengah padatnya jemaah.' },
  ],
  men: [
    { title: 'Pakaian Berjahit (Membentuk Tubuh)', desc: 'Dilarang memakai celana dalam, kaus, kemeja, atau celana biasa. Hanya 2 lembar kain ihram (izar & rida).' },
    { title: 'Penutup Kepala yang Menempel', desc: 'Dilarang memakai peci, topi, sorban, atau menarik kain ihram untuk menutupi kepala.' },
    { title: 'Alas Kaki Menutup Mata Kaki', desc: 'Dilarang memakai sepatu tertutup atau kaus kaki. Gunakan sandal yang menampakkan mata kaki & bagian atas kaki.' },
  ],
  women: [
    { title: 'Cadar (Niqab) & Sarung Tangan', desc: 'Dilarang memakai cadar yang diikat ke wajah dan sarung tangan. Boleh menurunkan kerudung menutupi wajah sejenak saat berpapasan dengan non-mahram.' },
    { title: 'Pakaian Harian Bebas & Syar\'i', desc: 'Wanita tetap boleh memakai pakaian berjahit biasa yang menutup aurat, memakai kaus kaki, dan tidak harus berwarna putih.' },
  ],
  allowed: [
    'Mandi & keramas dengan air saja atau sabun/sampo TANPA pewangi',
    'Mengganti kain ihram jika kotor atau berkeringat',
    'Memakai sabuk ihram, tas pinggang, jam tangan, kacamata, dan membawa iPhone',
    'Menggunakan payung atau berteduh di bawah atap/mobil (tidak menempel di kepala)',
    'Menggaruk kepala/badan dengan lembut asal tidak sengaja mencabut rambut',
    'Memakai lip balm / vaseline murni tanpa aroma untuk bibir pecah-pecah',
    'Memakai masker medis jika diperlukan untuk kesehatan (sebagian ulama membolehkan bagi yang butuh; untuk wanita tidak mengikat cadar khusus)',
  ],
};

export const UMROH_PILLARS = [
  { step: 1, title: 'Ihram (Niat dari Miqat)', type: 'Rukun', desc: 'Mandi sunnah, pakai pakaian ihram, lalu niat "Labbaika Allāhumma ‘Umratan" di Miqat & perbanyak Talbiyah.' },
  { step: 2, title: 'Tawaf (7 Putaran)', type: 'Rukun', desc: 'Dalam keadaan suci (berwudhu). Dimulai & diakhiri sejajar Hajar Aswad (Ka\'bah di sisi kiri). Lanjut sholat sunnah 2 rakaat di belakang Maqam Ibrahim & minum Zamzam.' },
  { step: 3, title: 'Sa\'i (7 Kali Safa ↔ Marwah)', type: 'Rukun', desc: 'Dimulai di Bukit Safa (putaran 1: Safa→Marwah) dan berakhir di Bukit Marwah (putaran 7: Safa→Marwah).' },
  { step: 4, title: 'Tahallul (Cukur / Potong Rambut)', type: 'Rukun', desc: 'Pria mencukur habis atau memendekkan merata; wanita memotong ujung rambut ± 1 ruas jari. Selesai Umroh!' },
];
