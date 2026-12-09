# Indeks Dokumen

Semua dokumen proyek. Tidak ada folder per orang — pengelompokan berdasarkan **jenis**, sedangkan pemetaan penulis ada di [`kontribusi.md`](kontribusi.md).

## Dokumen Kelompok

| Dokumen | Isi |
| :--- | :--- |
| [analisis-kebutuhan-saas-homestay.md](analisis-kebutuhan-saas-homestay.md) | Rumusan masalah pengelola homestay, rekomendasi solusi SaaS, model monetisasi, alur As-Is vs To-Be |
| [kontribusi.md](kontribusi.md) | Siapa mengerjakan bagian apa |
| [struktur.md](struktur.md) | Konvensi penempatan & penamaan berkas |
| [status-pengerjaan.md](status-pengerjaan.md) | **Baca dulu:** status terkini, apa yang sudah/belum dikerjakan, sumber kebenaran, dan cara verifikasi (handoff untuk agen AI) |

## Riset (`docs/riset/`)

| Dokumen | Fokus | Pertanyaan yang dijawab |
| :--- | :--- | :--- |
| [riset-pasar-homestay.md](riset/riset-pasar-homestay.md) | Pasar & pengguna | Siapa target pasar, fitur apa yang menentukan, seberapa siap dukungan Bahasa Indonesia? |
| [analisis-kompetitor-dan-strategi.md](riset/analisis-kompetitor-dan-strategi.md) | Strategi | Bagaimana posisi kompetitor dari sisi harga dan bagaimana strategi masuk pasar? |
| [riset-harga-dan-ekosistem-ota.md](riset/riset-harga-dan-ekosistem-ota.md) | Harga & kanal | Berapa harga langganan yang wajar dan bagaimana ekosistem OTA di Indonesia? |
| [analisis-kompetitor-lanjutan.md](riset/analisis-kompetitor-lanjutan.md) | Celah pasar | Di mana celah kompetitor yang bisa diisi produk kita? |
| [riset-2-analisis-kompetitor-dan-fitur.md](riset/riset-2-analisis-kompetitor-dan-fitur.md) | Fitur | Bagaimana perbandingan lima channel manager populer dan fitur mana yang wajib ada? (versi Word: [.docx](riset/riset-2-analisis-kompetitor-dan-fitur.docx)) |
| [riset-channel-manager-ota-dan-pooled-inventory.md](riset/riset-channel-manager-ota-dan-pooled-inventory.md) | Teknis | Bagaimana cara kerja ARI, perbedaan iCal vs API, dan bagaimana pooled inventory mencegah overbooking? |

## Produk & Teknis (`docs/produk/`)

| Dokumen | Isi |
| :--- | :--- |
| [product-requirements.md](produk/product-requirements.md) | Posisi produk, pengguna, prinsip, daftar modul, harga paket (hipotesis) |
| [module-architecture.md](produk/module-architecture.md) | Arsitektur frontend/backend, adapter kanal, akses peran, larangan |
| [design-system.md](produk/design-system.md) | Token, komponen, aturan tema gelap/terang, konvensi modul baru |
| [development-roadmap.md](produk/development-roadmap.md) | Fase pengembangan dan status tiap modul |
| [integration-feasibility.md](produk/integration-feasibility.md) | Status kelayakan tiap integrasi (jujur soal yang belum diriset) |
| [supabase-setup.md](produk/supabase-setup.md) | Cara menghubungkan Supabase, menjalankan SQL, dan deploy Edge Function |

## Konvensi Penulisan Dokumen

- Format utama **Markdown**; `.docx`/`.pdf` hanya arsip dan wajib punya pasangan `.md`.
- Nama berkas kebab-case, tanpa awalan nomor urut.
- Sebutkan tanggal akses untuk data yang bisa berubah (harga, komisi, kebijakan OTA).
- Bedakan fakta bersumber, klaim vendor, dan hipotesis penulis.
