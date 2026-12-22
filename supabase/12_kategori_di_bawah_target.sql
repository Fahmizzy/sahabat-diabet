-- ==============================================================================
-- 12_kategori_di_bawah_target.sql — Kategori Keempat Preprandial (70–79 mg/dL)
--
-- Deskripsi:
-- - Menambahkan kategori keempat 'below_target' ("Di bawah target") pada
--   constraint glucose_reference_ranges dan glucose_logs.
-- - Mengubah rentang preprandial 'normal' menjadi 80..131 (80–130 mg/dL) dan
--   menambahkan baris preprandial 'below_target' 70..80 (70–79 mg/dL).
-- - Rentang postprandial TIDAK diubah.
-- - Idempoten (aman dijalankan ulang).
-- ==============================================================================

BEGIN;

-- 1. Perbarui CHECK constraint pada public.glucose_reference_ranges
--    Hapus constraint bernama asli dan constraint CHECK lain pada kolom category secara dinamis.
ALTER TABLE public.glucose_reference_ranges
  DROP CONSTRAINT IF EXISTS glucose_reference_ranges_category_check;
ALTER TABLE public.glucose_reference_ranges
  DROP CONSTRAINT IF EXISTS chk_purpose_category;

DO $$
DECLARE
  v_conname text;
BEGIN
  FOR v_conname IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.glucose_reference_ranges'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%category%'
  LOOP
    EXECUTE format('ALTER TABLE public.glucose_reference_ranges DROP CONSTRAINT %I', v_conname);
  END LOOP;
END $$;

ALTER TABLE public.glucose_reference_ranges
  ADD CONSTRAINT glucose_reference_ranges_category_check
  CHECK (category IN ('low', 'below_target', 'normal', 'high', 'prediabetes', 'dm'));

ALTER TABLE public.glucose_reference_ranges
  ADD CONSTRAINT chk_purpose_category
  CHECK (
    (purpose = 'control_target' AND category IN ('low', 'below_target', 'normal', 'high')) OR
    (purpose = 'diagnostic' AND category IN ('normal', 'prediabetes', 'dm'))
  );

-- 2. Perbarui CHECK constraint kolom category pada public.glucose_logs
ALTER TABLE public.glucose_logs
  DROP CONSTRAINT IF EXISTS glucose_logs_category_check;

DO $$
DECLARE
  v_conname text;
BEGIN
  FOR v_conname IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.glucose_logs'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%category%'
  LOOP
    EXECUTE format('ALTER TABLE public.glucose_logs DROP CONSTRAINT %I', v_conname);
  END LOOP;
END $$;

ALTER TABLE public.glucose_logs
  ADD CONSTRAINT glucose_logs_category_check
  CHECK (category IN ('low', 'below_target', 'normal', 'high'));

-- 3. Ubah rentang preprandial 'normal' menjadi 80 <= nilai < 131 (lebih dulu agar tidak tumpang tindih)
UPDATE public.glucose_reference_ranges
SET
  min_value = 80,
  max_value = 131,
  source = 'Kemenkes RI 2026, PNPK DM Tipe 2 Dewasa, hal. 64 (Tabel 14)'
WHERE purpose = 'control_target'
  AND test_type = 'preprandial'
  AND category = 'normal';

-- 4. Sisipkan atau perbarui baris preprandial 'below_target' (70 <= nilai < 80)
--    Memanfaatkan constraint UNIQUE uq_range (purpose, test_type, category)
INSERT INTO public.glucose_reference_ranges
  (test_type, unit, purpose, category, min_value, max_value, label, source)
VALUES
  (
    'preprandial',
    'mg/dL',
    'control_target',
    'below_target',
    70,
    80,
    'Di bawah target',
    'Kemenkes RI 2026, PNPK DM Tipe 2 Dewasa, hal. 64 (Tabel 14) & hal. 71'
  )
ON CONFLICT (purpose, test_type, category) DO UPDATE
SET
  unit = EXCLUDED.unit,
  min_value = EXCLUDED.min_value,
  max_value = EXCLUDED.max_value,
  label = EXCLUDED.label,
  source = EXCLUDED.source;

COMMIT;

-- Verifikasi seluruh isi tabel rujukan setelah migrasi
SELECT id, test_type, unit, purpose, category, min_value, max_value, label, source
FROM public.glucose_reference_ranges
ORDER BY purpose, test_type, min_value;
