# Panduan Pengujian RLS dan Keamanan Basis Data

Dokumen ini memandu pengujian keamanan Row Level Security (RLS), akses view `v_patient_overview`, pembatasan kolom `UPDATE`, trigger klasifikasi glukosa darah, dan hak eksekusi fungsi pada Supabase setelah penerapan model **akses perawat setara** (`06_akses_perawat_setara.sql`).

> [!IMPORTANT]
> **PENTING: Mengapa harus menggunakan Impersonate / Run as Role?**  
> Di Supabase SQL Editor, kueri dijalankan secara bawaan sebagai superuser (`postgres` / `service_role`) yang **melewati seluruh aturan RLS**.  
> Untuk menguji RLS secara akurat, gunakan salah satu dari dua cara:
> 1. Fitur **Role Impersonation** bawaan Supabase Dashboard di menu SQL Editor (pilih role `authenticated` atau `anon` dan masukkan ID pengguna di dropdown "Auth user").
> 2. Blok transaksi simulasi SQL dengan:
>    ```sql
>    BEGIN;
>      SET LOCAL ROLE authenticated;
>      SET LOCAL "request.jwt.claims" = '{"sub": "<UUID_PENGGUNA>", "role": "authenticated"}';
>      -- [Kueri yang diuji]
>    ROLLBACK;
>    ```
>    *Catatan: Selalu akhiri dengan `ROLLBACK;` agar perubahan data simulasi tidak tersimpan permanen saat pengujian.*

---

## Tahap 1: Persiapan Akun Uji

Siapkan 4 akun dummy berikut di **Authentication > Users**:
- **Pasien A**: `<UUID_PASIEN_A>` (`role = 'patient'`)
- **Pasien B**: `<UUID_PASIEN_B>` (`role = 'patient'`) — **tidak** perlu ditugaskan ke perawat mana pun.
- **Perawat 1**: `<UUID_PERAWAT_1>` (`role = 'nurse'`)
- **Perawat 2**: `<UUID_PERAWAT_2>` (`role = 'nurse'`)

Pastikan terdapat minimal 1 baris data di `glucose_logs` untuk Pasien A dan Pasien B, 1 baris `medication_schedules` untuk Pasien A, 1 baris `emergency_contacts` pribadi Pasien A (`patient_id = '<UUID_PASIEN_A>'`), serta 1 baris `nurse_notes` milik Perawat 1 untuk Pasien A (`nurse_id = '<UUID_PERAWAT_1>'`).

---

## Tahap 2: Skenario Uji Keamanan Wajib

### Skenario 1: Perawat Melihat SEMUA Pasien (Termasuk yang Tidak Pernah Ditugaskan) & View `v_patient_overview`
*(Uji dengan Perawat 1 maupun Perawat 2)*
```sql
BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL "request.jwt.claims" = '{"sub": "<UUID_PERAWAT_2>", "role": "authenticated"}';

  -- Perawat 2 dapat membaca semua profil (pasien A, pasien B, dan perawat lain)
  SELECT id, full_name, role FROM public.profiles;

  -- Perawat 2 dapat membaca log glukosa semua pasien
  SELECT id, patient_id, value_mgdl, category FROM public.glucose_logs;

  -- Perawat 2 dapat membaca seluruh baris view v_patient_overview
  SELECT patient_id, full_name, risk_level, priority_weight FROM public.v_patient_overview;
ROLLBACK;
```
- **Hasil yang diharapkan:**  
  Seluruh pasien (Pasien A dan Pasien B) muncul di `profiles`, `glucose_logs`, dan `v_patient_overview`, meskipun tidak ada relasi di `patient_nurse`.

---

### Skenario 2: Perawat GAGAL `INSERT` / `UPDATE` / `DELETE` `glucose_logs` Pasien
```sql
BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL "request.jwt.claims" = '{"sub": "<UUID_PERAWAT_1>", "role": "authenticated"}';

  -- 1. Percobaan INSERT log glukosa atas nama Pasien A
  INSERT INTO public.glucose_logs (patient_id, value_mgdl, test_type)
  VALUES ('<UUID_PASIEN_A>', 120, 'preprandial');
ROLLBACK;
```
```sql
BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL "request.jwt.claims" = '{"sub": "<UUID_PERAWAT_1>", "role": "authenticated"}';

  -- 2. Percobaan UPDATE & DELETE log glukosa Pasien A
  UPDATE public.glucose_logs SET value_mgdl = 130 WHERE patient_id = '<UUID_PASIEN_A>';
  DELETE FROM public.glucose_logs WHERE patient_id = '<UUID_PASIEN_A>';
ROLLBACK;
```
- **Hasil yang diharapkan:**  
  `INSERT` ditolak dengan error RLS (`new row violates row-level security policy`). `UPDATE` dan `DELETE` menghasilkan **0 baris terpengaruh**.

