# Praktikum_SIM
# StayPilot – SaaS AI Agent untuk Homestay & Hostel UMKM

Mitra: Rumah Teman Hostel & Homestay, Semarang · Tugas SIM (ERP, SCM, CRM) · Kelompok 2

## 0. Catatan sebelum membaca

- Semua masalah di bawah adalah **hipotesis** dari jenis usaha dan listing publik di platform pemesanan. Belum dari wawancara. Beri tanda setelah bertemu pemilik: terbukti, tidak terbukti, atau perlu digali.
- **SCM di penginapan** berarti pengadaan perlengkapan, linen, bahan sarapan, vendor laundry dan vendor perawatan, bukan pergudangan barang jualan. Jelaskan framing ini di laporan supaya tidak dianggap lemah.
- StayPilot adalah nama kerja. Ganti sesuai selera kelompok.

## 1. Profil singkat mitra (verifikasi saat wawancara)

- Rumah Teman Hostel & Homestay, Jl. Lemah Gempal 1 No.25, Bulustalan, Semarang Selatan.
- Dijual lewat banyak platform pemesanan online dan Instagram, dengan tipe hunian campuran (kamar hostel dengan kamar mandi bersama dan unit homestay).
- Jam check-in 14.00–22.00, check-out 12.00, ada jam tenang malam hari, parkir berbayar, dan sarapan.

## 2. 51 masalah spesifik yang bisa diselesaikan SaaS + AI Agent

Kolom ketiga menyebut apa yang dikerjakan AI Agent, bukan sekadar fitur dashboard. Singkatan: E = ERP, S = SCM, C = CRM.

### A. Reservasi & Channel (9)

| No | Masalah spesifik | Peran AI Agent | Modul |
| --- | --- | --- | --- |
| 1 | Double booking karena kalender tiap platform dan booking langsung diperbarui manual | Menyinkronkan ketersediaan lintas channel dan menutup kamar otomatis saat terjual | E |
| 2 | Booking dari WhatsApp/Instagram dicatat di buku atau chat, terpisah dari kalender | Membaca percakapan dan membuat booking di kalender pusat setelah konfirmasi staf | E, C |
| 3 | Komisi tiap platform berbeda, pemilik tidak tahu pendapatan bersih per channel | Menghitung net revenue per channel dan menyarankan mendorong booking langsung | E |
| 4 | Terlalu bergantung pada platform pemesanan, tidak ada halaman booking sendiri | Menyediakan halaman booking langsung dan agen chat yang memproses pemesanan | E, C |
| 5 | Tarif tidak diperbarui saat akhir pekan, libur, atau acara besar di Semarang | Merekomendasikan tarif harian dari okupansi, kalender libur, dan acara | E |
| 6 | Inventori campuran (per bed, per kamar privat, unit homestay) mudah bentrok | Mengatur alokasi dan menutup bed terkait saat kamar privat terjual | E |
| 7 | Pembatalan dan no-show tidak ditangani, kamar kosong terlambat dijual ulang | Mendeteksi pembatalan, membuka slot, dan menawarkan ke daftar tunggu | E, C |
| 8 | Permintaan perpanjang atau ubah tanggal butuh cek manual dan hitung selisih harga | Mengecek ketersediaan, menghitung selisih, dan menyiapkan konfirmasi | E |
| 9 | Booking rombongan (komunitas, keluarga) dinegosiasi manual lewat chat | Menyusun penawaran paket multi-kamar dan tagihan DP | E, C |

### B. Komunikasi Tamu (8)

