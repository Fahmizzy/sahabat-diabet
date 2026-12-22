# 05 — Daftar Tugas (kerjakan berurutan, satu per sesi)

Tandai `[x]` setelah selesai dan sudah saya uji. Commit ke Git setiap tugas selesai.

## Persiapan (manual, oleh saya)
- [ ] Akun GitHub, Supabase (region Singapore), Netlify
- [ ] Install Node.js dan Git
- [ ] Buat repo GitHub dan proyek Supabase

## Tugas 1 — Setup proyek
- [x] Inisialisasi React + Vite + Tailwind + react-router-dom
- [x] `src/lib/supabaseClient.js` memakai env variable
- [x] `.gitignore` memuat `.env`; buat `.env.example`
- [x] Struktur folder sesuai `02-ARCHITECTURE.md`
- Uji: `npm run dev` berjalan, halaman kosong tampil. ✅

## Tugas 2 — Database dan RLS
- [x] Tulis SQL tabel sesuai `03-DATABASE.md` (tampilkan dulu untuk persetujuan)
- [x] Aktifkan RLS dan policy semua tabel
- [x] Seed data dummy: 2 pasien, 1 perawat, nilai rujukan, 3 artikel
- Uji: skenario RLS di akhir `03-DATABASE.md`. ✅

## Tugas 3 — Login dan peran
- [x] Halaman login dan registrasi (dengan consent)
- [x] Hook `useAuth`, proteksi rute per peran
- [x] Redirect: pasien ke `/`, perawat ke `/perawat`
- Uji: pasien tidak bisa membuka `/perawat`. ✅

## Tugas 4 — Pencatatan gula darah (F1)
- [x] Form input + validasi (angka masuk akal, wajib pilih jenis pemeriksaan)
- [x] Fungsi klasifikasi kategori dari tabel `glucose_reference_ranges`
- [x] Riwayat + grafik tren (Recharts)
- [x] Halaman Tabel Nilai Normal
- Uji: input 55, 95, 180, 260 → kategori sesuai tabel. ✅

## Tugas 5 — Edukasi (F3)
- [x] Daftar artikel + kategori + pencarian
- [x] Detail artikel (render markdown) + embed video YouTube
- [x] Konten edukasi artikel 01–07 ditinjau & disetujui pembimbing (artikel 08–10 masih draf/tertunda)
- Uji: artikel tampil di HP; uji tampilan Edukasi E1–E7 lulus. ✅

## Tugas 6 — Dashboard perawat dan kontak darurat (F4)
- [x] Daftar pasien yang ditugaskan
- [x] Penanda pasien berisiko (gula darah di luar batas, jadwal terlewat)
- [x] Detail pasien: grafik, riwayat, catatan tindak lanjut
- [x] Halaman Kontak Darurat (`tel:` dan `wa.me`)
- Uji: perawat hanya melihat pasien yang ditugaskan. ✅

## Tugas 7 — Jadwal dan pengingat (F2, tahap 1)
- [ ] Perawat/pasien menambah jadwal minum obat
- [ ] Daftar jadwal obat hari ini + tombol "Sudah" + status terlambat
- [ ] Ringkasan jadwal obat di Beranda
- Uji: jadwal obat lewat waktu tampil "terlambat".

## Tugas 8 — Deploy
- [ ] `public/_redirects` untuk SPA
- [ ] Hubungkan repo ke Netlify, isi env variable
- [ ] Uji di HP lewat tautan Netlify
- [ ] (Opsional) PWA: manifest + ikon agar bisa "Add to Home Screen"

## Tugas 9 — Opsional (jika waktu cukup)
- [ ] Pengingat otomatis via Telegram bot (Supabase Edge Function + cron)
- [ ] Ekspor riwayat gula darah ke PDF/CSV

