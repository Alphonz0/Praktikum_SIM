# StaySync — Aplikasi Web

Satu-satunya folder aplikasi yang di-deploy. Isinya seluruh antarmuka dan logika sisi klien: 20 halaman, komponen CSS, modul JavaScript, serta uji otomatis.

| Keterangan | Isi |
| :--- | :--- |
| **Jenis** | Situs statis (HTML/CSS/JS), ES module |
| **Build** | Tidak ada — tidak perlu `npm install` maupun bundler |
| **Publish directory** | `web` |
| **Backend opsional** | Supabase (lihat [`../supabase/`](../supabase/)) |

---

## Menjalankan Lokal

Halaman memakai ES module, jadi harus lewat server lokal (bukan `file://`):

```bash
# dari root repo
cd web
py -m http.server 8000         # Windows
# atau: python3 -m http.server 8000
```

Buka <http://localhost:8000/index.html>. Untuk mencoba modul iCal tanpa akun OTA: **Integrasi iCal** → **Isi contoh** → **Impor**.

> Alternatif: dari root repo jalankan `py -m http.server 8000 --directory web`.

---

## Pengujian

```bash
cd web
node --test tests/          # 44 pemeriksaan: parser iCal, generator, penyimpanan, sinkronisasi
node tools/check-ids.cjs    # memastikan id yang dipakai JS ada di markup

Uji interaktif (butuh server lokal di :8000 dan Microsoft Edge):

```bash
node tools/smoke.cjs        # 79 uji: 8 halaman x 4 lebar layar + alur login/CRUD/Sankey
```

Skrip ini memakai Chrome DevTools Protocol lewat WebSocket bawaan Node (tanpa `npm install`).

```

Keduanya berjalan tanpa dependensi eksternal (memakai test runner bawaan Node).

---

## Data & Sinkronisasi (store bersama)

Sejak versi ini, Dashboard, Reservasi, Kalender, Kamar, dan Saluran OTA memakai **satu sumber data** di [`js/store.js`](js/store.js):

| Mekanisme | Cara kerja |
| :--- | :--- |
| Mode lokal (default) | Data di `localStorage` dengan tanggal contoh yang **dinamis** (relatif terhadap hari ini). |
| CRUD lintas halaman | Setiap tambah/ubah/hapus memicu peristiwa `staysync:changed` — Dashboard langsung menghitung ulang KPI, grafik, dan kalender tanpa reload. Antar-tab ikut sinkron lewat peristiwa `storage`. |
| Supabase (opsional) | Bila pengguna masuk via `login.html` dan tabel [`../supabase/app.sql`](../supabase/app.sql) sudah dijalankan, reservasi ditarik/dorong otomatis. Status sumber data ditampilkan jujur sebagai badge "Data: Supabase" atau "Data: lokal (browser)" di Dashboard. |
| Identitas properti | Nama properti dan pemilik diatur di halaman **Pengaturan → Profil Properti**. Perubahan tersimpan dan langsung tampil di sidebar, topbar, menu akun, judul halaman, dan subtitle Dashboard tanpa reload. |
| Autentikasi | `login.html` memakai **Supabase Auth**; kata sandi tidak pernah disimpan di kode/browser. Tombol **Mode demo** tersedia untuk mencoba tanpa akun. Lihat [`../docs/2-desain/authentication.md`](../docs/2-desain/authentication.md). |
| Finance | Satu **diagram Sankey** (sumber → pendapatan kotor → komisi/biaya/laba); rincian tabel dapat dibuka lewat panel "Rincian". |
| Marketing | Campaign management, kode promo & diskon (terhubung ke form Reservasi), segmentasi pelanggan otomatis, serta analisis efektivitas campaign. |
| AI Assistant | Asisten operasional dengan konteks data aktual (`StaySyncAnalytics`), pembatasan peran, fallback analitik lokal, dan Edge Function `ai-assistant` (Gemini/OpenAI via server secret). |
| Business Insights | Dashboard BI dinamis dengan filter tanggal/periode/tipe kamar, 6 KPI, grafik harian/bulanan, perbandingan periode lalu, distribusi status, dan performa kanal. |
| Laporan | 7 jenis laporan terintegrasi (Reservasi, Pendapatan, Pembayaran, Kamar, Pelanggan, Performa Bisnis, Promosi) dengan total otomatis, ekspor Excel/CSV, dan cetak/PDF. |

Kamar contoh yang konsisten: 101–103 Standard, 201–202 Deluxe, 301 Family Suite.


---

## Peta Folder

