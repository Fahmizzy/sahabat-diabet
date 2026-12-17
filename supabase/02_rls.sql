-- ==============================================================================
-- Untuk database BARU. Database yang sudah berjalan memakai berkas 05, 06, dan 07 dan jangan menjalankan ulang berkas ini.
-- 02_rls.sql — SahabatDiabet (Self-Monitoring Diabetes Melitus)
-- Kebijakan Row Level Security (RLS) untuk Semua Tabel
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. TABEL: profiles
-- ------------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_policy"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    id = (SELECT auth.uid())
    OR public.is_nurse()
  );

CREATE POLICY "profiles_update_policy"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (id = (SELECT auth.uid()))
  WITH CHECK (id = (SELECT auth.uid()));

-- ------------------------------------------------------------------------------
-- 2. TABEL: patient_nurse
-- ------------------------------------------------------------------------------
ALTER TABLE public.patient_nurse ENABLE ROW LEVEL SECURITY;

CREATE POLICY "patient_nurse_select_policy"
  ON public.patient_nurse
  FOR SELECT
  TO authenticated
  USING (
    patient_id = (SELECT auth.uid())
    OR nurse_id = (SELECT auth.uid())
  );

-- ------------------------------------------------------------------------------
-- 3. TABEL: patient_details
-- ------------------------------------------------------------------------------
ALTER TABLE public.patient_details ENABLE ROW LEVEL SECURITY;

CREATE POLICY "patient_details_select_policy"
  ON public.patient_details
  FOR SELECT
  TO authenticated
  USING (
    patient_id = (SELECT auth.uid())
    OR public.is_nurse()
  );

CREATE POLICY "patient_details_insert_policy"
  ON public.patient_details
  FOR INSERT
  TO authenticated
  WITH CHECK (
    patient_id = (SELECT auth.uid())
    OR public.is_nurse()
  );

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
-- 4. TABEL: glucose_reference_ranges
-- Hanya baca (SELECT) untuk pengguna terotentikasi
-- ------------------------------------------------------------------------------
ALTER TABLE public.glucose_reference_ranges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "glucose_reference_ranges_select_policy"
  ON public.glucose_reference_ranges
  FOR SELECT
  TO authenticated
  USING (true);

-- ------------------------------------------------------------------------------
-- 5. TABEL: glucose_logs
-- Pasien memiliki hak penuh atas catatan miliknya, seluruh perawat hanya membaca
-- ------------------------------------------------------------------------------
ALTER TABLE public.glucose_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "glucose_logs_select_policy"
  ON public.glucose_logs
  FOR SELECT
  TO authenticated
  USING (
    patient_id = (SELECT auth.uid())
    OR public.is_nurse()
  );

CREATE POLICY "glucose_logs_insert_policy"
  ON public.glucose_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (
    patient_id = (SELECT auth.uid())
  );

CREATE POLICY "glucose_logs_update_policy"
  ON public.glucose_logs
  FOR UPDATE
  TO authenticated
  USING (
    patient_id = (SELECT auth.uid())
  )
  WITH CHECK (
    patient_id = (SELECT auth.uid())
  );

CREATE POLICY "glucose_logs_delete_policy"
  ON public.glucose_logs
  FOR DELETE
  TO authenticated
  USING (
    patient_id = (SELECT auth.uid())
  );

-- ------------------------------------------------------------------------------
-- 6. TABEL: medication_schedules
-- Pasien hanya membaca; INSERT/UPDATE/DELETE oleh seluruh perawat terdaftar.
-- created_by wajib mencatat ID perawat yang melakukan penambahan.
-- ------------------------------------------------------------------------------
ALTER TABLE public.medication_schedules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "medication_schedules_select_policy"
  ON public.medication_schedules
  FOR SELECT
  TO authenticated
  USING (
    patient_id = (SELECT auth.uid())
    OR public.is_nurse()
  );

CREATE POLICY "medication_schedules_insert_policy"
  ON public.medication_schedules
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_nurse()
    AND created_by = (SELECT auth.uid())
  );

CREATE POLICY "medication_schedules_update_policy"
  ON public.medication_schedules
  FOR UPDATE
  TO authenticated
  USING (
    public.is_nurse()
  )
  WITH CHECK (
    public.is_nurse()
  );

