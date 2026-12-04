# Projects — Satu Folder per Anggota

Setiap anggota punya **tepat satu folder** di sini. Semua berkas miliknya (dokumen maupun kode) berada di dalam folder itu, dengan susunan yang sama untuk keempatnya sehingga mudah dibaca manusia maupun sistem.

| Folder | Anggota | NIM | Status | Isi utama |
| :--- | :--- | :--- | :--- | :--- |
| [`aufa/`](aufa/) | Aufa Nur Falah | 12010224130027 | Prototipe berjalan | Aplikasi StaySync (19 halaman) + modul Integrasi iCal |
| [`hayfa/`](hayfa/) | Hayfa Razi | 12010225140070 | Riset | 2 dokumen riset pasar & strategi |
| [`herviza/`](herviza/) | Herviza Nafis | 12010225140095 | Riset | 2 dokumen riset harga & kompetitor |
| [`holy/`](holy/) | Holy Candlelin | 12010225140051 | Riset | 1 dokumen analisis kompetitor & fitur (Markdown + Word) |

## Susunan Wajib Tiap Folder

```text
projects/<nama>/
├── README.md      # ringkasan project: identitas, status, cara menjalankan, peta folder, daftar dokumen
├── AGENTS.md      # batasan kerja agent AI (merujuk aturan global di ../../AGENTS.md)
├── project.json   # metadata mesin: slug, anggota, status, stack, entrypoint, daftar dokumen
└── docs/          # SEMUA dokumen riset/catatan; tidak ada dokumen berserakan di root folder
```

Bila anggota membuat kode, folder kode diletakkan sejajar dengan `docs/` (misalnya `index.html`, `css/`, `js/`, `pages/`), bukan di dalam `docs/`.

**Kenapa seragam?** Dengan pola ini, mencari berkas seseorang cukup membuka satu folder; tidak ada dokumen yang tertinggal di root repo atau menumpang di folder orang lain. Aturan lengkap: [`../docs/struktur.md`](../docs/struktur.md).
