# Peta Jalan
**Fase 1 (selesai):** HTML/CSS 18 halaman, belum diuji di browser.
**Fase 2:** QA tampilan (360, 390, 768, 1440px), aksesibilitas, lalu JavaScript ringan: filter, tab, modal.
**Fase 3:** backend: autentikasi, data properti, kamar, reservasi, kalender, peran pengguna.
**Fase 4:** integrasi resmi satu per satu, mulai dari yang aksesnya paling pasti (pembayaran), setelah riset kelayakan selesai.
**Fase 5:** AI, kampanye, analitik nyata, penagihan langganan.

**Fase 2b (selesai):** modul JavaScript pertama yang berjalan nyata — **Integrasi iCal** (`pages/ical-sync.html`): impor feed OTA, impor manual, ekspor `.ics`, deteksi konflik overbooking, widget di Dashboard/Saluran OTA/Kalender, 44 uji otomatis, skema Supabase + Edge Function.

| Status | Modul |
|---|---|
| Dirancang penuh + app shell (`js/layout.js`) | Dashboard, Reservasi, Kalender, Kamar |
| **Berfungsi (JavaScript nyata)** | **Integrasi iCal** |
| Dirancang sebagian | Saluran OTA, Inbox, CRM, Payment, Direct Booking, Finance, Housekeeping, Tim, Marketing, AI, Insights, Langganan, Guest Experience, Laporan, Pengaturan |
| Menunggu JavaScript | semua filter, form, dan tombol lain |
| Menunggu backend | semua data |
| Bergantung akses API eksternal | OTA (ARI penuh), pesan, pembayaran, media sosial |

**Berikutnya setelah iCal:** simpan `ical_feeds` ke Supabase (adapter sudah disiapkan di `js/ical-store.js`), penjadwalan sinkronisasi berkala lewat cron Edge Function, lalu pemetaan blokir ke nomor kamar agar stok per unit ikut terpotong.