## Catatan keputusan
- Uji RLS lolos (2026-12-18): Seluruh skenario uji RLS lama (a)–(h) dan uji RLS jadwal obat (`07_jadwal_obat.sql`, termasuk skenario `v_patient_overview.missed_dose_count_3d`) telah dijalankan dan lolos.
- Security Advisor: 2 peringatan tersisa (current_user_role dan is_assigned_nurse dapat dieksekusi pengguna login) bersifat disengaja karena dipakai policy RLS.
- Keterbatasan: schedule_logs ditulis pasien sendiri (laporan mandiri), tidak diverifikasi perawat.
- Akun uji: pasien.a, pasien.b (pasien), pasien.c (dijadikan perawat uji, ditugaskan hanya ke pasien A). Data uji harus dihapus sebelum penggunaan sungguhan.
- Sumber tabel nilai normal yang dipakai: PERKENI 2021 (Pedoman Pemantauan Glukosa Darah Mandiri, Tabel 1 untuk target kendali; Kriteria Diagnosis DM untuk edukasi diagnosa).
- Tugas 3: tombol Keluar di semua halaman (HomePage, PerawatDashboardPage, UnsupportedRolePage, ProtectedRoute) diperbaiki saat uji manual agar navigasi ke /login berjalan setelah signOut. LoginPage: navigate setelah login dihapus; redirect ditangani oleh kondisi profil di masing-masing komponen.
- Tugas 3: tombol Keluar di semua halaman (HomePage, PerawatDashboardPage, UnsupportedRolePage, ProtectedRoute) diperbaiki saat uji manual agar navigasi ke /login berjalan setelah signOut. LoginPage: navigate('/') setelah login dihapus karena redirect ditangani oleh useAuth melalui kondisi profil di komponen.
- Tugas 4: Kategori gula darah dihitung trigger database, frontend tidak mengirim category. Baris rujukan batas rendah (<70) masih PLACEHOLDER: verifikasi ke pedoman. Pesan untuk kategori rendah belum berisi saran penanganan: TODO konsultasi pembimbing. Data uji (log gula darah) harus dihapus sebelum penggunaan sungguhan.
- Tugas 5: Konten artikel edukasi masih contoh dan WAJIB diganti materi terverifikasi (perawat/pembimbing) lengkap dengan sumber sebelum diuji ke pengguna sungguhan. Gambar markdown dinonaktifkan sengaja (cegah pelacakan). Pengelolaan artikel oleh perawat belum dibuat.
- Perubahan Lingkup (2026-12-04): Aplikasi diubah dari homecare ulkus diabetik menjadi self-monitoring diabetes melitus dengan pendampingan perawat. Tabel `wound_care_schedules`, kolom `patient_details.wound_location` (termasuk tampilan lokasi luka pada Detail Pasien di Tugas 6), serta 2 artikel perawatan/infeksi luka dihapus; `schedule_logs.schedule_type` dibatasi ke `'medication'`; Tugas 7 difokuskan hanya pada jadwal minum obat. TODO: konten edukasi dan detail klinis tanda bahaya hipoglikemia/hiperglikemia serta kapan ke fasilitas kesehatan menunggu pedoman terverifikasi dari pembimbing.
- Tugas 6: Kriteria risiko di src/lib/riskRules.js (rendah, tinggi, belum mencatat 3 hari) adalah definisi operasional buatan aplikasi dan HARUS disepakati dengan pembimbing serta dirujuk ke pedoman. Aturan jadwal obat terlewat ditambahkan di Tugas 7. Penugasan perawat-pasien dan kontak darurat dikelola lewat SQL, bukan lewat aplikasi. Data uji (pasien.a-d, perawat uji, catatan, kontak) harus dihapus sebelum penggunaan sungguhan.
- Perubahan Model Akses Perawat (2026-12-16): Model akses diubah ke **akses setara untuk semua perawat (`role = 'nurse'`)** melalui fungsi `is_nurse()` dan view `v_patient_overview` (`security_invoker = true`), sehingga setiap perawat dapat memantau semua pasien terdaftar agar bisa saling menggantikan. Tabel `patient_nurse` dipertahankan sebagai *legacy* dan fungsi `is_assigned_nurse(uuid)` dihapus. Kalkulasi `risk_level` dan `priority_weight` dipusatkan di `v_patient_overview` (TODO: ambang batas tetap harus disepakati dengan pembimbing). Teks persetujuan di `RegisterPage` diperbarui ke `consent_version = 'v2-akses-perawat-setara'`; akun pasien yang mendaftar sebelum perubahan ini memiliki `consent_at` lama yang belum mencakup akses seluruh perawat terdaftar (wajib persetujuan ulang atau hapus data uji sebelum penggunaan nyata).
- Tugas 7 — Jadwal Obat (2026-12-18): Implementasi awal pengingat jadwal minum obat hanya di dalam aplikasi (tanpa push notification maupun Telegram). Aturan operasional (`GRACE_MINUTES = 60`, `EARLY_MINUTES = 60`, jendela terlewat 72 jam pada `v_patient_overview.missed_dose_count_3d`) harus disepakati dengan pembimbing. Keterbatasan yang didokumentasikan: (1) perubahan jadwal obat berlaku surut karena dosis dihitung dinamis dari `medication_schedules` (untuk mengakhiri jadwal dengan riwayat, gunakan tombol "Hentikan" yang mengisi `stopped_at`); (2) pengingat hanya tampil saat aplikasi dibuka; (3) zona waktu dikunci ke `Asia/Jakarta` (UTC+7 tetap) sehingga pengguna di WITA/WIT mengikuti acuan WIB; (4) pasien dapat mencatat dosis susulan dalam jendela 4 hari (dimitigasi dengan penanda *"Sudah (dicatat terlambat)"* bila `done_at > due_at + GRACE_MINUTES`). Hak `UPDATE` pasien pada `schedule_logs` dicabut (tanpa fitur batalkan).
- Verifikasi RLS & Aplikasi (2026-12-18): Uji RLS jadwal obat serta uji RLS lama (c) pendaftaran metadata `role='nurse'` tetap `'patient'`, (e) tanpa login (`anon`), (f) kategori palsu dihitung ulang trigger, (g) `UPDATE category` palsu, dan (h) pasien gagal mengubah jadwal obat telah dijalankan dan lolos.
- Tugas 7B — Konten Edukasi & Sumber Rujukan (2026-12-19):
  - `supabase/08_sumber_rujukan_rendah.sql` dan `supabase/09_konten_edukasi.sql` **SUDAH dijalankan** di proyek pengembangan (artikel 01–07 diterbitkan; artikel 08–10 tetap draf).
  - **Uji tampilan Edukasi (E1–E7) LULUS**: urutan artikel 01–07 benar, daftar kategori tanpa "Deteksi Dini", markdown dan judul tidak ganda, warna lencana pada aplikasi cocok dengan penjelasan artikel 04, draf (08–10) tidak dapat dibuka pasien lewat tautan langsung, tautan ID ngawur menampilkan "Artikel tidak ditemukan", dan perawat dapat membaca artikel terbit.
  - **Keputusan terbuka**: (1) celah nilai **70–79 mg/dL** (di `03_seed.sql` saat ini masuk kategori `'normal'`/`"Dalam target"`, sedangkan sasaran kendali preprandial kapiler pada Tabel 14 PNPK 2026 hal. 64 adalah `80–130 mg/dL` dan hipoglikemia `< 70 mg/dL`) menunggu keputusan pembimbing apakah tetap memakai batas 70 mg/dL atau disesuaikan; (2) apakah artikel 08 (*Mengenali Gula Darah Rendah*) perlu memuat penanganan awal hipoglikemia bagi pasien (PNPK hal. 16 menyatakan pasien harus diajari cara mengatasinya dan hal. 143–144 memuat anjurannya) menunggu persetujuan pembimbing.
  - **Daftar tertunda**: (1) penyelesaian artikel 08–10 (termasuk kriteria *"kapan ke fasilitas kesehatan"* untuk pasien, pengisian kerangka artikel 10, dan gejala klasik hiperglikemia pada artikel 09); (2) keputusan celah 70–79 mg/dL; (3) keputusan penanganan awal hipoglikemia; (4) verifikasi 4 kandidat video YouTube di `docs/konten-edukasi/video-kandidat.md`; (5) penyesuaian sumber baris `"Dalam target"` (batas bawah 70 berasal dari definisi hipoglikemia PNPK hal. 71, bukan PERKENI); (6) uji RLS dan aplikasi Tugas 7.
  - **Keterbatasan**: pedoman yang dirujuk adalah PNPK khusus DM tipe 2 dewasa, dan isi artikel 08–10 belum divalidasi oleh pakar/pembimbing.
