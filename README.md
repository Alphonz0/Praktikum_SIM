# StaySync — Channel Manager & Direct Booking untuk Homestay

Proyek Praktikum Sistem Informasi Manajemen (SIM) berupa **aplikasi web siap deploy** untuk mengelola channel OTA homestay: kalender terpusat, reservasi, kamar, saluran OTA, integrasi iCal, hingga laporan.

Repositori ini **satu aplikasi**, bukan kumpulan folder per orang. Seluruh kode ada di [`web/`](web/), dokumen di [`docs/`](docs/), dan backend Supabase di [`supabase/`](supabase/).

---

## 🚀 Deploy

Aplikasi berupa situs statis tanpa build step. Publish directory: **`web`**.

| Platform | Cara |
| :--- | :--- |
| **Netlify** | Hubungkan repo — `netlify.toml` sudah mengatur `publish = "web"`. Tidak perlu setting lain. |
| **Vercel** | Import repo, set **Root Directory** = `web`, framework = *Other*. Build command kosong. |
| **Cloudflare Pages** | Build command kosong, **Build output directory** = `web`. |
| **GitHub Pages** | Aktifkan *Settings → Pages → Source: GitHub Actions*; workflow `.github/workflows/deploy-pages.yml` akan menerbitkan `web/`. |

Setelah deploy, isi kunci Supabase publishable di [`web/js/config.js`](web/js/config.js) (lihat [`docs/2-desain/supabase-setup.md`](docs/2-desain/supabase-setup.md)). Tanpa Supabase, aplikasi tetap bisa dibuka dalam mode prototipe (data contoh di `localStorage`).

---

## 💻 Menjalankan Lokal

```bash
py -m http.server 8000 --directory web      # Windows
# atau: python3 -m http.server 8000 --directory web
```

Buka <http://localhost:8000/index.html>.

Uji otomatis:

```bash
cd web
node --test tests/          # 44 pemeriksaan
node tools/check-ids.cjs    # validasi id markup
cd .. && node tools/check-links.cjs   # validasi tautan dokumen
```

---

## 📁 Peta Repositori

```text
Praktikum_SIM/
├── README.md                  # halaman ini — mulai dari sini
├── AGENTS.md                  # aturan kerja agent AI
├── project.json               # metadata aplikasi (stack, entrypoint, deploy)
├── netlify.toml               # publish = "web" (alternatif Netlify)
│
├── web/                       # ★ SATU folder aplikasi yang di-deploy
│   ├── index.html  login.html
│   ├── pages/                 # 19 halaman modul
│   ├── css/  js/              # token, shell, komponen, modul
│   ├── api/ical.js            # serverless function: proxy & feed iCal
│   └── tests/  tools/
│
├── supabase/                  # backend database & edge functions
│   ├── schema.sql  ical.sql  app.sql  modules.sql  operations.sql
│   ├── migrations/            # 0002–0009: evolusi skema + seed data
│   └── functions/             # ical (proxy/ekspor), ical-sync (cron)
│
├── docs/                      # ★ dokumentasi, tersusun sesuai urutan SDLC
│   ├── README.md              # indeks dokumen (mulai dari sini)
│   ├── 1-analisis/            # riset pasar & kompetitor, analisis kebutuhan
│   ├── 2-desain/              # kebutuhan produk, arsitektur, design system
│   ├── 3-implementasi/        # kontribusi anggota, konvensi repo
│   ├── 4-pengujian/           # panduan pengujian otomatis & manual
│   ├── 5-deployment/          # panduan deploy (Vercel/Netlify/Pages)
│   └── 6-pemeliharaan/        # status pengerjaan & peta jalan
│
├── AUDIT_REPORT.md            # audit awal repositori
├── IMPLEMENTATION_REPORT.md   # laporan implementasi akhir
├── PROGRESS.md                # status pengerjaan saat ini
├── HANDOFF.md                 # titik berhenti & instruksi lanjut (untuk AI)
├── CHANGELOG.md               # riwayat perubahan
│
├── tools/check-links.cjs      # pemeriksa tautan dokumen
└── .github/workflows/deploy-pages.yml
```

---

## ✨ Yang Sudah Berjalan

| Bagian | Status |
| :--- | :--- |
| 20 halaman antarmuka (dashboard + 19 modul) | Tampilan selesai, tema terang/gelap, responsif 375–1440px |
| **Supabase** | **Aktif**: skema lengkap 17 tabel + RLS, auth, sinkronisasi dua arah (store.js + adapter iCal/ops) — mode "Data: Supabase" saat login |
| **Integrasi iCal** | **Berfungsi**: import feed OTA, impor manual, ekspor `.ics`, deteksi konflik, widget di 3 halaman; feed tersimpan ke database saat login |
| **Modul operasional** | Housekeeping, tim/RBAC, langganan berjalan; tugas/log/order tersinkron ke Supabase saat login |
| Integrasi API OTA (ARI penuh), pembayaran, WhatsApp | Belum — lihat [`docs/2-desain/integration-feasibility.md`](docs/2-desain/integration-feasibility.md) |

Rincian aplikasi: [`web/README.md`](web/README.md).

---

## 👥 Anggota & Kontribusi

| Nama | NIM | Kontribusi utama |
| :--- | :--- | :--- |
| Aufa Nur Falah | 12010224130027 | Aplikasi StaySync: arsitektur, 20 halaman UI, modul integrasi iCal, Supabase + Edge Function, uji otomatis |
| Holy Candlelin | 12010225140051 | Analisis kompetitor & matriks fitur SaaS channel manager &  |
| Hayfa Razi | 12010225140070 | Riset pasar homestay & strategi positioning |
| Herviza Nafis | 12010225140095 | Riset harga & ekosistem OTA, analisis kompetitor lanjutan, page marketing, page ai assistant, page insight page laporan |

Pemetaan dokumen per anggota: [`docs/3-implementasi/kontribusi.md`](docs/3-implementasi/kontribusi.md).

---

## 📚 Dokumen

- Indeks lengkap: [`docs/README.md`](docs/README.md)
- **Status terkini & handoff untuk agen AI:** [`docs/6-pemeliharaan/status-pengerjaan.md`](docs/6-pemeliharaan/status-pengerjaan.md)
- Panduan keamanan/autentikasi: [`docs/2-desain/authentication.md`](docs/2-desain/authentication.md)
- Rumusan masalah, monetisasi, alur As-Is vs To-Be: [`docs/1-analisis/analisis-kebutuhan-saas-homestay.md`](docs/1-analisis/analisis-kebutuhan-saas-homestay.md)
- Kebutuhan produk: [`docs/2-desain/product-requirements.md`](docs/2-desain/product-requirements.md)
- Riset teknis ARI / iCal / pooled inventory: [`docs/1-analisis/riset/riset-channel-manager-ota-dan-pooled-inventory.md`](docs/1-analisis/riset/riset-channel-manager-ota-dan-pooled-inventory.md)

---

## 🔄 Alur Kerja Git

```bash
git clone https://github.com/Alphonz0/Praktikum_SIM.git
cd Praktikum_SIM
git checkout -b feat/<topik>
# ...kerjakan perubahan...
git status
git add web/ docs/
git commit -m "feat(<topik>): deskripsi singkat"
git push origin feat/<topik>
```

Lalu buat Pull Request ke `main`. Aturan lengkap ada di [`AGENTS.md`](AGENTS.md) dan [`docs/3-implementasi/struktur.md`](docs/3-implementasi/struktur.md).
