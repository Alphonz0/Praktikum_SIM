# Riset Pasar: Software Manajemen Homestay & Hotel Kecil di Indonesia

> **Tanggal riset:** 26 November 2026
> **Cakupan:** masalah nyata pengelola, target pasar, fitur unggulan, ketersediaan Bahasa Indonesia, dan kekurangan kompetitor untuk skala hotel kecil/homestay.
> **Bahasa dokumen:** Indonesia

**Legenda tingkat keyakinan**

| Tanda | Arti |
|---|---|
| ✅ | Bersumber dari dokumentasi resmi, berita, atau data pihak ketiga |
| ⚠️ | Klaim vendor atau blog vendor (cenderung bias promosi) |
| 🎓 | Studi kasus kecil (skripsi/jurnal pengabdian), tidak mewakili seluruh pasar |
| ❓ | Belum terverifikasi, perlu dicek ulang sebelum dijadikan keputusan |

---

## 1. Ringkasan Eksekutif

- Pengelola homestay dan hotel kecil di Indonesia masih banyak bergantung pada pencatatan manual dan WhatsApp. Ini menimbulkan masalah pada ketersediaan kamar, pembayaran, dan laporan keuangan.
- Pemain global (Cloudbeds, Little Hotelier, Hotelogix) kuat di fitur, tetapi dikeluhkan soal harga yang tidak transparan, biaya tambahan, dan dukungan yang lambat atau berbasis email.
- Sudah ada pemain lokal yang bergerak ke arah yang sama (Kiyo HQ, Frontdesko, GuestPro, HotelMu, KelolaPro), tetapi sebagian besar masih baru dan belum punya ulasan independen yang cukup.
- **Celah paling menjanjikan:** produk yang *WhatsApp-first*, ramah literasi digital rendah, berbasis QRIS, berharga datar dalam Rupiah, dan membantu kewajiban lokal seperti pelaporan tamu asing (APOA).

---

## 2. Masalah Nyata Homestay & Hotel Kecil

### 2.1 Pencatatan dan operasional manual

