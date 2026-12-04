# StaySync Design System
Token: css/variables.css. Komponen: components.css (card, btn, badge, table, field, input, status, notice, chip, timeline). Modul: inbox.css, payments.css, operations.css, marketing.css, booking.css, ical.css. Breakpoint 768/1024/1440px, mobile-first. Menu dikelompokkan; modul yang belum dibuat tampil "Segera".

## Komponen modul iCal (css/ical.css)
- `.ical-summary` — grid 2 kolom (mobile) / 4 kolom (≥768px) untuk kartu ringkasan.
- `.ical-feed`, `.ical-feed__head`, `.ical-feed__meta`, `.ical-feed__url`, `.ical-feed__actions` — kartu feed per OTA.
- `.ical-status` dengan varian `.ical-status--ok` (hijau), `--error` (merah), `--never` (abu) — titik status + teks, tidak hanya warna.
- `.ical-block` — baris pratinjau blokir (judul + rentang tanggal).
- `.ical-conflict` — turunan `.notice` dengan garis kiri merah untuk peringatan overbooking.
- `.ical-steps` — daftar langkah bernomor untuk panduan mengambil tautan iCal dari OTA.

**Aturan penulisan modul baru:** semua nilai warna dan radius memakai variabel di `variables.css`; jangan menulis nilai hex langsung di CSS modul. Data dari luar (nama feed, judul event) selalu dirender dengan `textContent`, bukan `innerHTML`.

