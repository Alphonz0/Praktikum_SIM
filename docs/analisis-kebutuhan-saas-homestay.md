# Analisis Kebutuhan SaaS Channel Manager untuk Homestay RumahTeman

| Anggota | NIM |
| :--- | :--- |
| Aufa Nur Falah | 12010224130027 |
| Holy Candlelin | 12010225140051 |
| Hayfa Razi | 12010225140070 |
| Herviza Nafis | 12010225140095 |

Dokumen ini merangkum permasalahan operasional yang sering dialami oleh pengelola *homestay*, rekomendasi solusi berbasis *Software as a Service* (SaaS), model monetisasi yang sesuai untuk segmen UMKM/homestay, serta transformasi alur kerja dari sistem manual (*As-Is*) ke sistem terotomatisasi (*To-Be*).


## 1. Rumusan Masalah & Rekomendasi Solusi SaaS

Pengelola *homestay* umumnya memiliki keterbatasan sumber daya manusia (sering kali dikelola sendiri oleh pemilik atau tim kecil), namun dituntut untuk hadir di berbagai *Online Travel Agent* (OTA) seperti Airbnb, Traveloka, Tiket.com, Agoda, dan Booking.com.

| No | Kategori Masalah | Rumusan Masalah (Pain Points) | Dampak Bisnis | Rekomendasi Solusi SaaS | Fitur Utama yang Dibutuhkan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Manajemen Inventori & Ketersediaan** | Pemilik harus menutup/membuka ketersediaan kamar secara manual di setiap aplikasi OTA setiap kali ada tamu yang memesan atau membatalkan pesanan. | Terjadi *overbooking* (pemesanan ganda), pembatalan sepihak oleh homestay, terkena penalti dari OTA, dan reputasi/ulasan buruk. | **Real-Time Two-Way Sync (Channel Manager)** | Sinkronisasi kalender otomatis dua arah antar semua OTA dan pemesanan langsung (*walk-in*) dalam hitungan detik. |
| **2** | **Manajemen Harga (Pricing)** | Kesulitan mengubah harga secara serentak saat musim liburan (*high season*), akhir pekan, atau hari kerja (*low season*) di berbagai platform. | Kehilangan potensi margin keuntungan saat permintaan tinggi, atau kamar kosong karena harga tidak kompetitif saat *low season*. | **Centralized Rate & Dynamic Pricing** | Pengaturan harga terpusat dari satu dasbor, pengaturan aturan harga otomatis berdasarkan okupansi atau musim (*rule-based pricing*). |
| **3** | **Komunikasi & Administrasi Tamu** | Pemilik kewalahan membalas pesan masuk dari berbagai aplikasi OTA dan harus mengirimkan detail lokasi atau panduan *check-in* secara berulang via WhatsApp. | Respon lambat menurunkan peringkat homestay di algoritma OTA; kesalahan informasi *check-in* membuat tamu tidak nyaman. | **Unified Inbox & Automated Messaging** | Kotak masuk terpadu untuk semua OTA dan pesan otomatis (konfirmasi *booking*, pengingat *check-in*, dan permintaan ulasan). |
| **4** | **Ketergantungan pada Komisi OTA** | Sebagian besar tamu datang dari OTA dengan potongan komisi tinggi (15%–20%), sementara homestay tidak memiliki sistem pemesanan mandiri. | Margin keuntungan tergerus oleh biaya komisi platform pihak ketiga. | **Direct Booking Engine** | Pembuatan tautan/widget pemesanan langsung (*commission-free*) yang bisa dipasang di bio Instagram, Google Business Profile, atau WhatsApp. |
| **5** | **Pencatatan & Laporan Keuangan** | Data pemesanan, pembayaran DP, pelunasan, dan komisi OTA dicatat terpisah di buku tulis atau Excel manual. | Sulit mengetahui keuntungan bersih secara akurat, rawan selisih kas, dan memakan waktu saat rekapitulasi bulanan. | **Automated Reporting & PMS Lite** | Dasbor laporan okupansi, pendapatan kotor/bersih otomatis, dan pencatatan status pembayaran tamu (*Property Management System* sederhana). |

---

## 2. Strategi Monetisasi SaaS

Karena target pasar adalah pengelola *homestay* (yang umumnya memiliki 1 hingga 15 kamar dan sensitif terhadap biaya tetap yang besar), model monetisasi harus fleksibel dan terasa terjangkau dibandingkan komisi OTA.

