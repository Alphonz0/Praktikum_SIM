# PROGRESS — StaySync

## Status keseluruhan
Fase 1–4 (audit, infrastruktur, gap analysis, integrasi Supabase) **selesai**.
Fase 5 (implementasi) — modul Kelola Kamar dinaikkan ke database nyata.
Fase 6 (deploy Vercel) berjalan otomatis via push ke `main`.

## Selesai
- [x] Audit repositori & infrastruktur (`AUDIT_REPORT.md`)
- [x] Migrasi Supabase diterapkan: `schema.sql`, `ical.sql`, `migrations/0002_rooms_attributes.sql` (kolom capacity/price_idr per kamar + seed properti, 3 tipe kamar, 4 kamar)
- [x] `web/js/config.js` diarahkan ke project Supabase aktif (`kfvekizmygcpkajaarmn`)
- [x] Auth user admin dibuat: `admin@rumahteman.com` (password di tangan pemilik)
- [x] Modul baru `web/js/db.js` (lapisan data: sesi + CRUD rooms, fallback localStorage)
- [x] `web/js/rooms.js` → CRUD Supabase nyata saat login; mode prototipe tetap berfungsi
- [x] Uji: 44 node --test, check-ids, check-links lulus; E2E CRUD+RLS via REST lulus
- [x] Vercel auto-deploy via GitHub push ke `main` (project praktikum_sim-aufa, domain rumahteman.vercel.app)

## Sedang dikerjakan
- (saat checkpoint ini) commit & push, verifikasi production URL

## Tertunda
- [ ] Adapter Supabase untuk `ical-store.js` (setAdapter sudah tersedia; desain sync-get harus diselesaikan dulu)
- [ ] Modul reservasi (tabel + CRUD + sinkronisasi dashboard/kalender)
- [ ] JS untuk 16 halaman modul lain (filter, form, modal)
- [ ] Deploy Edge Function iCal (`supabase functions deploy ical --no-verify-jwt`) + isi ICAL_PROXY_URL
- [ ] Cron sinkronisasi feed berkala

## Bug/blokir yang diketahui
- Project Supabase lama (`puqiasyzpezccvpitgxj`) mati — sudah diganti, tidak bisa dipulihkan dari sisi kami.
- Email konfirmasi Supabase aktif: user baru yang mendaftar sendiri perlu konfirmasi manual (atau matikan "Confirm email" di dashboard) sebelum login.

## Uji terakhir yang lulus
`cd web && node --test tests/` (44 pass), `node tools/check-ids.cjs`, `node tools/check-links.cjs`,
E2E Supabase: anon diblokir RLS, login, create/list/update/delete kamar.

## Rekomendasi langkah berikutnya
1. Verifikasi https://rumahteman.vercel.app/pages/rooms.html dalam mode database (login dulu).
2. Lanjutkan P1: sinkronisasi `ical_feeds` ke Supabase.
3. Lanjutkan P2: modul reservasi.