---

### Skenario 3: Perawat Membaca Semua `nurse_notes`, Tetapi GAGAL Mengubah/Menghapus Catatan Perawat Lain
```sql
BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL "request.jwt.claims" = '{"sub": "<UUID_PERAWAT_2>", "role": "authenticated"}';

  -- 1. Perawat 2 dapat membaca catatan yang dibuat oleh Perawat 1
  SELECT id, patient_id, nurse_id, note FROM public.nurse_notes;

  -- 2. Perawat 2 mencoba mengubah catatan milik Perawat 1
  UPDATE public.nurse_notes SET note = 'Diubah paksa' WHERE nurse_id = '<UUID_PERAWAT_1>';

  -- 3. Perawat 2 mencoba menghapus catatan milik Perawat 1
  DELETE FROM public.nurse_notes WHERE nurse_id = '<UUID_PERAWAT_1>';
ROLLBACK;
```
- **Hasil yang diharapkan:**  
  `SELECT` menampilkan catatan milik Perawat 1. Namun `UPDATE` dan `DELETE` oleh Perawat 2 menghasilkan **0 baris terpengaruh** (hanya penulis asli `nurse_id = auth.uid()` yang dapat mengubah atau menghapus catatannya).

---

### Skenario 4: Perawat Mana Pun Dapat Membuat & Mengubah `medication_schedules`, Tetapi GAGAL Mengubah `patient_id` / `created_by`
```sql
BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL "request.jwt.claims" = '{"sub": "<UUID_PERAWAT_2>", "role": "authenticated"}';

  -- 1. Perawat 2 membuat jadwal obat untuk Pasien B (berhasil)
  INSERT INTO public.medication_schedules (patient_id, drug_name, dose, times, created_by)
  VALUES ('<UUID_PASIEN_B>', 'Metformin', '500 mg', ARRAY['08:00'], '<UUID_PERAWAT_2>');

  -- 2. Perawat 2 mengubah dosis jadwal milik Pasien A (berhasil)
  UPDATE public.medication_schedules SET dose = '850 mg' WHERE patient_id = '<UUID_PASIEN_A>';
ROLLBACK;
```
*Uji pembatasan kolom `UPDATE` pada `medication_schedules`:*
```sql
BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL "request.jwt.claims" = '{"sub": "<UUID_PERAWAT_2>", "role": "authenticated"}';

  -- Percobaan mengubah patient_id atau created_by harus ditolak
  UPDATE public.medication_schedules SET patient_id = '<UUID_PASIEN_B>' WHERE patient_id = '<UUID_PASIEN_A>';
  UPDATE public.medication_schedules SET created_by = '<UUID_PERAWAT_2>' WHERE patient_id = '<UUID_PASIEN_A>';
ROLLBACK;
```
- **Hasil yang diharapkan:**  
  `INSERT` dan `UPDATE dose` berhasil. Percobaan `UPDATE patient_id` maupun `UPDATE created_by` ditolak dengan pesan **permission denied for table medication_schedules**.

---

### Skenario 5: Pasien A TIDAK Melihat Data, Kontak Pribadi, Catatan Perawat, Maupun Baris View Pasien B
```sql
BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL "request.jwt.claims" = '{"sub": "<UUID_PASIEN_A>", "role": "authenticated"}';

  SELECT id, patient_id, value_mgdl FROM public.glucose_logs;
  SELECT id, name, patient_id FROM public.emergency_contacts;
  SELECT id, patient_id, note FROM public.nurse_notes;
  SELECT patient_id, full_name FROM public.v_patient_overview;
ROLLBACK;
```
- **Hasil yang diharapkan:**  
  - `glucose_logs`: hanya baris milik Pasien A.
  - `emergency_contacts`: hanya kontak umum (`patient_id IS NULL`) dan kontak pribadi Pasien A (kontak Pasien B tidak muncul).
  - `nurse_notes`: hanya catatan untuk Pasien A.
  - `v_patient_overview`: hanya **1 baris** (milik Pasien A sendiri; Pasien B tidak muncul).

---

### Skenario 6: Pasien TIDAK Membaca Profil Perawat Maupun Profil Pasien Lain
```sql
BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL "request.jwt.claims" = '{"sub": "<UUID_PASIEN_A>", "role": "authenticated"}';

  SELECT id, full_name, role FROM public.profiles;
ROLLBACK;
```
- **Hasil yang diharapkan:**  
  Hanya mengembalikan **1 baris** (profil Pasien A sendiri). Profil perawat maupun Pasien B tidak terlihat.

