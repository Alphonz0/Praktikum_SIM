# Menghubungkan StaySync ke Supabase
1. Buat proyek di supabase.com.
2. SQL Editor: tempel dan jalankan `supabase/schema.sql` (membuat tabel dan aturan akses per baris).
3. SQL Editor: tempel dan jalankan `supabase/ical.sql` (tabel `ical_feeds`, `ical_sync_log`, `ical_export_tokens`).
4. Authentication > Users: tambahkan satu pengguna (email dan kata sandi).
5. Project Settings > API: salin Project URL dan kunci anon/publishable ke `web/js/config.js`. Gunakan bentuk `export const SUPABASE_URL = '...'`; bila filenya berisi URL mentah tanpa `export`, modul Supabase gagal dimuat. Jangan pernah memakai kunci service_role di frontend.
6. Jalankan lokal lewat server (modul JS tidak jalan dari file://): `python3 -m http.server`, lalu buka `localhost:8000/login.html`.

## Edge Function iCal (opsional, untuk mengatasi CORS)
Banyak OTA tidak mengirim header `Access-Control-Allow-Origin`, sehingga `fetch` feed `.ics` dari browser gagal. Fungsi `supabase/functions/ical` menutup celah itu dan sekaligus menyajikan feed ekspor publik.

1. Pasang CLI Supabase, lalu `supabase login` dan `supabase link --project-ref <ref>`.
2. Deploy: `supabase functions deploy ical --no-verify-jwt`
   - `--no-verify-jwt` diperlukan karena OTA memanggil endpoint tanpa JWT Supabase.
   - Jangan menambahkan data sensitif ke fungsi ini; isinya hanya tanggal.
3. Salin URL fungsi, misalnya `https://<ref>.supabase.co/functions/v1/ical`, lalu isi di `web/js/config.js`:
   `export const ICAL_PROXY_URL = 'https://<ref>.supabase.co/functions/v1/ical?src=';`
   Client memanggil `<ICAL_PROXY_URL><url-feed-ter-encode>`.
4. Uji cepat dari browser: `.../ical?src=https%3A%2F%2Fwww.airbnb.com%2Fcalendar%2Fical%2F12345.ics`
5. Untuk feed ekspor, buat baris di `ical_export_tokens` (token acak), lalu bagikan `.../ical?token=<token>` ke OTA. Pengguna anonim tidak bisa membaca tabel token karena RLS.

## Catatan keamanan
- Kunci `service_role` hanya dipakai di dalam Edge Function (variabel lingkungan Supabase), tidak pernah di browser.
- `ical_feeds.blocks` hanya berisi tanggal terisi. Jangan menambahkan nama tamu, harga, atau nomor telepon: feed .ics bisa dibaca pihak lain.
- Proxy menolak `file:`, `localhost`, `.local`, dan rentang IP privat untuk mencegah penyalahgunaan server sebagai perantara (SSRF).

