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

Karena target pasar adalah pengelola *homestay* (yang umumnya memiliki 1 hingga 15 kamar dan sangat sensitif terhadap biaya tetap bulanan), StaySync memakai model **Lisensi Sekali Bayar Seumur Hidup** sebagai inti, ditambah **Pay-As-You-Go** hanya untuk fitur yang benar-benar menimbulkan biaya operasional berkelanjutan di sisi server.

### A. Lisensi Sekali Bayar Seumur Hidup (One-Time Payment)
* **Aktivasi Dasar — Rp 299.000 sekali bayar:** seluruh fitur inti selamanya, tanpa langganan: dashboard, reservasi, kamar, kalender, guest CRM, housekeeping, tim & RBAC, laporan, serta pembaruan aplikasi gratis.
* Tidak ada batas jumlah kamar, tidak ada biaya bulanan, tidak ada kewajiban apa pun setelah aktivasi. *(Tujuan: menghilangkan hambatan psikologis "tagihan tiap bulan" yang menjadi alasan utama pengelola kecil enggan memakai SaaS.)*
* Sesuai implementasi nyata di aplikasi (halaman **Langganan**): pembayaran QRIS sekali bayar → lisensi aktif permanen.

### B. Pay-As-You-Go (Bayar Sesuai Pemakaian)
Hanya berlaku untuk fitur yang **menimbulkan biaya nyata setiap kali dipakai** (biaya serverless, bandwidth, atau API pihak ketiga). Fitur inti **tidak** dikenakan biaya ini.

| Fitur Tambahan | Harga | Alasan biayanya |
| :--- | :--- | :--- |
| **Sinkronisasi iCal Otomatis** (proxy server menarik feed OTA tiap 6 jam) | Rp 5.000 / bulan per feed OTA | Biaya serverless function + bandwidth untuk polling berkala |
| **Notifikasi WhatsApp Official API** (invoice digital, kode pintu) | Rp 400 / pesan terkirim | Biaya per pesan dari penyedia WhatsApp Business API |
| **AI Assistant** (saran operasional & analitik) | Rp 500 / permintaan | Biaya token LLM pihak ketiga per permintaan |
| **Payment Gateway Direct Booking** | Fee provider diturunkan apa adanya (±0,7% + Rp 2.500/QRIS) | Biaya pemrosesan pembayaran pihak ketiga — StaySync tidak menambah margin |
| **Smart Lock IoT** (PIN pintu otomatis) | Rp 15.000 / bulan per perangkat | Koneksi & pemeliharaan perangkat IoT |

### C. Prinsip Harga
* **Tanpa kejutan**: pengguna lifetime bisa memakai aplikasi selamanya dengan Rp 0 bulanan.
* **PAYG opt-in**: fitur berbiaya hanya aktif jika pengguna mengaktifkannya sendiri.
* **Transparan**: harga PAYG ditampilkan sebelum dipakai dan hanya menutup biaya pihak ketiga + operasional server, jauh lebih murah daripada komisi OTA 15–20%.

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

> Catatan: versi iCal (lihat [`riset/riset-channel-manager-ota-dan-pooled-inventory.md`](riset/riset-channel-manager-ota-dan-pooled-inventory.md)) adalah **langkah antara** menuju To-Be: stok tersinkron, tetapi masih dengan jeda polling dan tanpa harga. ARI penuh baru tercapai lewat API kanal resmi.

