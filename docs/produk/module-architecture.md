# Arsitektur Modul
**Frontend (sekarang):** HTML/CSS statis. Satu sistem desain (`variables.css`, `components.css`) dipakai semua modul; CSS khusus modul: inbox, payments, operations, marketing, booking.
**Rencana backend (belum dibangun):** database relasional dengan aturan akses per baris, penyimpanan file, antrean tugas latar belakang.
**Adapter kanal:** setiap kanal (WhatsApp, Instagram, Messenger, tiap OTA, email) punya adapter sendiri dengan daftar kemampuan sendiri: terima pesan, kirim pesan, ambil riwayat, ambil lampiran, kenali akun tamu, proses event, status pengiriman, pembatasan penyedia. Jangan menganggap semua kanal punya kemampuan yang sama.
**Pembayaran:** jangan simpan data kartu; pakai halaman checkout resmi penyedia; verifikasi di server; periksa tanda tangan webhook; gunakan idempotency; pisahkan status pembayaran dari status reservasi.
**Akses:** peran Pemilik, Admin, Resepsionis, Staf reservasi, Housekeeping, Keuangan, Marketing; setiap peran hanya melihat modul yang relevan.
**Larangan:** tidak ada scraping atau otomasi browser tidak resmi.
