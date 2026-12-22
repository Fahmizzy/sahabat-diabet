# 01 — Product Requirements (PRD)

## Tujuan
Membantu pasien diabetes melitus menjalani pemantauan mandiri di rumah dengan menjaga kestabilan gula darah, teratur minum obat, memahami tanda bahaya, serta tetap terhubung dengan perawat.

## Pengguna
| Peran | Deskripsi |
|---|---|
| Pasien | Pasien diabetes melitus (atau keluarga yang mendampingi) yang mencatat dan menerima pengingat |
| Perawat | Memantau data seluruh pasien terdaftar secara setara, mengelola jadwal obat, dan menjadi penghubung dengan rumah sakit |
| Admin (opsional) | Mengelola konten edukasi dan data referensi |

## Fitur

### F1. Pencatatan kadar gula darah mandiri
- Pasien mengisi nilai gula darah (mg/dL), jenis pemeriksaan (sebelum makan / puasa dan 1 sampai 2 jam setelah makan), tanggal dan jam, catatan opsional.
- Sistem otomatis menampilkan kategori (rendah / di bawah target [khusus sebelum makan 70–79 mg/dL] / dalam target / di atas target) berdasarkan **tabel nilai normal** dengan warna, simbol bentuk, dan label.
- Riwayat dalam bentuk daftar dan grafik tren.
- Tabel nilai normal dapat dilihat pasien di halaman tersendiri.

### F2. Pengingat jadwal minum obat
- Jadwal obat (dikelola perawat): nama obat, dosis sesuai resep, jam minum (1–6 kali sehari, WIB), tanggal mulai/selesai.
- Pasien menandai "Sudah diminum" (jendela aktif 60 menit sebelum jam jadwal); jadwal yang lewat lebih dari 60 menit tanpa tanda ditampilkan sebagai "terlambat".
- Tahap 1: pengingat hanya di dalam aplikasi saat aplikasi dibuka (kartu "Obat berikutnya", daftar dosis hari ini, dan penanda terlambat — tanpa push notification maupun pengiriman pesan otomatis). Tahap 2 (opsional): notifikasi otomatis via Telegram bot.

### F3. Sistem informasi dan edukasi kesehatan
- Artikel dan video (embed YouTube): pola hidup sehat, nutrisi, kepatuhan pengobatan, serta tanda bahaya hipoglikemia/hiperglikemia dan kapan harus ke fasilitas kesehatan (*TODO: konten tanda bahaya menunggu materi terverifikasi dari pembimbing*).
- Kategori, pencarian sederhana, dan halaman detail artikel.

### F4. Deteksi dini risiko dan tindak lanjut
- Perawat menjadi penghubung antara data pasien di rumah dan rumah sakit.
- Dashboard perawat: daftar pasien, penanda pasien berisiko berbasis data glukosa (rendah, tinggi, belum mencatat) atau jadwal obat yang terlewat.
- Edukasi dan rujukan tanda bahaya hipoglikemia/hiperglikemia serta kapan ke fasilitas kesehatan: sebagian sudah bersumber dari PNPK DM Tipe 2 Dewasa 2026 (definisi dan gejala hipoglikemia hal. 71, 145; krisis hiperglikemia KAD/SHH membutuhkan perawatan rumah sakit hal. 16, 71, 136), sedangkan rincian "kapan ke fasilitas kesehatan" bagi pasien dan gejala klasik hiperglikemia masih tertunda menunggu tinjauan pembimbing.
- Kontak darurat: tombol telepon (`tel:`) dan WhatsApp (`wa.me`) ke perawat dan rumah sakit.
- Perawat dapat meninggalkan catatan tindak lanjut untuk pasien.

## Di luar cakupan (tidak dibuat)
- Diagnosis otomatis atau rekomendasi dosis obat
- Pembayaran, telemedicine video, dan integrasi rekam medis rumah sakit
- Aplikasi native Android/iOS (cukup PWA / web responsif)

## Kriteria keberhasilan
- Pasien dapat mencatat gula darah dan melihat kategori + grafik dalam kurang dari 1 menit.
- Pasien tidak dapat melihat data pasien lain (diuji).
- Perawat melihat pasien berisiko pada satu layar.
- Aplikasi dapat diakses lewat tautan Netlify dari HP.
