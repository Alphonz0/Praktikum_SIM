# AUDIT_REPORT — StaySync (Praktikum_SIM)

Tanggal audit: 2026-12-12. Auditor: agent (sesi pengerjaan Supabase + Vercel).

## Kondisi awal aplikasi

- **Stack:** situs statis HTML/CSS/JS vanilla + ES module, **tanpa build step**. Publish directory `web/`.
- **20 halaman UI** (dashboard + 19 modul) selesai dari sisi tampilan, tema terang/gelap, responsif.
- **Deploy:** Vercel project `praktikum_sim-aufa` (team PRAKTIKUM SIM) sudah terhubung GitHub
  `Alphonz0/Praktikum_SIM`, branch `main`, root directory `web` → push ke `main` otomatis deploy ke
  https://rumahteman.vercel.app. Ada juga konfigurasi Netlify & GitHub Pages sebagai alternatif.
- **Backend:** skema Supabase dirancang (`supabase/schema.sql`, `supabase/ical.sql`) + Edge Function iCal.

## Status modul

| Modul | Status | Catatan |
|---|---|---|
| Integrasi iCal | COMPLETE | impor feed/manual, ekspor .ics, deteksi konflik, 44 uji otomatis. Penyimpanan masih localStorage; adapter Supabase disiapkan (`setAdapter`) tapi belum diimplementasi |
| Kelola Kamar (rooms) | PARTIAL | CRUD berjalan tapi hanya localStorage (mockup) → **dinaikkan ke Supabase pada sesi ini** |
| Login (auth) | PARTIAL | `login.js` memanggil Supabase auth asli, tapi project Supabase lama mati → **diperbaiki pada sesi ini** |
| Dashboard | MOCKUP | angka ringkasan & reservasi dari data lokal/kosong |
| 16 modul lain (reservasi, kalender, saluran, inbox, CRM, dst.) | MOCKUP | UI selesai, logika & backend menunggu |
| OTA ARI penuh, pembayaran, WhatsApp | INCOMPLETE | butuh akses API eksternal (dokumen feasibility ada) |

## Temuan infrastruktur

| Komponen | Status | Keterangan |
|---|---|---|
| Project Supabase lama `puqiasyzpezccvpitgxj` | **EXISTING BUT BROKEN** | DNS tidak resolve — project sudah dihapus. `web/js/config.js` menunjuk ke sana |
| Project Supabase baru `kfvekizmygcpkajaarmn` | **EXISTING & WORKING** | dibuat via Vercel Marketplace (plan Free, region sin1), terhubung ke Vercel project. Dipakai sebagai pengganti |
| Skema SQL (6 tabel + RLS) | NOT CONFIGURED → APPLIED | diterapkan ke project baru, termasuk migrasi 0002 |
| Auth user admin | NOT CONFIGURED → CREATED | `admin@rumahteman.com` (email dikonfirmasi manual via SQL) |
| Vercel project & GitHub integration | EXISTING & WORKING | dipakai apa adanya; tidak dibuat project duplikat |
| Environment variables | EXISTING & WORKING | 18 var Supabase diset otomatis oleh integrasi Vercel; frontend memakai kunci publishable via `js/config.js` (statis, tanpa build) |

## Prioritas implementasi

- **P0:** koneksi Supabase hidup + kredensial valid + auth user (selesai).
- **P1:** CRUD kamar nyata ke database (selesai); sinkronisasi iCal → `ical_feeds` (menunggu, adapter tersedia).
- **P2:** reservasi + sinkronisasi dashboard; filter/form modul lain.
- **P3:** performa, aksesibilitas, konsistensi UX.

## Keamanan

- Hanya kunci **publishable** di frontend (`web/js/config.js`). Tidak ada `service_role`/`secret` di `web/`.
- RLS aktif di semua tabel; verifikasi: anon tidak bisa SELECT/INSERT (diuji).
- Tidak ada `.env` yang di-commit; `.env.local` hasil `vercel link` ada di mesin lokal saja.