| No | Masalah spesifik | Peran AI Agent | Modul |
| --- | --- | --- | --- |
| 10 | Pertanyaan berulang (jam check-in, parkir, sarapan, jarak ke stasiun) dijawab manual | Menjawab dari knowledge base penginapan | C |
| 11 | Chat di luar jam kerja tidak terbalas sehingga calon tamu pindah ke tempat lain | Membalas instan dan menandai chat yang perlu manusia | C |
| 12 | Tamu asing berbahasa Inggris dan bahasa lain sulit dilayani staf | Menerjemahkan dan membalas multibahasa | C |
| 13 | Chat tersebar di WhatsApp pribadi, Instagram, dan inbox platform | Mengumpulkan semuanya di satu inbox dengan ringkasan | C |
| 14 | Konfirmasi booking, instruksi kedatangan, dan pengingat dikirim manual | Mengirim pesan terjadwal sesuai status booking | C |
| 15 | Aturan rumah (jam tenang, tamu tambahan, larangan tertentu) tidak disampaikan konsisten sehingga memicu konflik | Mengirim aturan dan meminta persetujuan tamu sebelum kedatangan | C |
| 16 | Jam kedatangan tamu tidak diketahui sehingga penjaga menunggu atau tamu menunggu | Meminta estimasi tiba dan memberi tahu staf yang berjaga | C |
| 17 | Keluhan tamu (AC, air panas, kebisingan) via chat tercecer | Mengklasifikasi keluhan dan membuat tiket perawatan otomatis | C, E |

### C. Operasional Harian (10)

| No | Masalah spesifik | Peran AI Agent | Modul |
| --- | --- | --- | --- |
| 18 | Check-in memakai fotokopi KTP dan formulir kertas | Pre-check-in online dengan ekstraksi data dari foto identitas | E |
| 19 | Rekap tamu untuk pelaporan ke lingkungan sekitar (RT/RW) dibuat manual | Menyusun rekap tamu siap lapor | E |
| 20 | Jadwal pembersihan tidak sinkron dengan jam check-out dan booking berikutnya | Menyusun jadwal housekeeping otomatis dari booking | E |
| 21 | Status kamar (kotor, bersih, siap) dikabarkan lewat chat | Memperbarui papan status kamar real-time dari laporan staf | E |
| 22 | Pemeriksaan kamar setelah tamu pulang tidak terstandar sehingga kerusakan sulit dibuktikan | Memandu checklist foto dan membandingkan dengan kondisi sebelumnya | E |
| 23 | Barang tertinggal tidak tercatat | Mencatat barang, mencocokkan ke tamu, dan menghubungi tamu | C |
| 24 | Perawatan bersifat reaktif, AC atau kran baru diperbaiki setelah komplain | Menjadwalkan perawatan preventif dari riwayat tiket | E, S |
| 25 | Staf sedikit dan tugas bergantung pada pemilik | Membagi tugas harian dan mengirim pengingat | E |
| 26 | Pergantian shift tanpa serah terima tertulis | Membuat ringkasan serah terima otomatis | E |
| 27 | Pemakaian listrik dan air tidak dipantau per kamar | Mencatat meter berkala dan memberi peringatan jika melonjak | E |

### D. Keuangan & Harga (9)

| No | Masalah spesifik | Peran AI Agent | Modul |
| --- | --- | --- | --- |
| 28 | Pencairan dari platform pemesanan berbeda jadwal dan potongan, rekonsiliasi manual | Mencocokkan pencairan dengan booking dan menandai selisih | E |
| 29 | Pembayaran langsung (tunai, transfer, QRIS) tidak dicocokkan dengan booking | Membaca bukti transfer dan mencocokkannya ke booking | E |
| 30 | DP dan pelunasan rombongan tidak terpantau | Melacak status bayar dan menagih otomatis | E, C |
| 31 | Tidak ada laporan okupansi, tarif rata-rata, dan pendapatan per kamar tersedia | Membuat dashboard KPI dan ringkasan mingguan dalam bahasa biasa | E |
| 32 | Biaya operasional tidak dicatat per kategori sehingga laba bersih tidak jelas | Membaca foto struk dan mengkategorikan pengeluaran | E |
| 33 | Harga ditentukan perasaan, biaya per kamar-malam tidak diketahui | Menghitung biaya per kamar terisi dan batas harga minimum | E |
| 34 | Biaya tambahan (parkir, sarapan, extra bed, laundry) tidak selalu ditagih | Menambahkan biaya ke tagihan tamu otomatis | E |
| 35 | Deposit atau ganti rugi kerusakan tanpa bukti | Mengikat foto kerusakan ke tagihan tamu | E |
| 36 | Rekap omzet untuk kewajiban pajak (UMKM dan daerah) disusun mendadak | Menyusun rekap omzet bulanan. Verifikasi aturan setempat dengan ahli. | E |

