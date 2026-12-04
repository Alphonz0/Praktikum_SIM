# Struktur Repositori

Repositori ini adalah **satu aplikasi**, bukan kumpulan folder per orang.

## 1. Peta

```text
Praktikum_SIM/
├── README.md          # ringkasan proyek, anggota, cara deploy
├── AGENTS.md          # aturan kerja agent AI (global)
├── project.json       # metadata aplikasi: stack, entrypoint, target deploy
├── netlify.toml       # konfigurasi deploy statis (publish = "web")
│
├── web/               # ★ aplikasi yang di-deploy (satu-satunya kode klien)
│   ├── README.md      # cara menjalankan & menguji
│   ├── AGENTS.md      # aturan khusus folder aplikasi
│   ├── index.html  login.html
│   ├── pages/         # halaman modul
│   ├── css/  js/      # gaya & logika
│   └── tests/  tools/ # uji dan skrip pengembangan
│
├── supabase/          # backend: skema SQL + Edge Function
│   ├── schema.sql
│   ├── ical.sql
│   └── functions/ical/index.ts
│
├── docs/              # SEMUA dokumen (tidak ada folder nama orang)
│   ├── README.md      # indeks dokumen
│   ├── kontribusi.md  # pemetaan penulis
│   ├── struktur.md    # berkas ini
│   ├── analisis-kebutuhan-saas-homestay.md
│   ├── riset/         # dokumen riset
│   └── produk/        # dokumen produk & teknis
│
├── tools/             # skrip tingkat repo (check-links)
└── .github/workflows/ # deploy GitHub Pages (opsional)
```

## 2. Aturan Penempatan

| Jenis berkas | Tempat |
| :--- | :--- |
| Halaman, CSS, JS, aset gambar | `web/` (aset di `web/assets/` bila ada) |
| Uji otomatis & skrip yang butuh path aplikasi | `web/tests/`, `web/tools/` |
| SQL, migrasi, Edge Function | `supabase/` |
| Riset pasar/kompetitor/harga | `docs/riset/` |
| Kebutuhan produk, arsitektur, desain, roadmap, panduan teknis | `docs/produk/` |
| Dokumen bersama & konvensi | `docs/` (akar) |
| Skrip pemeriksa seluruh repo | `tools/` |

**Jangan:** membuat folder bernama orang, menaruh dokumen di `web/`, atau menaruh kode di `docs/`.

## 3. Konvensi Penamaan

- Huruf kecil, kebab-case: `riset-harga-dan-ekosistem-ota.md`, `ical-sync.html`.
- Tanpa spasi, kurung, garis bawah, awalan nomor (`03-`), atau karakter non-ASCII.
- Pengecualian yang diizinkan: `README.md`, `AGENTS.md`, `LICENSE`.
- Satu topik = satu berkas. Tidak ada `(1)`, `final`, `final2`.
- Format dokumen utama **Markdown**; `.docx`/`.pdf` hanya arsip + wajib punya pasangan `.md`.

## 4. Mengapa Satu Folder Aplikasi

- **Deploy sederhana:** publish directory = `web`, tanpa memindahkan berkas.
- **Path relatif aman:** seluruh rujukan aset memakai path relatif, jadi `web/` bisa dipindah atau dijadikan root host tanpa mengubah kode.
- **Batas jelas:** kode klien (`web/`), backend (`supabase/`), dan dokumen (`docs/`) tidak tercampur.
- **Tidak ada duplikasi:** tidak ada struktur yang harus disalin per orang.

## 5. Alur Kerja

```bash
git checkout -b feat/<topik>
# ubah berkas...
git add web/ docs/
git commit -m "feat(<topik>): ringkasan"
git push origin feat/<topik>
```

Buat Pull Request ke `main`. Kontribusi per anggota dicatat di [`kontribusi.md`](kontribusi.md), bukan lewat nama folder.

## 6. Pemeriksaan Sebelum Commit

- [ ] Berkas di folder yang benar (lihat tabel §2).
- [ ] Nama berkas sesuai konvensi (§3).
- [ ] `cd web && node --test tests/` lulus dan `node tools/check-ids.cjs` bersih.
- [ ] `node tools/check-links.cjs` (dari root) tidak menemukan tautan mati.
- [ ] `README.md` / `docs/` masih akurat.
- [ ] Tidak ada kredensial di dalam repo.