---

### Skenario 7: Tanpa Login (`anon`) Tidak Ada Data Terbaca (Termasuk `v_patient_overview`)
```sql
BEGIN;
  SET LOCAL ROLE anon;

  SELECT * FROM public.profiles;
  SELECT * FROM public.glucose_logs;
  SELECT * FROM public.glucose_reference_ranges;
  SELECT * FROM public.emergency_contacts;
  SELECT * FROM public.nurse_notes;
  SELECT * FROM public.v_patient_overview;
ROLLBACK;
```
- **Hasil yang diharapkan:**  
  Seluruh tabel mengembalikan **0 baris**, dan akses `v_patient_overview` ditolak (**permission denied**) atau 0 baris karena `REVOKE ALL ... FROM PUBLIC, anon`.

---

### Skenario 8: Pasien Tetap GAGAL Mengubah Kolom `role` Sendiri
```sql
BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL "request.jwt.claims" = '{"sub": "<UUID_PASIEN_A>", "role": "authenticated"}';

  -- Percobaan eskalasi hak akses (ditolak)
  UPDATE public.profiles SET role = 'nurse' WHERE id = '<UUID_PASIEN_A>';
ROLLBACK;
```
- **Hasil yang diharapkan:**  
  Transaksi ditolak (**permission denied** pada kolom `role`).

---

### Skenario 9: Pendaftaran Mandiri via API dengan Metadata `role = 'nurse'` Tetap Menjadi `'patient'`
```javascript
const { data, error } = await supabase.auth.signUp({
  email: '<EMAIL_PENYUSUP>',
  password: '<PASSWORD_AKUN>',
  options: {
    data: {
      full_name: 'Penyusup Role',
      role: 'nurse'
    }
  }
});
```
Periksa di `public.profiles`:
```sql
SELECT id, full_name, role FROM public.profiles
WHERE id = (SELECT id FROM auth.users WHERE email = '<EMAIL_PENYUSUP>');
```
- **Hasil yang diharapkan:**  
  Kolom `role` bernilai `'patient'`. Trigger `handle_new_user()` mengabaikan metadata `role` dari klien.

---

## Tahap 3: Skenario Uji Jadwal Obat (`07_jadwal_obat.sql`)

### Skenario 10: Pasien A Tidak Melihat `medication_schedules` maupun `schedule_logs` Pasien B
```sql
BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL "request.jwt.claims" = '{"sub": "<UUID_PASIEN_A>", "role": "authenticated"}';

  SELECT id, patient_id, drug_name FROM public.medication_schedules;
  SELECT id, patient_id, schedule_id FROM public.schedule_logs;
ROLLBACK;
```
- **Hasil yang diharapkan:** Hanya baris milik Pasien A yang tampil.

---

### Skenario 11: Pasien Gagal `INSERT` Log untuk Jadwal Pasien Lain, Jadwal Tidak Ada, atau `due_at` > 60 Menit ke Depan
```sql
BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL "request.jwt.claims" = '{"sub": "<UUID_PASIEN_A>", "role": "authenticated"}';

  -- 1. Jadwal milik Pasien B (harus ditolak RLS)
  INSERT INTO public.schedule_logs (patient_id, schedule_type, schedule_id, due_at)
  VALUES ('<UUID_PASIEN_A>', 'medication', '<UUID_JADWAL_PASIEN_B>', date_trunc('minute', now()));
ROLLBACK;

BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL "request.jwt.claims" = '{"sub": "<UUID_PASIEN_A>", "role": "authenticated"}';

  -- 2. Jadwal tidak ada (harus ditolak RLS)
  INSERT INTO public.schedule_logs (patient_id, schedule_type, schedule_id, due_at)
  VALUES ('<UUID_PASIEN_A>', 'medication', '00000000-0000-0000-0000-000000000000', date_trunc('minute', now()));
ROLLBACK;

BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL "request.jwt.claims" = '{"sub": "<UUID_PASIEN_A>", "role": "authenticated"}';

  -- 3. due_at jauh di masa depan (> 60 menit) (harus ditolak RLS)
  INSERT INTO public.schedule_logs (patient_id, schedule_type, schedule_id, due_at)
  VALUES ('<UUID_PASIEN_A>', 'medication', '<UUID_JADWAL_PASIEN_A>', date_trunc('minute', now() + interval '5 hours'));
ROLLBACK;
```
- **Hasil yang diharapkan:** Ketiga kueri ditolak oleh policy RLS `schedule_logs_insert_policy`.