CREATE POLICY "medication_schedules_delete_policy"
  ON public.medication_schedules
  FOR DELETE
  TO authenticated
  USING (
    public.is_nurse()
  );

-- ------------------------------------------------------------------------------
-- 7. TABEL: schedule_logs
-- Pasien hanya membaca dan menambah catatan 'Sudah diminum' untuk jadwal miliknya
-- (tanpa UPDATE dan tanpa DELETE).
-- Seluruh perawat HANYA dapat membaca.
-- ------------------------------------------------------------------------------
ALTER TABLE public.schedule_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "schedule_logs_select_policy"
  ON public.schedule_logs
  FOR SELECT
  TO authenticated
  USING (
    patient_id = (SELECT auth.uid())
    OR public.is_nurse()
  );

CREATE POLICY "schedule_logs_insert_policy"
  ON public.schedule_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (
    patient_id = (SELECT auth.uid())
    AND schedule_type = 'medication'
    AND EXISTS (
      SELECT 1
      FROM public.medication_schedules ms
      WHERE ms.id = schedule_logs.schedule_id
        AND ms.patient_id = (SELECT auth.uid())
    )
    AND due_at <= (now() + interval '60 minutes')
  );

-- ------------------------------------------------------------------------------
-- 8. TABEL: education_articles
-- Pasien hanya melihat artikel published = true. Perawat/admin melihat semua dan mengelola konten.
-- ------------------------------------------------------------------------------
ALTER TABLE public.education_articles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "education_articles_select_policy"
  ON public.education_articles
  FOR SELECT
  TO authenticated
  USING (
    published = true
    OR public.current_user_role() IN ('nurse', 'admin')
  );

CREATE POLICY "education_articles_insert_policy"
  ON public.education_articles
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.current_user_role() IN ('nurse', 'admin')
  );

CREATE POLICY "education_articles_update_policy"
  ON public.education_articles
  FOR UPDATE
  TO authenticated
  USING (
    public.current_user_role() IN ('nurse', 'admin')
  )
  WITH CHECK (
    public.current_user_role() IN ('nurse', 'admin')
  );

CREATE POLICY "education_articles_delete_policy"
  ON public.education_articles
  FOR DELETE
  TO authenticated
  USING (
    public.current_user_role() IN ('nurse', 'admin')
  );

-- ------------------------------------------------------------------------------
-- 9. TABEL: emergency_contacts
-- Pasien HANYA membaca kontak (umum + miliknya).
-- Seluruh kontak (umum maupun pasien) dikelola oleh perawat terdaftar (is_nurse).
-- ------------------------------------------------------------------------------
ALTER TABLE public.emergency_contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "emergency_contacts_select_policy"
  ON public.emergency_contacts
  FOR SELECT
  TO authenticated
  USING (
    patient_id IS NULL
    OR patient_id = (SELECT auth.uid())
    OR public.is_nurse()
  );

CREATE POLICY "emergency_contacts_insert_policy"
  ON public.emergency_contacts
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_nurse());

CREATE POLICY "emergency_contacts_update_policy"
  ON public.emergency_contacts
  FOR UPDATE
  TO authenticated
  USING (public.is_nurse())
  WITH CHECK (public.is_nurse());

CREATE POLICY "emergency_contacts_delete_policy"
  ON public.emergency_contacts
  FOR DELETE
  TO authenticated
  USING (public.is_nurse());

-- ------------------------------------------------------------------------------
-- 10. TABEL: nurse_notes
-- Pasien hanya membaca catatan miliknya; perawat membaca semua catatan pasien,
-- membuat dengan nurse_id = dirinya, dan mengubah/menghapus catatan miliknya sendiri.
-- ------------------------------------------------------------------------------
ALTER TABLE public.nurse_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "nurse_notes_select_policy"
  ON public.nurse_notes
  FOR SELECT
  TO authenticated
  USING (
    patient_id = (SELECT auth.uid())
    OR public.is_nurse()
  );

CREATE POLICY "nurse_notes_insert_policy"
  ON public.nurse_notes
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_nurse()
    AND nurse_id = (SELECT auth.uid())
  );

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

CREATE POLICY "nurse_notes_delete_policy"
  ON public.nurse_notes
  FOR DELETE
  TO authenticated
  USING (
    public.is_nurse()
    AND nurse_id = (SELECT auth.uid())
  );
