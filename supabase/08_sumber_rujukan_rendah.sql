-- ==============================================================================
-- 08_sumber_rujukan_rendah.sql — Pembaruan Sumber Rujukan Kategori Rendah
--
-- PERHATIAN:
-- Jalankan SETELAH pemilik memverifikasi halaman PDF (PNPK DM2 2026, hal. 71
-- dan hal. 145 Tabel 32).
-- Skrip ini HANYA memperbarui kolom `source` pada baris rujukan 'low'
-- (purpose = 'control_target') tanpa mengubah nilai angka batas (20..70 mg/dL).
-- ==============================================================================

BEGIN;

UPDATE public.glucose_reference_ranges
SET source = 'Kemenkes RI 2026, PNPK DM Tipe 2 Dewasa, hal. 71 & 145 (Tabel 32)'
WHERE purpose = 'control_target'
  AND category = 'low'
  AND test_type IN ('preprandial', 'postprandial')
  AND source IS DISTINCT FROM 'Kemenkes RI 2026, PNPK DM Tipe 2 Dewasa, hal. 71 & 145 (Tabel 32)';

COMMIT;

-- ==============================================================================
-- KUERI VERIFIKASI (jalankan setelah COMMIT)
-- ==============================================================================
SELECT id, test_type, unit, purpose, category, min_value, max_value, label, source
FROM public.glucose_reference_ranges
WHERE purpose = 'control_target'
ORDER BY test_type, min_value;
