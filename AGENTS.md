# AGENTS.md — StaySync

Panduan agen AI untuk repositori ini. Satu aplikasi, satu set aturan.

| Folder | Isi | Siapa yang boleh mengubah |
| :--- | :--- | :--- |
| `web/` | Aplikasi yang di-deploy (HTML/CSS/JS + serverless function `api/`) | Perubahan kode fitur |
| `supabase/` | Skema SQL, migrasi (0002–0009), Edge Functions | Perubahan backend |
| `docs/` | Dokumentasi terurut SDLC (1-analisis → 6-pemeliharaan) | Perubahan dokumen |
| `tools/` | Skrip pemeriksa tingkat repo | Perubahan tooling |

**Berkas checkpoint di root** (untuk AI coding agent — baca sebelum bekerja):
[`PROGRESS.md`](PROGRESS.md) (status saat ini), [`HANDOFF.md`](HANDOFF.md) (titik berhenti
& cara lanjut), [`CHANGELOG.md`](CHANGELOG.md) (riwayat), [`AUDIT_REPORT.md`](AUDIT_REPORT.md)
(audit awal), [`IMPLEMENTATION_REPORT.md`](IMPLEMENTATION_REPORT.md) (laporan akhir).
Setelah menyelesaikan pekerjaan besar, **perbarui ketiganya** dan commit.

Aturan khusus folder aplikasi ada di [`web/AGENTS.md`](web/AGENTS.md).

**Sebelum memulai pekerjaan apa pun, baca [`docs/6-pemeliharaan/status-pengerjaan.md`](docs/6-pemeliharaan/status-pengerjaan.md)** — berisi inventaris fitur yang sudah selesai, yang belum, dan cara verifikasi. Ini mencegah pengulangan kerja oleh agen AI berikutnya.

---

## 1. Aturan Global

1. **Satu aplikasi, tanpa folder per orang.** Jangan membuat folder bertingkat nama anggota. Kontribusi dicatat di [`docs/3-implementasi/kontribusi.md`](docs/3-implementasi/kontribusi.md) dan `README.md`.
2. **Tempat berkas sesuai jenisnya.** Kode → `web/`; SQL/function → `supabase/`; dokumen → `docs/`; skrip repo → `tools/`. Jangan menaruh dokumen di `web/` atau kode di `docs/`.
3. **Penamaan.** Huruf kecil, kebab-case, tanpa spasi/kurung/garis bawah/non-ASCII. Pengecualian: `README.md`, `AGENTS.md`, `LICENSE`.
4. **Git.** Jangan `git push` tanpa persetujuan pemilik repositori. Boleh `add`/`commit` lokal. Kerja di branch `feat/<topik>` atau `chore/<topik>`, integrasi via Pull Request ke `main`.
5. **Keamanan.** Jangan commit `.env`, API key, token, atau kredensial. Di sisi klien hanya boleh ada kunci **publishable** Supabase; `service_role` hanya di Edge Function.
6. **Kejujuran status.** Bedakan jelas antara tampilan statis, kode yang berjalan, dan integrasi yang belum diuji. Jangan menulis "aktif/selesai" untuk fitur yang belum diverifikasi.

---

## 2. Standar Teknis

- **Tanpa build step.** Aplikasi adalah HTML/CSS/JS vanilla dengan ES module. Jangan menambahkan bundler/framework tanpa alasan kuat; bila terpaksa, perbarui `README.md`, `project.json`, dan `netlify.toml`.
- **Path relatif.** Semua aset dirujuk relatif agar `web/` bisa dijadikan publish root tanpa perubahan kode.
- **Shell UI** dibangun `web/js/layout.js` dari konfigurasi `NAV` — menu baru ditambahkan di sana, bukan di 19 halaman.
- **Token desain** ada di `web/css/variables.css`; tema gelap wajib tetap bekerja.
- **Keamanan render.** Data dari luar (nama feed, judul event) dirender dengan `textContent`, bukan `innerHTML`.
- **Dokumentasi.** Fitur baru → perbarui `web/README.md` (cara jalan/uji) dan `docs/2-desain/development-roadmap.md` (status).

---

## 3. Pemeriksaan Sebelum Commit

```bash
cd web
node --test tests/          # 44 pemeriksaan, harus lulus
node tools/check-ids.cjs    # id yang dipakai JS ada di markup
cd ..
node tools/check-links.cjs  # tautan relatif antar dokumen valid
```

- [ ] Berkas berada di folder yang benar.
- [ ] Nama berkas sesuai konvensi.
- [ ] `README.md` / `docs/` masih akurat.
- [ ] Tidak ada kredensial yang ikut ter-commit.

---

## 4. Info Repo

- Remote: `https://github.com/Alphonz0/Praktikum_SIM.git`
- Branch utama: `main`
- Deploy: publish directory `web` (Netlify `netlify.toml`, Vercel root directory `web`, atau GitHub Actions Pages)
