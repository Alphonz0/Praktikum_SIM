# Status Pengerjaan & Handoff (Baca Dulu)

**Diperbarui:** 9 Desember 2026 ┬╖ **Commit:** `467bbb2` (`main`) ┬╖ **Remote:** `https://github.com/Alphonz0/Praktikum_SIM.git`

Dokumen ini adalah **sumber kebenaran untuk agen AI berikutnya**. Baca ini sebelum mengubah kode supaya pekerjaan yang sudah selesai **tidak diulang**. Untuk aturan kerja umum lihat [`../AGENTS.md`](../AGENTS.md); untuk panduan modul lihat [`web/README.md`](../web/README.md).

---

## 1. Ringkasan singkat

Aplikasi **StaySync** adalah channel manager statis (HTML/CSS/JS vanilla, ES module, tanpa build) dengan 20 halaman. Folder yang di-deploy: `web/`. Dashboard, Reservasi, Kalender, Kamar, OTA, iCal, Pengaturan, dan Finance sudah **berfungsi nyata** (bukan sekadar tampilan). Sisanya masih prototipe.

Kode terakhir sudah di-merge ke `main`, di-push, dan **ter-deploy otomatis** ke produksi Vercel `https://rumahteman.vercel.app`. Uji interaktif di produksi dengan CSP aktif: **79/79 lulus, nol exception JavaScript**.

---

## 2. Sumber kebenaran (jangan dibuat ulang)

| File | Peran |
|---|---|
| `web/js/store.js` | Satu sumber data: reservasi, kamar, aturan kalender, saluran, profil, event bus `staysync:changed`, pemetaan + sinkronisasi Supabase, deteksi konflik |
| `web/js/crud-kit.js` | CRUD tabel + modal generik; setiap `persist()` memicu event dan `pushRemote(key, items)` |
| `web/js/auth.js` | Autentikasi Supabase Auth, mode demo, `requireAuth`, `signOut`, `isAdmin` |
| `web/js/layout.js` | Shell UI dari satu `NAV` (20 tautan, 4 grup), pencarian ΓîÿK, identitas properti/pemilik, status sesi |
| `web/js/dashboard.js` | KPI, grafik kanal, tabel, kalender 7 hari, panel Sumber Data & Konflik ΓÇö semuanya dihitung dari data |
| `web/js/ical-store.js` | Model feed iCal; `writeJson` memicu event agar Dashboard ikut berubah |
| `web/js/finance.js` | Satu diagram Sankey + ringkasan keuangan dari data aktual |
| `supabase/schema.sql`, `supabase/ical.sql`, `supabase/app.sql` | Skema + RLS. `app.sql` berisi tabel aplikasi & `admin_profiles` |
| `web/tools/smoke.cjs` | 79 uji interaktif via Chrome DevTools Protocol (WebSocket bawaan Node, tanpa dependency) |
| `docs/produk/authentication.md` | Desain keamanan & cara membuat akun admin |

---

## 3. Yang SUDAH dikerjakan (jangan diulang)

### Orang 1 ΓÇö UI/UX & Layout (commit `40ba2e3`)
- Widget duplikat dipangkas: donut "Distribusi Sumber Pemesanan" dan timeline "Reservasi Mendatang" dihapus; grafik kanal jadi **satu** kartu selebar penuh.
- Sidebar dirapikan dari 5 menjadi **4 grup logis** (Operasional Harian, Distribusi & Penjualan, Tamu & Keuangan, Sistem), tetap 20 tautan.
- Tabel tidak terpotong di tablet (640ΓÇô1023px): `min-width: 0`, teks boleh melipat.
- Modal form **2 kolom** (`.modal--form` + `.form-grid`) untuk semua CRUD dan Kelola Kamar.
- Loading/empty state: skeleton dashboard, empty state dengan tombol **Muat data contoh** untuk pengguna baru.
### Orang 3 ΓÇö Data & Backend (commit `897a29e`, `af1d514`)
- KPI, tabel, kalender, dan OTA **dihitung dari data aktual**, bukan angka statis.
- Seed kamar disatukan: **101ΓÇô103 Standard, 201ΓÇô202 Deluxe, 301 Family Suite** (dulu 4 kamar dan tidak cocok dengan dashboard).
- Event bus `staysync:changed`: CRUD di halaman mana pun langsung memperbarui Dashboard; antar-tab via `storage`.
- iCal memicu event saat feed/blokir berubah; panel **Konflik Data** + tombol **Samakan status kamar**.
- Sinkronisasi Supabase opsional untuk **4 tabel** (reservations, rooms+room_types, availability_rules, channels) + **realtime**, dengan status jujur (lokal / skema belum ada / Supabase aktif) dan tombol **Sinkronkan sekarang**.

