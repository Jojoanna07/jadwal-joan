# 📅 Aplikasi Jadwal Pribadi Joan (Smart Dynamic Routine PWA)

Aplikasi penjadwal personal mandiri (*Progressive Web App*) untuk **Joanna Regina Caeli Sinaga** (Telkom University).

Dirancang khusus untuk memadukan:
* ⚓ **Kedisiplinan Kuliah & Kos:** Kuliah semester (Jaringan, Keamanan Siber, OOP, IoT, Web, RPL, UX), rutinitas kos, bangun subuh, tidur malam 22:30.
* ⛪ **Ibadah Sabat GMAHK Penuh:** Jumat sore hari persiapan, Sabtu ibadah Sabat dari 08:00 hingga 19:00 WIB, dan Minggu hari belanja/deep work.
* 🎹 **Target Hobi Spesifik:** Latihan Keyboard Elektrik (Piano) & Buku Latihan Bahasa Jepang fisik.
* ⚓↔️ **Tetap vs Fleksibel (v4):** kuliah/rapat/Sabat/tidur tidak pernah digeser; mandi, sarapan, belajar otomatis digeser/dipendekkan kalau bentrok. Rapat dadakan hanya berlaku di tanggalnya.
* 📲 **Notifikasi HP beneran (Web Push):** tetap muncul walau aplikasi ditutup. Setup sekali: lihat [PANDUAN_NOTIFIKASI.md](PANDUAN_NOTIFIKASI.md).
* ⏰ **Mode Bangun:** notif berulang tiap 3 menit sampai check-in "Aku sudah bangun" (+ tantangan kecil), peringatan malam sebelum kelas kritis (Praktikum PBO dll).
* 💰 **Tugas Bendahara:** pengingat rutin mingguan/bulanan (tagih kas, rekap, laporan).
* 🔋 **Waktu Pribadi & "Ada yang ngajak?":** blok waktu belajar Jepang/recharge sebagai komitmen, plus saran pesan menolak yang jujur.
* 📒 **Gaya buku planner (v4.3):** kertas grid, judul tulisan tangan, centang selesai di tiap kegiatan, sticky note kata Jepang hari ini + catatan harian, bintang streak rutinitas, kalender bulanan mini di tab Mingguan (`js/planner.js`).

## 🧪 Tes
`npm test` — menguji mesin jadwal (`js/engine.js`) dengan jadwal asli Joan.

---

## 🚀 Cara Deploy ke Vercel (Online 24 Jam Nonstop)

Sama seperti alur **Dapur Joanna**:

1. Buat repository baru di GitHub:
   * Buka [https://github.com/new](https://github.com/new).
   * Beri nama: `jadwal-joan` (pilih Private atau Public).
   * Klik **Create repository**.
2. Di laptopmu, klik ganda berkas:
   * `push_ke_github.bat`  
   *(Skrip ini otomatis menghubungkan remote git ke akun `Jojoanna07` dan melakukan push).*
3. Buka Vercel:
   * Masuk ke [https://vercel.com/new](https://vercel.com/new).
   * Klik **Import** pada repositori `jadwal-joan`.
   * Langsung klik **Deploy** (Framework: Other, tanpa build command).
4. Selesai! Kamu akan mendapatkan domain gratis seperti:  
   `https://jadwal-joan.vercel.app`

---

## 📱 Pasang di Layar Utama HP (Add to Home Screen)

1. Buka URL Vercel kamu di browser Chrome / Safari di HP.
2. Klik tombol Menu (titik tiga di Chrome atau tombol Share di Safari).
3. Pilih **"Tambahkan ke Layar Utama" (Add to Home Screen)**.
4. Aplikasi akan terpasang di HP dengan ikon tersendiri layaknya aplikasi native dari App Store/Play Store!
