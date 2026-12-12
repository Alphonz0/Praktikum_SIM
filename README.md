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

Setelah deploy, isi kunci Supabase publishable di [`web/js/config.js`](web/js/config.js) (lihat [`docs/produk/supabase-setup.md`](docs/produk/supabase-setup.md)). Tanpa Supabase, aplikasi tetap bisa dibuka dalam mode prototipe (data contoh di `localStorage`).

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
├── README.md                  # halaman ini
├── AGENTS.md                  # aturan kerja agent AI
├── project.json               # metadata aplikasi (stack, entrypoint, deploy)
├── netlify.toml               # publish = "web"
│
├── web/                       # ★ SATU folder aplikasi yang di-deploy
│   ├── index.html  login.html
│   ├── pages/                 # 19 halaman modul
│   ├── css/  js/              # token, shell, komponen, modul
│   └── tests/  tools/
│
├── supabase/                  # backend (deploy terpisah)
│   ├── schema.sql  ical.sql
│   └── functions/ical/index.ts
│
├── docs/                      # semua dokumen, tanpa folder nama orang
│   ├── README.md              # indeks dokumen
│   ├── kontribusi.md          # siapa mengerjakan bagian apa
│   ├── struktur.md            # konvensi repo
│   ├── analisis-kebutuhan-saas-homestay.md
│   ├── riset/                 # 7 dokumen riset
│   └── produk/                # 6 dokumen produk & teknis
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
| Integrasi API OTA (ARI penuh), pembayaran, WhatsApp | Belum — lihat [`docs/produk/integration-feasibility.md`](docs/produk/integration-feasibility.md) |

Rincian aplikasi: [`web/README.md`](web/README.md).

---

## 👥 Anggota & Kontribusi

| Nama | NIM | Kontribusi utama |
| :--- | :--- | :--- |
| Aufa Nur Falah | 12010224130027 | Aplikasi StaySync: arsitektur, 20 halaman UI, modul integrasi iCal, Supabase + Edge Function, uji otomatis |
| Holy Candlelin | 12010225140051 | Analisis kompetitor & matriks fitur SaaS channel manager |
| Hayfa Razi | 12010225140070 | Riset pasar homestay & strategi positioning |
| Herviza Nafis | 12010225140095 | Riset harga & ekosistem OTA, analisis kompetitor lanjutan |

Pemetaan dokumen per anggota: [`docs/kontribusi.md`](docs/kontribusi.md).

---

## 📚 Dokumen

- Indeks lengkap: [`docs/README.md`](docs/README.md)
- **Status terkini & handoff untuk agen AI:** [`docs/status-pengerjaan.md`](docs/status-pengerjaan.md)
- Panduan keamanan/autentikasi: [`docs/produk/authentication.md`](docs/produk/authentication.md)
- Rumusan masalah, monetisasi, alur As-Is vs To-Be: [`docs/analisis-kebutuhan-saas-homestay.md`](docs/analisis-kebutuhan-saas-homestay.md)
- Kebutuhan produk: [`docs/produk/product-requirements.md`](docs/produk/product-requirements.md)
- Riset teknis ARI / iCal / pooled inventory: [`docs/riset/riset-channel-manager-ota-dan-pooled-inventory.md`](docs/riset/riset-channel-manager-ota-dan-pooled-inventory.md)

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

Lalu buat Pull Request ke `main`. Aturan lengkap ada di [`AGENTS.md`](AGENTS.md) dan [`docs/struktur.md`](docs/struktur.md).
