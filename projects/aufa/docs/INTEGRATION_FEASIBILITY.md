# Kelayakan Integrasi (DAFTAR PERIKSA, belum hasil riset)
Dokumen ini belum berisi temuan. Setiap isian di bawah harus diverifikasi dari dokumentasi resmi penyedia sebelum dipakai untuk keputusan. Jangan menganggap API publik ada hanya karena fiturnya ada di aplikasi.

Untuk setiap integrasi, isi: 1) dokumentasi resmi, 2) syarat akses API, 3) autentikasi, 4) izin yang dibutuhkan, 5) persetujuan komersial, 6) kemampuan yang didukung, 7) batasan teknis, 8) perkiraan kompleksitas, 9) perkiraan biaya operasional.

| Integrasi | Status riset |
|---|---|
| **iCal (feed .ics) Airbnb, Booking.com, Agoda, dll** | **Sudah diimplementasikan** di `pages/ical-sync.html` (import, impor manual, ekspor, deteksi konflik). Terverifikasi lewat 44 uji otomatis. Batasnya jujur: hanya status tanggal, tanpa harga/stok, dan sinkronisasi tertunda mengikuti jadwal polling OTA. |
| Booking.com, Agoda, Traveloka, Airbnb (OTA) via API ARI | Belum diriset; kemungkinan butuh program mitra resmi |
| WhatsApp Business Platform, Instagram, Messenger | Belum diriset; ada aturan jendela pesan dan template |
| Midtrans, Xendit, Duitku | Belum diriset; kemampuan tiap penyedia berbeda |
| Meta Marketing API, penyedia email | Belum diriset |
| Supabase, Vercel, penyimpanan file, antrean tugas | Belum diriset (biaya dan batas paket) |

## Catatan untuk iCal yang sudah berjalan
- **Sudah diverifikasi (lokal):** parser VEVENT, line folding CRLF/LF, escape teks, DTEND eksklusif, VTIMEZONE/TZID, generator .ics, deteksi tanggal berkonflik, serta penyimpanan dan alur sinkronisasi dengan `fetch` tiruan.
- **Belum diverifikasi:** pengambilan langsung dari server OTA sungguhan (perlu akun dan listing aktif) dan perilaku CORS tiap OTA. Karena itu disediakan jalur impor manual dan proxy Edge Function.
- **Perlu dicek sebelum diklaim ke pengguna:** apakah tiap OTA masih menerima URL `.ics` untuk impor/ekspor pada 2026, dan berapa interval polling mereka saat ini.