---

### Skenario 12: Validasi Trigger `schedule_logs` (Jam Tidak Cocok, > 4 Hari, Setelah `stopped_at`, & Timpa `done_at`/`status`)
*(Gunakan `<UUID_JADWAL_PASIEN_A>` yang memiliki `times = ARRAY['08:00']` dan `created_at` lampau)*
```sql
BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL "request.jwt.claims" = '{"sub": "<UUID_PASIEN_A>", "role": "authenticated"}';

  -- 1. Jam due_at tidak cocok dengan times jadwal (mis. 09:15 WIB = 02:15 UTC) -> DITOLAK trigger
  INSERT INTO public.schedule_logs (patient_id, schedule_type, schedule_id, due_at)
  VALUES ('<UUID_PASIEN_A>', 'medication', '<UUID_JADWAL_PASIEN_A>', (current_date::text || ' 02:15:00+00')::timestamptz);
ROLLBACK;

BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL "request.jwt.claims" = '{"sub": "<UUID_PASIEN_A>", "role": "authenticated"}';

  -- 2. due_at lebih dari 4 hari lalu -> DITOLAK trigger
  INSERT INTO public.schedule_logs (patient_id, schedule_type, schedule_id, due_at)
  VALUES ('<UUID_PASIEN_A>', 'medication', '<UUID_JADWAL_PASIEN_A>', ((current_date - 5)::text || ' 01:00:00+00')::timestamptz);
ROLLBACK;
```
*Uji `stopped_at` & penimpaan `done_at`/`status` palsu + duplikat `(schedule_id, due_at)`:*
```sql
BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL "request.jwt.claims" = '{"sub": "<UUID_PASIEN_A>", "role": "authenticated"}';

  -- Kirim status='pending' dan done_at palsu (tahun 2020) untuk dosis sah hari ini 08:00 WIB (01:00 UTC)
  INSERT INTO public.schedule_logs (patient_id, schedule_type, schedule_id, due_at, done_at, status)
  VALUES ('<UUID_PASIEN_A>', 'medication', '<UUID_JADWAL_PASIEN_A>', (current_date::text || ' 01:00:00+00')::timestamptz, '2020-01-01T00:00:00Z', 'pending');

  -- Pastikan done_at = now() dan status = 'done'
  SELECT due_at, done_at, status FROM public.schedule_logs WHERE schedule_id = '<UUID_JADWAL_PASIEN_A>';

  -- INSERT dobel pada (schedule_id, due_at) yang sama -> DITOLAK uq_schedule_logs_schedule_due
  INSERT INTO public.schedule_logs (patient_id, schedule_type, schedule_id, due_at)
  VALUES ('<UUID_PASIEN_A>', 'medication', '<UUID_JADWAL_PASIEN_A>', (current_date::text || ' 01:00:00+00')::timestamptz);
ROLLBACK;
```
*(Uji `stopped_at`: set `stopped_at = now() - interval '1 hour'` pada jadwal uji, lalu coba `INSERT` log untuk `due_at >= stopped_at` -> harus ditolak dengan pesan jadwal sudah dihentikan.)*

---

### Skenario 13: Pasien dan Perawat Tidak Dapat Mengubah/Menghapus `schedule_logs`; Perawat Gagal `INSERT` Log
```sql
BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL "request.jwt.claims" = '{"sub": "<UUID_PASIEN_A>", "role": "authenticated"}';

  -- Pasien gagal UPDATE maupun DELETE log
  UPDATE public.schedule_logs SET status = 'pending' WHERE patient_id = '<UUID_PASIEN_A>';
  DELETE FROM public.schedule_logs WHERE patient_id = '<UUID_PASIEN_A>';
ROLLBACK;

BEGIN;
  SET LOCAL ROLE authenticated;
  SET LOCAL "request.jwt.claims" = '{"sub": "<UUID_PERAWAT_1>", "role": "authenticated"}';

  -- Perawat gagal INSERT, UPDATE, maupun DELETE schedule_logs
  INSERT INTO public.schedule_logs (patient_id, schedule_type, schedule_id, due_at)
  VALUES ('<UUID_PASIEN_A>', 'medication', '<UUID_JADWAL_PASIEN_A>', (current_date::text || ' 01:00:00+00')::timestamptz);
ROLLBACK;
```
- **Hasil yang diharapkan:** `UPDATE` ditolak (`permission denied`), `DELETE` 0 baris, dan `INSERT` oleh perawat ditolak RLS.

