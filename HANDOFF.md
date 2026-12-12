# HANDOFF — StaySync

## Titik berhenti
`main` @ commit terbaru (semua checkpoint ter-push). Database Supabase `kfvekizmygcpkajaarmn`
memuat 17 tabel lengkap; adapter iCal + store sinkron aktif di kode. **Satu blokir tersisa:
deploy Edge Functions butuh SUPABASE_ACCESS_TOKEN pemilik** (perintah siap di PROGRESS.md).

## File yang dimodifikasi (dua sesi terakhir)
- `web/js/config.js` — kredensial Supabase aktif (ganti project mati)
- `web/js/db.js` — BARU: getSession, roomsApi, icalRemote (pull/pushAll)
- `web/js/rooms.js`, `web/pages/rooms.html` — versi Supabase (dicatat: upstream parallel
  telah mengubah rooms ke shared store; cek dulu sebelum mengubah lagi)
- `web/js/ical-store.js` — setPersistHook
- `web/js/ical-sync.js` — initIcalRemote (pull + hook push)
- `web/tools/check-ids.cjs` — allowlist id dinamis crud-kit
- `supabase/migrations/0002–0004` — atribut kamar, ops compat, ical text ids
- `AUDIT_REPORT.md`, `PROGRESS.md`, `HANDOFF.md`, `CHANGELOG.md`, `IMPLEMENTATION_REPORT.md`

## Git
- Remote: `https://github.com/Alphonz0/Praktikum_SIM.git`, branch `main`
- Kerja paralel lain aktif di repo ini — SELALU `git pull --rebase` sebelum push.

## Kredensial aplikasi (sampaikan ke pemilik, jangan commit)
- Login admin: `admin@rumahteman.com` (password disampaikan langsung oleh agent)

## Environment variables (nama saja; nilai di Vercel project praktikum_sim-aufa)
SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY,
SUPABASE_SERVICE_ROLE_KEY, SUPABASE_JWT_SECRET, SUPABASE_PROJECT_REF,
NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
POSTGRES_URL, POSTGRES_URL_NON_POOLING, POSTGRES_PRISMA_URL, POSTGRES_HOST,
POSTGRES_POOLER_HOST, POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DATABASE, VERCEL_OIDC_TOKEN

## Instruksi sesi berikutnya
1. `git pull --rebase`; baca PROGRESS.md.
2. Verifikasi https://rumahteman.vercel.app (login → badge "Data: Supabase").
3. Kerjakan Edge Functions (butuh token) dan lanjutkan Tertunda di PROGRESS.md.
