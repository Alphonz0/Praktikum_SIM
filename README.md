# Praktikum Sistem Informasi Manajemen (SIM) — Kelompok SaaS Homestay

Analisis kebutuhan dan prototipe SaaS **Channel Manager & Direct Booking** untuk Homestay RumahTeman. Repositori ini menggabungkan riset kelompok, riset individual, dan satu prototipe aplikasi yang berjalan.

---

## 👥 Anggota & Ruang Kerja

| No | Nama | NIM | Folder | Fokus | Status |
| :--: | :--- | :---: | :--- | :--- | :--- |
| 1 | **Aufa Nur Falah** | 12010224130027 | [`projects/aufa/`](projects/aufa/) | Channel Manager & Direct Booking Engine | **Prototipe berjalan** |
| 2 | **Holy Candlelin** | 12010225140051 | [`projects/holy/`](projects/holy/) | Analisis kompetitor & matriks fitur | Riset |
| 3 | **Hayfa Razi** | 12010225140070 | [`projects/hayfa/`](projects/hayfa/) | Riset pasar & strategi positioning | Riset |
| 4 | **Herviza Nafis** | 12010225140095 | [`projects/herviza/`](projects/herviza/) | Riset harga & ekosistem OTA | Riset |

Prinsipnya sederhana: **satu orang = satu folder**. Semua berkas milik seseorang ada di dalam foldernya masing-masing; dokumen bersama ada di `docs/`.

---

## 📁 Peta Repositori

```text
Praktikum_SIM/
├── README.md      # halaman ini — indeks repo
├── AGENTS.md      # aturan kerja agent AI (satu sumber, berlaku untuk semua folder)
├── .gitignore
│
├── docs/          # dokumen milik KELOMPOK
│   ├── analisis-kebutuhan-saas-homestay.md   # rumusan masalah, monetisasi, alur As-Is vs To-Be
│   └── struktur.md                           # konvensi penempatan & penamaan berkas
│
└── projects/      # satu folder per anggota
    ├── README.md  # indeks keempat project
    ├── aufa/      # aplikasi StaySync + modul Integrasi iCal (kode berjalan)
    ├── hayfa/     # docs/riset-pasar-homestay.md, docs/analisis-kompetitor-dan-strategi.md
    ├── herviza/   # docs/riset-harga-dan-ekosistem-ota.md, docs/analisis-kompetitor-lanjutan.md
    └── holy/      # docs/riset-2-analisis-kompetitor-dan-fitur.md (+ .docx arsip)
```

Setiap folder project memakai susunan seragam: `README.md`, `AGENTS.md`, `project.json`, dan `docs/`. Detail konvensi: [`docs/struktur.md`](docs/struktur.md).

---

## 🚀 Menjalankan Prototipe (projects/aufa)

Prototipe memakai ES module tanpa build step, jadi harus lewat server lokal:

```bash
cd projects/aufa
py -m http.server 8000      # Windows; atau: python3 -m http.server 8000
```

Buka <http://localhost:8000/index.html>. Coba modul iCal: buka `pages/ical-sync.html` → **Isi contoh** → **Impor**.

Pengujian tanpa browser:

```bash
node --test tests/          # 44 pemeriksaan
node tools/check-ids.cjs    # validasi id markup
```

Folder lain (hayfa, herviza, holy) berisi dokumen; tidak ada yang perlu dijalankan.

---

## 📊 Ringkasan Isi Riset

| Dokumen | Pertanyaan yang dijawab |
| :--- | :--- |
| [`docs/analisis-kebutuhan-saas-homestay.md`](docs/analisis-kebutuhan-saas-homestay.md) | Masalah apa yang dialami pengelola homestay? Solusi SaaS dan model monetisasi apa yang masuk akal? Bagaimana alur kerja berubah (As-Is → To-Be)? |
| [`projects/hayfa/docs/riset-pasar-homestay.md`](projects/hayfa/docs/riset-pasar-homestay.md) | Siapa target pasar, fitur apa yang menentukan, seberapa siap dukungan Bahasa Indonesia? |
| [`projects/hayfa/docs/analisis-kompetitor-dan-strategi.md`](projects/hayfa/docs/analisis-kompetitor-dan-strategi.md) | Bagaimana posisi kompetitor dari sisi harga dan bagaimana strategi masuk pasar? |
| [`projects/herviza/docs/riset-harga-dan-ekosistem-ota.md`](projects/herviza/docs/riset-harga-dan-ekosistem-ota.md) | Berapa harga langganan yang wajar dan bagaimana ekosistem OTA di Indonesia? |
| [`projects/herviza/docs/analisis-kompetitor-lanjutan.md`](projects/herviza/docs/analisis-kompetitor-lanjutan.md) | Di mana celah kompetitor yang bisa diisi produk kita? |
| [`projects/holy/docs/riset-2-analisis-kompetitor-dan-fitur.md`](projects/holy/docs/riset-2-analisis-kompetitor-dan-fitur.md) | Bagaimana perbandingan lima channel manager populer dan fitur mana yang wajib ada? |
| [`projects/aufa/docs/riset-channel-manager-ota-dan-pooled-inventory.md`](projects/aufa/docs/riset-channel-manager-ota-dan-pooled-inventory.md) | Bagaimana cara kerja ARI, iCal vs API, dan pooled inventory mencegah overbooking? |

---

## 🔄 Alur Kerja Git

### Pertama kali (clone)

```bash
git clone https://github.com/Alphonz0/Praktikum_SIM.git
cd Praktikum_SIM
```

### Sebelum mulai bekerja

```bash
git checkout work/<nama>     # atau: git checkout -b work/<nama>
git pull origin main
```

### Setelah selesai

```bash
git status
git add projects/<nama>/
git commit -m "feat(<nama>): deskripsi singkat"
git push origin work/<nama>
```

Lalu buat **Pull Request** dari `work/<nama>` ke `main` di GitHub: klik **Compare & pull request**, isi judul dan ringkasan perubahan.

**Aturan penting:** hanya ubah folder sendiri. `README.md` root, `AGENTS.md`, dan `docs/` adalah wilayah bersama — koordinasikan dulu sebelum mengubahnya.
