# HANDOFF — StaySync

## Titik berhenti
Commit `56c4d99`+ di `main` (auto-deploy Vercel). **Skema penuh (app.sql + modules.sql) sudah
diterapkan ke database dan E2E store.js lulus** — aplikasi siap mode "Data: Supabase".
`operations.sql` sengaja belum diterapkan (konflik skema dengan app.sql).

## File yang dimodifikasi (sesi ini)
- `web/js/config.js` — ganti kredensial ke Supabase aktif `kfvekizmygcpkajaarmn`
- `web/js/db.js` — BARU: lapisan data (getSession, roomsApi, pemetaan status UI↔DB)
- `web/js/rooms.js` — refactor: mode "db" (Supabase) / "local" (localStorage), CRUD async
- `web/pages/rooms.html` — script tag → `type="module"`
- `supabase/migrations/0002_rooms_attributes.sql` — BARU: kolom capacity/price_idr + seed
- `AUDIT_REPORT.md`, `PROGRESS.md`, `HANDOFF.md`, `CHANGELOG.md` — BARU

## Git
- Branch: `main`
- Commit terakhir sebelum sesi ini: `4c6d910`
- Remote: `https://github.com/Alphonz0/Praktikum_SIM.git`

## Perintah yang dieksekusi
- Migrasi: skrip node + `pg` di `D:\PROGRAM\Cline\work\supa-migrate\migrate.cjs`
  (connection string dari `POSTGRES_URL_NON_POOLING` env Vercel; tidak di-commit)
- Verifikasi E2E: `e2e.cjs` (login → CRUD kamar → verifikasi RLS)

## Environment variables (nama saja, sumber: Vercel project praktikum_sim-aufa)
SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY,
SUPABASE_SERVICE_ROLE_KEY, SUPABASE_JWT_SECRET, SUPABASE_PROJECT_REF,
NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
POSTGRES_URL, POSTGRES_URL_NON_POOLING, POSTGRES_PRISMA_URL, POSTGRES_HOST,
POSTGRES_POOLER_HOST, POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DATABASE, VERCEL_OIDC_TOKEN

## Kredensial aplikasi (berikan ke pemilik, jangan commit)
- Login admin: admin@rumahteman.com (password disampaikan langsung ke pemilik oleh agent)
- Kunci publishable ada di `web/js/config.js` — boleh publik.

## Instruksi sesi berikutnya
1. Baca PROGRESS.md & CHANGELOG.md; `git log --oneline -5`.
2. Verifikasi deploy: https://rumahteman.vercel.app/pages/rooms.html
3. Lanjutkan "Tertunda" di PROGRESS.md mulai dari adapter iCal Supabase.