| # | Masalah | Bukti | Keyakinan |
|---|---|---|---|
| 1 | Data pemesanan, pelanggan, dan keuangan masih dicatat manual sehingga pembuatan laporan sulit | Studi kasus Trion Homestay menyebut pendataan pelanggan dan laporan masih manual ([Poliwangi](https://repository.poliwangi.ac.id/585/2/362055401201_Bab%20I.pdf)) | 🎓 |
| 2 | Pencatatan manual rawan data ganda, informasi hilang, dan layanan lambat | Studi usaha kos/penyewaan kamar ([Polije](https://sipora.polije.ac.id/42116/2/Bab%201%20Pendahuluan.pdf)). Ini kos, bukan homestay, tetapi polanya serupa | 🎓 |
| 3 | Pemilik harus selalu online di WhatsApp untuk menjawab pertanyaan yang itu-itu saja, dan bukti transfer dikirim manual lewat chat | Studi aplikasi pemesanan homestay ([UMJ](https://jurnal.umj.ac.id/index.php/just-it/article/download/24438/11277)) | 🎓 |
| 4 | Pengetahuan akuntansi terbatas sehingga pembukuan dan manajemen keuangan menjadi kendala | Pengabdian masyarakat pada homestay di DIY ([UTP](https://ejournal.utp.ac.id/index.php/ganesha/article/download/4927/520522994)) | 🎓 |

### 2.2 Ketersediaan kamar dan overbooking

| # | Masalah | Bukti | Keyakinan |
|---|---|---|---|
| 5 | Memperbarui stok kamar secara manual di banyak OTA memicu overbooking dan menyita waktu | [Little Hotelier (ID)](https://www.littlehotelier.com/id/blog/belajar-tentang-teknologi/overbooking/) | ⚠️ |
| 6 | Kalender website terpisah dari OTA menambah pekerjaan manual dan risiko overbooking | [Smart Order](https://www.smartorder.ai/resources/id/blog/direct-booking-website-ota-sync-id/) | ⚠️ |

### 2.3 Komisi OTA dan ketergantungan distribusi

| # | Masalah | Bukti | Keyakinan |
|---|---|---|---|
| 7 | Homestay memakai OTA (mis. Traveloka) untuk tamu baru, sedangkan tamu lama cenderung memesan lewat WhatsApp. Komisi OTA dirasakan besar | [UTP](https://ejournal.utp.ac.id/index.php/ganesha/article/download/4927/520522994) | 🎓 |
| 8 | Perkiraan komisi: Booking.com sekitar 15–18%, Agoda bisa sampai 25% tergantung program visibilitas | [Smart Order](https://www.smartorder.ai/resources/id/blog/ota-commission-vs-pms-cost-id/) | ⚠️ |
| 9 | Hotel di Asia Tenggara disebut menanggung biaya OTA tersembunyi hingga 28% di luar komisi utama | [Hospitality Net](https://www.hospitalitynet.org/opinion/4132278/the-real-cost-of-bookingcom-five-practical-steps-for-southeast-asian-hotels) | ⚠️ |

> Angka komisi di atas berasal dari blog vendor. Verifikasi dengan kontrak OTA yang sebenarnya sebelum dipakai di materi pemasaran.

### 2.4 Literasi digital

| # | Masalah | Bukti | Keyakinan |
|---|---|---|---|
| 10 | Literasi digital pengelola homestay desa wisata rendah, sehingga pelatihan aplikasi pemesanan dasar pun diperlukan (kasus Sawarna, 15 pengelola) | [Universitas Pahlawan](https://journal.universitaspahlawan.ac.id/index.php/cdj/article/download/39033/27378/145710) | 🎓 |
| 11 | Pengelola homestay belum memahami standar layanan wisatawan modern; pelatihan hospitality dan pemasaran digital dibutuhkan (kasus Sidomulyo, Jember) | [Bakrie OJS](https://ojs.bakrie.ac.id/index.php/IJSR/article/download/473/336/3039) | 🎓 |

### 2.5 Regulasi dan kepatuhan

| # | Masalah | Bukti | Keyakinan |
|---|---|---|---|
| 12 | Ditjen Imigrasi meminta pengelola penginapan (hotel, homestay, vila, dan sejenisnya) di Bali mendata WNA lewat aplikasi APOA. Operasi patroli dan sosialisasi digencarkan pada Juli–Agustus 2026 | [ANTARA, 28 Agu 2026](https://www.antaranews.com/berita/5715229/imigrasi-minta-pengelola-penginapan-data-wna-melalui-apoa) | ✅ |
| 13 | Homestay desa wisata disebut wajib memiliki sertifikasi (pondok wisata) | [BRIN Press, bab pengelolaan homestay Jatiluwih](https://penerbit.brin.go.id/press/catalog/download/612/1178/28857?inline=1) | 🎓 |

### 2.6 Lonjakan permintaan musiman

| # | Masalah | Bukti | Keyakinan |
|---|---|---|---|
| 14 | Menjelang Dieng Culture Festival 2026, panitia meminta pengelola homestay tidak menaikkan tarif berlebihan karena permintaan tinggi. Ini menunjukkan kebutuhan pengelolaan tarif dan kapasitas saat puncak | [ANTARA](https://www.antaranews.com/berita/5625237/panitia-dcf-xvi-minta-tarif-homestay-dieng-tetap-wajar) | ✅ |

---

## 3. Target Pasar

### 3.1 Segmentasi

| Prioritas | Segmen | Ciri | Kebutuhan utama |
|---|---|---|---|
| **Utama** | Homestay desa wisata (1–10 kamar), dikelola keluarga/kelompok | Literasi digital rendah, mengandalkan WhatsApp, sering musiman | Kalender sederhana, catat pembayaran, hindari bentrok jadwal, mudah dipakai lewat HP |
| **Utama** | Hotel kecil/melati, guesthouse, dan penginapan independen (10–30 kamar) | Sudah memakai 1–3 OTA, staf terbatas | Sinkronisasi OTA, laporan, harga terjangkau, dukungan dalam bahasa Indonesia |
| **Kedua** | Villa dan penginapan di area turis (Bali, Lombok, Yogyakarta, dll.) | Banyak tamu asing, kewajiban APOA, multi-bahasa | Pelaporan WNA, booking engine, pembayaran internasional |
| **Ketiga** | Kelompok/pengelola homestay terpadu (BUMDes, Pokdarwis, komunitas) | Banyak unit di bawah satu pengelola | Dashboard multi-properti, pelatihan, laporan terkonsolidasi |

### 3.2 Indikator ukuran pasar

| Indikator | Angka | Sumber | Keyakinan |
|---|---|---|---|
| Desa wisata terdaftar di JADESTA | 6.262 desa (2026), naik dari 6.148 (2025) | [Medcom](https://www.medcom.id/gaya/wisata/eN445JyN-ini-program-kemenpar-yang-berkontribusi-pada-ekonomi-pariwisata) | ✅ |
| Desa wisata terdaftar (update Okt 2026) | Lebih dari 6.300 | [ANTARA](https://www.antaranews.com/berita/5799437/kemenpar-dan-bpom-tingkatkan-keamanan-pangan-di-desa-wisata) | ✅ |
| Target wisman | 16–17,6 juta (2026); 17,6–19,1 juta (2027) | [Medcom](https://www.medcom.id/gaya/wisata/Dkq10j4k-kemenpar-bidik-19-1-juta-wisman-pada-2027-pariwisata-berkualitas-jadi-fokus) | ✅ |
| Prioritas program Kemenpar 2026 | Desa wisata dan digitalisasi termasuk program unggulan | [Kompas TV](https://www.kompas.tv/lifestyle/645361/menpar-ungkap-5-program-unggulan-kemenpar-2026-fokus-kualitas-dan-digitalisasi) | ✅ |
| Penggerak tren | Milenial dan Gen Z (digital-native) mendorong tren wisata 2026 | [Metro TV](https://www.metrotvnews.com/read/bD2Cwy8g-catat-ini-6-tren-wisata-indonesia-di-2026) | ✅ |

> ❓ **Belum ditemukan:** jumlah total homestay/penginapan kecil di Indonesia yang tervalidasi. Angka 6.262 adalah *desa wisata*, bukan jumlah homestay. Disarankan mencari data BPS atau Kemenpar untuk jumlah usaha akomodasi per klasifikasi sebelum menyusun TAM/SAM/SOM.

### 3.3 Perilaku pemesanan (konteks)

- Traveloka dan tiket.com disebut sebagai saluran utama untuk wisatawan domestik. Satu blog vendor menyebut tiket.com memegang sekitar 21% pangsa OTA Indonesia ⚠️ ([Smart Order](https://www.smartorder.ai/resources/id/blog/what-is-tiket-com-hotelier-guide-id/)).
- Skripsi yang mengutip survei 2023 menempatkan Traveloka, tiket.com, Agoda, Booking.com, dan Pegipegi sebagai OTA terpopuler 🎓 ([Pelita Bangsa](https://repository.pelitabangsa.ac.id/1568/2/BAB%20I.pdf)). Angka persentasenya berasal dari sumber sekunder, jadi jangan dikutip tanpa mengecek survei aslinya.
- Implikasi: **integrasi Traveloka dan tiket.com lebih penting di Indonesia** daripada di pasar lain.

---

## 4. Rekomendasi Fitur Unggulan

Pemetaan fitur ke masalah di bagian 2. Kolom "Prioritas" adalah rekomendasi berdasarkan riset ini, bukan hasil uji pengguna.

### 4.1 MVP (rilis awal)

| Fitur | Masalah yang diselesaikan | Catatan |
|---|---|---|
| **Kalender kamar tunggal** (tampilan HP lebih dulu) | #1, #2, #5 | Hindari bentrok jadwal; mudah dipakai pemilik non-teknis |
| **Halaman booking langsung yang bisa dibagikan via WhatsApp/Instagram** | #3, #7, #8 | Mengurangi ketergantungan komisi OTA |
| **WhatsApp-first:** template balasan otomatis, konfirmasi booking, pengingat | #3 | Tamu lama sudah memesan lewat WhatsApp (#7) |
| **Pembayaran QRIS dan transfer dengan pencocokan otomatis** | #3 | Menghapus alur kirim bukti transfer manual |
| **Sinkronisasi kalender (iCal) dengan OTA** | #5, #6 | Jalur ringan sebelum integrasi API penuh |
| **Pencatatan keuangan sederhana** (pemasukan, DP, pelunasan, laporan bulanan) | #1, #4 | Dalam bahasa awam, bukan istilah akuntansi |
| **Antarmuka dan dukungan sepenuhnya Bahasa Indonesia** | #10, #11 | Termasuk panduan video pendek dan dukungan lewat WhatsApp |

### 4.2 Tahap berikutnya

| Fitur | Masalah | Catatan |
|---|---|---|
| **Bantuan pelaporan tamu asing (APOA):** penyimpanan data paspor/identitas dan ekspor yang memudahkan input | #12 | ❓ Cek apakah APOA menyediakan API resmi; jika tidak, mulai dari ekspor terstruktur |
| **Integrasi API Traveloka dan tiket.com** | #5–#8 | Pada Cloudbeds, aktivasi Traveloka melalui koordinator Traveloka dan perlu menyamakan tipe kamar di kedua sisi ([Cloudbeds Help](https://myfrontdesk.cloudbeds.com/hc/en-us/articles/360011826673-Connect-Traveloka-to-Cloudbeds-PMS)). Perlu rencana kemitraan |
| **Aturan tarif musiman/event** (mis. paket festival) | #14 | Bukan dynamic pricing penuh; cukup aturan manual yang mudah |
| **Dasbor penghematan komisi** (OTA vs langsung) | #7–#9 | Alat bukti nilai untuk pemilik |
| **Housekeeping sederhana dan tugas harian** | Operasional | Ulasan Little Hotelier menyebut kebutuhan modul ini pada properti sangat kecil ([Capterra](https://www.capterra.ae/reviews/144307/little-hotelier)) |
| **Mode hemat data/offline** | Konektivitas desa | ❓ Hipotesis; validasi dengan pengguna di lokasi nyata |
| **Dashboard multi-properti untuk kelompok/BUMDes** | Segmen ketiga | |

---

## 5. Ketersediaan Bahasa Indonesia

| Produk | Bahasa Indonesia | Detail | Keyakinan |
|---|---|---|---|
| **Kiyo HQ** | Ya (UI Indonesia dan Inggris) | Dukungan via WhatsApp, harga dalam Rupiah ([Capterra](https://www.capterra.co.za/software/1326191/Kiyo-HQ)) | ⚠️ (deskripsi vendor) |
| **Frontdesko** | Ya (UI dwibahasa menurut vendor) | Klaim integrasi Traveloka/tiket.com dan WhatsApp ([situs vendor](https://fd-website.pages.dev/hotel-management-software-indonesia)) | ⚠️ ❓ |
| **Cloudbeds** | Sebagian | Booking engine mendukung Bahasa Indonesia, dan terjemahan otomatis pesan tamu mencakup Indonesia. Namun pusat bantuan resmi hanya menawarkan Inggris, Jerman, Spanyol, Prancis, Portugis-Brasil, Thai, dan Turki ([booking engine](https://myfrontdesk.cloudbeds.com/hc/en-us/articles/53446622607899-Cloudbeds-Booking-Engine-supported-languages), [auto-translation](https://myfrontdesk.cloudbeds.com/hc//articles/15674447696411)). Ulasan mengeluhkan dukungan berbasis email ([Capterra](https://www.capterra.com/p/158839/Cloudbeds/reviews/?page=2%5C)) | ✅ |
| **Little Hotelier** | Situs pemasaran dan blog tersedia dalam Bahasa Indonesia, dengan testimoni properti Indonesia ([situs ID](https://www.littlehotelier.com/id/sistem-manajemen-properti/)) | ❓ Belum terverifikasi apakah **antarmuka PMS-nya** juga berbahasa Indonesia | ✅ untuk situs; ❓ untuk produk |
| **Hotelogix** | Halaman Indonesia tersedia ([situs ID](https://www.hotelogix.com/id)) | ❓ Belum terverifikasi untuk UI produk | ❓ |
| **GuestPro (guestpro.id)** | Produk lokal | ❓ Detail bahasa dan fitur belum terverifikasi | ❓ |
| **HotelMu, KelolaPro** | Produk lokal | Disebut dalam artikel [Mekari Jurnal](https://www.jurnal.id/id/aplikasi-manajemen-hotel); ❓ detail belum terverifikasi | ❓ |

**Catatan:** "Ada situs berbahasa Indonesia" tidak sama dengan "aplikasi, pusat bantuan, dan dukungan pelanggan berbahasa Indonesia". Untuk pengelola homestay, ketiganya berpengaruh pada tingkat adopsi.

---

## 6. Kompetitor dan Kekurangannya untuk Skala Hotel Kecil

### 6.1 Perbandingan ringkas

| Produk | Harga (publik) | Kekuatan | Kekurangan untuk hotel/homestay kecil |
|---|---|---|---|
| **Cloudbeds** | Harga lewat penawaran (Capterra: hubungi vendor). Rating 4,3 dari sekitar 358 ulasan | All-in-one (PMS, channel manager, booking engine), 98% reviewer dari bisnis kecil, integrasi DOKU untuk pembayaran Indonesia | Harga dinilai tidak transparan; biaya tambahan; dukungan email lambat (lihat 6.2) |
| **Little Hotelier** (SiteMinder) | Mulai $29/bulan (Basic) + 1% biaya booking; paket Pro $109/bulan menurut GetApp | Dibuat khusus properti kecil; 450+ channel; antarmuka sederhana | Keterbatasan proses booking, kenaikan harga, tidak ada multi-mata uang, fitur kaku (lihat 6.2) |
| **Hotelogix** | ❓ Tidak ditemukan harga publik | PMS, channel manager, dan booking engine native; halaman dan blog khusus Indonesia | ❓ Belum ada data ulasan yang saya verifikasi; klaim kenaikan pendapatan 8–10% adalah klaim vendor |
| **Kiyo HQ** | Mulai Rp40.000/kamar/bulan (Starter); hotel 10 kamar disebut Rp550.000/bulan di Starter | Dibuat di Bali; 75+ channel termasuk Traveloka dan tiket.com; QRIS, VA, e-wallet; Bahasa Indonesia; dukungan WhatsApp | Lihat 6.3 |
| **Frontdesko** | Gratis hingga 5 kamar; sekitar Rp660.000/bulan untuk 10–30 kamar (klaim vendor) | Integrasi Traveloka/tiket.com dan Bahasa Indonesia (klaim vendor) | ❓ Klaim belum terverifikasi independen |
| **eZee, RMS, AxisRooms** | ❓ Tidak diteliti mendalam | Muncul sebagai pemain di Indonesia pada beberapa artikel vendor | ❓ |
| **Mekari Jurnal** | Subscription akuntansi | Akuntansi lokal | Bukan PMS hotel; artikelnya sendiri menyebut ia bukan aplikasi hotel khusus |

### 6.2 Detail kekurangan pemain global

**Cloudbeds**
- Pada ulasan Capterra, topik harga memiliki 56% ulasan negatif dari 82 ulasan yang membahasnya (harga membingungkan, biaya tak terduga, taktik penjualan agresif). Topik dukungan email: 80% negatif dari 25 ulasan ([Capterra](https://www.capterra.com/p/158839/Cloudbeds/reviews/?page=2%5C)).
- Seorang manajer hotel kecil menulis bahwa biaya langganan, add-on, dan pemrosesan pembayaran menjadi pengeluaran bulanan yang signifikan ([Capterra](https://www.capterra.com/p/158839/Cloudbeds/reviews)).
- Ulasan lama menyebut sistem ini terasa mahal untuk hotel kecil dibanding alternatif, walau bekerja lebih baik ([Capterra hal. 14](https://www.capterra.com/p/158839/Cloudbeds/reviews/?page=14)).
- Penghubungan Traveloka butuh aktivasi dari koordinator Traveloka dan kesesuaian tipe kamar di dua sistem ([Cloudbeds Help](https://myfrontdesk.cloudbeds.com/hc/en-us/articles/360011826673-Connect-Traveloka-to-Cloudbeds-PMS)). Ini hambatan bagi pemilik non-teknis.
- Pusat bantuan tidak tersedia dalam Bahasa Indonesia (lihat bagian 5).
- Ringkasan GetApp: sebagian pengguna menilai fitur penting terkunci di paket mahal dan ada biaya tersembunyi ([GetApp](https://www.getapp.com/hospitality-travel-software/a/cloudbeds/reviews/)).

**Little Hotelier**
- Topik "keterbatasan proses booking": 50% ulasan negatif dari 54 ulasan ([Capterra](https://www.capterra.com/p/144307/Little-Hotelier/)).
- Pengguna menyebut kenaikan harga, tidak ada dukungan multi-mata uang, dan biaya tambahan di wilayah tertentu ([GetApp](https://www.getapp.com/all-software/a/little-hotelier/)).
- Keluhan lain: dukungan lambat, gangguan teknis, fitur terbatas atau kaku, kesulitan integrasi, dan tidak ada peringatan proaktif ([Capterra pricing](https://www.capterra.com/p/144307/Little-Hotelier/pricing/)).
- Ada pengguna lama yang mengeluh tampilan booking engine untuk tamu berubah tiba-tiba ([Capterra AU](https://www.capterra.com.au/reviews/144307/little-hotelier)).
- Beberapa pemilik properti sangat kecil menginginkan modul housekeeping ([Capterra AE](https://www.capterra.ae/reviews/144307/little-hotelier)).
- Harga mulai $29 bukan angka akhir: ada biaya booking 1% dan paket yang lebih tinggi untuk fitur channel manager dan booking engine.

### 6.3 Detail pemain lokal: Kiyo HQ

Karena ini kompetitor lokal paling mirip dengan peluang yang diusulkan, pantau dengan cermat.

**Kekuatan (menurut deskripsi vendor di [Capterra](https://www.capterra.co.za/software/1326191/Kiyo-HQ))**
- Dibuat untuk hotel independen, villa, guesthouse, dan hostel di Indonesia
- Integrasi 75+ channel, booking engine dengan QRIS dan virtual account
- Dukungan WhatsApp, setup gratis, garansi uang kembali 14 hari

**Celah yang saya amati**
- Halaman Capterra menunjukkan **0 ulasan pengguna**, jadi kinerja nyata belum terbukti secara independen.
- Fitur seperti pesan tamu, ulasan, dan asisten AI hanya di paket Pro ke atas.
- Biaya pemrosesan pembayaran terpisah.
- Angka harga di halaman tersebut **tidak konsisten secara aritmetika**: Rp40.000 × 10 kamar = Rp400.000, tetapi halaman menyebut Rp550.000 untuk hotel 10 kamar di Starter. Kemungkinan ada biaya minimum atau komponen lain. ❓ Cek kalkulator harga resmi.
- Positioning menyasar hotel, villa, dan hostel. **Homestay keluarga di desa wisata tidak disebut secara eksplisit.**

### 6.4 Pola kekurangan lintas kompetitor (sintesis)

| Pola | Dasar |
|---|---|
| Harga tidak transparan, bertingkat, atau berbasis penawaran | Ulasan Cloudbeds; pemain global memakai harga berbasis penawaran ([Smart Order](https://www.smartorder.ai/resources/id/blog/hotel-channel-manager-software-comparison-2026-features-pricing-id/)) |
| Biaya tambahan (add-on, pemrosesan pembayaran, biaya booking) | Ulasan Cloudbeds dan Little Hotelier |
| Dukungan lambat atau berbasis email, bukan WhatsApp | Ulasan Cloudbeds; Little Hotelier |
| Pusat bantuan dan onboarding belum penuh berbahasa Indonesia | Cloudbeds (bagian 5) |
| Aktivasi integrasi OTA lokal rumit bagi non-teknis | Dokumentasi Traveloka di Cloudbeds |
| Dirancang untuk hotel, bukan homestay keluarga di desa | Hipotesis berdasarkan positioning produk (❓ perlu validasi wawancara) |
| Dukungan pelaporan tamu asing (APOA) | ❓ **Tidak ditemukan** pada riset ini untuk pemain mana pun. Bisa jadi celah, tetapi perlu verifikasi langsung ke vendor |

---

## 7. Peluang Positioning

1. **"Alat bantu homestay lewat WhatsApp"**, bukan "PMS hotel". Mulai dari alur yang sudah dipakai pengelola (chat, transfer, kalender).
2. **Harga datar per properti dalam Rupiah**, tanpa komisi booking dan tanpa add-on tersembunyi. Cantumkan semua biaya di halaman publik.
3. **Onboarding dalam bahasa awam**, dengan video pendek dan pendampingan lewat WhatsApp. Cocok dengan temuan literasi digital rendah (#10, #11).
4. **Kepatuhan lokal:** pencatatan tamu asing/APOA, dukungan pembukuan sederhana, dan dukungan program desa wisata.
5. **Jalur kemitraan:** Pokdarwis, BUMDes, dinas pariwisata daerah, dan program digitalisasi Kemenpar.

---

## 8. Keterbatasan Riset & Langkah Verifikasi

**Keterbatasan**
- Banyak bukti masalah berasal dari skripsi dan jurnal pengabdian dengan sampel kecil (🎓). Ini menunjukkan pola, bukan statistik nasional.
- Angka komisi OTA dan pangsa pasar berasal dari blog vendor atau sumber sekunder (⚠️).
- Deskripsi Kiyo HQ dan Frontdesko berasal dari vendor, tanpa verifikasi independen.
- Ulasan Capterra/GetApp dominan dari pengguna di luar Indonesia, sehingga belum tentu mewakili pengalaman hotel kecil Indonesia.
- Fitur dan harga kompetitor bisa berubah; cek ulang sebelum dipublikasikan.

**Yang sebaiknya diverifikasi berikutnya**
- [ ] Jumlah homestay/akomodasi kecil di Indonesia (BPS/Kemenpar) untuk menghitung ukuran pasar
- [ ] Apakah UI produk Little Hotelier dan Hotelogix tersedia dalam Bahasa Indonesia
- [ ] Detail GuestPro, HotelMu, KelolaPro (harga, fitur, bahasa)
- [ ] Ketersediaan API/ekspor APOA dan apakah ada kompetitor yang sudah terintegrasi
- [ ] Syarat kemitraan API Traveloka dan tiket.com untuk pihak ketiga
- [ ] Wawancara 10–15 pengelola homestay/hotel kecil (desa wisata dan kota) untuk memvalidasi prioritas fitur dan kesediaan membayar
- [ ] Harga sebenarnya Kiyo HQ lewat kalkulator resmi

---

## 9. Daftar Sumber

**Masalah & konteks pasar**
- [ANTARA: Imigrasi minta pengelola penginapan data WNA melalui APOA (28 Agu 2026)](https://www.antaranews.com/berita/5715229/imigrasi-minta-pengelola-penginapan-data-wna-melalui-apoa)
- [ANTARA: Panitia DCF XVI minta tarif homestay Dieng tetap wajar](https://www.antaranews.com/berita/5625237/panitia-dcf-xvi-minta-tarif-homestay-dieng-tetap-wajar)
- [Medcom: Program Kemenpar (desa wisata JADESTA)](https://www.medcom.id/gaya/wisata/eN445JyN-ini-program-kemenpar-yang-berkontribusi-pada-ekonomi-pariwisata)
- [Medcom: Target wisman 2027](https://www.medcom.id/gaya/wisata/Dkq10j4k-kemenpar-bidik-19-1-juta-wisman-pada-2027-pariwisata-berkualitas-jadi-fokus)
- [ANTARA: Kemenpar dan BPOM, desa wisata](https://www.antaranews.com/berita/5799437/kemenpar-dan-bpom-tingkatkan-keamanan-pangan-di-desa-wisata)
- [Kompas TV: 5 program unggulan Kemenpar 2026](https://www.kompas.tv/lifestyle/645361/menpar-ungkap-5-program-unggulan-kemenpar-2026-fokus-kualitas-dan-digitalisasi)
- [Metro TV: 6 tren wisata Indonesia 2026](https://www.metrotvnews.com/read/bD2Cwy8g-catat-ini-6-tren-wisata-indonesia-di-2026)
- [BRIN Press: Pengelolaan homestay Jatiluwih](https://penerbit.brin.go.id/press/catalog/download/612/1178/28857?inline=1)

**Studi kasus akademik**
- [Poliwangi: Trion Homestay](https://repository.poliwangi.ac.id/585/2/362055401201_Bab%20I.pdf)
- [UMJ: Aplikasi pemesanan homestay](https://jurnal.umj.ac.id/index.php/just-it/article/download/24438/11277)
- [UTP: Homestay di DIY](https://ejournal.utp.ac.id/index.php/ganesha/article/download/4927/520522994)
- [Universitas Pahlawan: Homestay Sawarna](https://journal.universitaspahlawan.ac.id/index.php/cdj/article/download/39033/27378/145710)
- [Bakrie OJS: Homestay Sidomulyo, Jember](https://ojs.bakrie.ac.id/index.php/IJSR/article/download/473/336/3039)
- [Polije: Penyewaan kos](https://sipora.polije.ac.id/42116/2/Bab%201%20Pendahuluan.pdf)
- [Pelita Bangsa: Perilaku pemakaian OTA](https://repository.pelitabangsa.ac.id/1568/2/BAB%20I.pdf)

**Kompetitor**
- [Cloudbeds: bahasa booking engine](https://myfrontdesk.cloudbeds.com/hc/en-us/articles/53446622607899-Cloudbeds-Booking-Engine-supported-languages)
- [Cloudbeds: auto-translation](https://myfrontdesk.cloudbeds.com/hc//articles/15674447696411)
- [Cloudbeds: koneksi Traveloka](https://myfrontdesk.cloudbeds.com/hc/en-us/articles/360011826673-Connect-Traveloka-to-Cloudbeds-PMS)
- [Capterra: ulasan Cloudbeds](https://www.capterra.com/p/158839/Cloudbeds/reviews)
- [Capterra: ulasan Cloudbeds hal. 2](https://www.capterra.com/p/158839/Cloudbeds/reviews/?page=2%5C)
- [GetApp: Cloudbeds](https://www.getapp.com/hospitality-travel-software/a/cloudbeds/reviews/)
- [Capterra: Little Hotelier](https://www.capterra.com/p/144307/Little-Hotelier/)
- [Capterra: Little Hotelier pricing](https://www.capterra.com/p/144307/Little-Hotelier/pricing/)
- [GetApp: Little Hotelier](https://www.getapp.com/all-software/a/little-hotelier/)
- [Little Hotelier Indonesia](https://www.littlehotelier.com/id/sistem-manajemen-properti/)
- [Hotelogix Indonesia](https://www.hotelogix.com/id)
- [Capterra: Kiyo HQ](https://www.capterra.co.za/software/1326191/Kiyo-HQ)
- [Frontdesko (situs vendor)](https://fd-website.pages.dev/hotel-management-software-indonesia)
- [Mekari Jurnal: aplikasi manajemen hotel](https://www.jurnal.id/id/aplikasi-manajemen-hotel)

**Blog vendor (gunakan dengan hati-hati)**
- [Smart Order: komisi OTA vs PMS](https://www.smartorder.ai/resources/id/blog/ota-commission-vs-pms-cost-id/)
- [Smart Order: perbandingan channel manager 2026](https://www.smartorder.ai/resources/id/blog/hotel-channel-manager-software-comparison-2026-features-pricing-id/)
- [Smart Order: sinkronisasi website dan OTA](https://www.smartorder.ai/resources/id/blog/direct-booking-website-ota-sync-id/)
- [Smart Order: tiket.com untuk hotel](https://www.smartorder.ai/resources/id/blog/what-is-tiket-com-hotelier-guide-id/)
- [Little Hotelier: overbooking](https://www.littlehotelier.com/id/blog/belajar-tentang-teknologi/overbooking/)
- [Hospitality Net: biaya Booking.com di Asia Tenggara](https://www.hospitalitynet.org/opinion/4132278/the-real-cost-of-bookingcom-five-practical-steps-for-southeast-asian-hotels)
