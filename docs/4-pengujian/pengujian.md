# 🧪 Panduan Pengujian — StaySync

Semua perubahan kode wajib lolos pemeriksaan berikut sebelum di-commit.

## 1. Uji otomatis (wajib)

Jalankan dari folder `web/`:

```bash
node --test tests/          # 50+ pemeriksaan: parser iCal, generator, store, sinkronisasi
node tools/check-ids.cjs    # memastikan id yang dipakai JS ada di markup
node tools/check-links.cjs  # dari root repo: validasi tautan antar dokumen
```

Semua harus lulus tanpa kegagalan. Uji berjalan tanpa dependensi eksternal
(menggunakan test runner bawaan Node.js 18+).

## 2. Menjalankan aplikasi secara lokal

Halaman memakai ES module — wajib lewat server lokal (bukan `file://`):

```bash
py -m http.server 8000 --directory web     # Windows
# atau: python3 -m http.server 8000 --directory web
```

Buka http://localhost:8000/index.html

## 3. Daftar periksa fungsional (manual)

- [ ] Login via `login.html` (akun Supabase) — masuk tanpa ter-redirect balik
- [ ] Dashboard menampilkan badge **"Data: Supabase"**
- [ ] CRUD berfungsi: kamar, reservasi, staf (tambah → ubah → hapus)
- [ ] Data bertahan setelah refresh dan logout → login ulang
- [ ] Integrasi iCal: impor manual / sinkronkan feed (proxy `/api/ical` aktif)
- [ ] Housekeeping: ubah status kamar, tugas berpindah kolom
- [ ] Logout → tetap di halaman login
- [ ] Tema gelap tetap konsisten
- [ ] Responsif: 375px (ponsel) sampai 1440px (desktop)

## 4. Uji backend (Supabase)

- Tabel: 19 tabel dengan RLS aktif — anon **tidak boleh** membaca data
- Cron: `staysync-ical-sync` berjalan tiap 6 jam (cek `cron.job` di SQL Editor)
- Proxy: `GET /api/ical` → 400; `GET /api/ical?src=<url ics publik>` → 200 `text/calendar`

## 5. Deploy = uji produksi

Setiap push ke `main` otomatis ter-deploy ke Vercel. Setelah deploy:
verifikasi https://rumahteman.vercel.app dengan daftar periksa yang sama.