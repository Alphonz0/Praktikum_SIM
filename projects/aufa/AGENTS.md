# AGENTS.md — Workspace `aufa`

Aturan umum ada di [`../../AGENTS.md`](../../AGENTS.md). Berkas ini hanya menambahkan hal khusus folder ini.

## Batas Kerja
1. **Scope:** semua kode, aset, dan konfigurasi hanya boleh dibuat/diubah di dalam `projects/aufa/`. Jangan menyentuh folder anggota lain atau `docs/` tingkat repo tanpa izin.
2. **Dokumen:** dokumen baru (riset, catatan desain) masuk ke `docs/`, bukan ke root folder. README di root folder tetap ringkas.
3. **Nama berkas:** huruf kecil, kata dipisah tanda hubung (`riset-harga.md`), tanpa spasi, kurung, atau karakter non-ASCII.
4. **Metadata:** bila status atau daftar dokumen berubah, perbarui `project.json` dan tabel di `README.md`.

## Standar Teknis Folder Ini
- Stack: HTML/CSS/JS vanilla, ES module, **tanpa build step**. Jangan menambahkan bundler tanpa alasan kuat.
- Shell UI (sidebar/topbar) dibangun `js/layout.js` dari satu konfigurasi `NAV`. Menu baru ditambahkan di sana, **bukan** mengedit markup tiap halaman.
- Token warna/radius di `css/variables.css`; jangan menulis nilai hex langsung di CSS modul. Tema gelap wajib tetap bekerja.
- Data dari luar (nama feed, judul event) dirender dengan `textContent`, bukan `innerHTML`.
- Rahasia (API key, token, service role) tidak boleh masuk repo. Kunci `service_role` hanya di Edge Function.

## Sebelum Commit
```bash
node --test tests/          # harus 44 lulus
node tools/check-ids.cjs    # semua id JS ada di markup
```
Perbarui `README.md` bila menambah fitur, dan `docs/development-roadmap.md` bila status modul berubah.
