-- ==============================================================================
-- 06_akses_perawat_setara.sql — Perubahan Model Akses Perawat Setara (Opsi A)
--
-- PERHATIAN:
-- Berkas ini dijalankan SEKALI SAJA secara manual di Supabase SQL Editor pada
-- database yang SUDAH BERJALAN (setelah 05_perubahan_lingkup.sql).
-- Perubahan di bawah memperluas hak akses baca/tulis untuk peran 'nurse' agar
-- semua perawat terdaftar dapat memantau seluruh pasien secara setara.
-- ==============================================================================

BEGIN;

-- ------------------------------------------------------------------------------
-- 1. FUNGSI PEMBANTU BARU: public.is_nurse()
-- Memverifikasi apakah pengguna terotentikasi saat ini memiliki role 'nurse'.
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_nurse()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = (SELECT auth.uid())
      AND role = 'nurse'
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_nurse() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_nurse() TO authenticated;

-- ------------------------------------------------------------------------------
-- 2. [PERLUASAN AKSES] TABEL: profiles
-- Pasien hanya membaca profil miliknya.
-- Seluruh perawat dapat membaca semua profil (pasien dan perawat lain).
-- Pembatasan kolom UPDATE pada profiles (hanya full_name, phone) tidak diubah.
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "profiles_select_policy" ON public.profiles;
CREATE POLICY "profiles_select_policy"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    id = (SELECT auth.uid())
    OR public.is_nurse()
  );

-- ------------------------------------------------------------------------------
-- 3. [PERLUASAN AKSES] TABEL: patient_details
-- Pasien membaca dan mengelola datanya sendiri.
-- Seluruh perawat dapat membaca, menambah, dan memperbarui detail pasien mana pun.
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "patient_details_select_policy" ON public.patient_details;
CREATE POLICY "patient_details_select_policy"
  ON public.patient_details
  FOR SELECT
  TO authenticated
  USING (
    patient_id = (SELECT auth.uid())
    OR public.is_nurse()
  );

DROP POLICY IF EXISTS "patient_details_insert_policy" ON public.patient_details;
CREATE POLICY "patient_details_insert_policy"
  ON public.patient_details
  FOR INSERT
  TO authenticated
  WITH CHECK (
    patient_id = (SELECT auth.uid())
    OR public.is_nurse()
  );

DROP POLICY IF EXISTS "patient_details_update_policy" ON public.patient_details;
CREATE POLICY "patient_details_update_policy"
  ON public.patient_details
  FOR UPDATE
  TO authenticated
  USING (
    patient_id = (SELECT auth.uid())
    OR public.is_nurse()
  )
  WITH CHECK (
    patient_id = (SELECT auth.uid())
    OR public.is_nurse()
  );

-- ------------------------------------------------------------------------------
-- 4. [PERLUASAN AKSES BACA] TABEL: glucose_logs
-- Perawat HANYA boleh SELECT semua catatan glukosa pasien (tidak boleh menulis/hapus).
-- Pasien tetap memiliki akses penuh (CRUD) atas catatannya sendiri.
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "glucose_logs_select_policy" ON public.glucose_logs;
CREATE POLICY "glucose_logs_select_policy"
  ON public.glucose_logs
  FOR SELECT
  TO authenticated
  USING (
    patient_id = (SELECT auth.uid())
    OR public.is_nurse()
  );

-- ------------------------------------------------------------------------------
-- 5. [PERLUASAN AKSES] TABEL: medication_schedules
-- Pasien hanya membaca jadwal miliknya.
-- Seluruh perawat boleh SELECT/INSERT/UPDATE/DELETE jadwal pasien mana pun
-- (INSERT wajib created_by = auth.uid()).
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "medication_schedules_select_policy" ON public.medication_schedules;
CREATE POLICY "medication_schedules_select_policy"
  ON public.medication_schedules
  FOR SELECT
  TO authenticated
  USING (
    patient_id = (SELECT auth.uid())
    OR public.is_nurse()
  );

DROP POLICY IF EXISTS "medication_schedules_insert_policy" ON public.medication_schedules;
CREATE POLICY "medication_schedules_insert_policy"
  ON public.medication_schedules
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_nurse()
    AND created_by = (SELECT auth.uid())
  );

DROP POLICY IF EXISTS "medication_schedules_update_policy" ON public.medication_schedules;
CREATE POLICY "medication_schedules_update_policy"
  ON public.medication_schedules
  FOR UPDATE
  TO authenticated
  USING (public.is_nurse())
  WITH CHECK (public.is_nurse());