### E. Pengadaan & Vendor – SCM (9)

| No | Masalah spesifik | Peran AI Agent | Modul |
| --- | --- | --- | --- |
| 37 | Perlengkapan (sabun, sampo, tisu, air mineral) habis mendadak | Memprediksi pemakaian dari okupansi dan membuat daftar belanja | S |
| 38 | Linen dan handuk tidak terhitung jumlah dan kondisinya | Mengelola stok linen dengan batas minimum (par level) | S |
| 39 | Laundry ke vendor luar tanpa pelacakan jumlah kirim dan terima | Melacak batch cucian dan menandai selisih | S |
| 40 | Belanja bahan sarapan tidak sesuai jumlah tamu | Menghitung kebutuhan bahan dari jumlah tamu menginap besok | S |
| 41 | Harga tidak dibandingkan antar toko atau pemasok | Membandingkan harga dari riwayat dan menyarankan tempat beli | S |
| 42 | Vendor perawatan hanya di kontak HP tanpa riwayat biaya dan kualitas | Membuat direktori vendor dengan riwayat dan penilaian | S |
| 43 | Barang kecil (kunci, remote, sprei) hilang atau rusak tanpa penggantian terjadwal | Mencatat aset dan mengingatkan penggantian | S |
| 44 | Pembelian tanpa bukti tercatat sehingga sulit diaudit | Mengubah foto struk menjadi catatan pembelian dan penerimaan | S, E |
| 45 | Aset besar (AC, kasur, lemari) tanpa jadwal servis dan garansi | Mengingatkan servis dan masa garansi | S, E |

### F. Pengalaman Tamu & Data – CRM (6)

| No | Masalah spesifik | Peran AI Agent | Modul |
| --- | --- | --- | --- |
| 46 | Tidak ada riwayat tamu sehingga tamu kembali diperlakukan seperti tamu baru | Membangun profil dan preferensi tamu dari percakapan dan booking | C |
| 47 | Tidak ada insentif tamu kembali atau referral | Menawarkan promo personal ke tamu yang pernah menginap | C |
| 48 | Ulasan di platform pemesanan tidak dipantau dan dibalas tidak konsisten | Membuat draf balasan dan merangkum tema keluhan | C |
| 49 | Tidak ada follow-up setelah menginap untuk meminta ulasan | Mengirim terima kasih dan permintaan ulasan di waktu yang tepat | C |
| 50 | Segmen tamu (backpacker asing, dinas, keluarga, mahasiswa) tidak diketahui sehingga promo salah sasaran | Mensegmentasi tamu dan menyarankan paket | C |
| 51 | Data identitas tamu rawan bocor jika disimpan di galeri HP atau chat (kepatuhan UU PDP No. 27/2022) | Menyimpan data terenkripsi dengan masa simpan dan penghapusan otomatis | C, E |

## 3. Konsep bisnis

### 3.1 Ringkasan

StayPilot adalah SaaS operasional untuk homestay, hostel, dan guest house kecil (5–20 kamar) di Indonesia. Bedanya dengan aplikasi manajemen penginapan biasa: **AI Agent mengerjakan tugasnya**, bukan hanya menampilkan data. Agent membalas tamu, mencegah double booking, membuat tiket perawatan, menyusun daftar belanja, dan merekap keuangan. Manusia hanya menyetujui keputusan penting.

