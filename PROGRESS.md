# PROGRESS — StaySync

## Status keseluruhan
**Integrasi Supabase penuh selesai**: skema lengkap 17 tabel (app.sql + modules.sql + migrasi
0002–0004), store.js sinkron aktif, **adapter iCal ke Supabase selesai**, ops tables tersedia.
Produksi live di https://rumahteman.vercel.app dengan kredensial aktif.

## Selesai
- [x] Audit repositori & infrastruktur (`AUDIT_REPORT.md`)
- [x] Kredensial Supabase aktif di `web/js/config.js`
- [x] Skema diterapkan: `schema.sql`, `ical.sql`, `0002_rooms_attributes.sql`, `app.sql`, `modules.sql`,
      **`0003_operations_compat.sql`** (staff/housekeeping/one-time orders versi kompatibel app.sql),
      **`0004_ical_text_ids.sql`** (id ical_feeds → text sesuai id klien) — 17 tabel, RLS penuh
- [x] Auth user admin: `admin@rumahteman.com`
- [x] `web/js/db.js`: getSession + roomsApi + **icalRemote (pull/pushAll upsert+delete-sync)**
- [x] **Adapter iCal**: `setPersistHook` di `ical-store.js`; `ical-sync.js` menarik feed dari
      Supabase saat lokal kosong & mendorong setiap perubahan saat login
- [x] `check-ids.cjs`: allowlist id dinamis crud-kit (memperbaiki false positive marketing.js)
- [x] Uji: 50 node --test pass; check-ids & check-links lulus; E2E REST lulus (RLS, rooms join,
      CRUD reservasi, pushRemote, **iCal upsert/pull/delete**); server lokal 200 OK
- [x] Deploy Vercel production Ready

## Selesai (tambahan putaran terakhir)
- [x] Migrasi `0005_ops_text_ids.sql` — id text untuk staff/housekeeping/one-time-orders
- [x] **opsRemote** di `db.js`: tugas & log housekeeping + tagihan langganan tersinkron ke Supabase
- [x] Hook persist di `ops-store.js`; wiring `housekeeping.js` & `subscription.js` (pull+gabung, push)
- [x] `rooms.js` mode db menyalin cermin ke localStorage + event — Dashboard/Housekeeping tetap sinkron
- [x] Migrasi `0006_second_admin_seed.sql` + akun **aufanoorfalah@gmail.com** (password sama dengan admin) — login terverifikasi, 6 kamar + 4 reservasi terlihat
- [x] E2E ops REST lulus; 50 node --test; check-ids/check-links lulus

## Cara kerja sinkronisasi
- Login → `store.js initRemote()` → badge "Data: Supabase" di Dashboard; `syncNow()` menarik
  6 tabel; `pushRemote()` mendorong perubahan; realtime menarik ulang saat database berubah.
- Modul iCal: saat login, feed ditarik bila lokal kosong; setiap tambah/ubah/hapus feed
  diteruskan ke `ical_feeds` (upsert by id + hapus baris yang tak ada lagi di lokal).

## Tertunda
- [ ] **Deploy Edge Functions (iCal, AI) — DIBLOKIR**: `supabase login` menolak non-TTY;
      butuh `SUPABASE_ACCESS_TOKEN` milik pemilik. Perintah yang siap dijalankan:
      `npx supabase functions deploy ical --no-verify-jwt --project-ref kfvekizmygcpkajaarmn`
      lalu isi `ICAL_PROXY_URL = 'https://kfvekizmygcpkajaarmn.supabase.co/functions/v1/ical?src='`
      di `web/js/config.js`. Tanpa proxy, modul iCal tetap berfungsi via impor manual.
- [ ] Cron sinkronisasi feed berkala (menunggu Edge Function).
- [ ] Seed ops (staff/housekeeping) ke database bila modul ops-store mau dinaikkan ke Supabase.

## Uji terakhir yang lulus
50 node --test; check-ids; check-links; E2E REST (RLS, rooms, reservations, ical_feeds); local server 200.

## Rekomendasi langkah berikutnya
1. Buka https://rumahteman.vercel.app → login → verifikasi badge "Data: Supabase".
2. Sediakan SUPABASE_ACCESS_TOKEN (atau jalankan deploy functions manual) untuk iCal proxy + cron.
3. Naikkan ops-store ke Supabase memakai tabel 0003.