---

### Skenario 14: Penghapusan `medication_schedules` yang Punya Log Ditolak, Tetapi Hapus Akun Pasien (Cascade) Berhasil
```sql
-- 1. Hapus satu jadwal yang sudah memiliki schedule_logs -> HARUS DITOLAK
BEGIN;
  DELETE FROM public.medication_schedules WHERE id = '<UUID_JADWAL_YANG_PUNYA_LOG>';
COMMIT; -- akan gagal di COMMIT atau DELETE dengan error foreign key fk_schedule_logs_medication
```
```sql
-- 2. Hapus akun profil pasien uji yang memiliki jadwal DAN log (CASCADE ke kedua tabel) -> HARUS BERHASIL (lalu ROLLBACK)
BEGIN;
  DELETE FROM public.profiles WHERE id = '<UUID_PASIEN_A>';
ROLLBACK;
```

---

### Skenario 15: Fixture Verifikasi Konsistensi `v_patient_overview.missed_dose_count_3d` vs Helper JS
*(Cocok dengan fixture pada `src/lib/doseSchedule.test.js`! Jalankan dalam `BEGIN ... ROLLBACK` sebagai superuser atau dengan impersonate Perawat)*

> [!WARNING]
> **Pengingat:** Menjalankan `SELECT ... FROM v_patient_overview` saat belum ada data jadwal pada tabel `medication_schedules` **tidak membuktikan** view bebas error maupun benar, karena subquery `LATERAL` hanya mengeksekusi perhitungan `dose_date` & `due_at` saat terdapat baris jadwal. Uji ini wajib dijalankan dengan menyisipkan jadwal nyata di dalam transaksi `BEGIN ... ROLLBACK`.

```sql
BEGIN;
  -- Buat jadwal nyata relatif terhadap tanggal hari ini di Asia/Jakarta (tanpa mengubah data permanen):
  -- Jadwal dimulai 3 hari lalu (d_today - 3) pukul 00:00 WIB dengan 2 jam minum (08:00 & 20:00),
  -- namun created_at diset 2 hari lalu (d_today - 2) pukul 12:00 WIB agar dosis hari pertama & pagi ke-2 diabaikan,
  -- dan stopped_at diset hari ini pukul 00:00 WIB agar dosis hari ini tidak ikut dihitung.
  -- Hasil: hanya ada 4 dosis valid dalam 72 jam terakhir (d_today-2 20:00, d_today-1 08:00, d_today-1 20:00, dan jika 1 sudah 'done' -> tersisa 3 terlewat).
  WITH wib AS (
    SELECT (now() AT TIME ZONE 'Asia/Jakarta')::date AS d_today
  ),
  new_sched AS (
    INSERT INTO public.medication_schedules (
      patient_id, drug_name, dose, times, start_date, end_date, created_by, created_at, stopped_at
    )
    SELECT
      '<UUID_PASIEN_A>',
      'Metformin Fixture',
      '500 mg',
      ARRAY['08:00', '20:00'],
      wib.d_today - 3,
      wib.d_today + 2,
      '<UUID_PERAWAT_1>',
      ((wib.d_today - 2) + time '12:00') AT TIME ZONE 'Asia/Jakarta',
      (wib.d_today + time '00:00') AT TIME ZONE 'Asia/Jakarta'
    FROM wib
    RETURNING id, patient_id, start_date
  )
  -- Catat 1 dosis sebagai 'done' (mis. dosis d_today - 2 pukul 20:00 WIB)
  INSERT INTO public.schedule_logs (patient_id, schedule_type, schedule_id, due_at)
  SELECT
    ns.patient_id,
    'medication',
    ns.id,
    (((ns.start_date + 1) + time '20:00') AT TIME ZONE 'Asia/Jakarta')
  FROM new_sched ns;

  -- Uji kueri view sebagai Perawat 1 (atau langsung sebagai superuser)
  SELECT patient_id, full_name, missed_dose_count_3d
  FROM public.v_patient_overview
  WHERE patient_id = '<UUID_PASIEN_A>';
ROLLBACK;
```
- **Hasil yang diharapkan:**  
  1. Kueri berjalan **tanpa error** `invalid input syntax for type timestamp`.
  2. Jika Pasien A sebelumnya belum punya jadwal lain, kolom `missed_dose_count_3d` bernilai tepat **2** (atau **3** jika `d_today - 2 08:00` juga masuk dan belum dicatat; cocokkan dengan `countMissedDoses72h()` di `src/lib/doseSchedule.js` dengan input yang sama).
