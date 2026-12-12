# IMPLEMENTATION_REPORT — StaySync (sesi Supabase & Vercel)

## Arsitektur final
- Frontend: statis `web/` (tanpa build), deploy otomatis Vercel ← GitHub `main`.
- Backend: Supabase `kfvekizmygcpkajaarmn` (Free, region sin1) — Postgres + Auth, via Vercel Marketplace.
- Data layer baru: `web/js/db.js` (getSession, roomsApi) siap dipakai modul apa pun.

## Skema database (publik, RLS aktif di semua tabel)
`properties` → `room_types` → `rooms` (+ `capacity`, `price_idr` per unit — migrasi 0002);
`ical_feeds`, `ical_sync_log`, `ical_export_tokens`. Seed: 1 properti, 3 tipe kamar, 4 kamar.

## RLS & keamanan (terverifikasi)
- Anon: SELECT/INSERT kamar **terblokir** (diuji via REST).
- Owner (`admin@rumahteman.com`): CRUD penuh (diuji: create/list/update/delete).
- Hanya kunci publishable di frontend; service_role tidak pernah menyentuh `web/`.
- Tidak ada `.env`/secret di-commit.

## Vercel
- Project `praktikum_sim-aufa` (reuse, tanpa duplikat) — GitHub integration `main`, root dir `web`.
- Production: https://rumahteman.vercel.app — **Ready**, memuat config Supabase baru.
- 18 env vars Supabase terpasang otomatis oleh integrasi (Production/Preview/Development).

## Perubahan kode
- `web/js/config.js` → project aktif (mengganti project mati `puqiasyzpezccvpitgxj`).
- `web/js/db.js`, `supabase/migrations/0002_rooms_attributes.sql` → baru.
- `web/js/rooms.js` versi Supabase **tidak dipakai**: upstream paralel mengubahnya ke shared store
  (`ops-store.js`) — wiring menyusul (lihat PROGRESS.md).

## Batasan & langkah berikutnya
- Modul reservasi + sinkronisasi dashboard belum ke database (P2).
- Adapter iCal Supabase perlu desain async (setAdapter tersedia).
- Edge Function iCal/AI belum dideploy; ICAL_PROXY_URL / AI_ASSISTANT_URL masih kosong.
- Email konfirmasi Supabase aktif — user baru perlu konfirmasi manual dulu.
