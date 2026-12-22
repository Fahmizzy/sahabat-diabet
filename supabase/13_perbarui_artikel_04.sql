-- ==============================================================================
-- 13_perbarui_artikel_04.sql — Pembaruan Isi Artikel Edukasi 04
--
-- Deskripsi:
-- - Memperbarui isi artikel "Cara Membaca Hasil Gula Darah di Aplikasi" agar
--   menjelaskan kategori keempat preprandial 70–79 mg/dL ("Di bawah target",
--   lencana ungu ◆) dan target normal sebelum makan 80–130 mg/dL.
-- - TIDAK mengubah kolom `published` maupun `video_url`.
-- ==============================================================================

BEGIN;

UPDATE public.education_articles
SET content = $md$Setelah Anda memasukkan angka hasil pemeriksaan glukometer pada menu Gula Darah, sistem akan mengelompokkan hasil tersebut secara otomatis berdasarkan tabel nilai rujukan yang tersimpan di dalam aplikasi. Pengelompokan ini dilengkapi warna dan label teks agar mudah dibaca.

Penting untuk diingat bahwa pengelompokan di aplikasi **bukan merupakan diagnosis medis**. Hasil ini hanya membantu Anda dan perawat melihat posisi angka gula darah Anda terhadap batas rujukan yang dipakai aplikasi.

## Arti Kategori pada Aplikasi

Berdasarkan tabel rujukan aplikasi, hasil pemeriksaan dikelompokkan sebagai berikut:

- **Rendah, waspada hipoglikemia (kuning/oranye ■)**: Kadar glukosa darah di bawah 70 mg/dL. Pada pedoman klinis nasional, kondisi kadar glukosa darah di bawah 70 mg/dL menandai hipoglikemia.
- **Sebelum makan (puasa)**:
  - **Di bawah target (ungu ◆)**: 70 sampai 79 mg/dL. Nilai ini belum termasuk gula darah rendah (di bawah 70 mg/dL), tetapi berada di bawah target 80 sampai 130 mg/dL sebelum makan.
  - **Dalam target (hijau ●)**: 80 sampai 130 mg/dL.
  - **Di atas target (merah ▲)**: 131 mg/dL atau lebih.
- **1 sampai 2 jam setelah makan**:
  - **Dalam target (hijau ●)**: 70 sampai 179 mg/dL (di bawah 180 mg/dL).
  - **Di atas target (merah ▲)**: 180 mg/dL atau lebih.

Pastikan Anda selalu memilih jenis pemeriksaan yang tepat (sebelum makan atau 1–2 jam setelah makan) sebelum menekan tombol simpan agar pengelompokan warna dan grafik tren Anda akurat.

## Sumber

- Keputusan Menteri Kesehatan Republik Indonesia Nomor HK.01.07/MENKES/302/2026 tentang Pedoman Nasional Pelayanan Klinis Tatalaksana Diabetes Melitus Tipe 2 Dewasa, Kementerian Kesehatan Republik Indonesia, Tahun 2026, halaman 64 (Tabel 14) dan halaman 71.
- Tabel rujukan kendali aplikasi (`glucose_reference_ranges`, sumber PERKENI 2021 untuk batas setelah makan).

Informasi ini bersifat umum dan bukan pengganti penilaian tenaga kesehatan. Bila ragu atau merasa tidak sehat, hubungi perawat atau fasilitas kesehatan.$md$
WHERE title = 'Cara Membaca Hasil Gula Darah di Aplikasi'
RETURNING title;

COMMIT;
