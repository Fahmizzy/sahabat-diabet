# 04 — Halaman dan Alur

## Navigasi
- Pasien (bottom navbar di HP): Beranda · Gula Darah · Jadwal · Edukasi · Darurat
- Perawat: Dashboard · Pasien · Jadwal · Edukasi

## Halaman umum
| Rute | Halaman | Isi |
|---|---|---|
| `/login` | Login | Email + password |
| `/daftar` | Registrasi | Data dasar + persetujuan (consent) |

## Halaman pasien
| Rute | Halaman | Isi |
|---|---|---|
| `/` | Beranda | Sapaan, gula darah terakhir + kategori, obat berikutnya & ringkasan dosis hari ini, catatan perawat |
| `/gula-darah` | Catat & Riwayat | Form input, daftar riwayat, grafik tren, filter tanggal |
| `/gula-darah/nilai-normal` | Tabel Nilai Normal | Tabel rujukan dari database + sumber |
| `/jadwal` | Jadwal | Daftar dosis hari ini (WIB), tombol "Sudah diminum", riwayat 3 hari terakhir |
| `/edukasi` | Daftar Edukasi | Kategori, pencarian, kartu artikel/video |
| `/edukasi/:id` | Detail Edukasi | Isi artikel, video embed |
| `/darurat` | Kontak Darurat | Tombol telepon & WhatsApp besar |
| `/profil` | Profil | Data diri, keluar |

## Halaman perawat
| Rute | Halaman | Isi |
|---|---|---|
| `/perawat` | Dashboard | Ringkasan: pasien berisiko (gula darah di luar batas, belum mencatat, jadwal obat terlewat) di atas |
| `/perawat/pasien` | Daftar Pasien | Daftar seluruh pasien terdaftar (pencarian & paginasi) |
| `/perawat/pasien/:id` | Detail Pasien | Grafik gula darah, riwayat, kepatuhan obat 7 hari, tautan kelola jadwal, catatan tindak lanjut |
| `/perawat/pasien/:id/jadwal` | Kelola Jadwal | Tambah/ubah/hentikan/hapus jadwal minum obat pasien |
| `/perawat/edukasi` | Kelola Edukasi | Tambah/ubah artikel (opsional) |

## Alur utama
1. **Pasien mencatat gula darah:** Beranda → Catat → isi nilai → simpan → muncul kategori berwarna + pesan "bukan diagnosis".
2. **Pasien menjalankan jadwal:** Beranda/Jadwal → tekan "Sudah" → status `done` tercatat.
3. **Perawat menindaklanjuti:** Dashboard → pasien berisiko → Detail Pasien → tulis catatan / hubungi pasien.
4. **Keadaan darurat:** tombol Darurat di semua halaman pasien → telepon/WhatsApp.

## Kode warna kategori
- Rendah (`low`, `< 70 mg/dL`): kuning/oranye + simbol `■` ("Rendah, waspada hipoglikemia")
- Di bawah target (`below_target`, khusus sebelum makan `70–79 mg/dL`): ungu + simbol `◆` ("Di bawah target")
- Dalam target (`normal`, sebelum makan `80–130 mg/dL`, setelah makan `70–179 mg/dL`): hijau + simbol `●` ("Dalam target")
- Di atas target (`high`, sebelum makan `≥ 131 mg/dL`, setelah makan `≥ 180 mg/dL`): merah + simbol `▲` ("Di atas target")
Selalu sertakan teks label dan simbol (jangan hanya warna) agar mudah dibaca.

## Aturan UI
- Mobile-first, tombol minimal 44px, font dasar ≥ 16px.
- Bahasa sederhana, hindari istilah medis tanpa penjelasan.
- Halaman perawat boleh responsif untuk laptop.
