# StaySync — Channel Manager Homestay RumahTeman

Aplikasi web untuk mengelola homestay: reservasi, kamar, saluran OTA, sinkronisasi
kalender iCal, housekeeping, tim, hingga laporan — dalam satu dashboard.

🌐 **Live**: https://rumahteman.vercel.app

## 👥 Anggota Kelompok

| Nama | NIM | Peran |
| :--- | :--- | :--- |
| **Aufa Nur Falah** | 12010224130027 | Arsitektur aplikasi, 20 halaman UI, integrasi iCal, Supabase + Edge Function, uji otomatis |
| **Holy Candlelin** | 12010225140051 | Analisis kompetitor & matriks fitur SaaS |
| **Hayfa Razi** | 12010225140070 | Riset pasar homestay & strategi positioning |
| **Herviza Nafis** | 12010225140095 | Riset harga & ekosistem OTA, halaman Marketing, AI Assistant, Insights & Laporan |

## ✨ Fitur Utama

- 📊 **Dashboard** — KPI hunian, pendapatan, grafik per kanal, deteksi konflik data
- 🛏️ **Reservasi & Kamar** — CRUD lengkap, tersimpan di database
- 📅 **Integrasi iCal** — tarik/push kalender OTA (Airbnb, Booking.com, dll.), deteksi overbooking, sinkron otomatis tiap 6 jam
- 🧹 **Housekeeping** — papan tugas, checklist, log kebersihan
- 👥 **Tim & RBAC** — peran admin, resepsionis, housekeeper, finance
- 💰 **Pembayaran, Finance & Laporan** — terhubung satu sama lain secara otomatis

## 🛠️ Teknologi

HTML/CSS/JS vanilla (tanpa build) · **Supabase** (PostgreSQL + Auth, 19 tabel dengan
Row Level Security) · **Vercel** (hosting + serverless function) · sinkronisasi cron
`pg_cron` tiap 6 jam.

## 🚀 Menjalankan di Lokal

```bash
py -m http.server 8000 --directory web
# buka http://localhost:8000 → login atau "Lanjut mode demo"
```

Sebelum commit: `cd web && node --test tests/ && node tools/check-ids.cjs`

## 📁 Struktur Repo

| Folder | Isi |
| :--- | :--- |
| `web/` | Aplikasi (20 halaman + serverless function `api/`) |
| `supabase/` | Skema SQL, migrasi 0002–0009, Edge Functions |
| `docs/` | Dokumentasi terurut SDLC — mulai dari [`docs/README.md`](docs/README.md) |

Laporan pengerjaan: [`PROGRESS.md`](PROGRESS.md) · [`CHANGELOG.md`](CHANGELOG.md) ·
[`HANDOFF.md`](HANDOFF.md) · [`IMPLEMENTATION_REPORT.md`](IMPLEMENTATION_REPORT.md) ·
[`AUDIT_REPORT.md`](AUDIT_REPORT.md)

## 🚀 Deployment

Push ke `main` → otomatis live di Vercel. Panduan lengkap (database, platform
alternatif, Edge Functions): [`docs/5-deployment/deployment.md`](docs/5-deployment/deployment.md)