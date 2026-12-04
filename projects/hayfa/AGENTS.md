# AGENTS.md — Workspace `hayfa`

Aturan umum ada di [`../../AGENTS.md`](../../AGENTS.md). Berkas ini hanya menambahkan hal khusus folder ini.

## Batas Kerja
1. **Scope:** semua berkas hanya boleh dibuat/diubah di dalam `projects/hayfa/`. Jangan menyentuh folder anggota lain atau `docs/` tingkat repo tanpa izin.
2. **Dokumen:** seluruh riset masuk ke `docs/`. Root folder hanya berisi `README.md`, `AGENTS.md`, dan `project.json`.
3. **Nama berkas:** huruf kecil, kata dipisah tanda hubung (`riset-pasar-homestay.md`), tanpa spasi, kurung, atau karakter non-ASCII.
4. **Metadata:** bila menambah atau mengganti dokumen, perbarui `project.json` dan tabel dokumen di `README.md`.
5. **Kejujuran data:** pertahankan legenda tingkat keyakinan klaim (sumber resmi, klaim vendor, hipotesis). Jangan mengubah hipotesis menjadi pernyataan fakta tanpa sumber.

## Standar Teknis
- Saat ini hanya dokumen Markdown; tidak ada kode yang dijalankan.
- Bila nanti membuat prototipe: pilih stack ringan yang bisa dijalankan lokal, taruh kode di folder ini, dan perbarui `project.json` (`entrypoint`, `stack`, `menjalankan`).