### Orang 4 ΓÇö Halaman & Pengujian (commit `46be1c7`, `1e3e285`)
- Konsistensi 8 halaman dicek (Dashboard, Reservasi, Kalender, Kamar, OTA, iCal, Pengaturan, Finance).
- `web/tools/smoke.cjs`: **79 pemeriksaan** di 375/768/1024/1440px + alur klik (filter, urutan, grafik, ΓîÿK, tambah reservasi, modal kalender/kamar, OTA, iCal, Sankey, login, profil, redirect auth). Semua lulus, nol exception.
- Teks notice Kamar diperbarui; README & roadmap selalu mengikuti perubahan.

### Profil properti/pemilik (commit `3dde8c6`, `b6dac19`)
- Pengaturan ΓåÆ Profil Properti punya field **Nama pemilik** + **Nama properti**, wajib diisi, tersimpan di `staysync.settings.v1`.
- Perubahan langsung tampil di topbar, kartu paket sidebar, menu akun, inisial avatar, **judul halaman**, dan **subtitle Dashboard** tanpa reload.

### Autentikasi & keamanan (commit `defbbcd`, `467bbb2`)
- `login.html` didesain ulang: email admin terisi awal, tampilkan/sembunyikan kata sandi, pesan galat, tombol **Mode demo**.
- Supabase Auth untuk verifikasi kata sandi; **kata sandi tidak pernah disimpan di repo/browser** (sengaja, sesuai aturan `AGENTS.md` ┬º5).
- `requireAuth()` mengalihkan ke login bila tanpa sesi & bukan demo; **fail-closed** bila modul auth gagal dimuat. Logout lewat `signOut()`.
- Admin: email `aufanoorfalah@gmail.com`, nama `Aufa Nur Falah` (konstanta publik di `js/config.js`). Kata sandi **hanya di Supabase Auth**, tidak ditulis di repositori.
- `admin_profiles` + RLS owner-only di `app.sql`; header keamanan di `vercel.json` (DENY, Permissions-Policy, CSP).
- Panduan: [`produk/authentication.md`](produk/authentication.md).

### Finance (commit `defbbcd`)
- **Satu diagram Sankey** saja: kanal reservasi ΓåÆ pendapatan kotor ΓåÆ komisi OTA / biaya operasional / laba bersih.
- Angka hardcoded (`+15.050.000`, `+14.790.000`) dihapus; semuanya dihitung dari reservasi & komisi kanal aktual.
- Tabel rincian dilipat dalam `<details>` agar tampilan awal bersih; perubahan data langsung mengubah Sankey.


### Orang 2 ΓÇö Interaktivitas (commit `3a03922`, `8228df1`)
- Pencarian global **ΓîÿK/Ctrl+K**: command-palette berisi halaman, reservasi, kamar, saluran OTA; navigasi ΓåæΓåô/Enter/Esc; bisa dibuka dari kolom cari topbar.
- Filter **Status** fungsional termasuk opsi **Menunggu**; **Urutkan** (Terbaru / Tanggal check-in / Nama tamu).
- Dropdown grafik **6 bulan / 12 bulan / Tahun ini** dengan sumbu, rata-rata, dan badge tren dihitung ulang.
- Semua tanggal hardcoded jadi dinamis (tanggal halaman, header kalender, seed relatif hari ini).


