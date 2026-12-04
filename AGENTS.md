# AGENTS.md — Praktikum_SIM

Panduan agen AI untuk seluruh repositori Praktikum Sistem Informasi Manajemen (SIM): SaaS Channel Manager & Direct Booking untuk Homestay RumahTeman.

Dokumen ini **satu-satunya** sumber aturan global. Setiap `projects/<nama>/AGENTS.md` hanya menambahkan hal khusus folder tersebut dan tidak boleh bertentangan dengan berkas ini.

---

## 1. Aturan Kerja Global

1. **Isolasi folder.** Satu orang = satu folder. Agen yang membantu seorang anggota hanya boleh membuat/mengubah berkas di dalam `projects/<nama-anggota>/`. Folder anggota lain, `docs/`, `README.md` root, dan `AGENTS.md` adalah wilayah bersama — jangan diubah tanpa izin pemilik repositori.
2. **Struktur seragam.** Setiap folder project berisi `README.md`, `AGENTS.md`, `project.json`, dan `docs/`. Semua dokumen riset/catatan masuk `docs/`; tidak ada dokumen berserakan di root folder atau root repo. Aturan lengkap: [`docs/struktur.md`](docs/struktur.md).
3. **Penamaan berkas.** Huruf kecil, kata dipisah tanda hubung, tanpa spasi/kurung/garis bawah, tanpa awalan nomor urut, tanpa karakter non-ASCII. Dokumen utama berformat Markdown; `.docx`/`.pdf` hanya arsip dan wajib punya pasangan `.md`.
4. **Git.** Jangan `git push` tanpa persetujuan pemilik repositori. Boleh `add` dan `commit` lokal. Pengembangan di branch `work/<nama-anggota>`, integrasi lewat Pull Request ke `main`.
5. **Keamanan.** Jangan pernah membuat atau meng-commit `.env`, API key, token, atau kredensial. Kunci `service_role` hanya boleh berada di Edge Function (variabel lingkungan), tidak di frontend.
6. **Jujur soal status.** Jangan menulis fitur sebagai "selesai/aktif" bila belum diverifikasi. Bedakan jelas antara tampilan, kode yang berjalan, dan integrasi yang belum diuji.

---

## 2. Struktur Repositori

```text
Praktikum_SIM/
├── README.md      # indeks repo
├── AGENTS.md      # berkas ini (aturan global)
├── docs/          # dokumen kelompok + struktur.md
└── projects/      # satu folder per anggota
    ├── README.md
    ├── aufa/      # prototipe StaySync (kode berjalan)
    ├── hayfa/     # riset
    ├── herviza/   # riset
    └── holy/      # riset
```

Metadata mesin tiap project ada di `projects/<nama>/project.json` (slug, anggota, status, stack, entrypoint, daftar dokumen). Perbarui berkas itu bila isi folder berubah.

---

## 3. Standar Teknis

- **Utamakan yang mudah dijalankan lokal.** Prototipe yang ada memakai HTML/CSS/JS vanilla + Supabase tanpa build step. Jangan menambah bundler/framework tanpa alasan kuat dan tanpa memperbarui README.
- **UI:** sidebar/topbar dibangun `js/layout.js` dari konfigurasi `NAV`; token warna di `css/variables.css`; tema gelap wajib tetap bekerja; data eksternal dirender dengan `textContent`, bukan `innerHTML`.
- **Backend:** jangan taruh kredensial di client; verifikasi di server; periksa tanda tangan webhook; jangan scraping atau otomasi browser tidak resmi.
- **Dokumentasi:** setiap fitur baru wajib memperbarui `README.md` folder tersebut (cara menjalankan/menguji) dan `project.json` bila perlu.

---

## 4. Pemeriksaan Sebelum Commit

Untuk `projects/aufa/` (satu-satunya folder berkode saat ini):

```bash
node --test tests/          # harus lulus semua
node tools/check-ids.cjs    # semua id yang dipakai JS ada di markup
```

Untuk semua folder:

- [ ] Berkas baru berada di folder yang benar (`docs/` untuk dokumen).
- [ ] Nama berkas sesuai konvensi.
- [ ] `README.md` dan `project.json` masih akurat.
- [ ] Tidak ada kredensial yang ikut ter-commit.

---

## 5. Info Repo

- Remote: `https://github.com/Alphonz0/Praktikum_SIM.git`
- Branch utama: `main`
- Branch anggota: `work/<nama-anggota>` (mis. `work/aufa`, `work/hayfa`, `work/herviza`, `work/holy`)
