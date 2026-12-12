# PROGRESS — StaySync

## Status keseluruhan
**Integrasi Supabase penuh selesai + proxy iCal LIVE di produksi.** Semua fitur inti
tersambung database PostgreSQL dengan RLS. Produksi: https://rumahteman.vercel.app

## Selesai
- [x] Audit repositori & infrastruktur (`AUDIT_REPORT.md`)
- [x] Kredensial Supabase aktif di `web/js/config.js`
- [x] Skema diterapkan: `schema.sql`, `ical.sql`, `app.sql`, `modules.sql`, migrasi 0002–0006
      (17 tabel, RLS penuh, id text selaras klien, seed dua akun admin)
- [x] Auth: `getActiveSession`/`subscribeAuthChange` (fix loop login), pembersihan sesi paksa
      saat logout (fix pantulan login), dua akun admin aktif:
      `admin@rumahteman.com` & `aufanoorfalah@gmail.com` (password sama, disampaikan ke pemilik)
- [x] `web/js/db.js`: roomsApi + icalRemote + opsRemote
- [x] Adapter iCal & ops (housekeeping/langganan) — pull/push Supabase saat login
- [x] `rooms.js` mode db mirror ke localStorage + event (Dashboard/Housekeeping tetap sinkron)
- [x] `check-ids.cjs` allowlist id dinamis crud-kit
- [x] Uji: 50 node --test; check-ids/check-links; E2E REST (RLS, rooms, reservations, ical_feeds,
      housekeeping_tasks/logs, one_time_orders); server lokal 200
- [x] **Proxy iCal via Vercel Serverless Function (`web/api/ical.js`)** — LIVE di produksi:
      `GET /api/ical?src=<url>` menarik feed OTA server-side (lolos CORS), teruji 200 OK
      dengan 31 event; `ICAL_PROXY_URL` diaktifkan (`/api/ical?src=`)
- [x] README + dokumentasi checkpoint terbarui

## Cara kerja sinkronisasi
- Login → `store.js initRemote()` → badge "Data: Supabase" di Dashboard; `syncNow()` menarik
  6 tabel; `pushRemote()` mendorong perubahan; realtime menarik ulang saat database berubah.
- Modul iCal: saat login, feed ditarik bila lokal kosong; setiap tambah/ubah/hapus feed
  diteruskan ke `ical_feeds` (upsert by id + hapus baris yang tak ada lagi di lokal).
- Ops (housekeeping/langganan): tugas, log, dan order upsert per id; sinkron balik dari
  modul lain lewat event `staysync:changed`.

## Tertunda
- [x] ~~Cron sinkronisasi feed berkala~~ — **SELESAI**: Edge Function `ical-sync` dideploy +
      pg_cron menjadwalkan tiap 6 jam (`staysync-ical-sync`) via `0007_cron.sql`
- [x] ~~Sync ops: TEAM/staff~~ — **SELESAI**: mapping `staysync.team.v1` → `staff_members`
      + wiring `team.js` (pull & gabung saat login, push berjeda saat berubah)
- [ ] Sync ops sisanya: HK_ROOMS (derived), checklist & maintenance housekeeping
      (butuh tabel baru 0008 bila mau dipersistenkan)
- [x] ~~Keamanan PAT~~ — rotasi token dikonfirmasi selesai oleh pemilik
- [ ] Fitur backlog: AI assistant (butuh API key Gemini/OpenAI di Supabase Secrets), WhatsApp,
      payment gateway.

## Uji terakhir yang lulus
50 node --test; check-ids; check-links; E2E REST penuh (rooms/reservations/ical/ops/staff);
proxy iCal produksi 200 OK; E2E cron ical-sync lulus (feed → 31 event tersimpan + log).

## Rekomendasi langkah berikutnya
1. QA manual browser: login → badge "Data: Supabase" → CRUD → logout.
2. Opsional: persistenkan checklist & maintenance housekeeping (tabel baru).
3. Opsional: aktifkan AI assistant dengan API key di Supabase Secrets.