- Desain Ulang UI (`redesign-ui`, 2026-12-19): Pengecualian sadar ukuran teks `< 16px` hanya pada: (1) `BottomNavbar` pasien (`src/components/BottomNavbar.jsx`): label 5 menu satu kata (`Beranda`, `Gula`, `Obat`, `Edukasi`, `Darurat`) memakai `14px` (`text-sm`) dengan ikon `24px` (`w-6 h-6`) agar tidak terpotong di layar `360px` sambil mempertahankan tinggi sentuh minimal `44px`; (2) `GlucoseChart` (`src/components/GlucoseChart.jsx`): label sumbu grafik (`XAxis`, `YAxis`), label garis batas (`ReferenceLine`), dan teks legenda grafik memakai minimal `14px`. Aturan ukuran teks minimal `16px` dan target sentuh minimal `44px` tetap berlaku untuk seluruh teks dan tombol interaktif lain di aplikasi.
- Desain Ulang Halaman Daftar (`redesign-register`, 2026-12-22): `RegisterPage.jsx` diperbarui memakai `AuthLayout`, komponen `Button`, warna biru merek, tombol tampil/sembunyikan pada kata sandi dan konfirmasi kata sandi, teks minimal `16px`, target sentuh minimal `44px`, tanpa pilihan peran, serta mempertahankan teks persetujuan dan `consent_version = 'v2-akses-perawat-setara'` secara utuh.
- Kategori Keempat Preprandial (`kategori-di-bawah-target` Tahap 2a & 2b — SQL, Frontend, Tes, & Dokumen, 2026-12-22):
  - Keputusan: target `preprandial` dimulai `80 mg/dL` (`80–130 mg/dL`, PNPK DM2 2026 Tabel 14), sedangkan `70–79 mg/dL` menjadi kategori keempat `'below_target'` (`"Di bawah target"`, warna ungu `bg-violet-100 text-violet-900`, simbol `◆`). Rentang `postprandial` tetap tidak berubah.
  - Disiapkan `supabase/12_kategori_di_bawah_target.sql`, `supabase/13_perbarui_artikel_04.sql`, dan skrip uji `supabase/dev/12_tes_kategori_di_bawah_target.sql` (belum dijalankan; catatan lama `glucose_logs` tidak dihitung ulang).
  - Frontend (`StatusChip`, `CategoryBadge`, `GlucoseChart`, `GlucoseForm`, `useGlucose`, `riskRules`, `glucoseCategories.js`) serta tes Vitest (`glucoseCategories.test.js`) sudah diperbarui dan lulus `test`, `lint`, `build`.
  - **Pertanyaan terbuka untuk pembimbing**: `v_patient_overview` saat ini **tidak** memasukkan `below_target` ke hitungan risiko (tetap `'none'` / `"Tidak ada penanda"`). Menunggu keputusan apakah ke depan `below_target` perlu dimasukkan ke prioritas pemantauan atau cukup informatif.
