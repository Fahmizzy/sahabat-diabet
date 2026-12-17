-- ==============================================================================
-- 07_jadwal_obat.sql — Pengingat Jadwal Minum Obat (Tugas 7 / F2)
--
-- PERHATIAN:
-- Berkas ini dijalankan SEKALI SAJA secara manual di Supabase SQL Editor pada
-- database yang SUDAH BERJALAN (setelah 05_perubahan_lingkup.sql dan
-- 06_akses_perawat_setara.sql).
-- Berkas ini memperketat integritas data jadwal & log kepatuhan obat,
-- mencabut hak UPDATE pasien pada schedule_logs, serta menambahkan kolom
-- missed_dose_count_3d di akhir view public.v_patient_overview.
-- ==============================================================================

BEGIN;

-- ------------------------------------------------------------------------------
-- 1. PENANGANAN BARIS YATIM PADA schedule_logs
-- Pastikan tidak ada schedule_logs yang schedule_id-nya tidak ada di medication_schedules
-- sebelum Foreign Key dipasang.
-- ------------------------------------------------------------------------------
DO $$
DECLARE
  v_orphan_count integer;
BEGIN
  SELECT COUNT(*) INTO v_orphan_count
  FROM public.schedule_logs sl
  WHERE NOT EXISTS (
    SELECT 1
    FROM public.medication_schedules ms
    WHERE ms.id = sl.schedule_id
  );

  IF v_orphan_count > 0 THEN
    RAISE EXCEPTION 'Ditemukan % baris yatim di schedule_logs tanpa jadwal induk di medication_schedules. Bersihkan manual terlebih dahulu.', v_orphan_count;
  END IF;
END $$;

-- ------------------------------------------------------------------------------
-- 2. PEMBARUAN TABEL medication_schedules
-- Tambah kolom stopped_at (untuk fitur "Hentikan" jadwal tanpa menghapus riwayat),
-- perbarui hak UPDATE kolom, dan pasang validasi constraint data jadwal.
-- ------------------------------------------------------------------------------
ALTER TABLE public.medication_schedules
  ADD COLUMN IF NOT EXISTS stopped_at timestamptz NULL;

REVOKE UPDATE ON public.medication_schedules FROM anon, authenticated;
GRANT UPDATE (drug_name, dose, times, start_date, end_date, stopped_at)
  ON public.medication_schedules TO authenticated;

-- Fungsi IMMUTABLE untuk memvalidasi array jam 'HH:MM' (1..6 jam, tanpa NULL, tanpa duplikat)
CREATE OR REPLACE FUNCTION public.is_valid_hhmm_array(p_times text[])
RETURNS boolean
LANGUAGE sql
IMMUTABLE
SET search_path = ''
AS $$
  SELECT
    p_times IS NOT NULL
    AND cardinality(p_times) BETWEEN 1 AND 6
    AND NOT EXISTS (
      SELECT 1
      FROM unnest(p_times) AS t
      WHERE t IS NULL OR t !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
    )
    AND cardinality(p_times) = (
      SELECT COUNT(DISTINCT t)
      FROM unnest(p_times) AS t
    );
$$;

