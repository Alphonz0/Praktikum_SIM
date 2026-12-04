# Workspace Proyek: Aufa

## Informasi Anggota
- **Nama:** Aufa Nur Falah
- **NIM:** 12010224130027
- **Fokus Fitur/Modul:** Channel Manager & Direct Booking Engine (Homestay RumahTeman)
- **Dokumen Riset:** [Lihat di research/analisis-kebutuhan-saas-homestay.md](../../research/analisis-kebutuhan-saas-homestay.md)

---

## Panduan Memulai (Getting Started)

Aplikasi ini HTML/CSS/JS tanpa build step. Karena memakai ES module, halaman harus dibuka lewat server lokal (bukan `file://`).

1. Jalankan server dari folder ini:
   - `python -m http.server 8000` (Windows bisa `py -m http.server 8000`), atau
   - `node --version` lalu `npx serve .` bila Node tersedia.
2. Buka `http://localhost:8000/login.html` lalu masuk, atau langsung `http://localhost:8000/index.html` untuk melihat prototipe tanpa Supabase.
3. Opsional, hubungkan Supabase:
   - Jalankan `supabase/schema.sql`, lalu `supabase/ical.sql`, di Supabase SQL Editor.
   - Isi `js/config.js` (Project URL dan kunci publishable).
   - Bila feed OTA diblokir CORS, deploy `supabase/functions/ical` lalu isi `ICAL_PROXY_URL` di `js/config.js`.
4. Uji modul iCal tanpa browser:
   - `node --test tests/` — 44 pemeriksaan parser, generator, penyimpanan, dan sinkronisasi.
   - `node tools/check-ids.cjs` — memastikan semua id yang dipakai JS ada di markup.

---

## Modul Integrasi iCal (tambahan terbaru)

Integrasi iCal memberi jalur integrasi OTA yang **bisa dipakai sekarang**, tanpa menunggu persetujuan API mitra resmi. Sifatnya terbatas dan jujur: hanya status tanggal.

**Halaman:** [`pages/ical-sync.html`](pages/ical-sync.html) — menu *Integrasi iCal* di sidebar.

| Arah | Yang terjadi | Berkas |
| :--- | :--- | :--- |
| **Import** | Tarik feed `.ics` dari Airbnb/Booking.com/Agoda, ubah setiap VEVENT menjadi blokir tanggal per tipe kamar. | `js/ical.js`, `js/ical-store.js` |
| **Import manual** | Tempel isi `.ics` bila tautan diblokir CORS. | `pages/ical-sync.html` |
| **Export** | Susun feed `.ics` dari blokir yang ada, lalu salin/unduh untuk ditempel ke kolom kalender eksternal OTA. | `buildExportIcs()` |
| **Proxy** | Edge Function menarik feed dari sisi server dan mengembalikannya dengan header CORS. | `supabase/functions/ical/index.ts` |

**Aturan tanggal yang dipakai:** sesuai RFC 5545, `DTEND` bersifat **eksklusif**. Pemesanan 4 Des sampai 6 Des memblokir malam 4 dan 5 Des (2 malam), sehingga `checkout` dan `checkin` pada hari yang sama tidak dianggap konflik.

**Deteksi overbooking:** `findConflicts()` menandai tanggal yang diblokir oleh lebih dari satu kanal, lalu halaman menampilkan panel peringatan.

**Batas yang perlu diketahui (jangan diklaim lebih):**
- iCal tidak membawa harga, jumlah stok, atau data tamu; hanya status tanggal.
- Pembaruan bergantung jadwal polling OTA, umumnya 15 menit sampai beberapa jam.
- Karena itu iCal **mengurangi** tetapi belum menghilangkan risiko double booking; API kanal resmi tetap diperlukan untuk ARI penuh.
- Blokir per tipe kamar, bukan per nomor kamar, karena feed OTA umumnya per listing.

**Berkas baru:**

| Berkas | Isi |
| :--- | :--- |
| `js/ical.js` | Parser/generator RFC 5545 murni: unfold, parse VEVENT, escape, fold 75 oktet, aritmetika tanggal, konflik. |
| `js/ical-store.js` | Model feed, penyimpanan (adapter localStorage/Supabase), `syncFeed`, `syncAll`, ekspor, ringkasan. |
| `js/ical-sync.js` | Controller halaman Integrasi iCal. |
| `js/ical-widgets.js` | Widget read-only untuk Dashboard, Saluran OTA, dan Kalender. |
| `css/ical.css` | Gaya khusus modul iCal. |
| `supabase/ical.sql` | Tabel `ical_feeds`, `ical_sync_log`, `ical_export_tokens` + RLS. |
| `supabase/functions/ical/index.ts` | Edge Function proxy + penyaji feed publik. |
| `tests/ical.test.mjs`, `tests/ical-store.test.mjs` | 44 uji otomatis. |

---

# Riset Teknis: Channel Manager, Integrasi OTA, dan Pooled Inventory


Dokumen ini merangkum konsep dasar sistem distribusi perhotelan/properti (*Channel Manager*), metode integrasinya, serta strategi pengelolaan inventaris untuk mencegah *overbooking*.

