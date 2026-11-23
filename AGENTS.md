# AGENTS.md — Praktikum_SIM

Panduan agen AI global untuk seluruh repositori proyek vibe code Praktikum Sistem Informasi Manajemen (SIM) - Solusi SaaS Homestay RumahTeman.

---

## 1. Aturan Kerja Global (Penting)

1. **Prinsip Folder Isolation:**
   - Setiap pengerjaan ide, fitur, dan prototipe dilakukan di folder masing-masing di bawah `projects/<nama_anggota>/`.
   - Agen yang membantu seorang anggota **DILARANG KERAS** memodifikasi, menghapus, atau mengutak-atik file di luar folder proyek yang sedang dikerjakan (termasuk folder anggota lain atau arsip `research/`).
2. **Git Workflow — Lokal Dulu:**
   - Jangan pernah menjalankan `git push` tanpa persetujuan eksplisit dari pemilik repositori / Aufa.
   - Boleh melakukan `git add` dan `git commit` lokal untuk perubahan yang valid.
   - Gunakan branch masing-masing (`work/<nama-anggota>`) untuk pengembangan fitur.
3. **Proteksi Kredensial & Secrets:**
   - Jangan pernah membuat atau meng-commit file `.env`, API key, token rahasia, atau kredensial pribadi ke dalam git.
4. **Tech Stack Bersahabat:**
   - Utamakan arsitektur yang mudah dijalankan lokal (seperti Vite + React, Tailwind CSS, Next.js sederhana, atau Python Streamlit/FastAPI).
   - Jangan membuat arsitektur over-engineered yang sulit dijalankan rekan tim lain.

---

## 2. Struktur Repositori

- `research/` : Berisi dokumentasi riset, analisis masalah (*pain points*), model monetisasi, diagram alur (As-Is vs To-Be), dan aset gambar.
- `projects/` : Ruang kerja utama masing-masing anggota (Folder Isolation):
  - `projects/aufa/`
  - `projects/holy/`
  - `projects/hayfa/`
  - `projects/herviza/`
- `.gitignore` : Mencegah cache, dependensi (`node_modules/`), dan secret ter-commit.
- `README.md` : Dokumentasi utama tim repositori.

---

## 3. Info Repo

- Remote: `https://github.com/Alphonz0/Praktikum_SIM.git`
- Branch Utama: `main`
- Branch Anggota: `work/<nama-anggota>` (misal: `work/aufa`, `work/holy`, `work/hayfa`, `work/herviza`)
