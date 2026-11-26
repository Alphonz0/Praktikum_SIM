# Praktikum Sistem Informasi Manajemen (SIM) — Kelompok SaaS Homestay
> Analisis Kebutuhan SaaS Channel Manager & Direct Booking untuk Homestay RumahTeman

Repositori kolaboratif untuk analisis kebutuhan sistem, eksplorasi proses bisnis (*As-Is* vs *To-Be*), dan pengembangan prototipe berbasis *vibe coding* menggunakan *harness agent* (AI coding assistant).

---

## 👥 Anggota Kelompok & Ruang Kerja

| No | Nama | NIM | Ruang Kerja Proyek | Fokus Modul / Peran |
|:--:|:---|:---:|:---|:---|
| 1 | **Aufa Nur Falah** | 12010224130027 | [`projects/aufa/`](projects/aufa/) | Channel Manager & Direct Booking |
| 2 | **Holy Candlelin** | 12010225140051 | [`projects/holy/`](projects/holy/) | Modul Praktikum SIM |
| 3 | **Hayfa Razi** | 12010225140070 | [`projects/hayfa/`](projects/hayfa/) | Modul Praktikum SIM |
| 4 | **Herviza Nafis** | 12010225140095 | [`projects/herviza/`](projects/herviza/) | Modul Praktikum SIM |

---

## 📁 Struktur Repositori

```text
Praktikum_SIM/
├── .gitignore              # Proteksi dependencies (node_modules), cache, & file rahasia (.env)
├── README.md               # Dokumentasi utama kelompok
├── AGENTS.md               # Panduan harness agent global
│
├── research/               # Dokumentasi riset, analisis masalah, & diagram
│   ├── assets/             # Tangkapan layar & diagram pendukung (Screenshot)
│   └── analisis-kebutuhan-saas-homestay.md  # Dokumen analisis lengkap (Pain Points, Monetisasi, Alur As-Is vs To-Be)
│
└── projects/               # Workspace coding masing-masing anggota (Folder Isolation)
    ├── aufa/               # Workspace & prototipe Aufa
    ├── holy/               # Workspace & prototipe Holy
    ├── hayfa/              # Workspace & prototipe Hayfa
    └── herviza/            # Workspace & prototipe Herviza
```

---

## 🚀 Panduan Alur Kerja Git (Untuk Anggota Tim)

Untuk menjaga repositori tetap rapi dan **mencegah terjadinya merge conflict**, seluruh anggota wajib mengikuti aturan:

### 1. Pertama Kali Mengambil Repositori (Clone)
```bash
git clone https://github.com/Alphonz0/Praktikum_SIM.git
cd Praktikum_SIM
```

### 2. Mulai Bekerja (Tarik Update Terbaru & Pindah ke Branch Sendiri)
Sebelum mulai ngoding setiap hari, pastikan branch lokalmu up-to-date:
```bash
# Pastikan berada di branch kerja masing-masing (misal: work/aufa)
git checkout work/nama-kamu   # atau git checkout -b work/nama-kamu jika belum ada

# Ambil update terbaru dari main
git pull origin main
```

### 3. Vibe Coding dengan Harness Agent
- Kerjakan prototipe kamu **hanya di dalam folder `projects/<nama-kamu>/`**.
- Pastikan agent AI membaca file `projects/<nama-kamu>/AGENTS.md`.

### 4. Menyimpan & Mengunggah Perubahan (Commit & Push)
Setelah selesai mengerjakan fitur:
```bash
# Cek perubahan file
git status

# Simpan perubahan
git add projects/nama-kamu/
git commit -m "feat(nama-kamu): deskripsi singkat fitur yang dibuat"

# Push ke branch sendiri
git push origin work/nama-kamu
```

### 5. Buat Pull Request (PR)
1. Buka repositori di browser: [GitHub Praktikum_SIM](https://github.com/Alphonz0/Praktikum_SIM).
2. Klik tombol **"Compare & pull request"**.
3. Pastikan arah merge adalah dari `work/<nama-kamu>` menuju `main`.
4. Beri judul PR dan jelaskan apa saja yang dibuat, lalu klik **"Create pull request"**.
