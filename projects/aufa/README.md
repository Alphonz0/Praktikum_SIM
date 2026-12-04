# StaySync — Channel Manager & Direct Booking Engine

| Keterangan | Isi |
| :--- | :--- |
| **Anggota** | Aufa Nur Falah |
| **NIM** | 12010224130027 |
| **Fokus modul** | Channel Manager & Direct Booking Engine (Homestay RumahTeman) |
| **Status** | Prototipe berjalan — 19 halaman tampilan, modul **Integrasi iCal** berfungsi penuh |
| **Stack** | HTML/CSS/JS vanilla + Supabase, ES module, **tanpa build step** |

Prototipe channel manager untuk homestay kecil: satu dasbor untuk kalender, reservasi, kamar, saluran OTA, inbox, keuangan, dan langganan. Modul yang sudah berfungsi nyata (bukan sekadar tampilan) adalah **Integrasi iCal** — menarik dan membagikan kalender OTA tanpa menunggu akses API mitra resmi.

---

## Cara Menjalankan

Halaman memakai ES module, jadi harus lewat server lokal (bukan `file://`):

```bash
cd projects/aufa
py -m http.server 8000        # Windows
# atau: python3 -m http.server 8000
```

Lalu buka <http://localhost:8000/index.html>. Untuk mencoba iCal tanpa akun OTA: buka `pages/ical-sync.html` → klik **Isi contoh** → **Impor**.

**Supabase (opsional):** jalankan `supabase/schema.sql` lalu `supabase/ical.sql` di SQL Editor, kemudian isi `js/config.js` dengan `export const SUPABASE_URL` dan `SUPABASE_ANON_KEY`. Rincian: [docs/supabase-setup.md](docs/supabase-setup.md).

**Uji tanpa browser:**

```bash
node --test tests/            # 44 pemeriksaan parser, generator, penyimpanan, sinkronisasi
node tools/check-ids.cjs      # memastikan id yang dipakai JS ada di markup
```

---

## Peta Folder

| Path | Isi |
| :--- | :--- |
| `index.html`, `login.html` | Dashboard dan halaman masuk |
| `pages/` | 19 halaman modul (reservasi, kalender, kamar, saluran OTA, iCal, inbox, CRM, payment, finance, laporan, pengaturan, dll.) |
| `css/` | Token (`variables.css`), shell (`layout.css`), komponen, dan CSS per modul |
| `js/` | `layout.js` (sidebar/topbar), `rooms.js`, `ical.js`, `ical-store.js`, `ical-sync.js`, `ical-widgets.js`, Supabase client |
| `supabase/` | `schema.sql`, `ical.sql`, `functions/ical/` (Edge Function proxy + feed publik) |
| `tests/`, `tools/` | Uji otomatis dan skrip pemeriksa/pemasang komponen |
| `docs/` | Dokumen produk, arsitektur, desain, dan riset (lihat di bawah) |

---

## Dokumen

| Dokumen | Isi |
| :--- | :--- |
| [docs/product-requirements.md](docs/product-requirements.md) | Posisi produk, pengguna, prinsip, daftar modul |
| [docs/module-architecture.md](docs/module-architecture.md) | Arsitektur frontend/backend, adapter kanal, akses peran |
| [docs/design-system.md](docs/design-system.md) | Token, komponen, aturan tema gelap/terang |
| [docs/development-roadmap.md](docs/development-roadmap.md) | Peta jalan dan status tiap modul |
| [docs/integration-feasibility.md](docs/integration-feasibility.md) | Status kelayakan tiap integrasi (jujur soal yang belum diriset) |
| [docs/supabase-setup.md](docs/supabase-setup.md) | Langkah menghubungkan Supabase + Edge Function iCal |
| [docs/riset-channel-manager-ota-dan-pooled-inventory.md](docs/riset-channel-manager-ota-dan-pooled-inventory.md) | Riset teknis: ARI, iCal vs API, pooled inventory |

Riset kelompok ada di [`docs/analisis-kebutuhan-saas-homestay.md`](../../docs/analisis-kebutuhan-saas-homestay.md).

---

## Modul Integrasi iCal (ringkas)

| Arah | Yang terjadi | Berkas |
| :--- | :--- | :--- |
| **Import** | Tarik feed `.ics` OTA → blokir tanggal per tipe kamar | `js/ical.js`, `js/ical-store.js` |
| **Import manual** | Tempel isi `.ics` bila tautan diblokir CORS | `pages/ical-sync.html` |
| **Export** | Susun `.ics` dari blokir aktif untuk ditempel ke OTA | `buildExportIcs()` |
| **Proxy** | Edge Function menarik feed dari server + header CORS | `supabase/functions/ical/index.ts` |

`DTEND` bersifat **eksklusif** (4–6 Des = 2 malam), dan tanggal yang diblokir lebih dari satu kanal ditandai sebagai kemungkinan overbooking.

**Batas yang jujur:** iCal hanya membawa status tanggal (tanpa harga/stok/data tamu), pembaruannya mengikuti polling OTA (15 menit–beberapa jam), dan pengambilan langsung dari server OTA sungguhan belum diuji (butuh akun/listing aktif).

---

## Aturan Kerja

Baca [AGENTS.md](AGENTS.md) sebelum mengubah kode. Ringkasnya: hanya ubah file di dalam folder ini, taruh dokumen baru di `docs/`, jangan commit kredensial, dan perbarui README bila menambah fitur.
