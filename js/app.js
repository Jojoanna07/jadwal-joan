/**
 * app.js - Logika Aplikasi Jadwal Pribadi Joan v2.0
 * Fitur: Multi-View (Hari Ini, Mingguan, Agenda Tambahan, Pengaturan),
 * Proteksi Jadwal Default 🔒, Edit Agenda Tambahan ✏️,
 * Web Notifications API untuk Reminder DND HP, & Dukungan Mobile PWA.
 */

// --- DATA JADWAL DEFAULT JOAN v3.0 (TELKOM UNIVERSITY SEMESTER 5) ---
const DEFAULT_SCHEDULE = {
  senin: {
    title: "Senin: Network Simulation & Cyber Security",
    intensity: "Ritme Moderat (Kuliah 09:30 - 16:30)",
    desc: "Kuliah di Cacuk mulai 09:30. Berangkat 09:15 (maks 15m). Siang jeda santai 1 jam di Cacuk. Malam latihan keyboard 60m.",
    sleepTarget: "6.5 Jam (Tidur 22:30)",
    hobbyTarget: "60m (Keyboard)",
    events: [
      { id: "sen-1", start: "06:00", end: "06:15", title: "Bangun, Minum Air 500ml & Rapi Kasur", tag: "kos", badge: "badge-kos", icon: "🌅", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "sen-2", start: "06:15", end: "06:45", title: "Workout Ringan di Kos & Teh Hangat", tag: "kos", badge: "badge-kos", icon: "🧘", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "sen-3", start: "06:45", end: "07:30", title: "Mandi Pagi Segar, Skincare & Outfit Kampus", tag: "kos", badge: "badge-kos", icon: "🚿", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "sen-4", start: "07:30", end: "09:15", title: "Sarapan Tenang, Cek Materi & Santai Pagi di Kos", tag: "study", badge: "badge-study", icon: "🍳", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "float", detail: "Pagi santai tanpa buru-buru, jalan ke Cacuk hanya butuh 15 menit", isDefault: true },
      { id: "sen-5", start: "09:15", end: "09:30", title: "Berangkat ke Kampus (KU1 / Cacuk) - 15 Menit", tag: "kos", badge: "badge-kos", icon: "🚶‍♀️", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", detail: "Maksimal 15 menit sebelum kelas (09:15). Menuju Ruang (A303A) KU1.03.05.", isDefault: true },
      { id: "sen-6", start: "09:30", end: "12:30", title: "KULIAH 1: Simulasi Jaringan (CBK4YBB3)", tag: "kuliah", badge: "badge-kuliah", icon: "⚓", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", detail: "Ruang: (A303A) KU1.03.05 • BS1IT-47-REG-GAB • Dosen: SBG", isDefault: true },
      { id: "sen-7", start: "12:30", end: "13:30", title: "Makan Siang Santai & Jeda Menuju Kelas 2", tag: "kos", badge: "badge-kos", icon: "🍲", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", detail: "Istirahat santai 1 jam di Cacuk / kantin. Kelas berikutnya tetap di Cacuk ((A204B) KU1.02.08).", isDefault: true },
      { id: "sen-8", start: "13:30", end: "16:30", title: "KULIAH 2: Keamanan Siber (CBK3AAB3)", tag: "kuliah", badge: "badge-kuliah", icon: "⚓", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", detail: "Ruang: (A204B) KU1.02.08 • BS1IT-48-REG-03 (Kelas Asal) • Dosen: SBG", isDefault: true },
      { id: "sen-9", start: "16:30", end: "17:00", title: "Pulang ke Kos (Jalan Santai dari Cacuk 15m)", tag: "kos", badge: "badge-kos", icon: "🚶‍♀️", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "sen-10", start: "17:00", end: "18:00", title: "Buffer Zone: Beres Meja / Rapat Cadangan", tag: "buffer", badge: "badge-buffer", icon: "🧽", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "buffer", isDefault: true },
      { id: "sen-11", start: "18:00", end: "19:00", title: "Mandi Sore & Makan Malam", tag: "kos", badge: "badge-kos", icon: "🍲", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "sen-12", start: "19:00", end: "20:00", title: "Latihan Keyboard Elektrik (Headphone ON)", tag: "hobi", badge: "badge-hobi", icon: "🎹", dnd: "dnd-focus", dndLabel: "🎯 Focus", type: "float", detail: "Fokus fingering & pelajari 1 lagu", isDefault: true },
      { id: "sen-13", start: "20:00", end: "21:30", title: "Review Materi Kuliah / Cicil Laporan", tag: "study", badge: "badge-study", icon: "💻", dnd: "dnd-focus", dndLabel: "🎯 Focus", type: "float", isDefault: true },
      { id: "sen-14", start: "21:30", end: "22:15", title: "Guilt-Free Leisure: YouTube / Santai", tag: "leisure", badge: "badge-leisure", icon: "🛋️", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "float", isDefault: true },
      { id: "sen-15", start: "22:15", end: "22:30", title: "Wind Down, Siapkan Tas & Set Alarm 05:00", tag: "sleep", badge: "badge-sleep", icon: "🌙", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", detail: "Siapkan bekal snack/roti & botol minum untuk Selasa marathon!", isDefault: true },
      { id: "sen-16", start: "22:30", end: "05:00", title: "Tidur Malam Wajib (Persiapan Selasa Subuh)", tag: "sleep", badge: "badge-sleep", icon: "😴", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", isDefault: true }
    ]
  },
  selasa: {
    title: "Selasa: Marathon Day (9 Jam Kelas Nonstop)",
    intensity: "Intensitas Sangat Tinggi (06:30 - 15:30 Nonstop)",
    desc: "Berangkat maks 06:05 ke GKU Lt 5. 9 jam nonstop tanpa jeda makan siang resmi. 15:30 langsung makan sore pemulihan.",
    sleepTarget: "6.5 Jam (Tidur 22:30)",
    hobbyTarget: "60m (Buku Jepang)",
    events: [
      { id: "sel-1", start: "05:00", end: "05:20", title: "Bangun Subuh, Rapi Kasur & Air Putih", tag: "kos", badge: "badge-kos", icon: "🌅", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "sel-2", start: "05:20", end: "05:40", title: "Mandi Segar & Cek Charger/Laptop", tag: "kos", badge: "badge-kos", icon: "🚿", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "sel-3", start: "05:40", end: "06:05", title: "Sarapan Padat Energi & Siapkan Pocket Snack", tag: "kos", badge: "badge-kos", icon: "🥪", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", detail: "WAJIB SARAPAN PADAT & bawa biskuit/roti ganjal + tumbler air di tas karena 9 jam nonstop tanpa istirahat makan siang resmi!", isDefault: true },
      { id: "sel-4", start: "06:05", end: "06:30", title: "Berangkat ke GKU (KU3.05.15 Lt 5) - Maks 06:05!", tag: "kos", badge: "badge-kos", icon: "🚶‍♀️", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", detail: "MAKSIMAL 06:05 BERANGKAT! GKU Lt 5 butuh 25–30 menit jalan + antre lift pagi.", isDefault: true },
      { id: "sel-5", start: "06:30", end: "09:30", title: "KULIAH 1: Pemrograman Berorientasi Objek (OOP)", tag: "kuliah", badge: "badge-kuliah", icon: "⚓", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", detail: "Ruang: KU3.05.15 (GKU Lt 5) • BS1IT-48-REG-03 (Kelas Asal) • Dosen: TRK", isDefault: true },
      { id: "sel-6", start: "09:30", end: "12:30", title: "KULIAH 2: Pemrograman Platform & IoT", tag: "kuliah", badge: "badge-kuliah", icon: "⚓", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", detail: "⚠️ BEDA KELAS (05)! Ruang: (A308B) KU1.03.10 (Cacuk Lt 3) • Dosen: UIR • JANGAN TELAT 1 MENIT PUN! Begitu PBO selesai langsung meluncur ke Cacuk.", isDefault: true },
      { id: "sel-7", start: "12:30", end: "15:30", title: "KULIAH 3: Praktikum Pemrograman Web (Lab)", tag: "kuliah", badge: "badge-kuliah", icon: "⚓", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", detail: "🚨 BEDA KELAS (01) & PRAKTIKUM LAB! Ruang: LAB 0605 (TULT Lt 6) • Dosen: MTD • ULTRA STRICT: JANGAN TELAT 5 MENIT PUN! Ganjal perut dengan pocket snack saat transisi.", isDefault: true },
      { id: "sel-8", start: "15:30", end: "16:30", title: "Makan Sore Pemulihan / Late Lunch & Pulang Kos", tag: "kos", badge: "badge-kos", icon: "🍜", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", detail: "SEGERA MAKAN! Marathon 9 jam kelas tuntas. Nikmati makan sore enak & bergizi untuk pemulihan energi.", isDefault: true },
      { id: "sel-9", start: "16:30", end: "17:30", title: "Deep Rest & Power Nap (Dekompresi Otak)", tag: "leisure", badge: "badge-leisure", icon: "🛋️", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "float", isDefault: true },
      { id: "sel-10", start: "17:30", end: "18:30", title: "Buffer Zone: Slot Rapat Dadakan / Jalan Sore", tag: "buffer", badge: "badge-buffer", icon: "🧽", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "buffer", isDefault: true },
      { id: "sel-11", start: "18:30", end: "19:30", title: "Mandi Sore & Camilan Santai", tag: "kos", badge: "badge-kos", icon: "🚿", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "sel-12", start: "19:30", end: "20:30", title: "Buku Latihan Bahasa Jepang (Fisik)", tag: "jepang", badge: "badge-jepang", icon: "🇯🇵", dnd: "dnd-focus", dndLabel: "🎯 Focus", type: "float", detail: "Target tegas: 2-3 halaman tata bahasa & kanji", isDefault: true },
      { id: "sel-13", start: "20:30", end: "21:30", title: "Membaca Buku Santai Non-Layar", tag: "leisure", badge: "badge-leisure", icon: "📖", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "float", isDefault: true },
      { id: "sel-14", start: "21:30", end: "22:15", title: "Leha-Leha Bebas & Chat Santai", tag: "leisure", badge: "badge-leisure", icon: "🛋️", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "float", isDefault: true },
      { id: "sel-15", start: "22:15", end: "22:30", title: "Beres Meja & Pasang Alarm 05:00", tag: "sleep", badge: "badge-sleep", icon: "🌙", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", detail: "Siapkan bekal snack/minum untuk Rabu maraton!", isDefault: true },
      { id: "sel-16", start: "22:30", end: "05:00", title: "Tidur Malam Wajib (Persiapan Rabu Subuh)", tag: "sleep", badge: "badge-sleep", icon: "😴", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", isDefault: true }
    ]
  },
  rabu: {
    title: "Rabu: Second Marathon (PBO Lab, RPL, UX)",
    intensity: "Intensitas Sangat Tinggi (06:30 - 15:30 Nonstop)",
    desc: "Berangkat 06:00 ke Lab TULT. Pagi kelas 03 (toleransi aman bersama), siang kelas 05 di Gedung E (ketat!). 15:30 makan sore pemulihan.",
    sleepTarget: "8.0 Jam (Tidur 22:30)",
    hobbyTarget: "60m (Keyboard)",
    events: [
      { id: "rab-1", start: "05:00", end: "05:25", title: "Bangun Subuh, Rapi Kasur, Air Putih", tag: "kos", badge: "badge-kos", icon: "🌅", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "rab-2", start: "05:25", end: "05:45", title: "Mandi Segar & Cek Perlengkapan Lab TULT", tag: "kos", badge: "badge-kos", icon: "🚿", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "rab-3", start: "05:45", end: "06:00", title: "Sarapan Padat Energi & Bawa Pocket Snack", tag: "kos", badge: "badge-kos", icon: "🥪", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", detail: "Sarapan gizi tinggi & bawa pocket snack untuk ganjal perut saat kuliah maraton.", isDefault: true },
      { id: "rab-4", start: "06:00", end: "06:30", title: "Berangkat ke TULT (LAB 0604 Lt 6) - Maks 06:00!", tag: "kos", badge: "badge-kos", icon: "🚶‍♀️", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", detail: "TULT butuh jalan kaki 30–40m (atau 20m Beam). Maksimal jam 06:00 sudah jalan dari kos!", isDefault: true },
      { id: "rab-5", start: "06:30", end: "09:30", title: "KULIAH 1: Praktikum PBO (CBK3CAB4)", tag: "kuliah", badge: "badge-kuliah", icon: "⚓", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", detail: "Ruang: LAB 0604 (TULT Lt 6) • BS1IT-48-REG-03 (Kelas Asal) • Dosen: TRK", isDefault: true },
      { id: "rab-6", start: "09:30", end: "12:30", title: "KULIAH 2: Rekayasa Perangkat Lunak (CBK3FAB3)", tag: "kuliah", badge: "badge-kuliah", icon: "⚓", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", detail: "🤝 KELAS SENDIRI (03)! Ruang: (A307A) KU1.03.13 (Cacuk Lt 3) • Dosen: YPR • Jalan bareng rombongan kelas 03 dari TULT ke Cacuk. Toleransi aman.", isDefault: true },
      { id: "rab-7", start: "12:30", end: "15:30", title: "KULIAH 3: Pengalaman Pengguna (CBK3BAB3)", tag: "kuliah", badge: "badge-kuliah", icon: "⚓", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", detail: "⚠️ BEDA KELAS (05)! Ruang: IF4.01.10 (Gedung E Informatika Lt 1) • Dosen: NMR • Jarak Cacuk ke Gedung E dekat (3-5m), langsung masuk kelas 05, jangan telat!", isDefault: true },
      { id: "rab-8", start: "15:30", end: "16:30", title: "Makan Sore Pemulihan / Late Lunch & Pulang Kos", tag: "kos", badge: "badge-kos", icon: "🍜", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", detail: "SEGERA MAKAN! 2 hari terberat minggu ini resmi tuntas. Makan sore enak bergizi & istirahat!", isDefault: true },
      { id: "rab-9", start: "16:30", end: "17:30", title: "Buffer Zone: Diskusi Kelompok UX/RPL / Rehat", tag: "buffer", badge: "badge-buffer", icon: "🧽", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "buffer", isDefault: true },
      { id: "rab-10", start: "17:30", end: "18:30", title: "Mandi Sore & Aromaterapi Kos", tag: "kos", badge: "badge-kos", icon: "🚿", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "rab-11", start: "18:30", end: "19:30", title: "Makan Malam Santai", tag: "kos", badge: "badge-kos", icon: "🍲", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "rab-12", start: "19:30", end: "20:30", title: "Sesi Keyboard Elektrik: Relaksasi Akord", tag: "hobi", badge: "badge-hobi", icon: "🎹", dnd: "dnd-focus", dndLabel: "🎯 Focus", type: "float", isDefault: true },
      { id: "rab-13", start: "20:30", end: "21:45", title: "Cicil Tugas UX (Wireframe / Persona)", tag: "study", badge: "badge-study", icon: "💻", dnd: "dnd-focus", dndLabel: "🎯 Focus", type: "float", isDefault: true },
      { id: "rab-14", start: "21:45", end: "22:30", title: "Leha-Leha Bebas & Hiburan Santai", tag: "leisure", badge: "badge-leisure", icon: "🛋️", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "float", isDefault: true },
      { id: "rab-15", start: "22:30", end: "06:30", title: "Tidur Pulas 8 Jam Penuh (Kamis Santai!)", tag: "sleep", badge: "badge-sleep", icon: "😴", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", isDefault: true }
    ]
  },
  kamis: {
    title: "Kamis: The Relief & Deep Focus",
    intensity: "Ringan Kuliah (Hanya 2 Jam: 08:30 - 10:30)",
    desc: "Berangkat 08:05 ke GKU Lt 5 (antre lift). Kuliah beres jam 10:30 pagi! Sisa hari leluasa belajar, hobi, & santai.",
    sleepTarget: "8.0 Jam",
    hobbyTarget: "90m (Jepang & Keyboard)",
    events: [
      { id: "kam-1", start: "06:30", end: "07:15", title: "Bangun Pagi Santai & Beres Kamar Kos", tag: "kos", badge: "badge-kos", icon: "🌅", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "kam-2", start: "07:15", end: "07:45", title: "Workout Ringan di Kos & Mandi Segar", tag: "kos", badge: "badge-kos", icon: "🏃‍♀️", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "kam-3", start: "07:45", end: "08:05", title: "Sarapan Nikmat & Siapkan Laptop", tag: "kos", badge: "badge-kos", icon: "🍳", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "kam-4", start: "08:05", end: "08:30", title: "Berangkat ke GKU (KU3.05.15 Lt 5) - Maks 08:05!", tag: "kos", badge: "badge-kos", icon: "🚶‍♀️", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", detail: "GKU Lt 5 butuh 25–30 menit jalan + antre lift jam sibuk pagi. Maksimal 08:05 berangkat dari kos!", isDefault: true },
      { id: "kam-5", start: "08:30", end: "10:30", title: "KULIAH: Pemrograman Web Teori (CBK3DAB3)", tag: "kuliah", badge: "badge-kuliah", icon: "⚓", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", detail: "Ruang: KU3.05.15 (GKU Lt 5) • BS1IT-48-REG-01 • Dosen: MTD", isDefault: true },
      { id: "kam-6", start: "10:30", end: "12:00", title: "Nongkrong Santai di Kafe Kampus / Perpus / Pulang", tag: "leisure", badge: "badge-leisure", icon: "☕", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "float", detail: "Selesai jam 10:30 pagi! Kuliah satu minggu ini resmi BERES! Waktu bebas sepuasnya.", isDefault: true },
      { id: "kam-7", start: "12:00", end: "13:30", title: "Makan Siang Santai di Luar / Kos", tag: "kos", badge: "badge-kos", icon: "🍲", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "kam-8", start: "13:30", end: "15:00", title: "Deep Work: Coding Tugas Besar Mandiri", tag: "study", badge: "badge-study", icon: "💻", dnd: "dnd-focus", dndLabel: "🎯 Focus", type: "float", isDefault: true },
      { id: "kam-9", start: "15:00", end: "16:30", title: "Buku Latihan Bahasa Jepang (Sesi Panjang)", tag: "jepang", badge: "badge-jepang", icon: "🇯🇵", dnd: "dnd-focus", dndLabel: "🎯 Focus", type: "float", detail: "Tata bahasa, lembar soal latihan & kanji", isDefault: true },
      { id: "kam-10", start: "16:30", end: "18:00", title: "Buffer Zone: Slot Rapat Organisasi / Kampus", tag: "buffer", badge: "badge-buffer", icon: "🧽", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "buffer", isDefault: true },
      { id: "kam-11", start: "18:00", end: "19:30", title: "Mandi Sore & Makan Malam", tag: "kos", badge: "badge-kos", icon: "🍲", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "kam-12", start: "19:30", end: "20:30", title: "Latihan Keyboard: Lagu Pujian Sabat / Anime", tag: "hobi", badge: "badge-hobi", icon: "🎹", dnd: "dnd-focus", dndLabel: "🎯 Focus", type: "float", isDefault: true },
      { id: "kam-13", start: "20:30", end: "22:00", title: "Movie / Serial TV Santai", tag: "leisure", badge: "badge-leisure", icon: "🎬", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "float", isDefault: true },
      { id: "kam-14", start: "22:00", end: "23:00", title: "Membaca Buku & Persiapan Tidur", tag: "sleep", badge: "badge-sleep", icon: "🌙", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "kam-15", start: "23:00", end: "07:00", title: "Tidur Lelap 8 Jam", tag: "sleep", badge: "badge-sleep", icon: "😴", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", isDefault: true }
    ]
  },
  jumat: {
    title: "Jumat: Hari Persiapan Sabat",
    intensity: "Hari Bersih & Persiapan Sabat",
    desc: "Bebas kuliah. Kos deep clean, laundry, dan selesaikan semua urusan sebelum buka Sabat pukul 18:00.",
    sleepTarget: "8.0 Jam",
    hobbyTarget: "90m (Coding & Jepang)",
    events: [
      { id: "jum-1", start: "07:00", end: "08:00", title: "Beres Kos: Sapu, Pel, Rapikan & Laundry", tag: "kos", badge: "badge-kos", icon: "🧹", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "jum-2", start: "08:00", end: "08:45", title: "Mandi Pagi Segar & Sarapan", tag: "kos", badge: "badge-kos", icon: "🍳", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "jum-3", start: "08:45", end: "11:45", title: "Proyek Portfolio: Coding Aplikasi Joan", tag: "study", badge: "badge-study", icon: "💻", dnd: "dnd-focus", dndLabel: "🎯 Focus", type: "float", isDefault: true },
      { id: "jum-4", start: "11:45", end: "13:30", title: "Makan Siang & Istirahat Santai", tag: "kos", badge: "badge-kos", icon: "🍲", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "jum-5", start: "13:30", end: "15:00", title: "Bahasa Jepang: Review & Latihan Buku", tag: "jepang", badge: "badge-jepang", icon: "🇯🇵", dnd: "dnd-focus", dndLabel: "🎯 Focus", type: "float", isDefault: true },
      { id: "jum-6", start: "15:00", end: "17:00", title: "Persiapan Sabat: Setrika Baju Gereja & Tas", tag: "kos", badge: "badge-kos", icon: "👗", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", detail: "Alkitab, buku catatan, botol minum", isDefault: true },
      { id: "jum-7", start: "17:00", end: "18:00", title: "Mandi Sore Awal Menyambut Sabat", tag: "kos", badge: "badge-kos", icon: "🚿", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "jum-8", start: "18:00", end: "19:30", title: "Buka Sabat & Ibadah Vespers di Kos", tag: "sabat", badge: "badge-sabat", icon: "🌅", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", detail: "Lagu pujian, doa syukur & renungan tenang", isDefault: true },
      { id: "jum-9", start: "19:30", end: "20:30", title: "Makan Malam Santai Malam Sabat", tag: "kos", badge: "badge-kos", icon: "🍲", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "jum-10", start: "20:30", end: "22:00", title: "Waktu Renungan Tenang & Baca Buku", tag: "leisure", badge: "badge-leisure", icon: "📖", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "float", isDefault: true },
      { id: "jum-11", start: "22:00", end: "22:30", title: "Persiapan Tidur & Setel Alarm 06:30", tag: "sleep", badge: "badge-sleep", icon: "🌙", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", isDefault: true },
      { id: "jum-12", start: "22:30", end: "06:30", title: "Tidur Damai Malam Sabat", tag: "sleep", badge: "badge-sleep", icon: "😴", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", isDefault: true }
    ]
  },
  sabtu: {
    title: "Sabtu: Hari Sabat Kudus (GMAHK)",
    intensity: "Ibadah Penuh & Fellowship (08:00 - 19:00)",
    desc: "Perjalanan 1 jam ke gereja. Berangkat jam 08:00, ibadah & PA sampai 18:00, tiba di kos jam 19:00.",
    sleepTarget: "8.5 Jam",
    hobbyTarget: "Ibadah & Musik Sabat",
    events: [
      { id: "sab-1", start: "06:30", end: "07:00", title: "Bangun Pagi Sukacita, Rapi Kasur & Doa", tag: "kos", badge: "badge-kos", icon: "🌅", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "sab-2", start: "07:00", end: "07:30", title: "Mandi & Kenakan Busana Ibadah Terbaik", tag: "kos", badge: "badge-kos", icon: "👗", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "sab-3", start: "07:30", end: "07:55", title: "Sarapan Pagi Bergizi untuk Bahan Bakar Hari", tag: "kos", badge: "badge-kos", icon: "🍳", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "sab-4", start: "08:00", end: "09:00", title: "Perjalanan Menuju Gereja (1 Jam)", tag: "sabat", badge: "badge-sabat", icon: "🛵", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", detail: "Berangkat tepat jam 08:00 dari kos", isDefault: true },
      { id: "sab-5", start: "09:00", end: "12:00", title: "IBADAH SABAT 1: Sekolah Sabat & Khotbah Raya", tag: "sabat", badge: "badge-sabat", icon: "⛪", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", detail: "Pelajaran Alkitab & Ibadah Utama", isDefault: true },
      { id: "sab-6", start: "12:00", end: "14:00", title: "Fellowship & Makan Siang Sabat Bersama", tag: "sabat", badge: "badge-sabat", icon: "🍲", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", detail: "Potluck & obrolan hangat bersama jemaat/teman", isDefault: true },
      { id: "sab-7", start: "14:00", end: "17:30", title: "IBADAH SABAT 2: Pemuda Advent (PA)", tag: "sabat", badge: "badge-sabat", icon: "⛪", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", detail: "Program kepemudaan, paduan suara, renungan firman", isDefault: true },
      { id: "sab-8", start: "17:30", end: "18:00", title: "Tutup Sabat Petang Bersama Jemaat", tag: "sabat", badge: "badge-sabat", icon: "🌅", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", isDefault: true },
      { id: "sab-9", start: "18:00", end: "19:00", title: "Perjalanan Pulang ke Kos (1 Jam)", tag: "sabat", badge: "badge-sabat", icon: "🛵", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", isDefault: true },
      { id: "sab-10", start: "19:00", end: "19:30", title: "Tiba di Kos, Ganti Baju Kasual & Rileks", tag: "kos", badge: "badge-kos", icon: "🏠", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "sab-11", start: "19:30", end: "20:30", title: "Makan Malam Santai di Kos", tag: "kos", badge: "badge-kos", icon: "🍲", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "sab-12", start: "20:30", end: "22:30", title: "Sabtu Malam Bebas Santai (Post-Sabbath Chill)", tag: "leisure", badge: "badge-leisure", icon: "🛋️", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "float", isDefault: true },
      { id: "sab-13", start: "22:30", end: "23:00", title: "Skincare, Sikat Gigi & Set Alarm 07:30", tag: "sleep", badge: "badge-sleep", icon: "🌙", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "sab-14", start: "23:00", end: "07:30", title: "Tidur Nyenyak Tanpa Beban Subuh", tag: "sleep", badge: "badge-sleep", icon: "😴", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", isDefault: true }
    ]
  },
  minggu: {
    title: "Minggu: Restock, Deep Work & Weekly Prep",
    intensity: "Hari Kerja Mandiri & Belanja",
    desc: "Waktu untuk belanja kebutuhan kos, deep coding tugas besar, latihan musik, dan cek materi Senin.",
    sleepTarget: "7.5 Jam (Tidur 22:30)",
    hobbyTarget: "90m (Keyboard & Jepang)",
    events: [
      { id: "min-1", start: "07:30", end: "08:30", title: "Bangun Santai & Sarapan Pagi", tag: "kos", badge: "badge-kos", icon: "☕", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "min-2", start: "08:30", end: "11:00", title: "Belanja Kebutuhan Kos & Ambil Laundry", tag: "kos", badge: "badge-kos", icon: "🛍️", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", detail: "Stok galon, buah, camilan, perlengkapan mandi", isDefault: true },
      { id: "min-3", start: "11:00", end: "12:30", title: "Deep Music Session: Keyboard Elektrik", tag: "hobi", badge: "badge-hobi", icon: "🎹", dnd: "dnd-focus", dndLabel: "🎯 Focus", type: "float", detail: "Bermain musik bebas tanpa buru-buru (90m)", isDefault: true },
      { id: "min-4", start: "12:30", end: "13:30", title: "Makan Siang Enak di Luar / Kos", tag: "kos", badge: "badge-kos", icon: "🍲", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "min-5", start: "13:30", end: "15:30", title: "Deep Focus: Coding Tugas Besar Kuliah", tag: "study", badge: "badge-study", icon: "💻", dnd: "dnd-focus", dndLabel: "🎯 Focus", type: "float", detail: "OOP, IoT, Web, atau Jaringan", isDefault: true },
      { id: "min-6", start: "15:30", end: "17:00", title: "Bahasa Jepang: Buku Latihan & Pola Kalimat", tag: "jepang", badge: "badge-jepang", icon: "🇯🇵", dnd: "dnd-focus", dndLabel: "🎯 Focus", type: "float", isDefault: true },
      { id: "min-7", start: "17:00", end: "18:30", title: "Buffer Zone / Jalan Sore & Mandi", tag: "buffer", badge: "badge-buffer", icon: "🧽", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "buffer", isDefault: true },
      { id: "min-8", start: "18:30", end: "19:30", title: "Makan Malam Sehat", tag: "kos", badge: "badge-kos", icon: "🍲", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "anchor", isDefault: true },
      { id: "min-9", start: "19:30", end: "21:00", title: "Zero-Anxiety Weekly Prep Kuliah", tag: "study", badge: "badge-study", icon: "📑", dnd: "dnd-focus", dndLabel: "🎯 Focus", type: "float", detail: "Cek silabus & slide Senin, rapikan tas kuliah", isDefault: true },
      { id: "min-10", start: "21:00", end: "22:15", title: "Leha-Leha Santai & Digital Wind Down", tag: "leisure", badge: "badge-leisure", icon: "🛋️", dnd: "dnd-normal", dndLabel: "🔔 Normal", type: "float", isDefault: true },
      { id: "min-11", start: "22:15", end: "22:30", title: "Skincare, Matikan Lampu, Alarm 06:00", tag: "sleep", badge: "badge-sleep", icon: "🌙", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", isDefault: true },
      { id: "min-12", start: "22:30", end: "06:00", title: "Tidur Tepat Waktu untuk Senin Pagi", tag: "sleep", badge: "badge-sleep", icon: "😴", dnd: "dnd-total", dndLabel: "🔕 Total DND", type: "anchor", isDefault: true }
    ]
  }
};

// --- STATE MANAGEMENT ---
let currentDay = 'senin';
let currentView = 'today'; // 'today' | 'weekly' | 'custom' | 'settings'
let scheduleData = {};
let habitsData = {};
let quizzesData = []; // Mode Kuis & Ujian
let soundEnabled = true;
let notificationsEnabled = false;
let masterUnlock = false; // Safety lock for default schedules
let audioCtx = null;
let localReminders = null; // daftar pengingat 3 hari (dibangun ulang tiap jadwal berubah)
let planVersion = 0;
let lastRenderedDate = null;

const dayKeys = ['minggu', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'];
const CURRENT_APP_VERSION = 'v4.0_fleksibel';

// Data tambahan v4 (semua disimpan terpisah supaya data lama Joan tidak pernah tertimpa)
let datedEvents = {};   // { 'YYYY-MM-DD': [event] } → agenda sekali jalan (rapat dadakan, waktu pribadi, ajakan)
let hiddenOnDate = {};  // { 'YYYY-MM-DD': [eventId] } → kegiatan template yang dilewati hanya di tanggal itu
let tasksData = [];     // tugas berulang bendahara
let taskDone = {};      // { 'taskId@YYYY-MM-DD': ts }
let wakeCheckins = {};  // { 'YYYY-MM-DD': ts }
let appSettings = { everyActivity: true, nightBeforeAt: '21:00', wakeRepeatEvery: 3, wakeRepeatFor: 30 };

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function initData() {
  const savedSchedule = readJSON('joan_schedule_data_v3', null);

  if (!savedSchedule || !savedSchedule.senin) {
    scheduleData = JSON.parse(JSON.stringify(DEFAULT_SCHEDULE));
  } else {
    // PENTING: data Joan dipertahankan apa adanya (dulu tiap ganti versi semua agenda ter-reset).
    scheduleData = savedSchedule;
  }
  // Lengkapi field baru (kind / critical / isWake) tanpa mengubah isi kegiatan.
  for (const d of Object.keys(scheduleData)) {
    scheduleData[d].events = (scheduleData[d].events || []).map(ev => JoanEngine.annotateEvent(ev));
  }
  saveSchedule();
  localStorage.setItem('joan_app_version', CURRENT_APP_VERSION);

  habitsData = readJSON('joan_habits_data', {});
  quizzesData = readJSON('joan_quizzes_data', []);
  datedEvents = readJSON('joan_dated_events', {});
  hiddenOnDate = readJSON('joan_hidden_on_date', {});
  tasksData = readJSON('joan_tasks', []);
  taskDone = readJSON('joan_task_done', {});
  wakeCheckins = readJSON('joan_wake_checkins', {});
  appSettings = Object.assign(appSettings, readJSON('joan_settings', {}));
  pruneOldDated();
}

/** Buang agenda bertanggal yang sudah lewat > 14 hari supaya penyimpanan tetap ringan. */
function pruneOldDated() {
  const cutoff = JoanEngine.dateKey(JoanEngine.addDays(new Date(), -14));
  for (const k of Object.keys(datedEvents)) if (k < cutoff) delete datedEvents[k];
  for (const k of Object.keys(hiddenOnDate)) if (k < cutoff) delete hiddenOnDate[k];
  saveExtras();
}

function saveExtras() {
  localStorage.setItem('joan_dated_events', JSON.stringify(datedEvents));
  localStorage.setItem('joan_hidden_on_date', JSON.stringify(hiddenOnDate));
  localStorage.setItem('joan_tasks', JSON.stringify(tasksData));
  localStorage.setItem('joan_task_done', JSON.stringify(taskDone));
  localStorage.setItem('joan_wake_checkins', JSON.stringify(wakeCheckins));
  localStorage.setItem('joan_settings', JSON.stringify(appSettings));
  onScheduleChanged();
}

function getState() {
  return { scheduleData, datedEvents, hiddenOnDate, tasks: tasksData };
}

function getPlan(date) {
  return JoanEngine.buildDayPlan(date || new Date(), getState());
}

/** Dipanggil tiap kali jadwal berubah: bangun ulang pengingat & sinkron ke server push (kalau aktif). */
let _syncTimer = null;
function onScheduleChanged() {
  localReminders = null;
  planVersion++;
  if (typeof schedulePushSync === 'function') {
    clearTimeout(_syncTimer);
    _syncTimer = setTimeout(() => schedulePushSync(), 1500);
  }
}

/** Ambil daftar event berdasarkan kunci hari ('senin') atau tanggal ('2026-12-14'). */
function getEventList(key) {
  if (scheduleData[key]) return scheduleData[key].events;
  if (/^\d{4}-\d{2}-\d{2}$/.test(key)) {
    if (!datedEvents[key]) datedEvents[key] = [];
    return datedEvents[key];
  }
  return null;
}

function saveSchedule() {
  localStorage.setItem('joan_schedule_data_v3', JSON.stringify(scheduleData));
  if (typeof onScheduleChanged === 'function' && scheduleData && scheduleData.senin) onScheduleChanged();
}

function saveHabits() {
  localStorage.setItem('joan_habits_data', JSON.stringify(habitsData));
}

function saveQuizzes() {
  localStorage.setItem('joan_quizzes_data', JSON.stringify(quizzesData));
}

// --- MULTI-VIEW NAVIGATION ---
function switchView(viewName) {
  currentView = viewName;

  // View Containers
  const views = ['today', 'weekly', 'custom', 'settings'];
  views.forEach(v => {
    const el = document.getElementById(`view-${v}`);
    if (el) {
      if (v === viewName) {
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    }
  });

  // Desktop Nav Buttons
  document.querySelectorAll('.nav-tab-btn').forEach(btn => {
    if (btn.dataset.view === viewName) {
      btn.className = "nav-tab-btn px-4 py-2 rounded-xl text-xs font-bold transition nav-tab-active bg-blue-600 text-white shadow-md flex items-center gap-1.5";
    } else {
      btn.className = "nav-tab-btn px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition flex items-center gap-1.5";
    }
  });

  // Mobile Bottom Nav Buttons
  document.querySelectorAll('.mobile-nav-btn').forEach(btn => {
    if (btn.dataset.view === viewName) {
      btn.className = "mobile-nav-btn flex flex-col items-center justify-center flex-1 py-2 text-blue-600 dark:text-blue-400 font-bold";
    } else {
      btn.className = "mobile-nav-btn flex flex-col items-center justify-center flex-1 py-2 text-slate-400 dark:text-slate-500 font-medium";
    }
  });

  // Render view-specific data
  if (viewName === 'today') {
    renderTodayView();
  } else if (viewName === 'weekly') {
    renderWeeklyView();
  } else if (viewName === 'custom') {
    renderCustomView();
  } else if (viewName === 'settings') {
    renderSettingsView();
  }
}

// --- WEB AUDIO API CHIME ---
function playChime() {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    const now = audioCtx.currentTime;
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.3);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + 0.7);
  } catch (e) {
    console.log("Audio not supported or blocked");
  }
}

// --- WEB NOTIFICATIONS API & DND REMINDER ---
async function requestNotificationPermission() {
  if (!("Notification" in window)) {
    alert("Browser ini belum mendukung fitur notifikasi desktop.");
    return;
  }
  const perm = await Notification.requestPermission();
  if (perm === "granted") {
    notificationsEnabled = true;
    showDNDBanner("🔔 Notifikasi Aktif!", "Browser akan mengirim pengingat DND setiap kali ada pergantian aktivitas.");
    playChime();
    testNotification();
  } else {
    notificationsEnabled = false;
    alert("Izin notifikasi belum diberikan. Kamu tetap dapat melihat pengingat di layar aplikasi.");
  }
  renderSettingsView();
}

function testNotification() {
  playChime();
  if (Notification.permission === "granted") {
    const title = "🎯 Pengingat DND Joan: Uji Coba Berhasil!";
    const body = "Ini contoh notifikasi reminder saat masuk waktu aktivitas baru. HP siap disesuaikan!";
    
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(reg => {
        reg.showNotification(title, {
          body: body,
          icon: './icons/icon-192.png',
          badge: './icons/badge-96.png',
          tag: 'joan-test-notif',
          renotify: true,
          requireInteraction: true,
          vibrate: [200, 100, 200]
        });
      }).catch(() => {
        new Notification(title, { body: body, icon: './icons/icon-192.png' });
      });
    } else {
      new Notification(title, { body: body, icon: './icons/icon-192.png' });
    }
    showToast("🎯 Notifikasi uji coba dikirim!");
  } else {
    requestNotificationPermission();
  }
}

function showDNDBanner(title, msg) {
  const banner = document.getElementById('toast-dnd-reminder');
  if (!banner) return;
  document.getElementById('toast-dnd-title').textContent = title;
  document.getElementById('toast-dnd-body').textContent = msg;
  banner.classList.remove('hidden');
  setTimeout(() => {
    banner.classList.add('hidden');
  }, 8000);
}

/** Tampilkan satu pengingat: banner di layar + notifikasi sistem (kalau push server belum aktif). */
function notifyReminder(r) {
  playChime();
  if (r.wakeGroup) startWakeAlarmSound();
  showDNDBanner(r.title, r.body);
  const pushActive = typeof isPushActive === 'function' && isPushActive();
  if (pushActive || !('Notification' in window) || Notification.permission !== 'granted') return;
  const opts = {
    body: r.body,
    icon: './icons/icon-192.png',
    badge: './icons/badge-96.png',
    tag: r.tag || r.id,
    renotify: true,
    requireInteraction: !!r.wakeGroup,
    vibrate: r.wakeGroup ? [500, 200, 500, 200, 500] : [200, 100, 200],
    data: { url: r.wakeGroup ? `./?wake=${r.wakeGroup}` : './', wakeGroup: r.wakeGroup || null },
    actions: r.wakeGroup ? [{ action: 'awake', title: '✅ Aku sudah bangun' }] : []
  };
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready.then(reg => reg.showNotification(r.title, opts)).catch(() => {
      try { new Notification(r.title, opts); } catch (e) { /* abaikan */ }
    });
  } else {
    try { new Notification(r.title, opts); } catch (e) { /* abaikan */ }
  }
}

// --- RENDER VIEWS ---

// 1. TODAY VIEW
const KIND_BADGE = {
  fixed: '<span class="badge-kind-fixed px-2 py-0.5 rounded-md text-[10px] font-bold" title="Tidak digeser otomatis">⚓ TETAP</span>',
  protected: '<span class="badge-kind-protected px-2 py-0.5 rounded-md text-[10px] font-bold" title="Boleh digeser, tapi tidak akan dihapus">🛡️ DIJAGA</span>',
  flexible: '<span class="badge-kind-flex px-2 py-0.5 rounded-md text-[10px] font-bold" title="Otomatis digeser/dipendekkan kalau bentrok">↔️ FLEKSIBEL</span>',
  optional: '<span class="badge-kind-opt px-2 py-0.5 rounded-md text-[10px] font-bold" title="Boleh dilewati kalau tidak muat">🍃 OPSIONAL</span>'
};

function escapeHTML(str) {
  return String(str == null ? '' : str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** Kunci penyimpanan event: hari template ('senin') atau tanggal ('2026-12-14'). */
function eventStoreKey(ev, plan) {
  if (ev.isTask) return null;
  if ((datedEvents[plan.date] || []).some(e => e.id === ev.id)) return plan.date;
  return plan.weekday;
}

const TAG_LABEL = { kuliah: 'Kuliah', kos: 'Kos', study: 'Belajar', hobi: 'Hobi', jepang: 'Jepang', leisure: 'Santai', buffer: 'Buffer', sleep: 'Tidur', sabat: 'Sabat', rapat: 'Rapat', metime: 'Pribadi', bendahara: 'Bendahara', sosial: 'Teman', agenda: 'Agenda' };
const KIND_SHORT = { fixed: '⚓ tetap', protected: '🛡️ dijaga', flexible: '↔️ fleksibel', optional: '🍃 opsional' };

function durText(ev) {
  const s = JoanEngine.toMin(ev.start);
  let e = JoanEngine.toMin(ev.end);
  if (e <= s) e += 1440;
  const d = e - s;
  return d >= 60 ? `${Math.floor(d / 60)}j${d % 60 ? ' ' + (d % 60) + 'm' : ''}` : `${d}m`;
}

/** Satu item timeline: jam • titik ikon di garis • gelembung kegiatan (ketuk untuk detail). */
function renderEventCard(ev, plan, isNow, isPast) {
  const key = eventStoreKey(ev, plan);
  const isTemplate = key === plan.weekday;
  const isLocked = isTemplate && ev.isDefault && !masterUnlock;
  const doneKey = ev.isTask ? `${ev.taskId}@${plan.date}` : null;
  const isDone = doneKey ? taskDone[doneKey] : (typeof isEventDone === 'function' && isEventDone(plan.date, ev.id));
  const canCheck = plan.date <= JoanEngine.dateKey(new Date());
  const s = JoanEngine.toMin(ev.start);
  let e = JoanEngine.toMin(ev.end);
  if (e <= s) e += 1440;
  const minH = Math.round(Math.min(150, Math.max(64, (e - s) * 1.05)));
  const tag = ev.tag || 'agenda';
  const uid = `tl-${plan.date}-${ev.id}`.replace(/[^a-zA-Z0-9-]/g, '');

  const pills = [
    ev.critical ? '<span class="tl-pill tl-pill-hot">🚨 kritis</span>' : '',
    ev.adjust === 'moved' ? `<span class="tl-pill tl-pill-warn">🔀 digeser dari ${ev.origStart}</span>` : '',
    ev.adjust === 'shortened' ? `<span class="tl-pill tl-pill-warn">✂️ dipendekkan</span>` : '',
    ev.isQuizPrep ? '<span class="tl-pill tl-pill-hot">🔥 persiapan kuis</span>' : '',
    ev.personal ? '<span class="tl-pill tl-pill-me">🔋 waktu pribadi</span>' : '',
    !isTemplate && !ev.isTask ? '<span class="tl-pill">📌 khusus hari ini</span>' : ''
  ].join('');

  let actions = '';
  if (!ev.isTask) {
    actions += `<button onclick="event.stopPropagation(); handleEventClick('${key}', '${ev.id}')" class="tl-act">${isLocked ? '🔒 Info' : '✏️ Edit'}</button>`;
    if (isTemplate && ev.kind !== 'fixed') {
      actions += `<button onclick="event.stopPropagation(); skipTemplateEventOn('${plan.date}','${ev.id}')" class="tl-act">⏭️ Lewati hari ini</button>`;
    }
  }

  return `
    <div class="tl-item tl-tag-${tag} ${isNow ? 'is-now' : ''} ${isPast && !isNow ? 'is-past' : ''} ${isDone ? 'is-done' : ''}">
      <div class="tl-time"><b>${ev.start}</b><span>${ev.end}</span></div>
      <div class="tl-rail"><span class="tl-dot">${ev.icon || '📌'}</span></div>
      <div class="tl-body" style="min-height:${minH}px" onclick="document.getElementById('${uid}').classList.toggle('open')">
        <div class="flex items-start gap-2">
          <div class="flex-1 min-w-0">
            ${isNow ? '<div class="tl-now">● sekarang</div>' : ''}
            <div class="tl-title">${escapeHTML(ev.title)}</div>
            <div class="tl-meta">${TAG_LABEL[tag] || escapeHTML(tag)} · ${durText(ev)} · ${KIND_SHORT[ev.kind] || ''}</div>
          </div>
          ${ev.isTask
            ? `<button onclick="event.stopPropagation(); toggleTaskDone('${ev.taskId}','${plan.date}')" class="tl-check ${isDone ? 'on' : ''}" title="Tandai selesai" aria-pressed="${!!isDone}">${isDone ? '✓' : ''}</button>`
            : (canCheck ? `<button onclick="event.stopPropagation(); toggleEventDone('${plan.date}','${ev.id}')" class="tl-check ${isDone ? 'on' : ''}" title="Tandai selesai" aria-pressed="${!!isDone}">${isDone ? '✓' : ''}</button>` : '')}
        </div>
        ${pills ? `<div class="tl-pills">${pills}</div>` : ''}
        <div id="${uid}" class="tl-more">
          ${ev.detail ? `<p>${escapeHTML(ev.detail)}</p>` : ''}
          <div class="tl-pills"><span class="tl-pill">${ev.dndLabel || '🔔 Normal'}</span></div>
          ${actions ? `<div class="flex flex-wrap gap-1.5 mt-2">${actions}</div>` : ''}
        </div>
      </div>
    </div>`;
}

function renderGap(minutes, fromMin) {
  if (minutes < 15) return '';
  return `<div class="tl-gap"><span>✨ ${minutes >= 60 ? Math.floor(minutes / 60) + 'j ' + (minutes % 60 ? (minutes % 60) + 'm ' : '') : minutes + 'm '}kosong · ${JoanEngine.toHHMM(fromMin)}</span></div>`;
}

function renderTimeline(plan, nowMin) {
  let html = '';
  let prevEnd = null;
  for (const ev of plan.events) {
    const s = JoanEngine.toMin(ev.start);
    let e = JoanEngine.toMin(ev.end);
    if (e <= s) e += 1440;
    if (prevEnd !== null && s > prevEnd) html += renderGap(s - prevEnd, prevEnd);
    const isNow = nowMin !== null && nowMin >= s && nowMin < e;
    const isPast = nowMin !== null && e <= nowMin;
    html += renderEventCard(ev, plan, isNow, isPast);
    prevEnd = Math.max(prevEnd || 0, e);
  }
  return html;
}

function renderPlanNotes(plan) {
  let html = '';
  if (plan.conflicts.length) {
    html += `<div class="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200 space-y-1">
      <strong>⚠️ Bentrok antar kegiatan TETAP (harus kamu putuskan):</strong>
      ${plan.conflicts.map(c => `<div>• ${escapeHTML(c.a.title)} (${c.a.start}–${c.a.end}) ✕ ${escapeHTML(c.b.title)} (${c.b.start}–${c.b.end})</div>`).join('')}
      <div class="text-[11px] opacity-80">Tips: pilih salah satu, lalu hapus/ubah yang lain. Kalau salah satunya kuliah kritis, kuliah menang.</div>
    </div>`;
  }
  const moved = plan.changes.filter(c => c.type !== 'skipped');
  if (moved.length || plan.skipped.length) {
    html += `<div class="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-300/60 dark:border-amber-800/50 text-xs text-amber-900 dark:text-amber-200 space-y-1">
      <strong>🔀 Jadwal disesuaikan otomatis hari ini:</strong>
      ${moved.map(c => `<div>• ${escapeHTML(c.ev.title)}: ${JoanEngine.toHHMM(c.from[0])}–${JoanEngine.toHHMM(c.from[1])} → <strong>${JoanEngine.toHHMM(c.to[0])}–${JoanEngine.toHHMM(c.to[1])}</strong>${c.type === 'shortened' ? ' (dipendekkan)' : ''}</div>`).join('')}
      ${plan.skipped.map(ev => `<div>• <span class="line-through">${escapeHTML(ev.title)}</span> dilewati hari ini (tidak ada slot)</div>`).join('')}
    </div>`;
  }
  return html;
}

// 1. TODAY VIEW
// 1. TODAY VIEW — strip hari + timeline. `viewDate` = hari yang sedang dilihat (default hari ini).
let viewDate = null;

function selectViewDate(key) {
  viewDate = key === JoanEngine.dateKey(new Date()) ? null : key;
  renderTodayView();
}

function renderDayStrip(now, selKey) {
  const el = document.getElementById('day-strip');
  if (!el) return;
  const todayK = JoanEngine.dateKey(now);
  const short = { minggu: 'Min', senin: 'Sen', selasa: 'Sel', rabu: 'Rab', kamis: 'Kam', jumat: 'Jum', sabtu: 'Sab' };
  let html = '';
  for (let i = -1; i < 8; i++) {
    const d = JoanEngine.addDays(now, i);
    const k = JoanEngine.dateKey(d);
    const wk = JoanEngine.weekdayKey(d);
    const p = getPlan(d);
    const dots = (p.events.some(e => e.critical) ? '<i class="hot"></i>' : '') +
      ((datedEvents[k] || []).length ? '<i></i>' : '') + (wk === 'sabtu' ? '<i class="sab"></i>' : '');
    html += `<button class="day-pill ${k === selKey ? 'sel' : ''} ${k === todayK ? 'today' : ''}" onclick="selectViewDate('${k}')">
      <span>${k === todayK ? 'Hari ini' : short[wk]}</span><b>${d.getDate()}</b><em>${dots}</em></button>`;
  }
  el.innerHTML = html;
  const sel = el.querySelector('.sel');
  if (sel && sel.scrollIntoView) sel.scrollIntoView({ inline: 'center', block: 'nearest' });
}

function renderTodayView() {
  const now = new Date();
  const date = viewDate ? JoanEngine.parseDateKey(viewDate) : now;
  const isToday = !viewDate;
  const plan = getPlan(date);
  const container = document.getElementById('today-timeline-list');
  if (!container) return;

  renderDayStrip(now, plan.date);
  const head = document.getElementById('timeline-heading');
  if (head) {
    head.innerHTML = isToday
      ? 'Rangkaian Hari Ini'
      : `${date.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' })} <button onclick="selectViewDate('${JoanEngine.dateKey(now)}')" class="tl-back">↩ hari ini</button>`;
  }

  const notes = document.getElementById('today-plan-notes');
  if (notes) notes.innerHTML = renderPlanNotes(plan);

  container.innerHTML = renderTimeline(plan, isToday ? now.getHours() * 60 + now.getMinutes() : null);

  renderHabits();
  renderQuizBanner();
  if (typeof renderFeatureCards === 'function') renderFeatureCards();
}

function skipTemplateEventOn(dateKey, id) {
  if (!hiddenOnDate[dateKey]) hiddenOnDate[dateKey] = [];
  if (!hiddenOnDate[dateKey].includes(id)) hiddenOnDate[dateKey].push(id);
  saveExtras();
  switchView(currentView);
  showToast('⏭️ Dilewati khusus tanggal ini. Minggu depan tetap muncul.');
}


// 2. WEEKLY VIEW — menampilkan rencana untuk tanggal terdekat dari hari yang dipilih (termasuk agenda khusus tanggal itu)
function nextDateForWeekday(day) {
  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const d = JoanEngine.addDays(today, i);
    if (JoanEngine.weekdayKey(d) === day) return d;
  }
  return today;
}

function renderWeeklyView() {
  const containerTabs = document.getElementById('weekly-day-tabs');
  if (containerTabs) {
    const labels = {
      senin: 'Senin',
      selasa: 'Selasa',
      rabu: 'Rabu',
      kamis: 'Kamis',
      jumat: 'Jumat (Persiapan)',
      sabtu: 'Sabtu (Sabat ⛪)',
      minggu: 'Minggu (Belanja/Prep)'
    };

    containerTabs.innerHTML = Object.keys(labels).map(day => {
      const isActive = day === currentDay;
      const isSabat = day === 'sabtu';
      const baseClass = isActive
        ? (isSabat ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-blue-600 text-white font-bold')
        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium';
      return `
        <button onclick="switchWeeklyDay('${day}')" class="px-3.5 py-1.5 rounded-xl text-xs transition whitespace-nowrap ${baseClass}">
          ${labels[day]}
        </button>
      `;
    }).join('');
  }

  const dayInfo = scheduleData[currentDay];
  if (!dayInfo) return;
  const date = nextDateForWeekday(currentDay);
  const plan = getPlan(date);

  document.getElementById('weekly-day-title').textContent = `${dayInfo.title} — ${date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}`;
  document.getElementById('weekly-day-desc').textContent = dayInfo.desc;
  document.getElementById('weekly-stat-sleep').textContent = dayInfo.sleepTarget;
  document.getElementById('weekly-stat-hobby').textContent = dayInfo.hobbyTarget;

  const notes = document.getElementById('weekly-plan-notes');
  if (notes) notes.innerHTML = renderPlanNotes(plan);

  const container = document.getElementById('weekly-timeline-list');
  if (!container) return;
  container.innerHTML = renderTimeline(plan, null);
}

function switchWeeklyDay(day) {
  currentDay = day;
  renderWeeklyView();
}

// 3. CUSTOM EVENTS VIEW (AGENDA TAMBAHAN & RAPAT DADAKAN)
// 3. CUSTOM EVENTS VIEW (AGENDA TAMBAHAN, RAPAT DADAKAN, WAKTU PRIBADI)
function renderCustomView() {
  const container = document.getElementById('custom-events-list');
  if (!container) return;

  const todayKey = JoanEngine.dateKey(new Date());
  const items = [];
  Object.keys(datedEvents).filter(k => k >= todayKey).sort().forEach(k => {
    datedEvents[k].forEach(ev => items.push({ key: k, once: true, ev }));
  });
  Object.keys(scheduleData).forEach(day => {
    scheduleData[day].events.forEach(ev => {
      if (!ev.isDefault || ev.isCustom || ev.isSudden) items.push({ key: day, once: false, ev });
    });
  });

  if (items.length === 0) {
    container.innerHTML = `
      <div class="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-800 rounded-3xl p-8 text-center space-y-3">
        <span class="text-4xl">🍃</span>
        <h4 class="text-sm font-bold text-slate-800 dark:text-slate-200">Belum Ada Agenda Tambahan / Rapat Dadakan</h4>
        <p class="text-xs text-slate-500 max-w-sm mx-auto">
          Jadwalmu saat ini 100% mengikuti ritme default yang rapi. Jika ada agenda dadakan atau tugas tambahan, klik tombol di bawah untuk menambahkannya.
        </p>
        <button onclick="openAddCustomModal()" class="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition shadow-sm">
          + Tambah Agenda Tambahan
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = items.map(({ key, once, ev }) => {
    const label = once
      ? JoanEngine.parseDateKey(key).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' }).toUpperCase()
      : `TIAP ${JoanEngine.DAY_LABELS[key].toUpperCase()}`;
    return `
    <div class="bg-white dark:bg-slate-900 border ${once ? 'border-amber-500/30' : 'border-violet-500/30'} rounded-2xl p-4 shadow-sm flex items-start justify-between gap-3">
      <div class="flex items-start gap-3 flex-1">
        <span class="text-2xl p-2.5 rounded-xl bg-amber-500/10 text-amber-500 flex-shrink-0">${ev.icon || '⚡'}</span>
        <div class="space-y-1 flex-1">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="px-2 py-0.5 rounded-md text-[10px] font-bold ${once ? 'bg-amber-500 text-slate-950' : 'bg-violet-500 text-white'}">${label}</span>
            <span class="text-xs font-mono font-bold text-slate-900 dark:text-white">${ev.start} - ${ev.end}</span>
            ${KIND_BADGE[ev.kind || JoanEngine.classifyEvent(ev)] || ''}
            ${ev.personal ? '<span class="badge-metime px-2 py-0.5 rounded-md text-[10px] font-bold">🔋 WAKTU PRIBADI</span>' : ''}
          </div>
          <h4 class="text-sm font-semibold text-slate-900 dark:text-white">${escapeHTML(ev.title)}</h4>
          ${ev.detail ? `<p class="text-xs text-slate-500 dark:text-slate-400">${escapeHTML(ev.detail)}</p>` : ''}
          ${!once && ev.isSudden ? '<p class="text-[11px] text-violet-600 dark:text-violet-300">ℹ️ Rapat dadakan dari versi lama ini nempel tiap minggu. Hapus kalau cuma sekali.</p>' : ''}
        </div>
      </div>
      <div class="flex items-center gap-1.5">
        <button onclick="openEditModal('${key}', '${ev.id}')" title="Edit Agenda" class="p-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-200 transition">✏️ Edit</button>
        <button onclick="deleteCustomEvent('${key}', '${ev.id}')" title="Hapus Agenda" class="p-2 text-xs rounded-xl bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 text-rose-600 transition">🗑️</button>
      </div>
    </div>`;
  }).join('');
}

function renderSettingsView() {
  const toggleLock = document.getElementById('toggle-master-lock');
  if (toggleLock) toggleLock.checked = !masterUnlock;

  const btnNotif = document.getElementById('btn-notif-status');
  if (btnNotif) {
    if (Notification.permission === 'granted') {
      btnNotif.className = "px-3 py-1.5 text-xs font-bold rounded-xl bg-emerald-500 text-white flex items-center gap-1.5 shadow-sm";
      btnNotif.innerHTML = "<span>✔</span> <span>Notifikasi Aktif</span>";
    } else {
      btnNotif.className = "px-3 py-1.5 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-1.5 shadow-sm";
      btnNotif.innerHTML = "<span>🔔</span> <span>Aktifkan Notifikasi</span>";
    }
  }
}

// --- CLOCK & REALTIME ACTIVITY TRACKER ---
// --- CLOCK & REALTIME ACTIVITY TRACKER ---
let _planCache = { key: null, plan: null };
function getTodayPlanCached(now) {
  const k = JoanEngine.dateKey(now) + '|' + planVersion;
  if (_planCache.key !== k) {
    _planCache = { key: k, plan: getPlan(now) };
  }
  return _planCache.plan;
}

function updateLiveClock() {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateStr = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const clockEl = document.getElementById('live-clock');
  const dateEl = document.getElementById('live-date');
  if (clockEl) clockEl.textContent = timeStr;
  if (dateEl) dateEl.textContent = dateStr;

  const todayEvents = getTodayPlanCached(now).events;
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  let activeEvent = null;
  let nextEvent = null;
  for (let i = 0; i < todayEvents.length; i++) {
    const ev = todayEvents[i];
    const startTotal = JoanEngine.toMin(ev.start);
    let endTotal = JoanEngine.toMin(ev.end);
    if (endTotal <= startTotal) endTotal += 24 * 60;
    if (currentMinutes >= startTotal && currentMinutes < endTotal) {
      activeEvent = ev;
      nextEvent = todayEvents[i + 1] || null;
      break;
    } else if (currentMinutes < startTotal && !nextEvent) {
      nextEvent = ev;
    }
  }

  const liveTitle = document.getElementById('live-task-title');
  const liveCountdown = document.getElementById('live-task-countdown');
  const dndIndicator = document.getElementById('current-dnd-status');

  if (activeEvent) {
    if (liveTitle) liveTitle.textContent = `${activeEvent.icon || '📌'} ${activeEvent.title}`;
    const [endH, endM] = activeEvent.end.split(':').map(Number);
    const endTarget = new Date(now);
    endTarget.setHours(endH, endM, 0, 0);
    if (endTarget < now) endTarget.setDate(endTarget.getDate() + 1);
    const diffSec = Math.floor((endTarget - now) / 1000);
    const h = Math.floor(diffSec / 3600);
    const m = Math.floor((diffSec % 3600) / 60);
    const s = diffSec % 60;
    if (liveCountdown) liveCountdown.textContent = `${h ? h + 'j ' : ''}${m}m ${s}s lagi menuju: ${nextEvent ? nextEvent.title : 'Istirahat'}`;
    if (dndIndicator) {
      dndIndicator.className = `${activeEvent.dnd || 'dnd-normal'} px-4 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 shadow-sm`;
      dndIndicator.innerHTML = `<span>Status HP:</span> <strong>${activeEvent.dndLabel || '🔔 Normal'}</strong>`;
    }
  } else {
    if (liveTitle) liveTitle.textContent = 'Waktu Fleksibel / Kosong';
    if (liveCountdown && nextEvent) liveCountdown.textContent = `Aktivitas berikutnya: ${nextEvent.start} - ${nextEvent.title}`;
    if (dndIndicator) {
      dndIndicator.className = 'dnd-normal px-4 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 shadow-sm';
      dndIndicator.innerHTML = '<span>Status HP:</span> <strong>🔔 Normal</strong>';
    }
  }

  // Ganti hari → render ulang
  const dk = JoanEngine.dateKey(now);
  if (lastRenderedDate && lastRenderedDate !== dk && currentView === 'today') renderTodayView();
  lastRenderedDate = dk;

  if (now.getSeconds() % 10 === 0) runLocalReminders(now);
}

// --- PENGINGAT LOKAL (selama aplikasi terbuka) ---
// Kalau Web Push aktif, notifikasi sistem dikirim server; di sini cuma tampil banner di layar.
function getLocalReminders() {
  if (!localReminders) {
    const today = new Date();
    localReminders = JoanEngine.buildReminders(JoanEngine.addDays(today, -1), 3, getState(), Object.assign({}, appSettings, { checkins: wakeCheckins, now: new Date(Date.now() - 3 * 60000) }));
  }
  return localReminders;
}

function runLocalReminders(now) {
  const fired = readJSON('joan_fired_reminders', {});
  const t = now.getTime();
  let changed = false;
  for (const r of getLocalReminders()) {
    if (r.at > t || r.at < t - 2 * 60000 || fired[r.id]) continue;
    if (r.wakeGroup && wakeCheckins[r.wakeGroup.replace('wake-', '')]) continue;
    fired[r.id] = t;
    changed = true;
    notifyReminder(r);
  }
  if (changed) {
    for (const k of Object.keys(fired)) if (fired[k] < t - 2 * 86400000) delete fired[k];
    localStorage.setItem('joan_fired_reminders', JSON.stringify(fired));
  }
}

// --- EVENT CLICK / EDIT HANDLER ---
// --- EVENT CLICK / EDIT HANDLER ---
// `key` = hari template ('senin') atau tanggal ('2026-12-14')
function handleEventClick(key, id) {
  const list = getEventList(key);
  const ev = list && list.find(e => e.id === id);
  if (!ev) return;

  if (scheduleData[key] && ev.isDefault && !masterUnlock) {
    document.getElementById('locked-event-title').textContent = ev.title;
    document.getElementById('locked-event-time').textContent = `${ev.start} - ${ev.end} (${key.toUpperCase()})`;
    document.getElementById('modal-locked-notice').classList.remove('hidden');
  } else {
    openEditModal(key, id);
  }
}

function openEditModal(key, id) {
  const list = getEventList(key);
  const ev = list && list.find(e => e.id === id);
  if (!ev) return;

  document.getElementById('edit-day').value = key;
  document.getElementById('edit-id').value = id;
  document.getElementById('edit-title').value = ev.title;
  document.getElementById('edit-start').value = ev.start;
  document.getElementById('edit-end').value = ev.end;
  document.getElementById('edit-dnd').value = ev.dnd || 'dnd-normal';
  document.getElementById('edit-detail').value = ev.detail || '';
  const kindEl = document.getElementById('edit-kind');
  if (kindEl) kindEl.value = ev.kind || JoanEngine.classifyEvent(ev);
  const critEl = document.getElementById('edit-critical');
  if (critEl) critEl.checked = !!ev.critical;

  const btnDelete = document.getElementById('btn-delete-event');
  if (btnDelete) {
    if (!scheduleData[key] || !ev.isDefault || masterUnlock) btnDelete.classList.remove('hidden');
    else btnDelete.classList.add('hidden');
  }
  document.getElementById('modal-edit-event').classList.remove('hidden');
}

function closeEditModal() {
  document.getElementById('modal-edit-event').classList.add('hidden');
}

const DND_LABELS = { 'dnd-total': '🔕 Total DND', 'dnd-focus': '🎯 Focus', 'dnd-normal': '🔔 Normal' };

function sortEvents(list) {
  list.sort((a, b) => JoanEngine.toMin(a.start) - JoanEngine.toMin(b.start));
}

function saveEditedEvent(e) {
  e.preventDefault();
  const key = document.getElementById('edit-day').value;
  const id = document.getElementById('edit-id').value;
  const evList = getEventList(key);
  const idx = evList ? evList.findIndex(x => x.id === id) : -1;
  if (idx === -1) return;

  const dnd = document.getElementById('edit-dnd').value;
  const ev = evList[idx];
  ev.title = document.getElementById('edit-title').value.trim();
  ev.start = document.getElementById('edit-start').value;
  ev.end = document.getElementById('edit-end').value;
  ev.dnd = dnd;
  ev.dndLabel = DND_LABELS[dnd];
  ev.detail = document.getElementById('edit-detail').value.trim();
  const kindEl = document.getElementById('edit-kind');
  if (kindEl) ev.kind = kindEl.value;
  const critEl = document.getElementById('edit-critical');
  if (critEl) ev.critical = critEl.checked;

  sortEvents(evList);
  saveSchedule();
  saveExtras();
  closeEditModal();
  switchView(currentView);
  showToast('Perubahan agenda berhasil disimpan!');
}

function deleteCurrentEditingEvent() {
  const day = document.getElementById('edit-day').value;
  const id = document.getElementById('edit-id').value;

  if (confirm("Apakah kamu yakin ingin menghapus agenda ini?")) {
    deleteCustomEvent(day, id);
    closeEditModal();
  }
}

function deleteCustomEvent(key, id) {
  if (scheduleData[key]) {
    scheduleData[key].events = scheduleData[key].events.filter(e => e.id !== id);
    saveSchedule();
  } else if (datedEvents[key]) {
    datedEvents[key] = datedEvents[key].filter(e => e.id !== id);
    if (!datedEvents[key].length) delete datedEvents[key];
    saveExtras();
  }
  switchView(currentView);
  showToast('Agenda telah dihapus.');
}

// --- ADD CUSTOM EVENT MODAL ---
function openAddCustomModal() {
  const dateEl = document.getElementById('add-date');
  if (dateEl && !dateEl.value) dateEl.value = JoanEngine.dateKey(new Date());
  toggleAddRepeat();
  document.getElementById('modal-add-custom').classList.remove('hidden');
}

function toggleAddRepeat() {
  const rep = document.getElementById('add-repeat');
  const weekly = rep && rep.value === 'weekly';
  const dayWrap = document.getElementById('add-day-wrap');
  const dateWrap = document.getElementById('add-date-wrap');
  if (dayWrap) dayWrap.classList.toggle('hidden', !weekly);
  if (dateWrap) dateWrap.classList.toggle('hidden', weekly);
}

function closeAddCustomModal() {
  document.getElementById('modal-add-custom').classList.add('hidden');
}

function saveNewCustomEvent(e) {
  e.preventDefault();
  const weekly = document.getElementById('add-repeat').value === 'weekly';
  const key = weekly ? document.getElementById('add-day').value : document.getElementById('add-date').value;
  const dnd = document.getElementById('add-dnd').value;
  const kind = document.getElementById('add-kind').value;

  const newEv = {
    id: `custom-${Date.now()}`,
    start: document.getElementById('add-start').value,
    end: document.getElementById('add-end').value,
    title: document.getElementById('add-title').value.trim(),
    tag: kind === 'fixed' ? 'rapat' : 'agenda',
    badge: kind === 'fixed' ? 'badge-kuliah' : 'badge-buffer',
    icon: kind === 'fixed' ? '📌' : '⚡',
    dnd,
    dndLabel: DND_LABELS[dnd],
    kind,
    isDefault: false,
    isCustom: true,
    detail: document.getElementById('add-detail').value.trim()
  };

  const list = getEventList(key);
  list.push(newEv);
  sortEvents(list);
  if (weekly) saveSchedule(); else saveExtras();
  closeAddCustomModal();
  switchView('custom');
  showToast(weekly ? `Agenda ditambahkan tiap ${JoanEngine.DAY_LABELS[key]}.` : 'Agenda ditambahkan khusus tanggal itu.');
}

// --- DYNAMIC AUTO-RESCHEDULE (RAPAT DADAKAN) ---
// --- RAPAT / AGENDA DADAKAN (khusus 1 tanggal, kegiatan fleksibel otomatis menyesuaikan) ---
function openRescheduleModal() {
  document.getElementById('modal-reschedule').classList.remove('hidden');
  document.getElementById('reschedule-date').value = JoanEngine.dateKey(new Date());
}

function closeRescheduleModal() {
  document.getElementById('modal-reschedule').classList.add('hidden');
}

function executeAutoReschedule(e) {
  e.preventDefault();
  const key = document.getElementById('reschedule-date').value;
  const title = document.getElementById('meeting-title').value.trim() || 'Rapat Dadakan';
  const start = document.getElementById('meeting-start').value;
  const end = document.getElementById('meeting-end').value;
  const dnd = document.getElementById('meeting-dnd') ? document.getElementById('meeting-dnd').value : 'dnd-total';

  const meetingEvent = {
    id: `sudden-${Date.now()}`,
    start,
    end,
    title: `⚡ ${title}`,
    tag: 'rapat',
    badge: 'badge-kuliah',
    icon: '⚡',
    dnd,
    dndLabel: DND_LABELS[dnd],
    kind: 'fixed',
    isDefault: false,
    isCustom: true,
    isSudden: true,
    detail: 'Agenda dadakan (khusus tanggal ini)'
  };

  const list = getEventList(key);
  list.push(meetingEvent);
  sortEvents(list);
  saveExtras();

  const plan = getPlan(JoanEngine.parseDateKey(key));
  const moved = plan.changes.filter(c => c.type !== 'skipped').length;
  closeRescheduleModal();
  document.getElementById('meeting-title').value = '';
  switchView(key === JoanEngine.dateKey(new Date()) ? 'today' : 'custom');
  playChime();
  if (plan.conflicts.length) {
    showToast('⚠️ Rapat ditambahkan, tapi bentrok dengan kegiatan TETAP lain. Cek tanda merah di jadwal.');
  } else {
    showToast(`✅ Rapat masuk. ${moved} kegiatan fleksibel disesuaikan${plan.skipped.length ? `, ${plan.skipped.length} dilewati` : ''}.`);
  }
}

// --- HABIT CHECKLIST ---
function renderHabits() {
  const todayStr = JoanEngine.dateKey(new Date());
  const todayHabits = habitsData[todayStr] || {
    kasur: false, air: false, keyboard: false, jepang: false, dnd: false
  };

  const habitItems = [
    { key: 'kasur', label: 'Rapikan kasur', icon: '🛏️' },
    { key: 'air', label: 'Air 500ml', icon: '💧' },
    { key: 'keyboard', label: 'Keyboard', icon: '🎹' },
    { key: 'jepang', label: 'Jepang', icon: '🇯🇵' },
    { key: 'dnd', label: 'DND HP', icon: '🔕' }
  ];

  const container = document.getElementById('habit-list');
  if (!container) return;

  container.innerHTML = habitItems.map(item => {
    const on = !!todayHabits[item.key];
    return `
      <button type="button" onclick="toggleHabit('${item.key}')" class="habit-bubble ${on ? 'on' : ''}" aria-pressed="${on}">
        <span class="hb-icon">${on ? '✓' : item.icon}</span>
        <span class="hb-label">${item.label}</span>
      </button>`;
  }).join('');

  const total = habitItems.length;
  const completed = Object.values(todayHabits).filter(Boolean).length;
  const pct = Math.round((completed / total) * 100);
  const progressBar = document.getElementById('habit-progress-bar');
  const progressText = document.getElementById('habit-progress-text');
  if (progressBar) progressBar.style.width = `${pct}%`;
  if (progressText) progressText.textContent = `${completed}/${total}`;
}

function toggleHabit(key) {
  const todayStr = JoanEngine.dateKey(new Date());
  if (!habitsData[todayStr]) {
    habitsData[todayStr] = { kasur: false, air: false, keyboard: false, jepang: false, dnd: false };
  }
  habitsData[todayStr][key] = !habitsData[todayStr][key];
  saveHabits();
  renderHabits();
}

// --- MASTER LOCK & DATA UTILITIES ---
function toggleMasterLock() {
  masterUnlock = !document.getElementById('toggle-master-lock').checked;
  showToast(masterUnlock ? "🔓 Kunci master terbuka. Jadwal pokok sekarang bisa diedit." : "🔒 Jadwal pokok kembali terkunci dengan aman.");
  switchView(currentView);
}

function resetToDefault() {
  if (confirm("Kembalikan seluruh jadwal ke format default Joan? Semua agenda tambahan akan direset.")) {
    scheduleData = JSON.parse(JSON.stringify(DEFAULT_SCHEDULE));
    saveSchedule();
    switchView(currentView);
    showToast("Jadwal telah di-reset ke versi awal.");
  }
}

function exportData() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(scheduleData, null, 2));
  const dlAnchor = document.createElement('a');
  dlAnchor.setAttribute("href", dataStr);
  dlAnchor.setAttribute("download", `jadwal_joan_${JoanEngine.dateKey(new Date())}.json`);
  dlAnchor.click();
}

function toggleAudio() {
  soundEnabled = !soundEnabled;
  const btn = document.getElementById('btn-sound-toggle');
  if (btn) {
    btn.textContent = soundEnabled ? '🔔 Bunyi Aktif' : '🔕 Bisu';
  }
  if (soundEnabled) playChime();
}

function openHPGuide() {
  document.getElementById('modal-hp-guide').classList.remove('hidden');
}

function closeHPGuide() {
  document.getElementById('modal-hp-guide').classList.add('hidden');
}

function closeLockedNotice() {
  document.getElementById('modal-locked-notice').classList.add('hidden');
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.remove('hidden');
  setTimeout(() => {
    toast.classList.add('hidden');
  }, 4000);
}

// --- MODE KUIS & UJIAN (EXAM PREP AUTO-SCHEDULER) ---
function openQuizModal() {
  document.getElementById('modal-quiz').classList.remove('hidden');
  renderQuizList();
}

function closeQuizModal() {
  document.getElementById('modal-quiz').classList.add('hidden');
}

function renderQuizList() {
  const container = document.getElementById('quiz-list-container');
  if (!container) return;

  if (quizzesData.length === 0) {
    container.innerHTML = `<p class="text-xs text-slate-400 italic">Belum ada persiapan kuis yang aktif.</p>`;
    return;
  }

  container.innerHTML = quizzesData.map(q => `
    <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
      <div class="space-y-0.5">
        <div class="flex items-center gap-1.5 flex-wrap">
          <span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500 text-white">${q.type.toUpperCase()}</span>
          <strong class="text-xs text-slate-900 dark:text-white">${q.course}</strong>
          <span class="text-[11px] text-slate-400 font-medium">(${q.day.toUpperCase()})</span>
        </div>
        <p class="text-[11px] text-slate-500 dark:text-slate-400">
          Strategi: <em>${q.strategy}</em> ${q.notes ? `• Catatan: "${q.notes}"` : ''}
        </p>
      </div>
      <button onclick="finishQuiz(${q.id})" class="px-2.5 py-1 text-xs font-bold rounded-lg bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-200 transition">
        Selesai ✅
      </button>
    </div>
  `).join('');
}

function saveQuiz(e) {
  e.preventDefault();
  const course = document.getElementById('quiz-course').value;
  const type = document.getElementById('quiz-type').value;
  const day = document.getElementById('quiz-day').value;
  const strategy = document.getElementById('quiz-strategy').value;
  const notes = document.getElementById('quiz-notes').value.trim();

  const newQuiz = {
    id: Date.now(),
    course: course,
    type: type,
    day: day,
    strategy: strategy,
    notes: notes,
    createdAt: new Date().toISOString()
  };

  quizzesData.push(newQuiz);
  saveQuizzes();
  applyQuizzesToSchedule();
  closeQuizModal();
  switchView(currentView);
  playChime();
  showToast(`🎯 Mode Persiapan ${type} ${course} aktif! Jadwal belajar otomatis disisipkan.`);
}

function finishQuiz(id) {
  quizzesData = quizzesData.filter(q => q.id !== id);
  saveQuizzes();
  applyQuizzesToSchedule();
  renderQuizList();
  switchView(currentView);
  playChime();
  showToast("✅ Kuis telah ditandai selesai! Jadwal belajar kembali ke ritme normal.");
}

function finishAllQuizzes() {
  if (confirm("Hapus semua persiapan kuis dan kembalikan seluruh jadwal belajar ke default?")) {
    quizzesData = [];
    saveQuizzes();
    applyQuizzesToSchedule();
    renderQuizList();
    switchView(currentView);
    playChime();
    showToast("✅ Semua persiapan kuis telah diselesaikan & dibersihkan.");
  }
}

function renderQuizBanner() {
  const banner = document.getElementById('quiz-active-banner');
  if (!banner) return;

  if (quizzesData.length === 0) {
    banner.classList.add('hidden');
    return;
  }

  banner.classList.remove('hidden');
  const primaryQuiz = quizzesData[quizzesData.length - 1];
  const titleEl = document.getElementById('quiz-badge-title');
  const descEl = document.getElementById('quiz-badge-desc');

  if (titleEl) {
    titleEl.textContent = `${primaryQuiz.type}: ${primaryQuiz.course} (${primaryQuiz.day.toUpperCase()})`;
  }
  if (descEl) {
    descEl.textContent = `Sesi belajar intensif aktif untuk ${primaryQuiz.course}. Jam tidur 22:30 & Sabat tetap terjaga!`;
  }
}

function applyQuizzesToSchedule() {
  // 1. Clean out previous quiz study events from all days
  for (const d of Object.keys(scheduleData)) {
    scheduleData[d].events = scheduleData[d].events.filter(ev => !ev.isQuizPrep);
  }

  // 2. Inject new quiz study blocks for active quizzes
  for (const q of quizzesData) {
    const courseShort = q.course.split('(')[0].trim();
    const quizTitle = `${q.type} ${courseShort}`;

    if (q.day === 'selasa') {
      // Tuesday Quiz (e.g. PBO, Platform IoT, Lab Pemweb)
      if (q.strategy === 'siap-tempur' || q.strategy === 'fokus-malam') {
        // H-1: Senin Malam (20:00 - 21:30)
        scheduleData['senin'].events.push({
          id: `quiz-prep-${q.id}-sen-malam`,
          start: "20:00",
          end: "21:30",
          title: `🔥 [PERSIAPAN ${q.type.toUpperCase()}] ${quizTitle}: Bedah Materi & Soal`,
          tag: "study",
          badge: "badge-study",
          icon: "🎯",
          dnd: "dnd-focus",
          dndLabel: "🎯 Focus",
          type: "float",
          isQuizPrep: true,
          quizId: q.id,
          detail: `Sesi H-1 Menjelang ${quizTitle} Selasa. Catatan: ${q.notes || 'Fokus konsep penting'}. Tidur 22:30 tetap wajib!`
        });
      }

      if (q.strategy === 'siap-tempur') {
        // H-2: Minggu Malam (19:30 - 21:00)
        scheduleData['minggu'].events.push({
          id: `quiz-prep-${q.id}-min-malam`,
          start: "19:30",
          end: "21:00",
          title: `🔥 [PERSIAPAN ${q.type.toUpperCase()}] ${quizTitle}: Pemahaman Fondasi Teori`,
          tag: "study",
          badge: "badge-study",
          icon: "🎯",
          dnd: "dnd-focus",
          dndLabel: "🎯 Focus",
          type: "float",
          isQuizPrep: true,
          quizId: q.id,
          detail: `Sesi H-2 Persiapan Kuis Selasa. Catatan: ${q.notes || 'Review bab awal'}.`
        });

        // Buffer Senin Sore (17:00 - 18:00)
        scheduleData['senin'].events.push({
          id: `quiz-prep-${q.id}-sen-buffer`,
          start: "17:00",
          end: "18:00",
          title: `⚡ [REVIEW SORE] Rangkuman Kilat ${quizTitle}`,
          tag: "study",
          badge: "badge-study",
          icon: "🎯",
          dnd: "dnd-focus",
          dndLabel: "🎯 Focus",
          type: "float",
          isQuizPrep: true,
          quizId: q.id,
          detail: `Memanfaatkan buffer zone sore untuk mengulas rumus/kisi-kisi.`
        });
      }

      if (q.strategy === 'kilat-pagi') {
        scheduleData['selasa'].events.push({
          id: `quiz-prep-${q.id}-sel-pagi`,
          start: "05:40",
          end: "06:05",
          title: `⚡ [REVIEW KILAT PAGI] Rumus Ringkas ${quizTitle}`,
          tag: "study",
          badge: "badge-study",
          icon: "🎯",
          dnd: "dnd-focus",
          dndLabel: "🎯 Focus",
          type: "float",
          isQuizPrep: true,
          quizId: q.id,
          detail: `Sambil sarapan di kos sebelum berangkat jam 06:05 ke GKU Lt 5.`
        });
      }
    } else if (q.day === 'rabu') {
      // Wednesday Quiz (e.g. Lab PBO, RPL, Pengalaman Pengguna)
      if (q.strategy === 'siap-tempur' || q.strategy === 'fokus-malam') {
        // H-1: Selasa Malam (19:30 - 21:00)
        scheduleData['selasa'].events.push({
          id: `quiz-prep-${q.id}-sel-malam`,
          start: "19:30",
          end: "21:00",
          title: `🔥 [PERSIAPAN ${q.type.toUpperCase()}] ${quizTitle}: Latihan Koding / Studi Kasus`,
          tag: "study",
          badge: "badge-study",
          icon: "🎯",
          dnd: "dnd-focus",
          dndLabel: "🎯 Focus",
          type: "float",
          isQuizPrep: true,
          quizId: q.id,
          detail: `Sesi H-1 Menjelang ${quizTitle} Rabu. Tidur 22:30 tetap terlindungi!`
        });
      }

      if (q.strategy === 'siap-tempur') {
        // H-2: Senin Malam (20:00 - 21:30)
        scheduleData['senin'].events.push({
          id: `quiz-prep-${q.id}-sen-malam2`,
          start: "20:00",
          end: "21:30",
          title: `🔥 [PERSIAPAN ${q.type.toUpperCase()}] ${quizTitle}: Review Modul`,
          tag: "study",
          badge: "badge-study",
          icon: "🎯",
          dnd: "dnd-focus",
          dndLabel: "🎯 Focus",
          type: "float",
          isQuizPrep: true,
          quizId: q.id,
          detail: `Sesi H-2 Persiapan Kuis Rabu.`
        });
      }

      if (q.strategy === 'kilat-pagi') {
        scheduleData['rabu'].events.push({
          id: `quiz-prep-${q.id}-rab-pagi`,
          start: "05:35",
          end: "06:00",
          title: `⚡ [REVIEW KILAT PAGI] Ringkasan Materi ${quizTitle}`,
          tag: "study",
          badge: "badge-study",
          icon: "🎯",
          dnd: "dnd-focus",
          dndLabel: "🎯 Focus",
          type: "float",
          isQuizPrep: true,
          quizId: q.id,
          detail: `Review kilat sebelum berangkat 06:00 ke TULT.`
        });
      }
    } else if (q.day === 'kamis') {
      // Thursday Quiz (e.g. Pemweb Teori)
      if (q.strategy === 'siap-tempur' || q.strategy === 'fokus-malam') {
        scheduleData['rabu'].events.push({
          id: `quiz-prep-${q.id}-rab-malam`,
          start: "20:30",
          end: "21:45",
          title: `🔥 [PERSIAPAN ${q.type.toUpperCase()}] ${quizTitle}: Pemantapan Teori`,
          tag: "study",
          badge: "badge-study",
          icon: "🎯",
          dnd: "dnd-focus",
          dndLabel: "🎯 Focus",
          type: "float",
          isQuizPrep: true,
          quizId: q.id,
          detail: `Sesi H-1 Menjelang ${quizTitle} Kamis.`
        });
      }

      if (q.strategy === 'siap-tempur') {
        scheduleData['selasa'].events.push({
          id: `quiz-prep-${q.id}-sel-malam3`,
          start: "20:30",
          end: "21:30",
          title: `🔥 [PERSIAPAN ${q.type.toUpperCase()}] ${quizTitle}: Kisi-Kisi`,
          tag: "study",
          badge: "badge-study",
          icon: "🎯",
          dnd: "dnd-focus",
          dndLabel: "🎯 Focus",
          type: "float",
          isQuizPrep: true,
          quizId: q.id,
          detail: `Sesi H-2 Persiapan Kuis Kamis.`
        });
      }
    } else if (q.day === 'senin') {
      // Monday Quiz (e.g. Simulasi Jaringan, Keamanan Siber)
      // PROTECT SABBATH: Friday 18:00 to Saturday 18:00 has NO assignments!
      scheduleData['minggu'].events.push({
        id: `quiz-prep-${q.id}-min-siang`,
        start: "13:30",
        end: "15:30",
        title: `🔥 [PERSIAPAN ${q.type.toUpperCase()}] ${quizTitle}: Sesi Siang Mandiri`,
        tag: "study",
        badge: "badge-study",
        icon: "🎯",
        dnd: "dnd-focus",
        dndLabel: "🎯 Focus",
        type: "float",
        isQuizPrep: true,
        quizId: q.id,
        detail: `Persiapan fokus Minggu siang. Sabat tetap kudus & steril tugas!`
      });

      scheduleData['minggu'].events.push({
        id: `quiz-prep-${q.id}-min-malam2`,
        start: "19:30",
        end: "21:00",
        title: `🔥 [PEMANTAPAN H-1] ${quizTitle}: Bedah Kisi-Kisi & Praktik`,
        tag: "study",
        badge: "badge-study",
        icon: "🎯",
        dnd: "dnd-focus",
        dndLabel: "🎯 Focus",
        type: "float",
        isQuizPrep: true,
        quizId: q.id,
        detail: `Sesi H-1 sebelum Senin. Selesai 21:00 agar tidur 22:30 tidak terganggu.`
      });

      if (q.strategy === 'siap-tempur') {
        scheduleData['kamis'].events.push({
          id: `quiz-prep-${q.id}-kam-siang`,
          start: "13:30",
          end: "15:00",
          title: `🔥 [PERSIAPAN AWAL] ${quizTitle}: Ringkasan Catatan`,
          tag: "study",
          badge: "badge-study",
          icon: "🎯",
          dnd: "dnd-focus",
          dndLabel: "🎯 Focus",
          type: "float",
          isQuizPrep: true,
          quizId: q.id,
          detail: `Cicil persiapan di Kamis siang santai.`
        });
      }
    }
  }

  // 3. Re-sort all day schedules
  for (const d of Object.keys(scheduleData)) {
    scheduleData[d].events.sort((a, b) => {
      const [aH, aM] = a.start.split(':').map(Number);
      const [bH, bM] = b.start.split(':').map(Number);
      return (aH * 60 + aM) - (bH * 60 + bM);
    });
  }

  saveSchedule();
  renderQuizBanner();
}

// --- DND GUIDE MODAL ---
function openDNDGuide() {
  document.getElementById('modal-dnd-guide').classList.remove('hidden');
}

function closeDNDGuide() {
  document.getElementById('modal-dnd-guide').classList.add('hidden');
}

// --- EXPORT KE KALENDER HP (.ics) ---
// Alarm kalender HP tetap bunyi walau browser/aplikasi ditutup → paling andal untuk kuliah & bangun pagi.
function icsEscape(str) {
  return String(str || '').replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

function exportToICS() {
  const byDayCode = { senin: 'MO', selasa: 'TU', rabu: 'WE', kamis: 'TH', jumat: 'FR', sabtu: 'SA', minggu: 'SU' };
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Joan Schedule//Jadwal Joan v4//ID', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'X-WR-CALNAME:Jadwal Joan', 'X-WR-TIMEZONE:Asia/Jakarta',
    'BEGIN:VTIMEZONE', 'TZID:Asia/Jakarta', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0700', 'TZOFFSETTO:+0700', 'TZNAME:WIB', 'END:STANDARD', 'END:VTIMEZONE'
  ];
  const alarm = (trigger, text) => ['BEGIN:VALARM', `TRIGGER:${trigger}`, 'ACTION:DISPLAY', `DESCRIPTION:${icsEscape(text)}`, 'END:VALARM'];
  let count = 0;

  for (const day of Object.keys(byDayCode)) {
    const date = nextDateForWeekday(day);
    const ymd = JoanEngine.dateKey(date).replace(/-/g, '');
    for (const raw of (scheduleData[day] && scheduleData[day].events) || []) {
      const ev = JoanEngine.annotateEvent(raw);
      const isGo = /berangkat/i.test(ev.title);
      if (!(ev.tag === 'kuliah' || ev.tag === 'sabat' || ev.isWake || isGo || ev.isQuizPrep)) continue;
      const s = JoanEngine.toMin(ev.start);
      let e = JoanEngine.toMin(ev.end);
      if (e <= s) e += 1440;
      const endDate = JoanEngine.dateKey(JoanEngine.addDays(date, Math.floor(e / 1440))).replace(/-/g, '');
      const fmt = m => JoanEngine.toHHMM(m).replace(':', '') + '00';
      const location = ev.detail && ev.detail.includes('Ruang:') ? ev.detail.split('Ruang:')[1].split('•')[0].trim() : 'Telkom University';
      lines.push('BEGIN:VEVENT',
        `UID:joan-${day}-${ev.id}@jadwal-joan.app`,
        `DTSTAMP:${stamp}`,
        `DTSTART;TZID=Asia/Jakarta:${ymd}T${fmt(s)}`,
        `DTEND;TZID=Asia/Jakarta:${endDate}T${fmt(e)}`,
        `RRULE:FREQ=WEEKLY;BYDAY=${byDayCode[day]}`,
        `SUMMARY:${icsEscape((ev.isWake ? '⏰ ' : ev.critical ? '🚨 ' : '') + ev.title)}`,
        `LOCATION:${icsEscape(location)}`,
        `DESCRIPTION:${icsEscape((ev.detail || '') + ' | Mode HP: ' + (ev.dndLabel || ''))}`,
        'STATUS:CONFIRMED');
      if (ev.isWake) {
        // Alarm berulang: tepat waktu, +3, +6, +10 menit
        lines.push(...alarm('PT0M', 'BANGUN! ' + ev.title), ...alarm('PT3M', 'Masih tidur? Bangun sekarang!'),
          ...alarm('PT6M', 'Ayo bangun, cek jadwal hari ini'), ...alarm('PT10M', 'TERAKHIR: bangun sekarang!'));
      } else if (ev.critical) {
        lines.push(...alarm('-PT10H', 'Besok kelas KRITIS: ' + ev.title + '. Tidur tepat waktu & pasang alarm!'),
          ...alarm('-PT60M', '1 jam lagi: ' + ev.title), ...alarm('-PT30M', '30 menit lagi: ' + ev.title));
      } else {
        lines.push(...alarm(isGo ? '-PT5M' : '-PT15M', 'Pengingat: ' + ev.title));
      }
      lines.push('END:VEVENT');
      count++;
    }
  }
  lines.push('END:VCALENDAR');

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'jadwal_joan.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  playChime();
  showToast(`📅 ${count} kegiatan (kuliah, berangkat, bangun, Sabat) diekspor. Buka file di HP → impor ke Kalender.`);
}

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  initData();
  if (typeof initFeatures === 'function') initFeatures();
  switchView('today');
  updateLiveClock();
  setInterval(updateLiveClock, 1000);
});