### 3.2 Pelanggan dan masalah inti

- **Pelanggan awal:** pemilik homestay/hostel UMKM di Semarang, dimulai dari mitra pilot Rumah Teman, lalu Jawa Tengah.
- **Masalah inti:** pemilik merangkap resepsionis, admin, dan keuangan, sehingga kehilangan tamu karena balasan lambat, kena double booking, dan tidak tahu laba sebenarnya.
- **Mengapa belum selesai:** aplikasi manajemen penginapan global mahal, berbahasa Inggris, dan tidak menyentuh WhatsApp, kanal utama tamu lokal.

### 3.3 Proposisi nilai

- Satu sistem untuk tiga hal: kalender dan keuangan (ERP), perlengkapan dan vendor (SCM), tamu dan promosi (CRM).
- Bekerja lewat WhatsApp dan foto, dua hal yang sudah dipakai staf tiap hari.
- Hemat waktu admin dan mengurangi kehilangan booking, bukan menambah pekerjaan baru.

### 3.4 Model bisnis (hipotesis harga, uji lewat wawancara)

| Paket | Sasaran | Harga awal (hipotesis) | Isi |
| --- | --- | --- | --- |
| Starter | Hingga 5 kamar | Rp99.000–149.000 per bulan | Kalender, inbox, agent FAQ, laporan dasar |
| Growth | Hingga 15 kamar | Rp249.000–349.000 per bulan | Ditambah agent operasional, perlengkapan, tarif dinamis |
| Add-on | Semua paket | Berbasis pemakaian | Pesan WhatsApp, pembacaan identitas dan struk |

Tanpa komisi per booking, ini bisa jadi pembeda dibanding platform pemesanan. Tanyakan kesediaan membayar ke pemilik sebelum memakai angka ini di laporan.

### 3.5 Pembeda

- Dibangun untuk skala UMKM Indonesia: harga terjangkau, bahasa Indonesia, alur lewat WhatsApp.
- Agent yang bertindak dan meminta persetujuan, dengan jejak audit.
- Menjembatani booking langsung dan platform pemesanan di satu kalender.

### 3.6 Risiko dan mitigasi

- **Akses data platform pemesanan terbatas.** Mulai dari sinkronisasi kalender (iCal/ekspor kalender jika tersedia), lalu integrasi resmi setelah ada skala.
- **WhatsApp Business API butuh persetujuan dan biaya.** Prototype memakai simulator chat. Produksi menunggu akun resmi.
- **Agent salah menjawab.** Batasi ke knowledge base, wajib persetujuan manusia untuk perubahan harga, booking, dan uang.
- **Data identitas tamu sensitif.** Enkripsi, retensi terbatas, dan persetujuan sesuai UU PDP.
- **Adopsi rendah.** Antarmuka sederhana di HP, pelatihan singkat, dan hasil terlihat dalam seminggu.

## 4. Prototype produk

### 4.1 Cakupan MVP: 12 masalah inti

Karena anggota kelompok terbatas, kerjakan 12 masalah dari daftar 51. Sisanya masuk roadmap.

| No | Masalah | Agent | Modul |
| --- | --- | --- | --- |
| 1 | Double booking lintas channel | Reservasi | E |
| 5 | Tarif tidak diperbarui | Reservasi | E |
| 10 | Pertanyaan tamu berulang | Concierge | C |
| 13 | Chat tersebar | Concierge | C |
| 14 | Konfirmasi dan pengingat manual | Concierge | C |
| 17 | Keluhan tamu tercecer | Operasional | C, E |
| 20 | Jadwal housekeeping tidak sinkron | Operasional | E |
| 21 | Status kamar via chat | Operasional | E |
| 28 | Rekonsiliasi pencairan platform | Keuangan | E |
| 31 | Tidak ada laporan KPI | Keuangan | E |
| 37 | Perlengkapan habis mendadak | Operasional | S |
| 46 | Tidak ada riwayat tamu | Concierge | C |

