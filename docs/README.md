# 📚 Dokumen StaySync — Tersusun Sesuai Urutan SDLC

Selamat datang! Folder ini berisi seluruh dokumentasi proyek StaySync (channel manager
& direct booking untuk Homestay RumahTeman). Berkas disusun mengikuti urutan siklus
hidup pengembangan perangkat lunak (SDLC) agar mudah diikuti — baik oleh manusia maupun
AI coding agent.

> 👉 Baru di proyek ini? Mulai dari [README utama](../README.md), lalu ikuti urutan
> folder 1 → 6 di bawah.

## Peta folder (urutan SDLC)

| Urutan | Folder | Isi | Untuk siapa |
| :--- | :--- | :--- | :--- |
| 1️⃣ | [`1-analisis/`](1-analisis/) | Riset pasar & kompetitor, analisis kebutuhan SaaS homestay | Memahami *mengapa* aplikasi ini dibuat |
| 2️⃣ | [`2-desain/`](2-desain/) | Kebutuhan produk, arsitektur modul, design system, autentikasi, kelayakan integrasi, setup Supabase, peta jalan | Memahami *apa* yang dibangun dan *bagaimana* rancangannya |
| 3️⃣ | [`3-implementasi/`](3-implementasi/) | Kontribusi anggota, struktur & konvensi repo | Aturan kerja saat mengubah kode |
| 4️⃣ | [`4-pengujian/`](4-pengujian/) | Panduan pengujian otomatis & manual | Memastikan semuanya berfungsi |
| 5️⃣ | [`5-deployment/`](5-deployment/) | Panduan deploy (Vercel, Netlify, Pages, database) | Meluncurkan ke produksi |
| 6️⃣ | [`6-pemeliharaan/`](6-pemeliharaan/) | Status pengerjaan berjalan & peta jalan lanjutan | Melanjutkan pengembangan |

## Laporan status di root repo (untuk AI coding agent)

Berkas berikut sengaja diletakkan di root agar mudah ditemukan AI:

- [`PROGRESS.md`](../PROGRESS.md) — status keseluruhan & tugas berjalan
- [`HANDOFF.md`](../HANDOFF.md) — titik berhenti & instruksi lanjut
- [`CHANGELOG.md`](../CHANGELOG.md) — riwayat perubahan
- [`AUDIT_REPORT.md`](../AUDIT_REPORT.md) — audit awal repositori
- [`IMPLEMENTATION_REPORT.md`](../IMPLEMENTATION_REPORT.md) — laporan implementasi akhir

## Ringkasan cepat proyek

- **Aplikasi**: StaySync — kelola reservasi, kamar, saluran OTA, iCal, housekeeping,
  tim (RBAC), dan langganan dalam satu dashboard.
- **Teknologi**: HTML/CSS/JS vanilla (tanpa build), Supabase (PostgreSQL + Auth),
  hosting Vercel.
- **Status**: produksi aktif di https://rumahteman.vercel.app — seluruh modul inti
  tersambung database.