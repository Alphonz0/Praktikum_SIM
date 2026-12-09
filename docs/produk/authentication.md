# Autentikasi & Keamanan StaySync

## Prinsip
- **Kata sandi tidak pernah disimpan di kode, `localStorage`, atau repositori.** Verifikasi dilakukan oleh Supabase Auth di server (hash kata sandi, sesi bertanda tangan).
- Klien hanya memakai **publishable key** Supabase (`js/config.js`). `service_role` **dilarang** ada di folder `web/`.
- Setiap tabel memakai **Row Level Security (RLS)**: kebijakan `owner_id = auth.uid()` membatasi data hanya untuk pengguna yang masuk.
- Situs statis tidak bisa menjamin keamanan sendiri. Proteksi nyata berasal dari Supabase Auth + RLS + header HTTP di `vercel.json`.

## Akun administrator
- Email: `aufanoorfalah@gmail.com`
- Nama tampilan: `Aufa Nur Falah` (konstanta publik di `js/config.js`)
- Kata sandi: **ditentukan dan disimpan hanya di Supabase Auth** — tidak ditulis di repositori ini.

Cara membuatnya:
1. Buka Supabase → **Authentication → Users → Add user → Create new user**.
2. Masukkan email admin di atas dan kata sandi yang telah disepakati, lalu centang *Auto Confirm*.
3. Pastikan tabel di `supabase/schema.sql`, `supabase/ical.sql`, dan `supabase/app.sql` sudah dijalankan agar RLS berfungsi.
4. Buka `login.html`, masuk dengan akun tersebut. Badge akun akan menampilkan **Admin** dan email pengguna.

## Alur di aplikasi
| Keadaan | Perilaku |
|---|---|
| Sesi Supabase aktif | Semua halaman terbuka; data ditarik/dorong ke Supabase; perubahan realtime. |
| **Mode demo** (tombol di `login.html`) | Halaman terbuka dengan badge "Mode demo"; data hanya di browser perangkat ini. Tidak untuk data produksi. |
| Tidak ada sesi & bukan demo | `js/auth.js` mengalihkan ke `login.html`. Jika modul auth gagal dimuat, aturan yang sama tetap berlaku (*fail-closed*). |
| Keluar | `auth.signOut()` + hapus flag demo, lalu kembali ke halaman masuk. |

`js/auth.js` menyediakan `signIn`, `signOut`, `getSession`, `requireAuth`, `isAdmin`, dan `onAuthChange`. `js/layout.js` memanggil `requireAuth()` di semua halaman yang memuat shell dan memperbarui tampilan akun secara langsung.

## Header keamanan (`vercel.json`)
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY` + CSP `frame-ancestors 'none'` (anti-clickjacking)
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` menonaktifkan kamera, mikrofon, lokasi, dan payment
- CSP membatasi sumber script ke `self` + CDN Supabase dan koneksi ke domain `*.supabase.co`

> CSP masih mengizinkan `'unsafe-inline'` karena beberapa halaman memakai `<script type="module">` inline. Ini kompromi yang disengaja untuk aplikasi tanpa build step; untuk produksi berskala besar, pertimbangkan memindahkan semua script inline ke berkas terpisah lalu menghapus izin tersebut.

## Yang tidak bisa dijamin
- Mode demo dan data `localStorage` **tidak aman** untuk data nyata: bisa dihapus pengguna, tidak terenkripsi, dan tidak tersinkron. Gunakan akun Supabase untuk data produksi.
- Pembatasan laju login, konfirmasi email, dan pemulihan kata sandi diatur di Supabase Auth (bukan di klien).
