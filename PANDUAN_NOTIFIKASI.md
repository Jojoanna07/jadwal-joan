# 📲 Panduan Aktifkan Notifikasi HP (Web Push) — sekali setup, ±10 menit

Tanpa setup ini, notifikasi cuma muncul **selama aplikasi terbuka**. Setelah setup, server Vercel
mengirim pengingat ke HP **walau aplikasi ditutup** (bangun pagi, 15/30 menit sebelum kuliah,
berangkat, tugas bendahara, peringatan malam kelas kritis).

> 💡 Paling gampang: buka aplikasi → **Pengaturan** → kartu **Cek kesiapan notifikasi**. Di situ kelihatan langkah mana yang sudah ✓ dan mana yang berikutnya, lengkap dengan tombol buat kunci & teks acak.

## 1. Database kecil (Upstash Redis, gratis)
1. Buka dashboard Vercel → project **jadwal-joan** → tab **Storage** → **Create Database** → pilih **Upstash (Redis)** → paket gratis → Connect ke project ini.
2. Vercel otomatis menambahkan env `KV_REST_API_URL` dan `KV_REST_API_TOKEN`. (Kalau bikin manual di upstash.com, isi `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN`.)

## 2. Kunci VAPID (identitas pengirim notifikasi)
1. Buka `https://jadwal-joan.vercel.app/api/push?action=genkeys` (hanya bisa selama kunci belum dipasang).
2. Salin `publicKey` → env **`VAPID_PUBLIC_KEY`**, `privateKey` → env **`VAPID_PRIVATE_KEY`**. Jangan bagikan private key ke siapa pun.
3. (Opsional) `VAPID_SUBJECT` = `mailto:emailmu@...`

## 3. PIN & rahasia cron
Di Vercel → Settings → Environment Variables, tambahkan:
- **`PUSH_PIN`** = angka/kata bebas (misal 6 digit). Dipakai di aplikasi untuk mendaftarkan HP.
- **`CRON_SECRET`** = teks acak panjang (misal 32 karakter).

Lalu **Redeploy** (Deployments → titik tiga → Redeploy) supaya env terbaca.
Cek: buka `https://jadwal-joan.vercel.app/api/push` → harus `"configured": true`.

## 4. Pemicu tiap menit (cron-job.org, gratis)
Vercel gratis hanya bisa cron 1x sehari, jadi pakai cron-job.org:
1. Daftar di https://cron-job.org → **Create cronjob**.
2. URL: `https://jadwal-joan.vercel.app/api/cron?key=ISI_CRON_SECRET`
3. Jadwal: **Every 1 minute** → Save.

## 5. Di HP
1. **Android (Chrome):** buka aplikasi → menu ⋮ → *Install app / Tambahkan ke Layar Utama*.
   **iPhone:** Safari → Share → *Add to Home Screen* (wajib, iOS 16.4+), lalu buka dari ikon itu.
2. Buka **Pengaturan** di aplikasi → kartu **Notifikasi HP** → isi PIN → **Aktifkan push di HP ini** → izinkan.
3. Tekan **Kirim tes dari server**, langsung tutup aplikasinya. Notif harus muncul.
4. Android: Setelan → Aplikasi → Chrome → Baterai → **Tidak dibatasi**, dan pastikan notifikasi Chrome tidak dimatikan.

## Batasan (jujur)
- Notif bisa telat ±1 menit dan **ikut dibisukan** kalau HP sedang mode Senyap/DND.
- Pengingat disimpan untuk 7 hari ke depan. **Buka aplikasi minimal seminggu sekali** (kalau hampir habis, kamu dapat notif pengingat).
- Untuk bangun pagi, **alarm bawaan HP tetap yang utama**. Notif bangun di sini (berulang tiap 3 menit sampai kamu check-in) adalah lapisan kedua. Ekspor `.ics` di Pengaturan juga menambahkan alarm bangun & kelas kritis ke Kalender HP.
