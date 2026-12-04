# AGENTS.md — Workspace `holy`

Aturan umum ada di [`../../AGENTS.md`](../../AGENTS.md). Berkas ini hanya menambahkan hal khusus folder ini.

## Batas Kerja
1. **Scope:** semua berkas hanya boleh dibuat/diubah di dalam `projects/holy/`. Jangan menyentuh folder anggota lain atau `docs/` tingkat repo tanpa izin.
2. **Dokumen:** seluruh riset masuk ke `docs/`. Root folder hanya berisi `README.md`, `AGENTS.md`, dan `project.json`.
3. **Nama berkas:** huruf kecil, kata dipisah tanda hubung (`riset-2-analisis-kompetitor-dan-fitur.md`), tanpa spasi, garis bawah, atau kurung.
4. **Dua format:** bila berkas `.docx` diperbarui, perbarui juga versi `.md`-nya agar isi tetap bisa dibaca di GitHub dan diproses sistem. Keduanya harus memuat data yang sama.
5. **Metadata:** bila menambah atau mengganti dokumen, perbarui `project.json` dan tabel dokumen di `README.md`.

## Standar Teknis
- Saat ini hanya dokumen; tidak ada kode yang dijalankan.
- Bila nanti membuat prototipe: pilih stack ringan yang bisa dijalankan lokal, taruh kode di folder ini, dan perbarui `project.json` (`entrypoint`, `stack`, `menjalankan`).
