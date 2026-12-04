# Peta Jalan
**Fase 1 (selesai):** HTML/CSS 18 halaman, belum diuji di browser.
**Fase 2:** QA tampilan (360, 390, 768, 1440px), aksesibilitas, lalu JavaScript ringan: filter, tab, modal.
**Fase 3:** backend: autentikasi, data properti, kamar, reservasi, kalender, peran pengguna.
**Fase 4:** integrasi resmi satu per satu, mulai dari yang aksesnya paling pasti (pembayaran), setelah riset kelayakan selesai.
**Fase 5:** AI, kampanye, analitik nyata, penagihan langganan.

**Fase 2b (selesai):** modul JavaScript pertama yang berjalan nyata — **Integrasi iCal** (`pages/ical-sync.html`): impor feed OTA, impor manual, ekspor `.ics`, deteksi konflik overbooking, widget di Dashboard/Saluran OTA/Kalender, plus 44 uji otomatis dan skema Supabase + Edge Function.

| Status | Modul |
|---|---|
| Dirancang penuh (tampilan) | Dashboard, Reservasi, Kalender, Kamar |
| **Berfungsi (JavaScript nyata)** | **Integrasi iCal** |
| Dirancang sebagian | Saluran OTA, Inbox, CRM, Payment, Direct Booking, Finance, Housekeeping, Tim, Marketing, AI, Insights, Langganan, Guest Experience, Laporan, Pengaturan |
| Menunggu JavaScript | semua filter, form, dan tombol |
| Menunggu backend | semua data |
| Bergantung akses API eksternal | OTA (ARI penuh), pesan, pembayaran, media sosial |
