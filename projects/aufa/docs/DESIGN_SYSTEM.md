# StaySync Design System
Token: css/variables.css (mendukung `[data-theme="dark"]`). Shell: js/layout.js membangun sidebar + topbar dari satu konfigurasi `NAV` (ikon inline SVG, tema, drawer, dropdown). Komponen: components.css (card, btn, badge, table, field, input, status, notice, chip, timeline, kpi, spark). Modul: inbox.css, payments.css, operations.css, marketing.css, booking.css, ical.css. Breakpoint 768/1024/1440px, mobile-first. Menu dikelompokkan; modul yang belum dibuat tampil "Segera".

## Komponen modul iCal (css/ical.css)
- `.ical-summary` — grid 2 kolom (mobile) / 4 kolom (≥768px) untuk kartu ringkasan.
- `.ical-feed`, `.ical-feed__head`, `.ical-feed__meta`, `.ical-feed__url`, `.ical-feed__actions` — kartu feed per OTA.
- `.ical-status` dengan varian `--ok` (hijau), `--error` (merah), `--never` (abu) — titik status plus teks, bukan warna saja.
- `.ical-block` — baris pratinjau blokir (judul + rentang tanggal).
- `.ical-conflict` — turunan `.notice` dengan garis kiri merah untuk peringatan overbooking.
- `.ical-steps` — daftar langkah bernomor untuk panduan mengambil tautan iCal dari OTA.
- `.ical-paste`, `.ical-export`, `.ical-log` — tata letak editor tempel manual, kotak ekspor, dan tabel log.

**Aturan penulisan modul baru:** warna dan radius memakai variabel di `variables.css` (termasuk pasangan tema gelap); jangan menulis nilai hex langsung di CSS modul. Data dari luar (nama feed, judul event) selalu dirender dengan `textContent`, bukan `innerHTML`. Agar menu baru muncul di semua halaman, tambahkan entri di `NAV` pada `js/layout.js`, jangan mengedit markup tiap halaman.