### 4.2 Empat AI Agent

| Agent | Tugas | Alat yang dipakai | Persetujuan manusia |
| --- | --- | --- | --- |
| Reservasi | Sinkronisasi kalender, cegah double booking, usul tarif | Kalender, data booking | Perubahan tarif |
| Concierge | Balas tamu, kumpulkan data, buat profil | Knowledge base, profil tamu | Hal di luar FAQ |
| Operasional | Tiket perawatan, jadwal housekeeping, daftar belanja | Tiket, stok, jadwal | Pembelian dan pesanan vendor |
| Keuangan & Insight | Rekonsiliasi, KPI, ringkasan mingguan | Pembayaran, pengeluaran | Koreksi catatan uang |

### 4.3 Layar prototype

1. **Dashboard hari ini:** check-in/out, kamar yang perlu dibersihkan, tugas, dan notifikasi agent.
2. **Kalender kamar:** semua channel dalam satu tampilan dengan peringatan bentrok.
3. **Inbox tamu:** chat simulasi WhatsApp, balasan agent, dan tombol ambil alih.
4. **Papan housekeeping dan perawatan:** tiket otomatis dari chat dan status kamar.
5. **Perlengkapan:** stok, batas minimum, dan daftar belanja yang disarankan.
6. **Keuangan dan laporan:** pendapatan per channel, pengeluaran, dan KPI mingguan.

### 4.4 Alur demo = skenario uji integrasi di tracker

1. **Booking masuk:** kalender terisi, tamu masuk CRM, pesan konfirmasi terkirim.
2. **Tamu mengeluh AC:** agent membuat tiket, tugas muncul di papan perawatan, tamu mendapat balasan.
3. **Check-out:** status kamar menjadi kotor, jadwal pembersihan terbentuk, stok perlengkapan berkurang.
4. **Stok menipis:** agent menyusun daftar belanja untuk disetujui.
5. **Pembayaran masuk:** tercocokkan ke booking, laporan keuangan diperbarui.
6. **Pembatalan:** kamar terbuka kembali, daftar tunggu ditawari, catatan uang dikoreksi.

### 4.5 Arsitektur ringkas

- **Frontend:** web app responsif (mobile-first) berbahasa Indonesia.
- **Backend dan basis data:** layanan terkelola dengan database relasional, otentikasi, dan penyimpanan file.
- **AI Agent:** model bahasa dengan pemanggilan alat (tool use) ke fungsi aplikasi, plus log setiap tindakan.
- **Integrasi:** simulator WhatsApp dan sinkronisasi kalender untuk prototype.
- **Keamanan:** hak akses per peran, enkripsi data identitas, dan kunci API tidak disimpan di sisi klien.

### 4.6 Ukuran keberhasilan pilot

- Waktu balas chat pertama turun dari jam ke menit.
- Double booking nol selama masa uji.
- Waktu rekap harian turun dari puluhan menit ke beberapa menit.
- Perlengkapan habis mendadak turun.
- Pemilik tahu pendapatan bersih per channel tiap minggu.

Tangkap kondisi sebelum prototype dipakai (baseline) agar hasilnya bisa dibandingkan.

## 5. Pertanyaan wawancara untuk memvalidasi

1. Berapa persen booking datang dari platform pemesanan, WhatsApp, Instagram, dan walk-in?
2. Ceritakan kejadian double booking atau tamu hilang terakhir. Apa akibatnya?
3. Siapa yang membalas chat tamu di luar jam kerja, dan berapa lama biasanya?
4. Bagaimana kamu tahu stok sabun, handuk, dan bahan sarapan sudah menipis?
5. Bagaimana kamu menghitung untung bulan lalu, dan berapa lama mengerjakannya?
6. Berapa yang bersedia kamu bayar per bulan untuk sistem yang mengurangi masalah-masalah itu?