DROP POLICY IF EXISTS "medication_schedules_delete_policy" ON public.medication_schedules;
CREATE POLICY "medication_schedules_delete_policy"
  ON public.medication_schedules
  FOR DELETE
  TO authenticated
  USING (public.is_nurse());

-- Pembatasan kolom UPDATE medication_schedules: mencegah perubahan patient_id atau created_by
REVOKE UPDATE ON public.medication_schedules FROM anon, authenticated;
GRANT UPDATE (drug_name, dose, times, start_date, end_date) ON public.medication_schedules TO authenticated;

-- ------------------------------------------------------------------------------
-- 6. [PERLUASAN AKSES BACA] TABEL: schedule_logs
-- Perawat HANYA boleh SELECT semua log pelaksanaan jadwal.
-- Pasien tetap membaca dan menulis log miliknya sendiri.
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "schedule_logs_select_policy" ON public.schedule_logs;
CREATE POLICY "schedule_logs_select_policy"
  ON public.schedule_logs
  FOR SELECT
  TO authenticated
  USING (
    patient_id = (SELECT auth.uid())
    OR public.is_nurse()
  );

-- ------------------------------------------------------------------------------
-- 7. [PERLUASAN AKSES] TABEL: emergency_contacts
-- Pasien hanya SELECT kontak umum (patient_id IS NULL) dan miliknya.
-- Seluruh perawat boleh SELECT/INSERT/UPDATE/DELETE semua kontak darurat.
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "emergency_contacts_select_policy" ON public.emergency_contacts;
CREATE POLICY "emergency_contacts_select_policy"
  ON public.emergency_contacts
  FOR SELECT
  TO authenticated
  USING (
    patient_id IS NULL
    OR patient_id = (SELECT auth.uid())
    OR public.is_nurse()
  );

DROP POLICY IF EXISTS "emergency_contacts_insert_policy" ON public.emergency_contacts;
CREATE POLICY "emergency_contacts_insert_policy"
  ON public.emergency_contacts
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_nurse());

DROP POLICY IF EXISTS "emergency_contacts_update_policy" ON public.emergency_contacts;
CREATE POLICY "emergency_contacts_update_policy"
  ON public.emergency_contacts
  FOR UPDATE
  TO authenticated
  USING (public.is_nurse())
  WITH CHECK (public.is_nurse());

DROP POLICY IF EXISTS "emergency_contacts_delete_policy" ON public.emergency_contacts;
CREATE POLICY "emergency_contacts_delete_policy"
  ON public.emergency_contacts
  FOR DELETE
  TO authenticated
  USING (public.is_nurse());

-- ------------------------------------------------------------------------------
-- 8. [PERLUASAN AKSES] TABEL: nurse_notes
-- Pasien hanya membaca catatan miliknya.
-- Perawat boleh SELECT semua catatan pasien, INSERT dengan nurse_id = dirinya,
-- serta UPDATE/DELETE HANYA catatan miliknya sendiri (nurse_id = dirinya).
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "nurse_notes_select_policy" ON public.nurse_notes;
CREATE POLICY "nurse_notes_select_policy"
  ON public.nurse_notes
  FOR SELECT
  TO authenticated
  USING (
    patient_id = (SELECT auth.uid())
    OR public.is_nurse()
  );

DROP POLICY IF EXISTS "nurse_notes_insert_policy" ON public.nurse_notes;
CREATE POLICY "nurse_notes_insert_policy"
  ON public.nurse_notes
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_nurse()
    AND nurse_id = (SELECT auth.uid())
  );

DROP POLICY IF EXISTS "nurse_notes_update_policy" ON public.nurse_notes;
CREATE POLICY "nurse_notes_update_policy"
  ON public.nurse_notes
  FOR UPDATE
  TO authenticated
  USING (
    public.is_nurse()
    AND nurse_id = (SELECT auth.uid())
  )
  WITH CHECK (
    public.is_nurse()
    AND nurse_id = (SELECT auth.uid())
  );

DROP POLICY IF EXISTS "nurse_notes_delete_policy" ON public.nurse_notes;
CREATE POLICY "nurse_notes_delete_policy"
  ON public.nurse_notes
  FOR DELETE
  TO authenticated
  USING (
    public.is_nurse()
    AND nurse_id = (SELECT auth.uid())
  );

-- Pembatasan kolom UPDATE nurse_notes: hanya kolom note yang boleh diubah penulisnya
REVOKE UPDATE ON public.nurse_notes FROM anon, authenticated;
GRANT UPDATE (note) ON public.nurse_notes TO authenticated;

