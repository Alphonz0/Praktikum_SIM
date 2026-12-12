## 2026-12-12 (lanjutan 9) � Restrukturisasi repo sesuai SDLC
- chore(docs): docs/ disusun ulang menjadi 1-analisis ? 2-desain ? 3-implementasi ?
  4-pengujian ? 5-deployment ? 6-pemeliharaan (git mv, riwayat terjaga)
- docs: indeks dokumen SDLC baru (docs/README.md), panduan pengujian & deployment baru
- docs: semua tautan relatif diperbarui (56 ? 61 tautan tervalidasi check-links)
- docs: AGENTS.md & project.json diselaraskan dengan struktur baru
- docs: status-pengerjaan.md menjadi pointer ke PROGRESS.md (satu sumber kebenaran)

# CHANGELOG — StaySync

## 2026-12-12 (lanjutan 8) — Data dummy + popup petunjuk onboarding
- chore(db): migrasi `0009_dummy_data.sql` — data contoh lengkap untuk kedua akun admin
  (reservasi, tamu, pembayaran, kampanye, saluran OTA, aturan kalender, admin_profiles;
  tanggal relatif hari ini, idempotent)
- feat(onboarding): `web/js/onboarding.js` — popup selamat datang 5 tips untuk pengunjung
  pertama (sekali per browser, flag localStorage), tombol "?" mengambang untuk buka ulang;
  memakai token desain variables.css (tema terang/gelap), responsif
- chore(web): onboarding dimuat dari index.html (dashboard)

## 2026-12-12 (lanjutan 7) — Checklist & maintenance housekeeping persisten
- chore(db): migrasi `0008_hk_extras.sql` — tabel `housekeeping_checklists` +
  `housekeeping_maintenance` (id text, RLS owner_id)
- feat(ops): mapping kedua kunci di `db.js`; wiring `housekeeping.js`
  (pull & gabung saat login, dorong lewat event crud-kit)
- test(e2e): checklist & maintenance lulus (RLS blokir anon; upsert/update/delete)

## 2026-12-12 (lanjutan 6) — Sinkronisasi tim ke Supabase
- feat(ops): mapping `staysync.team.v1` → `staff_members` di `db.js` (status Aktif/Undangan/Nonaktif
  ↔ active/invited/inactive, last_active_at)
- feat(team): wiring `team.js` — pull & gabung staf saat login, push berjeda (700ms) saat berubah
- test(e2e): staff_members lulus (RLS blokir anon; upsert/pull/cleanup)
- note: rotasi PAT Supabase dikonfirmasi selesai oleh pemilik

## 2026-12-12 (lanjutan 5) — Edge Functions + cron sinkronisasi feed
- feat(ical): **Edge Function `ical-sync` dideploy** (Supabase) — menarik seluruh feed aktif
  dari server, update blocks/event_count/last_sync/log (owner_id eksplisit untuk service role)
- chore(db): migrasi **`0007_cron.sql`** — aktifkan pg_net + pg_cron; jadwal
  `staysync-ical-sync` tiap 6 jam memanggil fungsi via pg_net
- test(e2e): feed uji dengan URL publik → dipanggil manual → 31 event tersimpan + log cron OK
- feat(edge): Edge Function `ical` (proxy + ekspor) juga dideploy dengan token "PRAKTIKUM SIM"
  (catatan: proxy Vercel `web/api/ical.js` tetap dipakai oleh klien karena same-origin)
- note: PAT "Vercel Rumahteman" ditolak 403 (akun berbeda dari pemilik project marketplace)

## 2026-12-12 (lanjutan 4) — Proxy iCal live di produksi
- feat(ical): **`web/api/ical.js`** — port Edge Function ke Vercel Serverless Function
  (proxy feed OTA server-side + feed ekspor via token; kredensial dari env Vercel,
  proteksi SSRF + batas ukuran seperti versi Deno)
- feat(config): `ICAL_PROXY_URL` diaktifkan (`/api/ical?src=`) — modul iCal kini menarik
  feed OTA langsung tanpa CORS error
- test: proxy terverifikasi di produksi (200 OK, 13KB, 31 event, content-type text/calendar)
- docs: README (panduan migrasi 9 file SQL + status fitur), PROGRESS, CHANGELOG
- note: deploy Edge Function Supabase via PAT user ditolak 403 (project dimiliki akun
  Supabase dari integrasi Vercel Marketplace) — diselesaikan dengan Vercel Function

## 2026-12-12 (lanjutan 3) — Sinkronisasi ops + akun gmail admin