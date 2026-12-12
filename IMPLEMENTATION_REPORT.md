# IMPLEMENTATION_REPORT — StaySync (final)

## Arsitektur final
- **Frontend:** statis `web/` (vanilla JS + ES module, tanpa build), auto-deploy Vercel ← GitHub `main`.
- **Backend:** Supabase `kfvekizmygcpkajaarmn` (Free, region sin1) — Postgres + Auth (+ realtime).
- **Lapisan data:** `store.js` (StaySyncStore: syncNow/pushRemote/realtime) + `db.js`
  (roomsApi + icalRemote) + hook persist di `ical-store.js`.
- Deploy alternatif yang tetap didukung: Netlify (`netlify.toml`), GitHub Pages workflow.

## Skema database (17 tabel, RLS aktif semua)
`properties → room_types → rooms` (migrasi 0002: capacity/price_idr per unit + seed),
`reservations`, `availability_rules`, `channels`, `admin_profiles`, `campaigns`, `payments`,
`guests` (app.sql + modules.sql — bentuk klien), `ical_feeds`, `ical_sync_log`,
`ical_export_tokens` (migrasi 0004: id text), `staff_members`, `housekeeping_tasks`,
`housekeeping_logs`, `one_time_orders` (migrasi 0003, kompatibel owner_id).
Seed: 1 properti, 3 tipe kamar, 4 kamar, 1 order aktivasi.

## RLS & keamanan (terverifikasi via REST)
- Anon: SELECT/INSERT **terblokir** di rooms, reservations, ical_feeds.
- Owner (`admin@rumahteman.com`): CRUD penuh.
- Hanya kunci publishable di frontend; service_role/secret tidak pernah menyentuh `web/`.
- Tidak ada `.env`/kredensial di-commit.

## Vercel
- Project `praktikum_sim-aufa` (reuse) — GitHub `main`, root dir `web`, production Ready.
- Production: https://rumahteman.vercel.app — config Supabase aktif live.
- 18 env vars Supabase terpasang otomatis oleh integrasi Marketplace.

## Hasil uji
- `node --test tests/`: **50 pass** (iCal parser/generator/store/sinkronisasi)
- `check-ids.cjs` & `check-links.cjs`: lulus
- E2E REST: RLS blokir anon; login; rooms join; CRUD reservasi; pushRemote upsert; iCal upsert/pull/delete — **semua lulus**
- Server lokal (`py -m http.server --directory web`): 200 OK

## Batasan yang diketahui
1. **Edge Functions belum ter-deploy** (butuh `SUPABASE_ACCESS_TOKEN`): iCal proxy CORS & AI
   assistant. Modul iCal tetap berfungsi via impor manual; langkah deploy siap di PROGRESS.md.
2. Cron sinkronisasi feed menunggu Edge Function.
3. Modul ops (housekeeping/team/subscription) masih localStorage; tabel backend 0003 sudah siap.
4. `operations.sql` asli konflik dengan `app.sql` — digantikan migrasi 0003.
5. Email konfirmasi Supabase aktif — pendaftar baru perlu konfirmasi sebelum login.

## Environment variable names (nilai ada di Vercel, tidak di repo)
SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY,
SUPABASE_SERVICE_ROLE_KEY, SUPABASE_JWT_SECRET, SUPABASE_PROJECT_REF,
NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
POSTGRES_URL, POSTGRES_URL_NON_POOLING, POSTGRES_PRISMA_URL, POSTGRES_HOST,
POSTGRES_POOLER_HOST, POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DATABASE, VERCEL_OIDC_TOKEN

## Rekomendasi langkah berikutnya
1. Verifikasi produksi: login → badge "Data: Supabase" → buat reservasi → cek Table Editor.
2. Sediakan SUPABASE_ACCESS_TOKEN untuk deploy `functions/ical` + cron.
3. Naikkan ops-store ke Supabase (tabel 0003 siap).
