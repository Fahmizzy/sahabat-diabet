-- ==============================================================================
-- 05_perubahan_lingkup.sql — Migrasi Perubahan Lingkup ke Self-Monitoring DM
--
-- PERHATIAN:
-- Berkas ini dijalankan SEKALI SAJA secara manual di Supabase SQL Editor pada
-- database yang SUDAH BERJALAN.
-- Beberapa operasi di bawah bersifat DESTRUKTIF (menghapus tabel, kolom,
-- dan data tertentu secara permanen). Tinjau dengan teliti sebelum dijalankan.
-- ==============================================================================

BEGIN;

-- 1. [DESTRUKTIF] Hapus tabel wound_care_schedules beserta seluruh policy RLS,
--    constraint, dan indeks bawaannya (tanpa CASCADE agar ketergantungan tak terduga tidak ikut terhapus).
DROP TABLE IF EXISTS public.wound_care_schedules;

-- 2. [DESTRUKTIF jika ada log 'wound_care'] Hapus baris log bertipe 'wound_care'
--    sebelum mempersempit CHECK constraint schedule_logs.schedule_type.
DELETE FROM public.schedule_logs
WHERE schedule_type = 'wound_care';

-- Hapus constraint CHECK pada kolom schedule_type secara dinamis melalui pg_constraint
-- agar tidak bergantung pada nama constraint otomatis.
DO $$
DECLARE
  v_conname text;
BEGIN
  FOR v_conname IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.schedule_logs'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%schedule_type%'
  LOOP
    EXECUTE format('ALTER TABLE public.schedule_logs DROP CONSTRAINT %I', v_conname);
  END LOOP;
END $$;

-- Pasang constraint baru yang hanya mengizinkan tipe jadwal 'medication'
ALTER TABLE public.schedule_logs
  ADD CONSTRAINT schedule_logs_schedule_type_check
  CHECK (schedule_type IN ('medication'));

-- 3. [DESTRUKTIF] Hapus kolom wound_location dari tabel patient_details
ALTER TABLE public.patient_details
  DROP COLUMN IF EXISTS wound_location;

-- 4. [DESTRUKTIF] Hapus dua artikel edukasi terkait perawatan luka dan infeksi luka
DELETE FROM public.education_articles
WHERE title IN (
  'Perawatan Mandiri Luka Ulkus Diabetik di Rumah (Contoh)',
  'Mengenal Tanda Bahaya dan Infeksi pada Luka Diabetes (Contoh)'
);

-- 5. Perbarui artikel pola makan agar hanya memuat prinsip 3J dan anjuran konsultasi
--    (menghapus kalimat dampak glukosa terhadap jaringan/pembuluh darah/organ yang belum terverifikasi).
-- TODO: Verifikasi materi prinsip 3J ke pedoman gizi DM resmi bersama pembimbing.
-- TODO: Tambahkan artikel tanda bahaya hipoglikemia/hiperglikemia & kapan ke fasilitas kesehatan
--       HANYA setelah materi terverifikasi dari pembimbing tersedia.
UPDATE public.education_articles
SET content = E'# Pentingnya Menjaga Pola Makan dan Gula Darah Stabil\n\n### Prinsip Pola Makan (3J):\n1. **Jadwal:** Makan tepat waktu (3 kali makan utama, 2-3 kali selingan ringan).\n2. **Jumlah:** Porsi disesuaikan dengan kebutuhan kalori dan aktivitas.\n3. **Jenis:** Batasi karbohidrat sederhana (gula pasir, sirup, kue manis), perbanyak serat dan protein (ikan, putih telur, tahu/tempe).\n\n*Konsultasikan rencana gizi Anda dengan perawat atau ahli gizi.*'
WHERE title = 'Pentingnya Menjaga Pola Makan dan Gula Darah Stabil (Contoh)';

COMMIT;

-- ==============================================================================
-- KUERI VERIFIKASI (opsional: blok dan jalankan setelah COMMIT untuk memastikan)
-- ==============================================================================

-- 1. Pastikan tabel wound_care_schedules sudah terhapus (hasil harus NULL)
-- SELECT to_regclass('public.wound_care_schedules') AS wound_care_schedules_exists;

-- 2. Pastikan kolom wound_location sudah tidak ada di patient_details
-- SELECT column_name, data_type
-- FROM information_schema.columns
-- WHERE table_schema = 'public' AND table_name = 'patient_details'
-- ORDER BY ordinal_position;

-- 3. Pastikan artikel luka terhapus dan artikel gizi sudah diperbarui
-- SELECT id, title, category, published, content
-- FROM public.education_articles
-- ORDER BY created_at DESC;

-- 4. Pastikan definisi constraint CHECK schedule_logs hanya mengizinkan 'medication'
-- SELECT conname, pg_get_constraintdef(oid) AS constraint_def
-- FROM pg_constraint
-- WHERE conrelid = 'public.schedule_logs'::regclass
--   AND contype = 'c';