### Modul Marketing, AI Assistant, Insights & Laporan (11 Des 2026)
- `web/js/analytics.js`: Mesin analitik bersama (`StaySyncAnalytics`) sebagai sumber kebenaran tunggal untuk Insights, Laporan, Marketing, dan AI Assistant.
- `web/js/store.js` & `supabase/modules.sql`: Ditambahkan pemetaan tabel opsional `campaigns`, `payments`, `guests`, serta kolom `promo_code` dan `discount_amount` pada `reservations` + RLS `owner_id = auth.uid()`.
- **Marketing** (`pages/marketing.html`, `js/marketing.js`): CRUD campaign & kode promo, validasi promo di form `reservations.js`, segmentasi pelanggan dari riwayat reservasi & CRM, serta analisis efektivitas campaign.
- **AI Assistant** (`pages/ai-assistant.html`, `js/ai-assistant.js`, `supabase/functions/ai-assistant/index.ts`): Chat operasional berbasis konteks bisnis aktual, pembatasan peran, fallback analitik lokal deterministik, dan Edge Function untuk `GEMINI_API_KEY` / `OPENAI_API_KEY`.
- **Business Insights** (`pages/insights.html`, `js/insights.js`): 6 KPI dinamis, filter periode/tanggal/tipe kamar, grafik harian/bulanan, perbandingan periode lalu, distribusi status, dan performa kanal.
- **Laporan** (`pages/reports.html`, `js/reports.js`): 7 jenis laporan terintegrasi dengan angka identik dengan Insights, baris total otomatis (`tfoot`), ekspor CSV/Excel UTF-8 BOM, dan cetak/PDF (`@media print`).

---

## 4. Yang BELUM / keterbatasan (jangan dianggap selesai)

1. **Supabase belum aktif penuh di project pemilik.** Probe REST pada 9 Des 2026: `reservations`, `availability_rules`, `channels`, `ical_feeds` ΓåÆ **404 (tabel belum ada)**; `rooms`, `room_types`, `properties` ΓåÆ **401 (ada, RLS butuh login)**. Artinya `supabase/app.sql` dan `ical.sql` **belum dijalankan** di SQL Editor. Aplikasi sengaja tetap jujur dalam **mode lokal**.
2. **Akun admin belum dibuat di Supabase Auth.** Email/nama sudah ada sebagai konstanta publik, kata sandi **sengaja tidak ada di repo**. Pemilik harus membuat user di Authentication ΓåÆ Add user. Jangan mengarang/menaruh password di kode.
3. **Realtime Supabase belum teruji langsung** karena tabel & sesi belum siap. Kode langganan `postgres_changes` sudah ada di `store.js`, tapi belum diverifikasi dengan data sungguhan.
4. **Profil properti/pemilik masih localStorage** (`staysync.settings.v1`), belum ditulis ke tabel `admin_profiles` meski tabel & RLS-nya sudah disiapkan.
5. **Halaman modul lain masih prototipe**: Inbox, Guest CRM, Guest Experience, Payment, Direct Booking, Housekeeping, Tim, Marketing, AI Assistant, Insights, Langganan, dan Laporan. Sebagian pun CRUD localStorage sendiri (event sudah dipancarkan, tetapi Dashboard tidak mengonsumsi datanya). Hanya 4 tabel yang dipetakan ke Supabase.
6. **Integrasi eksternal belum ada**: ARI penuh OTA, payment gateway, WhatsApp, media sosial. Lihat `produk/integration-feasibility.md`.
7. **iCal dari OTA sungguhan belum diuji** ΓÇö parser, generator, dan impor manual sudah lulus 44 uji, tetapi `ICAL_PROXY_URL` masih kosong dan feed langsung berisiko terkena CORS.
8. **CSP masih mengizinkan `'unsafe-inline'`** karena ada `<script type="module">` inline di beberapa halaman. Bisa diperketat dengan memindahkan script inline ke berkas terpisah.
9. **Tidak ada uji unit khusus** untuk `auth.js` dan Sankey; keduanya diverifikasi lewat `smoke.cjs` (79 pemeriksaan).
10. **Toolkit Vercel tidak tersedia** di sesi Composio yang dipakai ΓÇö deploy hanya lewat `git push origin main`; tidak bisa mengelola project/domain via API dari sesi ini.
11. **URL preview Vercel** (`praktikumsim-aufa-eyxwclkwe-praktikum-sim.vercel.app`) menampilkan halaman login Vercel karena *Deployment Protection* aktif. Ini normal, bukan bug. Gunakan URL produksi `rumahteman.vercel.app`.
12. Branch lokal `feat/*` sudah ter-merge ke `main` dan bisa dihapus; jangan dianggap pekerjaan yang belum selesai.

