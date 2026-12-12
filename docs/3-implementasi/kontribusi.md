# Kontribusi Anggota

Repositori ini disusun sebagai **satu aplikasi**, sehingga tidak ada folder bertingkat nama orang. Kepemilikan pekerjaan tetap tercatat di sini dan di `README.md` utama.

## Ringkasan

| Nama | NIM | Peran | Berkas yang dikerjakan |
| :--- | :--- | :--- | :--- |
| Aufa Nur Falah | 12010224130027 | Pengembang aplikasi | Seluruh `web/`, `supabase/`, `tools/` |
| Holy Candlelin | 12010225140051 | Riset kompetitor & fitur | `docs/riset/riset-2-analisis-kompetitor-dan-fitur.md` (+ `.docx`) |
| Hayfa Razi | 12010225140070 | Riset pasar & strategi | `docs/riset/riset-pasar-homestay.md`, `docs/riset/analisis-kompetitor-dan-strategi.md` |
| Herviza Nafis | 12010225140095 | Riset harga & ekosistem OTA | `docs/riset/riset-harga-dan-ekosistem-ota.md`, `docs/riset/analisis-kompetitor-lanjutan.md` |

## Bersama

| Berkas | Kontributor |
| :--- | :--- |
| `docs/analisis-kebutuhan-saas-homestay.md` | Seluruh anggota |
| `README.md`, `AGENTS.md`, `docs/struktur.md`, `docs/README.md` | Aufa Nur Falah (koordinator repositori) |

## Catatan Penilaian

Bila dosen/asisten memerlukan penelusuran kontribusi per orang, gunakan riwayat git:

```bash
git log --author="<nama>" --oneline
git log --follow -- docs/riset/riset-pasar-homestay.md
```

Riwayat pemindahan berkas tetap terlacak karena semua perpindahan memakai `git mv` (tercatat sebagai rename, bukan hapus lalu buat).
