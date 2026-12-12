# PROGRESS — StaySync

## Status keseluruhan
**Sinkronisasi database aplikasi penuh AKTIF.** Kredensial Supabase aktif sudah di produksi,
seluruh skema klien (`app.sql` + `modules.sql`) sudah diterapkan ke database, dan alur
`store.js` (sync rooms/reservasi/guests/payments/campaigns/channels + realtime + pushRemote)
terverifikasi lewat E2E REST.

## Selesai
- [x] Audit repositori & infrastruktur (`AUDIT_REPORT.md`)
- [x] Kredensial Supabase aktif di `web/js/config.js` (ganti project mati) — merge aman dengan kerja paralel
- [x] Skema diterapkan ke database: `schema.sql`, `ical.sql`, `0002_rooms_attributes.sql`, **`app.sql`**, **`modules.sql`** (13 tabel, RLS aktif semua)
- [x] Auth user admin: `admin@rumahteman.com` (email dikonfirmasi via SQL)
- [x] `web/js/db.js` (roomsApi) tersedia sebagai lapisan data tambahan
- [x] E2E: RLS blokir anon; login; sync rooms (join room_types); CRUD reservasi; pushRemote upsert — semua lulus
- [x] Deploy Vercel production Ready (domain rumahteman.vercel.app, config baru live)

## Cara kerja sinkronisasi (arsitektur upstream, kini aktif)
- Login via `login.html` → `store.js` `initRemote()` → badge "Data: Supabase" di Dashboard
- Tarik: `syncNow()` memetakan 6 tabel ke localStorage klien; dorong: `pushRemote()` upsert per kunci
- Realtime: perubahan database langsung menarik ulang tabel terkait
- Bila tabel tidak ada/gagal → jatuh jujur ke mode lokal

## Tertunda
- [ ] `operations.sql` **belum diterapkan** — konflik definisi `reservations`/`payments` dengan `app.sql`
      (uuid+property vs text+owner). Perlu keputusan desain: pilih salah satu dan selaraskan modul.
- [ ] Adapter Supabase untuk `ical-store.js` (setAdapter tersedia)
- [ ] Deploy Edge Function iCal/AI; isi ICAL_PROXY_URL / AI_ASSISTANT_URL
- [ ] Cron sinkronisasi feed berkala

## Uji terakhir yang lulus
44 node --test, check-ids, check-links, E2E Supabase (RLS + rooms join + CRUD reservasi + upsert).

## Rekomendasi langkah berikutnya
1. Buka https://rumahteman.vercel.app → login → pastikan badge "Data: Supabase".
2. Selesaikan konflik `operations.sql` vs `app.sql`.
3. Adapter iCal + Edge Functions.