---

## 5. Langkah berikutnya (urutan yang disarankan)

1. Pemilik menjalankan `supabase/schema.sql`, `supabase/ical.sql`, dan `supabase/app.sql` di Supabase SQL Editor.
2. Pemilik membuat user Supabase Auth dengan email `aufanoorfalah@gmail.com` dan kata sandi yang ia tentukan sendiri; centang *Auto Confirm*.
3. Buka `login.html`, masuk, lalu pastikan badge Dashboard berubah menjadi **"Data: Supabase"** dan tombol **Sinkronkan sekarang** berhasil.
4. Aktifkan Realtime publication untuk tabel-tabel baru bila belum otomatis, lalu uji perubahan dari dua tab.
5. Baru setelah itu: perluas pemetaan tabel ke halaman modul lain, dan terakhir integrasi OTA/ARI, pembayaran, WhatsApp.

---

## 6. Cara verifikasi keadaan terkini (jalankan, jangan menebak)

```bash
cd web
node --test tests/          # 44 uji, harus lulus
node tools/check-ids.cjs    # id JS ada di markup
node tools/smoke.cjs        # 79 uji interaktif (butuh server :8000 + Edge)
cd ..
node tools/check-links.cjs  # tautan dokumen valid
git log --oneline -8        # lihat riwayat terakhir
git status --short          # harus bersih setelah push
```

`node tools/smoke.cjs` bisa dijalankan terhadap produksi dengan:
`SMOKE_BASE=https://rumahteman.vercel.app node tools/smoke.cjs`

---

## 7. Riwayat commit penting

| Commit | Isi |
|---|---|
| `05404fc` | Merge UI/UX, interaktivitas, dan store bersama (Orang 1ΓÇô2 + fondasi data) |
| `c7d3421` | Merge sinkronisasi 4 tabel, event iCal, konflik data, uji halaman (Orang 3ΓÇô4) |
| `b6dac19` | Merge profil properti & pemilik ke seluruh aplikasi |
| `467bbb2` | Merge autentikasi Supabase fail-closed + Finance Sankey (terakhir, sudah di-deploy) |

---

## 8. Aturan untuk AI berikutnya

- **Baca dokumen ini dulu**, lalu `AGENTS.md`, `web/AGENTS.md`, dan `web/README.md`.
- **Jangan** membuat ulang `store.js`, `crud-kit.js`, `auth.js`, `layout.js`, Sankey, atau sistem event ΓÇö semuanya sudah ada dan teruji.
- **Jangan** menaruh kata sandi, token, atau `service_role` di repo. Kunci publishable Supabase di `js/config.js` sudah benar.
- **Jangan** mengklaim integrasi aktif sebelum tabel/SQL/sesi Supabase benar-benar tersedia; ikuti aturan kejujuran status.
- Setiap fitur baru wajib memperbarui `web/README.md`, roadmap, dan dokumen ini, lalu menambah pemeriksaan ke `smoke.cjs`.