-- ------------------------------------------------------------------------------
-- 9. VIEW RINGKASAN PASIEN UNTUK DASHBOARD & DAFTAR PASIEN (security_invoker = true)
-- Satu sumber kebenaran kalkulasi risk_level dan priority_weight di database.
-- Menggunakan LATERAL join dan indeks idx_glucose_logs_patient_measured (patient_id, measured_at DESC).
-- View ini tetap tunduk penuh pada RLS pemanggil (tidak melewati RLS).
-- TODO: Ambang batas waktu (3 hari), kriteria hipoglikemia ('low'), dan kriteria
--       hiperglikemia berulang (2 dari 3 'high') adalah definisi operasional awal
--       dan harus disepakati bersama dosen pembimbing serta dirujuk ke pedoman resmi.
-- TODO: urutan prioritas dan ambang 3 hari disepakati dengan pembimbing.
-- TODO: Aturan keterlambatan jadwal minum obat akan ditambahkan pada Tugas 7.
-- ------------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.v_patient_overview
WITH (security_invoker = true) AS
SELECT
  p.id AS patient_id,
  p.full_name,
  lat.last_value,
  lat.last_test_type,
  lat.last_category,
  lat.last_measured_at,
  CASE
    WHEN lat.last_measured_at IS NULL OR lat.last_measured_at < (now() - interval '3 days') THEN 'no_data'
    WHEN lat.last_category = 'low' THEN 'high'
    WHEN lat.last_category = 'high' OR lat.high_count_last_3 >= 2 THEN 'attention'
    ELSE 'none'
  END AS risk_level,
  CASE
    WHEN lat.last_measured_at IS NULL OR lat.last_measured_at < (now() - interval '3 days') THEN 3
    WHEN lat.last_category = 'low' THEN 1
    WHEN lat.last_category = 'high' OR lat.high_count_last_3 >= 2 THEN 2
    ELSE 4
  END AS priority_weight
FROM public.profiles p
LEFT JOIN LATERAL (
  SELECT
    (ARRAY_AGG(g.value_mgdl ORDER BY g.measured_at DESC, g.created_at DESC))[1] AS last_value,
    (ARRAY_AGG(g.test_type ORDER BY g.measured_at DESC, g.created_at DESC))[1] AS last_test_type,
    (ARRAY_AGG(g.category ORDER BY g.measured_at DESC, g.created_at DESC))[1] AS last_category,
    (ARRAY_AGG(g.measured_at ORDER BY g.measured_at DESC, g.created_at DESC))[1] AS last_measured_at,
    COUNT(*) FILTER (WHERE g.category = 'high') AS high_count_last_3
  FROM (
    SELECT g0.value_mgdl, g0.test_type, g0.category, g0.measured_at, g0.created_at
    FROM public.glucose_logs g0
    WHERE g0.patient_id = p.id
      AND g0.measured_at >= (now() - interval '30 days')
    ORDER BY g0.measured_at DESC, g0.created_at DESC
    LIMIT 3
  ) g
) lat ON true
WHERE p.role = 'patient';

REVOKE ALL ON public.v_patient_overview FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.v_patient_overview TO authenticated;

-- ------------------------------------------------------------------------------
-- 10. HAPUS FUNGSI LAMA public.is_assigned_nurse(uuid) TANPA CASCADE
-- Tabel patient_nurse tetap dipertahankan sebagai tabel legacy.
-- ------------------------------------------------------------------------------
DROP FUNCTION IF EXISTS public.is_assigned_nurse(uuid);

COMMIT;

-- ==============================================================================
-- KUERI VERIFIKASI (jalankan setelah COMMIT untuk memastikan migrasi berhasil)
-- ==============================================================================

-- 1. Daftar seluruh policy aktif per tabel
-- SELECT tablename, policyname, cmd, roles, qual, with_check
-- FROM pg_policies
-- WHERE schemaname = 'public'
-- ORDER BY tablename, cmd, policyname;

-- 2. Pastikan fungsi is_assigned_nurse sudah terhapus (hasil harus NULL)
-- SELECT to_regproc('public.is_assigned_nurse') AS is_assigned_nurse_exists;

-- 3. Periksa hak akses pada view public.v_patient_overview
-- SELECT grantee, privilege_type
-- FROM information_schema.role_table_grants
-- WHERE table_schema = 'public'
--   AND table_name = 'v_patient_overview'
-- ORDER BY grantee, privilege_type;