### A. Tiered Subscription (Langganan Berjenjang Berdasarkan Jumlah Kamar)
* **Paket Starter (Gratis / Freemium):** Maksimal 1–2 kamar, sinkronisasi maksimal 2 OTA, dasbor dasar. *(Tujuan: Akuisisi pengguna dan validasi produk).*
* **Paket Basic (Rp 150.000 – Rp 250.000 / bulan):** Maksimal 5 kamar, sinkronisasi *unlimited* OTA, kalender terpusat, dan laporan dasar.
* **Paket Pro (Rp 350.000 – Rp 500.000 / bulan):** Maksimal 15 kamar, semua fitur Basic + *Direct Booking Engine*, *Automated WhatsApp Messaging*, dan *Dynamic Pricing*.
* **Paket Enterprise / Multi-Property (Custom):** Untuk pengelola yang memiliki banyak unit homestay di berbagai lokasi.

### B. Transaction Fee (Biaya Transaksi pada Direct Booking)
* Mengenakan biaya administrasi kecil (misalnya **1% – 2%** atau flat **Rp 2.500/transaksi**) khusus untuk pemesanan yang masuk melalui *Direct Booking Engine* yang menggunakan *payment gateway* terintegrasi (QRIS, Virtual Account). Angka ini jauh lebih menarik bagi pemilik dibandingkan komisi OTA sebesar 15%–20%.

### C. Add-Ons (Fitur Tambahan Berbayar)
* **WhatsApp Official API Blast:** Paket kuota pesan otomatis WhatsApp untuk pengiriman *invoice* digital dan kode *smart lock*.
* **Integrasi Smart Lock (IoT):** Sinkronisasi pembuatan PIN pintu otomatis yang hanya aktif selama durasi menginap tamu.

---

## 3. Alur Bisnis: As-Is vs. To-Be

### A. Alur Bisnis As-Is (Kondisi Saat Ini - Manual)
Pada kondisi ini, pengelola bekerja secara reaktif dan melakukan banyak pekerjaan berulang (*repetitive tasks*).

```text
[Tamu Memesan di OTA A]
          │
          ▼
[Pemilik Menerima Notifikasi Email/Aplikasi OTA A]
          │
          ▼
[Pemilik Membuka Aplikasi OTA B, C, dan D Secara Manual] ──► (Risiko: Telat update -> OVERBOOKING)
          │
          ▼
[Menutup Ketersediaan Kamar Satu per Satu di Setiap OTA]
          │
          ▼
[Mencatat Data Tamu & Harga di Buku Tulis / Excel]
          │
          ▼
[Menghubungi Tamu via WhatsApp Secara Manual untuk Kirim Lokasi & Info Check-in]
          │
          ▼
[Rekapitulasi Keuangan & Hitung Komisi OTA Secara Manual di Akhir Bulan]
```

### B. Alur Bisnis To-Be (Setelah Memakai Sistem - Otomatis)

Pada kondisi ini, pemilik cukup menetapkan aturan sekali, lalu sistem yang bekerja. Titik kritisnya adalah pemotongan stok dan pembaruan kanal lain terjadi otomatis, sehingga tidak ada jendela waktu untuk overbooking.

```text
[Tamu Memesan di OTA A  atau  Website Langsung]
          │
          ▼
[Sistem Menerima Notifikasi Pesanan via API/Webhook]
          │
          ▼
[Stok Pool Utama Dikurangi Otomatis] ──► (Push ARI ke OTA B, C, D dalam hitungan detik)
          │
          ▼
[Data Tamu Tersimpan Otomatis + Status Pembayaran Terpisah dari Status Reservasi]
          │
          ▼
[Sistem Mengirim Pesan Otomatis (Invoice & Panduan Check-in) ke Tamu]
          │
          ▼
[Pemilik Hanya Memantau Okupansi & Performa Bisnis dari Satu Aplikasi]
```

**Yang berubah dari sisi pemilik:** tidak lagi membuka aplikasi OTA satu per satu, tidak lagi mencatat manual di buku/Excel, dan tidak lagi menghitung komisi OTA dengan tangan. Tugasnya bergeser dari operator menjadi pemantau.

> Catatan: versi iCal (lihat [`../projects/aufa/docs/riset-channel-manager-ota-dan-pooled-inventory.md`](../projects/aufa/docs/riset-channel-manager-ota-dan-pooled-inventory.md)) adalah **langkah antara** menuju To-Be: stok tersinkron, tetapi masih dengan jeda polling dan tanpa harga. ARI penuh baru tercapai lewat API kanal resmi.

