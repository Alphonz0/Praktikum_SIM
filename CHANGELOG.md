# CHANGELOG — StaySync

## 2026-12-12 (lanjutan) — Skema aplikasi penuh aktif
- chore(db): terapkan `app.sql` + `modules.sql` ke database aktif (13 tabel, RLS penuh)
- test(e2e): alur store.js terverifikasi — RLS blokir anon, login, sync rooms (join room_types), CRUD reservasi, pushRemote upsert
- docs: PROGRESS/HANDOFF diperbarui; konflik `operations.sql` vs `app.sql` terdokumentasi
- deploy: produksi https://rumahteman.vercel.app memuat kredensial Supabase aktif

## 2026-12-12 — Supabase aktif + CRUD kamar ke database
- fix(config): ganti project Supabase mati (`puqiasyzpezccvpitgxj`) → aktif (`kfvekizmygcpkajaarmn`, via Vercel Marketplace)
- feat(db): modul `web/js/db.js` — sesi auth + CRUD tabel rooms + pemetaan status
- feat(rooms): modul Kelola Kamar tersimpan ke Supabase saat login; fallback prototipe localStorage
- chore(db): migrasi `supabase/migrations/0002_rooms_attributes.sql` (kolom capacity/price_idr, seed properti/3 tipe kamar/4 kamar)
- chore(auth): buat user admin `admin@rumahteman.com` (email dikonfirmasi via SQL)
- test: 44 uji iCal lulus; check-ids & check-links lulus; E2E CRUD+RLS via REST lulus
- docs: AUDIT_REPORT.md, PROGRESS.md, HANDOFF.md, CHANGELOG.md
