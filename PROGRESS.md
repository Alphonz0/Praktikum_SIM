# PROGRESS — StaySync

## Status keseluruhan
Fase 1–4 (audit, infrastruktur, gap analysis, integrasi Supabase) **selesai**.
Fase 5–6: kredensial Supabase aktif sudah di `main` (auto-deploy Vercel). Ada **kerja paralel
lain** yang masuk ke `main` (21 commit: modul housekeeping/payments/team/subscription/ops-store,
arsitektur shared store `window.StaySyncStore`).

## Selesai
- [x] Audit repositori & infrastruktur (`AUDIT_REPORT.md`)
- [x] Migrasi Supabase diterapkan ke project `kfvekizmygcpkajaarmn`: `schema.sql`, `ical.sql`,
      `migrations/0002_rooms_attributes.sql` (kolom capacity/price_idr + seed properti/3 tipe kamar/4 kamar)
- [x] `web/js/config.js` diarahkan ke project aktif — **merge aman dengan ekstra upstream** (ADMIN_EMAIL, AI_ASSISTANT_URL)
- [x] Auth user admin dibuat: `admin@rumahteman.com` (email dikonfirmasi via SQL)
- [x] Modul `web/js/db.js` (getSession + roomsApi + pemetaan status) tersedia di repo
- [x] Uji: 44 node --test, check-ids, check-links lulus; E2E CRUD+RLS via REST lulus
- [x] Push ke `main` (commit ec06a6c) → auto-deploy Vercel

## Tertunda (penting)
- [ ] **Wire CRUD kamar ke Supabase di atas arsitektur baru**: upstream mengubah `rooms.js` agar
      memakai `window.StaySyncStore` (ops-store.js, seed bersama + event `staysync:changed`).
      Sambungkan store ini ke `db.js`/`roomsApi` bila sesi ada (mode db), dengan fallback localStorage.
- [ ] Adapter Supabase untuk `ical-store.js` (setAdapter tersedia; desain sync-get perlu diselesaikan)
- [ ] Modul reservasi (tabel + CRUD + sinkronisasi dashboard/kalender)
- [ ] Deploy Edge Function iCal + AI assistant; isi ICAL_PROXY_URL / AI_ASSISTANT_URL
- [ ] Cron sinkronisasi feed berkala

## Uji terakhir yang lulus
`node --test tests/` (44 pass), check-ids, check-links, E2E Supabase (RLS + CRUD kamar).

## Rekomendasi langkah berikutnya
1. Verifikasi https://rumahteman.vercel.app (build baru dari commit ec06a6c).
2. Baca `web/js/ops-store.js` (arsitektur upstream) lalu wire roomsApi ke sana.
3. Lanjutkan adapter iCal.


