# Peta Jalan
**Fase 1 (selesai):** HTML/CSS 18 halaman, belum diuji di browser.
**Fase 2:** QA tampilan (360, 390, 768, 1440px), aksesibilitas, lalu JavaScript ringan: filter, tab, modal.
**Fase 3:** backend: autentikasi, data properti, kamar, reservasi, kalender, peran pengguna.
**Fase 4:** integrasi resmi satu per satu, mulai dari yang aksesnya paling pasti (pembayaran), setelah riset kelayakan selesai.
**Fase 5:** AI, kampanye, analitik nyata, penagihan langganan.

**Fase 2b (selesai):** modul JavaScript pertama yang berjalan nyata — **Integrasi iCal** (`pages/ical-sync.html`): impor feed OTA, impor manual, ekspor `.ics`, deteksi konflik overbooking, widget di Dashboard/Saluran OTA/Kalender, 44 uji otomatis, skema Supabase + Edge Function.

| Status | Modul |
|---|---|
| **Berfungsi (JavaScript nyata)** | **Integrasi iCal**, **Dashboard data-driven** (KPI/grafik/kalender dari `js/store.js`), **Reservasi** (CRUD + filter + urutan), **Kalender** (matriks dihitung + aturan manual), **Kelola Kamar**, **Saluran OTA**, **pencarian global ⌘K** |
| Dirancang sebagian | Inbox, CRM, Payment, Direct Booking, Finance, Housekeeping, Tim, Marketing, AI, Insights, Langganan, Guest Experience, Laporan, Pengaturan |
| Menunggu JavaScript | sebagian form/tombol di halaman "dirancang sebagian" |
| Menunggu backend | sinkronisasi Supabase penuh (skema tersedia di `supabase/app.sql`, aktif setelah pengguna masuk) |
| Bergantung akses API eksternal | OTA (ARI penuh), pesan, pembayaran, media sosial |

**Fase 2c (selesai):** pembersihan Dashboard & interaktivitas lintas modul — widget duplikat dipangkas (donut kanal + timeline reservasi), sidebar dirapikan jadi 4 kelompok logis, tabel tidak lagi terpotong di tablet, modal form dua kolom, loading/empty state, pencarian global `⌘K`, filter Status (+ opsi *Menunggu*) dan Urutkan fungsional, rentang grafik 6/12 bulan/Tahun ini, seluruh tanggal hardcoded menjadi dinamis, serta satu sumber data (`js/store.js`) yang membuat CRUD di halaman mana pun langsung memperbarui Dashboard.


**Berikutnya setelah iCal:** simpan `ical_feeds` ke Supabase (adapter sudah disiapkan di `js/ical-store.js`), penjadwalan sinkronisasi berkala lewat cron Edge Function, lalu pemetaan blokir ke nomor kamar agar stok per unit ikut terpotong.
