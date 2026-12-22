-- ==============================================================================
-- dev/12_tes_kategori_di_bawah_target.sql — Uji Trigger & Rentang Kategori Keempat
--
-- PERHATIAN:
-- Berkas UJI LOKAL/DEV. TIDAK dijalankan pada setup database baru.
-- Jalankan seluruh blok di SQL Editor; transaksi diakhiri dengan ROLLBACK
-- sehingga tidak meninggalkan akun uji maupun data glukosa uji di database.
-- ==============================================================================

BEGIN;

-- 1. Siapkan akun pasien uji sementara di dalam transaksi
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at
)
VALUES (
  '00000000-0000-0000-0000-000000000000',
  '11111111-1111-4111-8111-111111111111',
  'authenticated',
  'authenticated',
  'uji.kategori.keempat@example.com',
  '$2a$10$dummyhash00000000000000000000000000000000000000000000',
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"full_name":"Pasien Uji Kategori"}'::jsonb,
  now(),
  now()
)
ON CONFLICT (id) DO NOTHING;

-- Pastikan profil uji ada dengan role 'patient'
INSERT INTO public.profiles (id, full_name, role)
VALUES ('11111111-1111-4111-8111-111111111111', 'Pasien Uji Kategori', 'patient')
ON CONFLICT (id) DO NOTHING;

-- 2. Simulasikan sesi pengguna terotentikasi (mengikuti pola 04_rls_test.md)
SET LOCAL ROLE authenticated;
SET LOCAL "request.jwt.claims" = '{"sub": "11111111-1111-4111-8111-111111111111", "role": "authenticated"}';

-- 3. Uji batas integer lewat INSERT ke glucose_logs (trigger menghitung category)
WITH test_cases (val, ttype, expected_cat) AS (
  VALUES
    (69,  'preprandial',  'low'),
    (70,  'preprandial',  'below_target'),
    (79,  'preprandial',  'below_target'),
    (80,  'preprandial',  'normal'),
    (130, 'preprandial',  'normal'),
    (131, 'preprandial',  'high'),
    (69,  'postprandial', 'low'),
    (70,  'postprandial', 'normal'),
    (179, 'postprandial', 'normal'),
    (180, 'postprandial', 'high')
),
inserted AS (
  INSERT INTO public.glucose_logs (patient_id, value_mgdl, test_type, measured_at)
  SELECT '11111111-1111-4111-8111-111111111111'::uuid, val, ttype, now()
  FROM test_cases
  RETURNING value_mgdl, test_type, category
)
SELECT
  i.test_type,
  i.value_mgdl,
  i.category AS actual_category,
  t.expected_cat AS expected_category,
  (i.category = t.expected_cat) AS passed
FROM inserted i
JOIN test_cases t
  ON t.val = i.value_mgdl
 AND t.ttype = i.test_type
ORDER BY i.test_type, i.value_mgdl;

-- 4. Uji batas desimal 79.99 (interval setengah terbuka < 80) langsung terhadap tabel rujukan
--    (Catatan: kolom glucose_logs.value_mgdl bertipe integer sehingga nilai desimal diuji di sini.)
SELECT
  79.99::numeric AS test_value,
  r.category AS actual_category,
  'below_target' AS expected_category,
  (r.category = 'below_target') AS passed
FROM public.glucose_reference_ranges r
WHERE r.purpose = 'control_target'
  AND r.test_type = 'preprandial'
  AND 79.99 >= r.min_value
  AND 79.99 < r.max_value;

ROLLBACK;
