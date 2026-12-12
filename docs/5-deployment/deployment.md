# 🚀 Panduan Deployment — StaySync

## Ringkasan

Aplikasi berupa **situs statis + serverless function** tanpa build step. Publish
directory: **`web/`**. Setiap push ke branch `main` otomatis ter-deploy ke produksi.

## Status produksi saat ini

| Komponen | Layanan | Keterangan |
| :--- | :--- | :--- |
| Hosting | **Vercel** — project `praktikum_sim-aufa` | https://rumahteman.vercel.app |
| Database + Auth | **Supabase** — `kfvekizmygcpkajaarmn` | dibuat via integrasi Vercel Marketplace (Free, region sin1) |
| Proxy iCal | Vercel Function `web/api/ical.js` | `GET /api/ical?src=<url>` |
| Sinkronisasi feed | Supabase Edge Function `ical-sync` | cron pg_net tiap 6 jam |
| Source | GitHub `Alphonz0/Praktikum_SIM` | branch produksi: `main` |

## Menambahkan perubahan baru

1. Kerjakan di branch `feat/<topik>` atau langsung kecil di `main`
2. Loloskan [panduan pengujian](../4-pengujian/pengujian.md)
3. Commit + push ke `main` → Vercel otomatis membangun & menerbitkan
4. Verifikasi https://rumahteman.vercel.app

## Menyiapkan database dari nol (Supabase baru)

Jalankan file SQL **berurutan** di SQL Editor:

1. `supabase/schema.sql` → `supabase/ical.sql` → `supabase/app.sql` → `supabase/modules.sql`
2. `supabase/migrations/0002` … `0009` (atribut kamar, ops, id text, cron, seed, data contoh)
3. Buat pengguna di Authentication → konfirmasi email
4. Salin URL + kunci publishable ke `web/js/config.js`

Detail langkah: [`../2-desain/supabase-setup.md`](../2-desain/supabase-setup.md)

## Platform alternatif

| Platform | Cara |
| :--- | :--- |
| **Netlify** | Hubungkan repo — `netlify.toml` sudah mengatur `publish = "web"` |
| **GitHub Pages** | Aktifkan Settings → Pages → Source: GitHub Actions (workflow tersedia) |
| **Cloudflare Pages** | Build kosong, output directory `web` |

## Edge Functions (opsional)

Fungsi `supabase/functions/ical` & `ical-sync` bisa di-deploy ke Supabase:

```bash
npx supabase login
npx supabase functions deploy ical --no-verify-jwt --project-ref <ref>
npx supabase functions deploy ical-sync --no-verify-jwt --project-ref <ref>
```

Catatan: proxy iCal versi Vercel (`web/api/ical.js`) sudah berjalan dan dipakai
aplikasi, sehingga deployment ini bersifat opsional/paralel.