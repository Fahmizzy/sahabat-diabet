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
4. `supabase/05_perubahan_lingkup.sql` — migrasi perubahan lingkup ke *self-monitoring* diabetes melitus.
5. `supabase/06_akses_perawat_setara.sql` — migrasi model akses perawat setara dan view `v_patient_overview`.
6. `supabase/07_jadwal_obat.sql` — migrasi jadwal minum obat, trigger validasi `schedule_logs`, dan kolom `missed_dose_count_3d`.
7. `supabase/08_sumber_rujukan_rendah.sql` — pembaruan sumber rujukan kategori rendah (`PNPK DM2 2026`).
8. `supabase/09_konten_edukasi.sql` — memasukkan artikel edukasi 01–10 sebagai draf (`published = false`), lalu jalankan **Blok A** di dalam berkas ini untuk menerbitkan artikel 01–07.
9. `supabase/10_terbitkan_artikel_08_10.sql` — memperbarui isi final dan menerbitkan artikel 08–10.

> **Catatan Penting:**
> - `01_schema.sql` dan `02_rls.sql` adalah berkas skema dan RLS awal (yang pada repo ini sudah disinkronkan dengan hasil akhir), sedangkan `05`–`07` adalah berkas migrasi di atasnya.
> - `supabase/04_rls_test.md` adalah panduan uji manual RLS (bukan skrip SQL yang dijalankan).
> - Folder `supabase/dev/` dan `supabase/local/` **tidak dijalankan** sebagai bagian dari setup standar database baru.
> - Setelah seluruh berkas selesai dijalankan, **bandingkan jumlah tabel, view, policy, trigger, dan fungsi** pada database baru dengan proyek **dev** untuk memastikan strukturnya identik.

## Keterbatasan Konten Edukasi & Rujukan

- **Celah nilai `70–79 mg/dL`**: Pada `03_seed.sql` saat ini, rentang `70–79 mg/dL` masuk kategori `"Dalam target"`, sedangkan sasaran glukosa darah preprandial kapiler pada Tabel 14 PNPK DM2 2026 (hal. 64) adalah `80–130 mg/dL`.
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
