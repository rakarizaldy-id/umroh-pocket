# Umroh Pocket (PWA untuk iPhone)

Aplikasi pendamping ibadah Umroh ringan (< 1 MB), **100% berjalan offline**, dan disimpan rapi dalam satu folder di SSD eksternal (`D:\UmrohPocket`).

## Fitur Utama
1. **Profil Jemaah Pria & Wanita**: Pilihan saat pertama kali buka (bisa diganti kapan saja di Beranda) yang otomatis menyesuaikan panduan Ihram, catatan sunnah Tawaf/Sa'i (*idhtiba'* & *raml* vs berjalan tenang), niat isytirat & panduan saat haid, Tahallul, checklist koper, gerbang Nabawi, frasa Arab, hingga Kartu Darurat.
2. **Penghitung Tawaf & Sa'i**: Ring 7 segmen, tombol tap besar anti-lupa putaran, jeda anti-kepencet, suara klik lembut, fitur *Layar Nyala* (Wake Lock iOS 16.4+), doa inti langsung di layar, dan laci *Titipan Doa* tanpa kehilangan hitungan.
2. **Titipan Doa & Buku Saku Doa**: Tambah manual atau *Import Cepat Tempel dari WA*, tandai yang sudah didoakan, plus kumpulan doa Umroh lengkap (Arab berharakat, Latin, arti, catatan sunnah) dengan pengatur ukuran huruf Arab.
3. **Penanda Pintu Masjid, Foto Sandal & GPS Hotel**: Preset pintu populer Masjidil Haram & Masjid Nabawi, foto rak sandal/pintu yang terkompres otomatis dan tersimpan offline (IndexedDB), pin GPS hotel dengan jarak & arah, plus frasa cepat bahasa Arab.
4. **Kartu Darurat "Saya Tersesat" (SOS)**: Layar penuh kontras tinggi berbahasa Arab & Inggris berisi nama hotel Makkah/Madinah, alamat, nomor Muthawif, Hotline Haji/Umroh Saudi (`1966`), KJRI Jeddah, dan `911`.
5. **Itinerary, Checklist, Mode Ihram & Kurs SAR ↔ IDR**: Jadwal harian, kontak penting (telepon & WhatsApp langsung), checklist koper per tas, pengingat *Mode Sedang Berihram* & larangan Ihram, kalkulator kurs SAR–IDR offline, serta fitur *Cadangkan & Pulihkan Data (JSON)*.
6. **3 Mode Layar**: **Siang** (Alabaster lembut), **Malam** (OLED hemat baterai untuk Tawaf malam), dan **Terik Matahari** (kontras tinggi agar jelas dibaca di bawah terik Makkah).

---

## Cara Preview di Laptop Windows
Jalankan PowerShell di folder ini:
```powershell
powershell -ExecutionPolicy Bypass -File D:\UmrohPocket\start-preview.ps1
```
Lalu buka `http://localhost:8080` di browser.

---

## Cara Pasang ke iPhone (Gratis & 100% Offline)
Agar Service Worker offline dan fitur *Add to Home Screen* iPhone aktif optimal, aplikasi perlu dibuka sekali saja lewat alamat **HTTPS**:

1. **Cara Paling Cepat (Tanpa Coding — Netlify Drop / Cloudflare Pages / GitHub Pages)**:
   * Buka `https://app.netlify.com/drop` (atau buat akun gratis Netlify / Cloudflare Pages agar link permanen dan tidak kedaluwarsa).
   * Tarik (*drag & drop*) folder **`D:\UmrohPocket`** ke halaman tersebut.
   * Kamu akan langsung mendapat link HTTPS (misalnya `https://umroh-pocket-kamu.netlify.app`).
2. **Pasang di iPhone (Wajib pakai Safari)**:
   * Buka link HTTPS tersebut di **Safari** iPhone.
   * Tunggu 2–3 detik agar semua file tersimpan ke cache offline.
   * Ketuk tombol **Share** (kotak dengan panah ke atas di bagian bawah Safari).
   * Pilih **Add to Home Screen** (*Tambahkan ke Layar Utama*) → **Add**.
3. **Uji Offline Sebelum Berangkat**:
   * Aktifkan **Airplane Mode** di iPhone, lalu buka ikon **Umroh Pocket** dari Layar Utama. Aplikasi tetap terbuka penuh (*fullscreen*) dan seluruh fitur berjalan normal tanpa kuota!
4. **Tips Sebelum Berangkat**:
   * Isi data **Hotel Makkah & Madinah**, nomor **Muthawif**, dan **Titipan Doa** sejak di Indonesia.
   * Ketuk tombol **Cadangkan** di Beranda untuk menyimpan salinan `.json` ke aplikasi **Files / iCloud Drive** iPhone.
