# CHANGELOG — StaySync

## 2026-12-12 (lanjutan 3) — Sinkronisasi ops + akun gmail admin
- chore(db): migrasi `0005_ops_text_ids.sql` — id text staff/housekeeping/one-time-orders
- feat(ops): `opsRemote` (tugas, log, langganan) + hook persist `ops-store.js`;
  wiring `housekeeping.js` & `subscription.js` (pull+gabung saat login, push saat berubah)
- fix(sync): `rooms.js` mode db menyalin cermin ke localStorage + event `staysync:changed`
  agar Dashboard/Housekeeping membaca data Supabase (dengan sinkron-balik berjeda)
- chore(db): migrasi `0006_second_admin_seed.sql` — seed properti/6 kamar/4 reservasi/1 order
  untuk akun `aufanoorfalah@gmail.com` (password `StaySync#2026`, login terverifikasi)
- test(e2e): ops REST lulus (RLS blokir anon; upsert task/log/order; pull; cleanup)

## 2026-12-12 (fix) — loop redirect setelah login
- fix(auth): `auth.js` kini menyediakan API ter-normalisasi yang dipanggil `layout.js`
  (`getActiveSession`, `subscribeAuthChange`) — sebelumnya tidak ada sehingga layout.js
  selalu melempar error dan mengembalikan pengguna ke login walaupun login sukses
- fix(auth): selaraskan penyimpanan mode demo dua format (`staysync.demo` + `staysync.auth.demo.v1`)
- fix(layout): logout demo membersihkan kedua kunci demo
- chore(auth): (dicoba) buat user `aufanoorfalah@gmail.com` — tertahan rate-limit 429 Supabase

## 2026-12-12 (lanjutan 2) — Adapter iCal + ops tables + perbaikan tooling
- chore(db): migrasi `0003_operations_compat.sql` — staff_members, housekeeping_tasks/logs,
  one_time_orders (pola owner_id, kompatibel app.sql; tanpa duplikasi reservations/payments)
- chore(db): migrasi `0004_ical_text_ids.sql` — id ical_feeds/ical_sync_log/ical_export_tokens → text
- feat(ical): `setPersistHook` di `ical-store.js`; `ical-sync.js` menarik feed dari Supabase saat
  lokal kosong & mendorong setiap perubahan (`icalRemote.pushAll`: upsert + hapus-sync)
- fix(tools): `check-ids.cjs` — allowlist id dinamis crud-kit (false positive marketing.js)
- test: 50 node --test pass; check-ids/check-links lulus; E2E REST iCal (upsert/pull/delete) lulus;
  server lokal 200 OK
- docs: checkpoint diperbarui; blokir Edge Functions (butuh SUPABASE_ACCESS_TOKEN) terdokumentasi

## 2026-12-12 (lanjutan) — Skema aplikasi penuh aktif
- chore(db): terapkan `app.sql` + `modules.sql` ke database aktif (13 tabel, RLS penuh)
- test(e2e): alur store.js terverifikasi — RLS blokir anon, login, sync rooms (join room_types), CRUD reservasi, pushRemote upsert
- docs: PROGRESS/HANDOFF diperbarui; konflik `operations.sql` vs `app.sql` terdokumentasi
- deploy: produksi https://rumahteman.vercel.app memuat kredensial Supabase aktif

## 2026-12-12 — Supabase aktif + CRUD kamar ke database