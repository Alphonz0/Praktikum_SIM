# Riset Teknis: Channel Manager, Integrasi OTA, dan Pooled Inventory

Dokumen ini merangkum konsep dasar sistem distribusi perhotelan/properti (*Channel Manager*), metode integrasinya, serta strategi pengelolaan inventaris untuk mencegah *overbooking*.

> Dipindahkan dari `README.md` agar README tetap ringkas. Ringkasan implementasi ada di [README project](../../README.md).

---

## 1. Cara Kerja Sinkronisasi Channel Manager (ARI)

**ARI** adalah singkatan dari **Availability** (Ketersediaan), **Rates** (Tarif/Harga), dan **Inventory** (Jumlah Kamar/Unit). Channel Manager bertindak sebagai jembatan dua arah (*two-way sync*) antara sistem internal properti (PMS - *Property Management System*) dan berbagai kanal distribusi online (OTA seperti Traveloka, Tiket.com, Booking.com, Airbnb).

### Alur Kerja Sinkronisasi:
1. **Push Update (PMS → Channel Manager → OTA):**
   * Staf properti mengubah harga (*Rates*), aturan menginap (*Restrictions* seperti *Min Stay*), atau menutup kamar (*Stop Sell*) di PMS.
   * Channel Manager menangkap perubahan ini dan langsung mendistribusikannya (*push*) ke seluruh OTA yang terhubung secara *real-time*.
2. **Pull/Webhook Reservation (OTA → Channel Manager → PMS):**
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

> Catatan implementasi: modul iCal pada prototipe ini memakai kolom kanan (batasan) sebagai dasar desain, sehingga panel peringatan overbooking ditampilkan secara eksplisit. Lihat [`../../web/pages/ical-sync.html`](../../../web/pages/ical-sync.html).

---

## 3. Konsep *Pooled Inventory* untuk Mencegah *Double Booking*

**Pooled Inventory** (Inventaris Terpusat) adalah metode pengelolaan di mana seluruh kanal distribusi (OTA, *Website* langsung, *Walk-in*) mengambil stok dari **satu kolam (sumber) inventaris yang sama**, bukan membagi-bagi alokasi kamar secara terpisah ke masing-masing OTA.

### Mengapa Tidak Menggunakan *Allocated Inventory*?
Pada sistem lama (*Allocated Inventory*), jika hotel memiliki 10 kamar, manajer membagi: 4 untuk Booking.com, 3 untuk Traveloka, dan 3 untuk Agoda. Kelemahannya: jika Booking.com penuh, kamar di Agoda tidak bisa terjual oleh Booking.com, dan risiko *human error* saat memindahkan alokasi sangat tinggi.

### Cara *Pooled Inventory* Mencegah *Double Booking*:
1. **Single Source of Truth:** Jika properti memiliki 5 unit *Deluxe Room*, maka angka `5` ditampilkan secara bersamaan di semua OTA (Traveloka = 5, Agoda = 5, Airbnb = 5).
2. **Pemotongan Otomatis Global:** Ketika 1 kamar terjual di Agoda, sistem langsung mengurangi *pool* utama menjadi `4`. Dalam hitungan detik, Channel Manager memperbarui tampilan stok di Traveloka dan Airbnb menjadi `4`.
3. **Auto Stop-Sell pada Unit Terakhir:** Ketika sisa kamar tinggal `1` dan terjual di salah satu kanal, Channel Manager secara otomatis mengirimkan perintah tutup penjualan (*Stop Sell* / stok `0`) ke seluruh kanal lain secara bersamaan, sehingga menutup celah terjadinya pemesanan ganda (*double booking*).
