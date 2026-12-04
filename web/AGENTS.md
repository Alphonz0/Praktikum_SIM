# AGENTS.md — Folder `web/` (aplikasi)

Aturan umum ada di [`../AGENTS.md`](../AGENTS.md). Berkas ini hanya menambahkan hal khusus folder aplikasi.

## Batas Kerja
1. **Scope:** perubahan kode aplikasi hanya di dalam `web/`. Backend ada di `../supabase/`, dokumen di `../docs/`.
2. **Struktur:** jangan menambah folder tingkat atas baru. Isi `web/` hanya boleh bertambah untuk aset yang benar-benar disajikan ke browser (`assets/`, `img/`) atau uji (`tests/`).
3. **Dokumen:** dokumen penjelas **tidak** ditaruh di `web/`; tempatnya di `../docs/`. README di folder ini hanya tentang cara menjalankan dan menguji aplikasi.
4. **Nama berkas:** huruf kecil, kebab-case (`ical-sync.html`), tanpa spasi/kurung/non-ASCII.

## Standar Teknis
- Stack: HTML/CSS/JS vanilla, ES module, **tanpa build step**. Jangan menambahkan bundler tanpa alasan kuat.
- Shell UI (sidebar/topbar) dibangun `js/layout.js` dari satu konfigurasi `NAV`. Menu baru ditambahkan di sana, **bukan** mengedit markup tiap halaman.
- Token warna/radius di `css/variables.css`; jangan menulis hex langsung di CSS modul. Tema gelap wajib tetap bekerja.
- Data dari luar (nama feed, judul event) dirender dengan `textContent`, bukan `innerHTML`.
- Semua path aset relatif (`css/…`, `../css/…`) agar folder ini bisa dipindah atau dijadikan publish root tanpa perubahan kode.
- Kredensial: hanya kunci publishable Supabase di `js/config.js`. Kunci `service_role` hanya di Edge Function.

## Sebelum Commit
```bash
node --test tests/          # harus 44 lulus
node tools/check-ids.cjs    # semua id JS ada di markup
```
Bila menambah halaman atau menu, perbarui `README.md` di folder ini dan `../docs/produk/development-roadmap.md`.
