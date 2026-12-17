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