| Path | Isi |
| :--- | :--- |
| `index.html` | Dashboard |
| `login.html` | Halaman masuk |
| `pages/` | 19 halaman modul: reservasi, kalender, kamar, saluran OTA, integrasi iCal, inbox, CRM, guest experience, payment, direct booking, housekeeping, tim, marketing, AI, insights, finance, laporan, pengaturan, langganan |
| `css/` | `variables.css` (token + tema gelap), `layout.css` (shell), `components.css`, dan CSS per modul |
| `js/` | `layout.js` (sidebar/topbar), `rooms.js`, `ical.js`, `ical-store.js`, `ical-sync.js`, `ical-widgets.js`, Supabase client |
| `tests/` | Uji modul iCal (`node --test`) |
| `tools/` | Pemeriksa id markup dan pemasang komponen iCal |

---

## Konfigurasi Supabase

Jalankan file SQL berikut **berurutan** di Supabase SQL Editor:

1. `../supabase/schema.sql` — tabel inti (properties, room_types, rooms + RLS)
2. `../supabase/ical.sql` — tabel integrasi iCal
3. `../supabase/app.sql` — tabel aplikasi (reservasi, availability_rules, channels, admin_profiles)
4. `../supabase/modules.sql` — kampanye, pembayaran, tamu (CRM)
5. `../supabase/migrations/0002_rooms_attributes.sql` — atribut per kamar + seed
6. `../supabase/migrations/0003_operations_compat.sql` — tabel operasional (staff, housekeeping, langganan)
7. `../supabase/migrations/0004_ical_text_ids.sql` — id iCal → text
8. `../supabase/migrations/0005_ops_text_ids.sql` — id operasional → text
9. `../supabase/migrations/0006_second_admin_seed.sql` — seed properti/kamar/reservasi contoh

Buat pengguna di Authentication (email dikonfirmasi), lalu isi `js/config.js`:

```js
export const SUPABASE_URL = 'https://<project>.supabase.co';
export const SUPABASE_ANON_KEY = '<kunci publishable>';
export const ICAL_PROXY_URL = '';   // opsional, lihat di bawah
```

Setelah login di `login.html`, Dashboard menampilkan badge **"Data: Supabase"** — seluruh
CRUD (kamar, reservasi, iCal feed, housekeeping, langganan) tersimpan ke database. Tanpa
login/modul Supabase, aplikasi tetap berjalan dalam mode prototipe (localStorage).

### Deployment database (yang sudah diterapkan di produksi)

Database aktif (`kfvekizmygcpkajaarmn`, via Vercel Marketplace, region sin1) sudah memuat
seluruh file di atas. Migrasi baru cukup diterapkan incremental di SQL Editor.

Bila feed OTA diblokir CORS, deploy Edge Function lalu isi `ICAL_PROXY_URL`:
`npx supabase functions deploy ical --no-verify-jwt --project-ref <ref>` (butuh `supabase login`)

Detail langkah dan catatan keamanan: [`../docs/2-desain/supabase-setup.md`](../docs/2-desain/supabase-setup.md).

**Penting:** jangan pernah menaruh kunci `service_role` di folder ini. Hanya kunci publishable yang boleh ada di sisi klien.

---

## Modul Integrasi iCal

| Arah | Yang terjadi | Berkas |
| :--- | :--- | :--- |
| **Import** | Tarik feed `.ics` OTA → blokir tanggal per tipe kamar | `js/ical.js`, `js/ical-store.js` |
| **Import manual** | Tempel isi `.ics` bila tautan diblokir CORS | `pages/ical-sync.html` |
| **Export** | Susun `.ics` dari blokir aktif untuk ditempel ke OTA | `buildExportIcs()` |
| **Proxy** | Edge Function menarik feed dari server + header CORS | [`../supabase/functions/ical/index.ts`](../supabase/functions/ical/index.ts) |

`DTEND` bersifat **eksklusif** (4–6 Des = 2 malam). Tanggal yang diblokir lebih dari satu kanal ditandai sebagai kemungkinan overbooking.

**Batas yang jujur:** iCal hanya membawa status tanggal (tanpa harga/stok/data tamu), pembaruannya mengikuti jadwal polling OTA (15 menit–beberapa jam), dan pengambilan langsung dari server OTA sungguhan belum diuji karena butuh akun/listing aktif.

---

## Dokumen Terkait

- [Kebutuhan produk](../docs/2-desain/product-requirements.md)
- [Arsitektur modul](../docs/2-desain/module-architecture.md)
- [Design system](../docs/2-desain/design-system.md)
- [Peta jalan](../docs/2-desain/development-roadmap.md)
- [Kelayakan integrasi](../docs/2-desain/integration-feasibility.md)
- [Riset teknis: ARI, iCal vs API, pooled inventory](../docs/1-analisis/riset/riset-channel-manager-ota-dan-pooled-inventory.md)
