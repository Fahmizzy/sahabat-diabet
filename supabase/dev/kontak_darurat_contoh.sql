-- ==============================================================================
-- Contoh Skrip Kontak Darurat (PLACEHOLDER SAJA)
-- PERHATIAN: Nomor asli hanya diisi langsung di Supabase SQL Editor (atau di
--            berkas lokal yang diabaikan Git) dan TIDAK BOLEH di-commit ke Git.
-- ==============================================================================

INSERT INTO public.emergency_contacts (name, phone, whatsapp, type, patient_id)
VALUES
  -- 1. Ambulans / Gawat Darurat (umum)
  ('Ambulans Gawat Darurat (Contoh)', '118', NULL, 'ambulance', NULL),

  -- 2. Rumah Sakit Rujukan (umum) — ganti dengan nomor asli hanya di SQL Editor
  ('RSUD dr. Dradjat Prawiranegara (Contoh)', '0254-000000', '0800-0000-0000', 'hospital', NULL),

  -- 3. Kontak Tim Perawat Umum (patient_id NULL = tampil untuk semua pasien)
  ('Tim Perawat Pembina (Contoh)', '0800-1111-2222', '0800-1111-2222', 'nurse', NULL),

  -- 4. Kontak Perawat Khusus Pasien Tertentu (ganti UUID dengan id pasien asli)
  ('Perawat Pembina Khusus (Contoh)', '0800-3333-4444', '0800-3333-4444', 'nurse', '00000000-0000-0000-0000-000000000000'::uuid);
