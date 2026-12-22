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

1. `supabase/01_schema.sql` — skema tabel, indeks, fungsi, trigger, pembatasan kolom, dan view versi akhir.
2. `supabase/02_rls.sql` — kebijakan Row Level Security (RLS) versi akhir untuk seluruh tabel.
3. `supabase/03_seed.sql` — data awal nilai rujukan (sudah memakai sumber PNPK DM2 2026) dan kontak darurat contoh (tanpa artikel contoh).
4. `supabase/09_konten_edukasi.sql` — memasukkan artikel edukasi 01–10 sebagai draf (`published = false`), lalu jalankan **Blok A** di dalam berkas ini untuk menerbitkan artikel 01–07.
5. `supabase/10_terbitkan_artikel_08_10.sql` — memperbarui isi final dan menerbitkan artikel 08–10.
6. `supabase/11_hak_akses.sql` — memberikan hak akses (`GRANT`) tabel/view `public` untuk `anon` dan `authenticated` pada proyek Supabase baru (idempoten).
7. `supabase/12_kategori_di_bawah_target.sql` — menambahkan kategori keempat `'below_target'` (`70–79 mg/dL` preprandial) serta memperbarui target normal preprandial menjadi `80–130 mg/dL`.
8. `supabase/13_perbarui_artikel_04.sql` — memperbarui isi artikel edukasi 04 agar selaras dengan kategori keempat `70–79 mg/dL`.

> **Catatan Penting:**
> - Berkas `05_perubahan_lingkup.sql`, `06_akses_perawat_setara.sql`, `07_jadwal_obat.sql`, dan `08_sumber_rujukan_rendah.sql` adalah **migrasi historis** untuk database **dev** yang sudah berjalan dan **TIDAK dijalankan** pada database baru (khususnya `06_akses_perawat_setara.sql` akan gagal pada view `v_patient_overview` karena `01_schema.sql` sudah sinkron dengan versi akhir).
> - `supabase/04_rls_test.md` adalah panduan uji manual RLS (bukan skrip SQL yang dijalankan).
> - Folder `supabase/dev/` (termasuk skrip uji `12_tes_kategori_di_bawah_target.sql`) dan `supabase/local/` **tidak dijalankan** pada database baru.
> - Setelah seluruh berkas selesai dijalankan, **bandingkan struktur (jumlah tabel, view, policy, trigger, dan fungsi) serta hak akses (`GRANT`)** pada database baru dengan proyek **dev** untuk memastikan semuanya identik.

## Keterbatasan Konten Edukasi & Rujukan

- **Target `preprandial` `70–79 mg/dL`**: Rentang `70–79 mg/dL` sebelum makan dikategorikan sebagai `"Di bawah target"` (`below_target`) berdasarkan Tabel 14 PNPK DM2 2026 (`80–130 mg/dL`) dan definisi hipoglikemia (`< 70 mg/dL`).
- **Pertolongan pertama hipoglikemia tidak disertakan**: Artikel 08 hanya memuat pengenalan definisi, derajat, dan gejala hipoglikemia tanpa langkah pertolongan pertama.
- **Isi artikel 10 adalah ketentuan aplikasi**: Kriteria kapan menghubungi perawat pada artikel 10 disusun sebagai ketentuan alur penggunaan aplikasi SahabatDiabet (bukan kriteria klinis terpisah dari PNPK).

## Deploy ke Netlify

Konfigurasi deploy tersedia di `netlify.toml` (perintah build `npm ci && npm run build`, direktori publish `dist`, Node `24`) dan `public/_redirects` (SPA fallback).

### 1. Pengaturan di Netlify
1. Hubungkan repositori GitHub ke Netlify (branch produksi: `main`).
2. Pada **Site configuration → Environment variables**, isi **hanya** dua variabel berikut:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY` (kunci anon/publishable)
   > **Jangan** pernah memasukkan `service_role` atau secret lain ke environment variable frontend.
3. Deploy pertama diarahkan ke proyek **Supabase DEV**. Ketika nanti berpindah ke proyek **Supabase peserta terpisah**, cukup ganti dua environment variable di Netlify dan perbarui URL pada dashboard Supabase peserta.

### 2. Pengaturan di Dashboard Supabase
1. Buka **Authentication → URL Configuration**:
   - **Site URL**: isi dengan domain Netlify Anda (`https://<nama-situs>.netlify.app`).
   - **Redirect URLs**: tambahkan `https://<nama-situs>.netlify.app/**`.
2. **Konfirmasi Email**: untuk uji pengembangan (DEV), konfirmasi email disetel **OFF**. Keputusan konfirmasi email untuk proyek peserta (ON/OFF) akan ditentukan sebelum pengujian peserta nyata.
3. Periksa **Rate Limiting** (batas permintaan Auth) dan **Security Advisor** di dashboard Supabase.

### 3. Menguji CSP di Preview Deploy
Setelah preview deploy atau produksi Netlify aktif:
1. Buka situs di browser, lalu buka **DevTools → Console** dan **Network**.
2. Uji alur berikut:
   - **Login** dan masuk ke Beranda.
   - **Catat gula darah** dan lihat **grafik** Recharts.
   - Buka **artikel edukasi dengan video** (`youtube-nocookie.com`).
   - Login sebagai perawat dan buka **halaman perawat** (`/perawat`, `/perawat/pasien`).
3. **Hasil yang diharapkan**: **0 pelanggaran CSP** (*Content Security Policy*) di Console dan semua permintaan ke Supabase maupun embed video berjalan normal.
