# CHANGELOG — StaySync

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