---

## 1. Cara Kerja Sinkronisasi Channel Manager (ARI)

**ARI** adalah singkatan dari **Availability** (Ketersediaan), **Rates** (Tarif/Harga), dan **Inventory** (Jumlah Kamar/Unit). Channel Manager bertindak sebagai jembatan dua arah (*two-way sync*) antara sistem internal properti (PMS - *Property Management System*) dan berbagai kanal distribusi online (OTA seperti Traveloka, Tiket.com, Booking.com, Airbnb).

### Alur Kerja Sinkronisasi:
1. **Push Update (PMS $\rightarrow$ Channel Manager $\rightarrow$ OTA):**
   * Staf properti mengubah harga (*Rates*), aturan menginap (*Restrictions* seperti *Min Stay*), atau menutup kamar (*Stop Sell*) di PMS.
   * Channel Manager menangkap perubahan ini dan langsung mendistribusikannya (*push*) ke seluruh OTA yang terhubung secara *real-time*.
2. **Pull/Webhook Reservation (OTA $\rightarrow$ Channel Manager $\rightarrow$ PMS):**
   * Tamu melakukan pemesanan di salah satu OTA (misalnya Airbnb).
   * OTA mengirimkan notifikasi pesanan (*reservation payload*) ke Channel Manager.
   * Channel Manager meneruskan data pesanan tersebut ke PMS, yang kemudian mengurangi stok kamar yang tersedia.
3. **Recalculation & Broadcast:**
   * Setelah stok berkurang di PMS, Channel Manager otomatis memicu kembali langkah pertama (*Push Update*) untuk memperbarui sisa ketersediaan kamar ke semua OTA lainnya agar data tetap sinkron.

---

## 2. Perbedaan Integrasi: iCal vs. API Aggregator

Dalam menghubungkan kalender properti ke OTA, terdapat dua metode utama yang memiliki perbedaan mendasar dalam kecepatan dan kelengkapan data.

| Aspek Perbandingan | Integrasi iCal (Internet Calendaring) | API Aggregator (XML / JSON REST API) |
| :--- | :--- | :--- |
| **Mekanisme Kerja** | Berbasis *polling* (menarik file `.ics` secara berkala oleh sistem OTA). | Berbasis *event-driven / real-time* (pertukaran data langsung antar server). |
| **Kecepatan Sinkronisasi** | **Lambat** (umumnya memakan waktu 15 menit hingga beberapa jam tergantung jadwal *refresh* OTA). | **Instan / Real-time** (hitungan detik setelah perubahan terjadi). |
| **Data yang Dikirim** | **Sangat Terbatas:** Hanya status tanggal (*Blocked* atau *Available*) dan catatan teks dasar. | **Sangat Lengkap (Full ARI):** Harga dinamis, jumlah stok kamar, detail tamu, promo, pajak, dan aturan *check-in/out*. |
| **Risiko Double Booking** | **Tinggi**, karena adanya jeda waktu (*latency*) saat pembaruan kalender. | **Sangat Rendah**, karena pemotongan stok terjadi seketika. |
| **Skala Penggunaan** | Cocok untuk properti kecil (1–3 unit villa/homestay) dengan trafik rendah. | Wajib untuk hotel, apartemen, atau manajemen properti dengan banyak unit dan kanal. |

---

## 3. Konsep *Pooled Inventory* untuk Mencegah *Double Booking*

**Pooled Inventory** (Inventaris Terpusat) adalah metode pengelolaan di mana seluruh kanal distribusi (OTA, *Website* langsung, *Walk-in*) mengambil stok dari **satu kolam (sumber) inventaris yang sama**, bukan membagi-bagi alokasi kamar secara terpisah ke masing-masing OTA.

### Mengapa Tidak Menggunakan *Allocated Inventory*?
Pada sistem lama (*Allocated Inventory*), jika hotel memiliki 10 kamar, manajer membagi: 4 untuk Booking.com, 3 untuk Traveloka, dan 3 untuk Agoda. Kelemahannya: jika Booking.com penuh, kamar di Agoda tidak bisa terjual oleh Booking.com, dan risiko *human error* saat memindahkan alokasi sangat tinggi.

### Cara *Pooled Inventory* Mencegah *Double Booking*:
1. **Single Source of Truth:** Jika properti memiliki 5 unit *Deluxe Room*, maka angka `5` ditampilkan secara bersamaan di semua OTA (Traveloka = 5, Agoda = 5, Airbnb = 5).
2. **Pemotongan Otomatis Global:** Ketika 1 kamar terjual di Agoda, sistem langsung mengurangi *pool* utama menjadi `4`. Dalam hitungan detik, Channel Manager memperbarui tampilan stok di Traveloka dan Airbnb menjadi `4`.
3. **Auto Stop-Sell pada Unit Terakhir:** Ketika sisa kamar tinggal `1` dan terjual di salah satu kanal, Channel Manager secara otomatis mengirimkan perintah tutup penjualan (*Stop Sell* / stok `0`) ke seluruh kanal lain secara bersamaan, sehingga menutup celah terjadinya pemesanan ganda (*double booking*).