REVOKE EXECUTE ON FUNCTION public.is_valid_hhmm_array(text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_valid_hhmm_array(text[]) TO authenticated;

ALTER TABLE public.medication_schedules
  DROP CONSTRAINT IF EXISTS chk_medication_dates;
ALTER TABLE public.medication_schedules
  ADD CONSTRAINT chk_medication_dates
  CHECK (end_date IS NULL OR end_date >= start_date);

ALTER TABLE public.medication_schedules
  DROP CONSTRAINT IF EXISTS chk_medication_times_count;
ALTER TABLE public.medication_schedules
  ADD CONSTRAINT chk_medication_times_count
  CHECK (cardinality(times) BETWEEN 1 AND 6);

ALTER TABLE public.medication_schedules
  DROP CONSTRAINT IF EXISTS chk_medication_times_format;
ALTER TABLE public.medication_schedules
  ADD CONSTRAINT chk_medication_times_format
  CHECK (public.is_valid_hhmm_array(times));

-- ------------------------------------------------------------------------------
-- 3. INTEGRITAS & PEMBATASAN AKSES TABEL schedule_logs
-- Foreign key memakai NO ACTION DEFERRABLE INITIALLY DEFERRED agar penghapusan
-- akun pasien (CASCADE ke kedua tabel) tetap berhasil, sedangkan penghapusan
-- satu jadwal yang sudah punya log tetap ditolak.
-- ------------------------------------------------------------------------------
ALTER TABLE public.schedule_logs
  DROP CONSTRAINT IF EXISTS fk_schedule_logs_medication;
ALTER TABLE public.schedule_logs
  ADD CONSTRAINT fk_schedule_logs_medication
  FOREIGN KEY (schedule_id)
  REFERENCES public.medication_schedules(id)
  ON DELETE NO ACTION
  DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE public.schedule_logs
  DROP CONSTRAINT IF EXISTS uq_schedule_logs_schedule_due;
ALTER TABLE public.schedule_logs
  ADD CONSTRAINT uq_schedule_logs_schedule_due
  UNIQUE (schedule_id, due_at);

-- [PERUBAHAN AKSES] Cabut hak UPDATE pasien pada schedule_logs (tanpa fitur batalkan)
DROP POLICY IF EXISTS "schedule_logs_update_policy" ON public.schedule_logs;
REVOKE UPDATE ON public.schedule_logs FROM anon, authenticated;

-- [PERKETAT AKSES INSERT] Pasien hanya dapat mencatat log untuk jadwal miliknya sendiri,
-- tipe 'medication', dan due_at tidak lebih dari 60 menit (EARLY_MINUTES) ke depan.
DROP POLICY IF EXISTS "schedule_logs_insert_policy" ON public.schedule_logs;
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
-- 4. TRIGGER BEFORE INSERT PADA schedule_logs
-- Memvalidasi due_at (menit penuh, jendela 4 hari, sesuai tanggal & jam jadwal,
-- sesudah created_at, dan sebelum stopped_at) serta selalu mengisi done_at = now()
-- dan status = 'done' (mengabaikan nilai kiriman klien).
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.validate_and_finalize_schedule_log()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_sched record;
  v_local_ts timestamp;
  v_local_date date;
  v_hhmm text;
BEGIN
  -- 1. Pastikan due_at adalah titik menit penuh (detik & mikrodetik = 0)
  IF date_trunc('minute', NEW.due_at) <> NEW.due_at THEN
    RAISE EXCEPTION 'due_at harus berada pada titik menit penuh.';
  END IF;

  -- 2. Batasi pencatatan mundur maksimal 4 hari ke belakang
  IF NEW.due_at < (now() - interval '4 days') THEN
    RAISE EXCEPTION 'Tidak dapat mencatat dosis yang sudah lewat lebih dari 4 hari.';
  END IF;

  -- 3. Ambil jadwal induk dan pastikan milik pasien yang sama
  SELECT id, patient_id, times, start_date, end_date, created_at, stopped_at
  INTO v_sched
  FROM public.medication_schedules
  WHERE id = NEW.schedule_id
    AND patient_id = NEW.patient_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Jadwal obat tidak ditemukan untuk pasien ini.';
  END IF;

  -- 4. Dosis tidak boleh lebih awal dari waktu pembuatan jadwal
  IF NEW.due_at <= v_sched.created_at THEN
    RAISE EXCEPTION 'Dosis tidak valid karena lebih awal dari waktu pembuatan jadwal.';
  END IF;

  -- 5. Dosis tidak boleh dicatat jika jadwal sudah dihentikan sebelum due_at
  IF v_sched.stopped_at IS NOT NULL AND NEW.due_at >= v_sched.stopped_at THEN
    RAISE EXCEPTION 'Jadwal obat sudah dihentikan sebelum waktu dosis ini.';
  END IF;

  -- 6. Konversi due_at ke zona waktu tetap Asia/Jakarta (UTC+7)
  v_local_ts := NEW.due_at AT TIME ZONE 'Asia/Jakarta';
  v_local_date := v_local_ts::date;
  v_hhmm := to_char(v_local_ts, 'HH24:MI');

  -- 7. Pastikan tanggal lokal masuk rentang start_date .. end_date (inklusif)
  IF v_local_date < v_sched.start_date
     OR (v_sched.end_date IS NOT NULL AND v_local_date > v_sched.end_date) THEN
    RAISE EXCEPTION 'Tanggal dosis berada di luar rentang tanggal aktif jadwal.';
  END IF;

  -- 8. Pastikan jam-menit lokal cocok dengan salah satu jam pada jadwal
  IF NOT (v_hhmm = ANY(v_sched.times)) THEN
    RAISE EXCEPTION 'Jam dosis (%) tidak terdaftar pada jadwal obat.', v_hhmm;
  END IF;

  -- 9. Selalu timpa done_at dan status dari waktu server
  NEW.done_at := now();
  NEW.status := 'done';

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.validate_and_finalize_schedule_log()
  FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_validate_schedule_log_insert ON public.schedule_logs;
CREATE TRIGGER trg_validate_schedule_log_insert
  BEFORE INSERT ON public.schedule_logs
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_and_finalize_schedule_log();

-- ------------------------------------------------------------------------------
-- 5. PEMBARUAN VIEW public.v_patient_overview (security_invoker = true)
-- Menambahkan kolom missed_dose_count_3d di paling akhir:
--   Jumlah dosis dalam jendela bergulir 72 jam terakhir
--   (due_at antara now() - 72 jam dan now() - 60 menit) yang belum memiliki log 'done'.
--   (Nama kolom missed_dose_count_3d dipertahankan, artinya jendela 72 jam bergulir.)
-- Logika risk_level, priority_weight, dan kolom sebelumnya TIDAK diubah.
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
  END AS priority_weight,
  COALESCE(med.missed_dose_count_3d, 0)::integer AS missed_dose_count_3d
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
LEFT JOIN LATERAL (
  SELECT COUNT(*)::integer AS missed_dose_count_3d
  FROM (
    SELECT
      ms.id AS schedule_id,
      ((now() AT TIME ZONE 'Asia/Jakarta')::date - gs.n) AS dose_date,
      ((((now() AT TIME ZONE 'Asia/Jakarta')::date - gs.n) + t::time) AT TIME ZONE 'Asia/Jakarta') AS due_at,
      ms.start_date,
      ms.end_date,
      ms.created_at,
      ms.stopped_at
    FROM public.medication_schedules ms
    CROSS JOIN LATERAL generate_series(0, 3) AS gs(n)
    CROSS JOIN LATERAL unnest(ms.times) AS t
    WHERE ms.patient_id = p.id
  ) doses
  WHERE doses.dose_date >= doses.start_date
    AND (doses.end_date IS NULL OR doses.dose_date <= doses.end_date)
    AND doses.due_at > doses.created_at
    AND (doses.stopped_at IS NULL OR doses.due_at < doses.stopped_at)
    AND doses.due_at >= (now() - interval '72 hours')
    AND doses.due_at < (now() - interval '60 minutes')
    AND NOT EXISTS (
      SELECT 1
      FROM public.schedule_logs sl
      WHERE sl.schedule_id = doses.schedule_id
        AND sl.due_at = doses.due_at
        AND sl.status = 'done'
    )
) med ON true
WHERE p.role = 'patient';

REVOKE ALL ON public.v_patient_overview FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.v_patient_overview TO authenticated;

COMMIT;

-- ==============================================================================
-- KUERI VERIFIKASI (jalankan setelah COMMIT untuk memastikan migrasi berhasil)
-- ==============================================================================

-- 1. Pastikan kolom stopped_at dan constraint pada medication_schedules terpasang
-- SELECT column_name, data_type FROM information_schema.columns
-- WHERE table_schema = 'public' AND table_name = 'medication_schedules'
-- ORDER BY ordinal_position;

-- SELECT conname, pg_get_constraintdef(oid) AS def
-- FROM pg_constraint
-- WHERE conrelid IN ('public.medication_schedules'::regclass, 'public.schedule_logs'::regclass)
-- ORDER BY conrelid::text, conname;

-- 2. Pastikan policy UPDATE pada schedule_logs sudah hilang dan INSERT baru terpasang
-- SELECT tablename, policyname, cmd, qual, with_check
-- FROM pg_policies
-- WHERE schemaname = 'public' AND tablename IN ('medication_schedules', 'schedule_logs')
-- ORDER BY tablename, cmd, policyname;

-- 3. Pastikan view v_patient_overview memiliki kolom missed_dose_count_3d dan hak akses ketat
-- SELECT column_name, data_type FROM information_schema.columns
-- WHERE table_schema = 'public' AND table_name = 'v_patient_overview'
-- ORDER BY ordinal_position;

-- SELECT grantee, privilege_type
-- FROM information_schema.role_table_grants
-- WHERE table_schema = 'public' AND table_name = 'v_patient_overview'
-- ORDER BY grantee, privilege_type;
