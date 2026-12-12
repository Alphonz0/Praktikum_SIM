# Peta Jalan
**Fase 1 (selesai):** HTML/CSS 18 halaman, belum diuji di browser.
**Fase 2:** QA tampilan (360, 390, 768, 1440px), aksesibilitas, lalu JavaScript ringan: filter, tab, modal.
**Fase 3:** backend: autentikasi, data properti, kamar, reservasi, kalender, peran pengguna.
**Fase 4:** integrasi resmi satu per satu, mulai dari yang aksesnya paling pasti (pembayaran), setelah riset kelayakan selesai.
**Fase 5:** AI, kampanye, analitik nyata, tagihan Pay-As-You-Go (iCal otomatis, WhatsApp, AI Assistant) di atas lisensi sekali bayar.

**Fase 2b (selesai):** modul JavaScript pertama yang berjalan nyata — **Integrasi iCal** (`pages/ical-sync.html`): impor feed OTA, impor manual, ekspor `.ics`, deteksi konflik overbooking, widget di Dashboard/Saluran OTA/Kalender, 44 uji otomatis, skema Supabase + Edge Function.

| Status | Modul |
|---|---|
| **Berfungsi (JavaScript nyata)** | **Integrasi iCal**, **Dashboard data-driven** (KPI/grafik/kalender dari `js/store.js`), **Reservasi** (CRUD + filter + urutan), **Kalender** (matriks dihitung + aturan manual), **Kelola Kamar**, **Saluran OTA**, **pencarian global ⌘K** |
| Dirancang sebagian | Inbox, CRM, Payment, Direct Booking, Finance, Housekeeping, Tim, Marketing, AI, Insights, Langganan, Guest Experience, Laporan, Pengaturan |
| Menunggu JavaScript | sebagian form/tombol di halaman "dirancang sebagian" |
| Menunggu backend | sinkronisasi Supabase penuh (skema tersedia di `supabase/app.sql`, aktif setelah pengguna masuk) |
| Bergantung akses API eksternal | OTA (ARI penuh), pesan, pembayaran, media sosial |

**Fase 2c (selesai):** pembersihan Dashboard & interaktivitas lintas modul — widget duplikat dipangkas, sidebar dirapikan jadi 4 kelompok, tabel tablet, modal dua kolom, loading/empty state, pencarian `⌘K`, filter/status/urutan/rentang grafik fungsional, tanggal dinamis, dan store bersama.

**Fase 2e (selesai):** identitas properti dan pemilik dapat diubah di **Pengaturan → Profil Properti** dan tersimpan di `staysync.settings.v1`. Nama properti/pemilik langsung muncul di sidebar, topbar, menu akun, avatar inisial, judul halaman, dan subtitle Dashboard tanpa reload (event `staysync:changed`), serta persisten Antar halaman. Uji interaktif diperluas menjadi 67 pemeriksaan.

**Fase 3 (berjalan):** autentikasi Supabase (email/password, RLS, mode demo eksplisit, logout aman, header keamanan), profil admin `aufanoorfalah@gmail.com` tanpa kata sandi di repositori, dan penyederhanaan Finance menjadi satu diagram Sankey. Panduan lengkap: `docs/produk/authentication.md`.


**Fase 2d (selesai):** penguatan Orang 3 & 4 — sinkronisasi Supabase untuk **empat tabel** (reservasi, kamar + tipe kamar, aturan kalender, saluran OTA) dengan *realtime*, status sumber data yang jujur (mode lokal / skema belum ada / Supabase aktif) disertai tombol "Sinkronkan sekarang", panel **Konflik Data** (reservasi vs iCal vs status kamar) dengan tombol "Samakan status kamar", iCal memicu pembaruan Dashboard tanpa reload, serta **53 uji interaktif** otomatis di 375/768/1024/1440px yang semuanya lulus.


**Berikutnya setelah iCal:** simpan `ical_feeds` ke Supabase (adapter sudah disiapkan di `js/ical-store.js`), penjadwalan sinkronisasi berkala lewat cron Edge Function, lalu pemetaan blokir ke nomor kamar agar stok per unit ikut terpotong.
