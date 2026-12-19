# SahabatDiabet

SahabatDiabet adalah prototipe aplikasi web *self-monitoring* diabetes melitus dengan pendampingan perawat yang dikembangkan untuk keperluan penelitian skripsi bidang keperawatan (*nursing care*) dengan menggunakan data dummy. Aplikasi ini dirancang ramah pengguna (terutama pasien lansia) untuk membantu pencatatan dan pemantauan tren gula darah, pengingat jadwal minum obat di dalam aplikasi (zona waktu WIB / `Asia/Jakarta`), edukasi kesehatan mandiri, deteksi dini risiko/tanda bahaya, serta akses cepat ke kontak darurat dan perawat terdaftar secara setara.

## Teknologi yang Digunakan

- **Frontend**: React (JavaScript) + Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **Grafik / Visualisasi**: Recharts
- **Backend & Database**: Supabase (PostgreSQL, Supabase Auth, Row Level Security)
- **Deployment**: Netlify

## Cara Menjalankan Secara Lokal

1. **Salin file environment**  
   Salin file konfigurasi contoh ke `.env`:
   ```bash
   cp .env.example .env
   ```
   Buka file `.env` dan lengkapi nilai variabel `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` sesuai dengan proyek Supabase Anda.

   > **PENTING: Jangan pernah meng-commit file .env.** Selalu pastikan file `.env` diabaikan oleh Git agar kredensial proyek tidak bocor ke repositori publik maupun privat.

2. **Pasang dependensi**
   ```bash
   npm install
   ```

3. **Jalankan aplikasi di mode pengembangan**
   ```bash
   npm run dev
   ```
   Aplikasi dapat diakses melalui browser pada alamat lokal yang ditampilkan di terminal (biasanya `http://localhost:5173`).

## Urutan untuk Database BARU (Supabase)

Jika menyiapkan proyek Supabase baru dari awal, jalankan berkas SQL di folder `supabase/` secara berurutan di SQL Editor:

1. `supabase/01_schema.sql` — skema tabel, fungsi, trigger, dan view.
2. `supabase/02_rls.sql` — kebijakan Row Level Security (RLS) dan pembatasan hak kolom.
3. `supabase/03_seed.sql` — data awal nilai rujukan dan kontak darurat contoh.
4. `supabase/09_konten_edukasi.sql` — memasukkan artikel edukasi sebagai draf (`published = false`), lalu terbitkan artikel yang telah disetujui melalui blok komentar penerbitan di dalam berkas `09_konten_edukasi.sql`.

> **Catatan:** `supabase/08_sumber_rujukan_rendah.sql` **tidak diperlukan** pada database baru karena `03_seed.sql` sudah memuat sumber rujukan terbaru.
