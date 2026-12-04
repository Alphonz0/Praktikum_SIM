# Menghubungkan Kelola Kamar ke Supabase
1. Buat proyek di supabase.com.
2. SQL Editor: tempel dan jalankan `supabase/schema.sql` (membuat tabel dan aturan akses per baris).
3. Authentication > Users: tambahkan satu pengguna (email dan kata sandi).
4. Project Settings > API: salin Project URL dan kunci anon/publishable ke `js/config.js`. Jangan pernah memakai kunci service_role di frontend.
5. Jalankan lokal lewat server (modul JS tidak jalan dari file://): `python3 -m http.server`, lalu buka `localhost:8000/login.html`.
