# Struktur Repositori & Konvensi

Dokumen ini menjelaskan **di mana setiap berkas harus diletakkan** agar repositori mudah dipahami manusia maupun sistem (agent AI, skrip, GitHub). Aturan ini berlaku untuk semua anggota.

## 1. Peta Repositori

```text
Praktikum_SIM/
├── README.md                      # indeks utama: siapa mengerjakan apa, cara menjalankan
├── AGENTS.md                      # SATU-SATUNYA aturan agen global
├── .gitignore
│
├── docs/                          # dokumen milik KELOMPOK (bukan satu orang)
│   ├── analisis-kebutuhan-saas-homestay.md
│   └── STRUKTUR.md                # dokumen ini
│
└── projects/                      # satu folder per anggota
    ├── README.md                  # indeks keempat project
    └── <nama>/
        ├── README.md
        ├── AGENTS.md
        ├── project.json
        ├── docs/
        └── (kode, bila ada)
```

## 2. Aturan Penempatan Berkas

| Jenis berkas | Tempat yang benar | Tempat yang salah |
| :--- | :--- | :--- |
| Riset/analisis milik satu orang | `projects/<nama>/docs/` | root repo, root folder project, folder orang lain |
| Dokumen bersama seluruh kelompok | `docs/` | `projects/<nama>/docs/` |
| Kode/prototipe | `projects/<nama>/` (sejajar `docs/`) | `docs/`, root repo |
| Panduan agent | `AGENTS.md` root + satu per project | menyebar di banyak berkas lain |
| Metadata mesin | `projects/<nama>/project.json` | README saja |

**Prinsip:** satu orang = satu folder. Jika sebuah berkas tidak jelas pemiliknya, berarti itu dokumen kelompok dan tempatnya di `docs/`.

## 3. Konvensi Penamaan

- Huruf kecil semua, kata dipisah tanda hubung: `riset-harga-dan-ekosistem-ota.md`.
- **Tanpa** spasi, tanda kurung, garis bawah, atau awalan nomor urut (`03-`, `04-`).
- **Tanpa** karakter non-ASCII (hindari `&`, `%`, huruf beraksen).
- Satu topik = satu berkas; jangan membuat `(1)` atau `final`/`final2` sebagai penanda versi.
- Format utama dokumen adalah **Markdown**. Berkas `.docx`/`.pdf` hanya sebagai arsip dan wajib punya pasangan `.md`.

Alasan: nama dengan spasi/kurung harus di-escape di shell, terpotong saat dijadikan URL, dan menyulitkan skrip.

## 4. Isi Wajib Tiap Project

| Berkas | Fungsi | Wajib? |
| :--- | :--- | :--- |
| `README.md` | Identitas, status, cara menjalankan, peta folder, daftar dokumen | Ya |
| `AGENTS.md` | Batasan kerja agent AI; merujuk `../../AGENTS.md` | Ya |
| `project.json` | Metadata mesin | Ya |
| `docs/` | Semua dokumen riset | Ya, bila ada dokumen |

Contoh `project.json` minimal:

```json
{
  "slug": "nama-folder",
  "anggota": { "nama": "Nama Lengkap", "nim": "1201022xxxxxxxx" },
  "judul": "Judul singkat pekerjaan",
  "status": "riset",
  "stack": ["markdown"],
  "entrypoint": null,
  "dokumen": ["docs/contoh-dokumen.md"]
}
```

Nilai `status` yang dipakai: `riset`, `prototipe-berjalan`, `selesai`.

## 5. Alur Kerja Git

1. Kerja di branch `work/<nama>` atau branch fitur.
2. Hanya ubah folder sendiri; `docs/` dan `README.md` root adalah wilayah bersama (koordinasikan dulu).
3. Commit dengan awalan `feat(<nama>)`, `docs(<nama>)`, atau `chore(<nama>)`.
4. Ajukan Pull Request ke `main`.

## 6. Pemeriksaan Sebelum Commit

- [ ] Tidak ada berkas baru di luar folder sendiri (kecuali `docs/` bersama).
- [ ] Semua dokumen ada di `docs/`, nama berkas sesuai konvensi.
- [ ] `README.md` dan `project.json` diperbarui bila isi folder berubah.
- [ ] Tidak ada kredensial/API key yang ikut ter-commit.
- [ ] Bila ada kode: perintah uji di `README.md` benar-benar jalan.
