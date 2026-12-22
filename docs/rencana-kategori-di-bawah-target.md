# Rencana Penambahan Kategori Keempat Gula Darah (`70–79 mg/dL` Preprandial)

**Status:** Tahap 1 — Rencana (belum ada perubahan kode maupun SQL produksi).  
**Branch:** `kategori-di-bawah-target`

---

## Ringkasan Konteks

Sesuai keputusan pembimbing, target gula darah **sebelum makan (`preprandial`)** dimulai dari **80 mg/dL** (PNPK DM2 2026 Tabel 14: `80–130 mg/dL`), sedangkan batas hipoglikemia tetap **< 70 mg/dL**. Rentang **`70–79 mg/dL` pada `preprandial`** menjadi **kategori keempat** (bukan `"low"` dan bukan `"normal"`). Rentang **`postprandial`** (setelah makan) **tidak berubah** (`low`: `20–70`, `normal`: `70–180`, `high`: `180–1001`).

Rentang `preprandial` baru (setengah terbuka `min_value <= nilai < max_value`):
- `low`: `20` s.d. `< 70` (`20–69 mg/dL`)
- **Kategori baru (`below_target`)**: `70` s.d. `< 80` (`70–79 mg/dL`)
- `normal`: `80` s.d. `< 131` (`80–130 mg/dL`)
- `high`: `131` s.d. `< 1001` (`≥ 131 mg/dL`)

---

## A. Daftar Lengkap Tempat yang Perlu Berubah

### 1. Basis Data & SQL
| File | Baris | Perubahan yang Diperlukan |
|---|---|---|
| `supabase/12_kategori_di_bawah_target.sql` *(berkas baru)* | — | Menambah nilai `'below_target'` ke `CHECK` constraint `glucose_reference_ranges` (`category` & `chk_purpose_category`) dan `glucose_logs` (`category`), memperbarui baris `preprandial` `'normal'` (`min_value = 80`), dan menyisipkan baris `preprandial` `'below_target'` (`70–80`). |
| `supabase/01_schema.sql` | `51, 58, 74, 420–428` | **Tidak diedit** (sesuai instruksi Tahap 1 butir 4g; perubahan untuk database baru dijalankan lewat `12_kategori_di_bawah_target.sql`). Fungsi trigger `set_glucose_category()` (`253–285`) sudah membaca tabel `glucose_reference_ranges` secara dinamis sehingga tidak perlu diubah. |
| `supabase/02_rls.sql` | — | Tidak ada perubahan; policy RLS tidak memfilter berdasarkan nilai `category`. |
| `supabase/03_seed.sql` | `19–21` | **Tidak diedit**; pembaruan data rujukan dilakukan melalui `supabase/12_kategori_di_bawah_target.sql`. |
| `supabase/04_rls_test.md` | `75` | Opsional: catatan skenario uji nilai batas `70–79` preprandial bila diperlukan. |

### 2. Kode Frontend (`src/`)
| File | Baris | Perubahan yang Diperlukan |
|---|---|---|
| `src/components/ui/StatusChip.jsx` | `3–26` | Tambah gaya `below_target` pada `STATUS_STYLES` (warna pembeda non-amber/emerald/rose/blue + simbol bentuk unik, mis. `◆`, dengan `defaultLabel: 'Di bawah target'`). |
| `src/components/CategoryBadge.jsx` | `9–29` | Tambah cabang `category === 'below_target'` (warna + simbol `◆` yang konsisten dengan `StatusChip`) dan `defaultLabels.below_target`. |
| `src/components/GlucoseChart.jsx` | `17–65, 118–120, 274–287` | (1) `renderCustomDot`: tambah simbol bentuk & warna khusus untuk `category === 'below_target'` (mis. wajik ungu); (2) fallback `lowerTarget` untuk `preprandial` saat data referensi belum termuat diubah dari `70` menjadi `80` (tetap mengutamakan nilai `min_value` dari `referenceRanges`); (3) legenda grafik di bagian bawah ditambah keterangan kategori keempat (`Di bawah target`). |
| `src/components/GlucoseForm.jsx` | `211` | Perbarui teks bantuan tombol pilihan `Sebelum Makan / Puasa` dari `Preprandial (target 70–130)` menjadi `Preprandial (target 80–130)`. *(Baris `225` untuk postprandial tetap `70–179`.)* |
| `src/hooks/useGlucose.jsx` | `182–186` | Tambah `below_target: 'Di bawah target'` pada `fallbackLabels` di `getCategoryMeta`. Fungsi `formatRangeNotation` (`52–84`) sudah otomatis menghasilkan `"70 sampai 79 mg/dL"` dan `"80 sampai 130 mg/dL"`. |
| `src/lib/riskRules.js` | `17–73` | Bergantung pada keputusan pembimbing (lihat Bagian E): jika `below_target` masuk perhatian perawat atau cukup informatif, sesuaikan pemetaan `mapPatientRisk` bersama `v_patient_overview`. |
| `src/pages/NilaiNormalPage.jsx` | `68–110` | Tidak perlu perubahan logika; otomatis merender baris baru dari `controlTargets` dengan `formatRangeNotation` dan `CategoryBadge`. |
| `src/pages/HomePage.jsx` & `src/pages/PatientDetailPage.jsx` | `HomePage:99, 207`, `PatientDetailPage:173` | Tidak perlu perubahan kode langsung; sudah memakai `StatusChip` dan `getCategoryMeta`. |

### 3. Dokumen & Konten Edukasi
| File | Baris | Perubahan yang Diperlukan |
|---|---|---|
| `README.md` | `36–56` | (1) Tambahkan langkah `supabase/12_kategori_di_bawah_target.sql` pada bagian **Urutan untuk Database BARU**; (2) Perbarui/hapus catatan keterbatasan `Celah nilai 70–79 mg/dL` setelah migrasi diterapkan. |
| `docs/01-PRD.md` | `17` | Perbarui deskripsi kategori agar mencerminkan 4 kategori pada pemeriksaan sebelum makan. |
| `docs/03-DATABASE.md` | `60, 89, 174` | Tambah `'below_target'` pada dokumentasi kolom `category` dan (jika diputuskan) aturan `v_patient_overview`. |
| `docs/04-PAGES.md` | `40–44` | Tambah penjelasan warna/simbol kategori keempat pada bagian *Kode warna kategori*. |
| `docs/05-TASKS.md` | `83–84` | Catat keputusan pembimbing mengenai penutupan celah `70–79 mg/dL` menjadi kategori keempat. |
| `supabase/09_konten_edukasi.sql` & `docs/konten-edukasi/04-cara-membaca-hasil-di-aplikasi.md` | `09_konten_edukasi.sql:118–151`; `04-*.md:10–24` | **Laporan teks saat ini (TIDAK diubah di Tahap 1):** Artikel 04 (`Cara Membaca Hasil Gula Darah di Aplikasi`) saat ini masih menuliskan *"Dalam target (hijau): 70 sampai 130 mg/dL pada sistem aplikasi saat ini"* serta bagian *"Catatan Mengenai Angka 70–79 mg/dL"* yang menyebut angka `70–79` masih masuk kelompok hijau. Setelah migrasi dijalankan, konten artikel 04 di database dev perlu diperbarui lewat skrip SQL baru agar selaras dengan kategori keempat. |

---

## B. Usulan Nama Internal & Label Tampilan

- **Nama internal (`category`)**: `below_target`
  - Alasan: konsisten dengan penamaan bahasa Inggris ringkas yang sudah ada (`low`, `normal`, `high`, `prediabetes`, `dm`).
- **Label tampilan (`label`)**: `Di bawah target`
  - Alasan: sejajar dengan `"Di atas target"` (`high`), `"Dalam target"` (`normal`), dan `"Rendah, waspada hipoglikemia"` (`low`); bersifat informatif tanpa saran pengobatan atau klaim diagnosis.
- **Usulan warna & simbol bentuk UI**:
  - Warna: ungu/violet lembut (`bg-violet-100 text-violet-900 border-violet-300`) agar kontras tinggi, tidak tertukar dengan warna status lain (amber = `low`, hijau = `normal`, merah = `high`), dan tidak tertukar dengan biru tombol utama (`blue-600`).
  - Simbol bentuk: `◆` (wajik), melengkapi `■` (`low`), `●` (`normal`), `▲` (`high`), dan `○` (`neutral`).

---

## C. Draf Isi `supabase/12_kategori_di_bawah_target.sql`

> **Catatan:** Draf di bawah untuk ditinjau terlebih dahulu dan **belum** dibuat sebagai berkas migrasi di Tahap 1.

```sql
-- ==============================================================================
-- 12_kategori_di_bawah_target.sql — Kategori Keempat Preprandial (70–79 mg/dL)
--
-- Deskripsi:
-- - Menambah kategori 'below_target' ("Di bawah target") pada constraint
--   glucose_reference_ranges dan glucose_logs.
-- - Mengubah rentang preprandial 'normal' menjadi 80..131 (80–130 mg/dL) dan
--   menambahkan rentang preprandial 'below_target' 70..80 (70–79 mg/dL).
-- - Rentang postprandial TIDAK diubah.
-- - Idempoten (aman dijalankan ulang).
-- ==============================================================================

BEGIN;

-- 1. Perbarui CHECK constraint pada public.glucose_reference_ranges secara dinamis
DO $$
DECLARE
  v_conname text;
BEGIN
  FOR v_conname IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.glucose_reference_ranges'::regclass
      AND contype = 'c'
      AND (
        pg_get_constraintdef(oid) ILIKE '%category%'
        OR conname = 'chk_purpose_category'
      )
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

-- 2. Perbarui CHECK constraint kolom category pada public.glucose_logs secara dinamis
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

-- 3. Ubah rentang preprandial 'normal' menjadi 80 <= nilai < 131 (PNPK DM2 2026 Tabel 14)
UPDATE public.glucose_reference_ranges
SET
  min_value = 80,
  max_value = 131,
  source = 'Kemenkes RI 2026, PNPK DM Tipe 2 Dewasa, hal. 64 (Tabel 14)'
WHERE purpose = 'control_target'
  AND test_type = 'preprandial'
  AND category = 'normal';

-- 4. Sisipkan atau perbarui baris preprandial 'below_target' (70 <= nilai < 80)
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
  min_value = EXCLUDED.min_value,
  max_value = EXCLUDED.max_value,
  label = EXCLUDED.label,
  source = EXCLUDED.source;

COMMIT;

-- ==============================================================================
-- BLOK TES TERPISAH (BEGIN ... ROLLBACK — tidak meninggalkan data uji)
-- Jalankan setelah COMMIT di atas untuk memverifikasi trigger set_glucose_category().
-- Ganti <UUID_PASIEN_UJI> dengan salah satu UUID pasien yang ada di public.profiles.
-- ==============================================================================
/*
BEGIN;

WITH test_cases (val, ttype, expected_cat) AS (
  VALUES
    (69,  'preprandial',  'low'),
    (70,  'preprandial',  'below_target'),
    (79,  'preprandial',  'below_target'),
    (80,  'preprandial',  'normal'),
    (130, 'preprandial',  'normal'),
    (131, 'preprandial',  'high'),
    (70,  'postprandial', 'normal'),
    (179, 'postprandial', 'normal'),
    (180, 'postprandial', 'high')
),
inserted AS (
  INSERT INTO public.glucose_logs (patient_id, value_mgdl, test_type, measured_at)
  SELECT '<UUID_PASIEN_UJI>'::uuid, val, ttype, now()
  FROM test_cases
  RETURNING value_mgdl, test_type, category
)
SELECT i.value_mgdl, i.test_type, i.category, t.expected_cat,
       (i.category = t.expected_cat) AS passed
FROM inserted i
JOIN test_cases t
  ON t.val = i.value_mgdl AND t.ttype = i.test_type
ORDER BY i.test_type, i.value_mgdl;

ROLLBACK;
*/
```

---

## D. Dampak pada Data Lama

- Trigger `trg_set_glucose_category` hanya berjalan pada saat `BEFORE INSERT OR UPDATE` di tabel `public.glucose_logs`.
- Akibatnya, **catatan lama** bertipe `preprandial` dengan nilai `70–79 mg/dL` yang sudah tersimpan sebelumnya **tidak berubah otomatis** dan masih tercatat sebagai `category = 'normal'`.
- **Opsi penanganan data lama** (pilih salah satu di Tahap 2):
  1. Jika masih berupa **data uji/dummy** di dev: biarkan atau bersihkan sebelum penggunaan sungguhan.
  2. Jika ingin **menyelaraskan data lama**: jalankan `UPDATE public.glucose_logs SET value_mgdl = value_mgdl WHERE test_type = 'preprandial' AND value_mgdl >= 70 AND value_mgdl < 80;` setelah migrasi `12` agar trigger menghitung ulang menjadi `'below_target'`.

---

## E. Dampak pada `v_patient_overview` & Logika Risiko Perawat

Pada `public.v_patient_overview` (`01_schema.sql:410–428`) dan `src/lib/riskRules.js` saat ini:
- Urutan prioritas risiko:
  1. `last_measured_at IS NULL` atau `> 3 hari` → `no_data` (bobot `3`)
  2. `last_category = 'low'` → `high` / `"Prioritas Tinggi"` (bobot `1`)
  3. `last_category = 'high'` atau `>= 2 dari 3 terakhir 'high'` → `attention` / `"Perlu Perhatian"` (bobot `2`)
  4. Selainnya (`ELSE`) → `none` / `"Tidak ada penanda"` (bobot `4`)
- Jika tidak diubah, pasien dengan catatan terakhir `below_target` (`70–79` preprandial) akan otomatis jatuh ke `ELSE` (`none` / `"Tidak ada penanda"`), meski nilai `last_category` tetap tampil sebagai lencana `"Di bawah target"`.

**Pertanyaan untuk Pembimbing / Pemilik (JANGAN diputuskan sendiri):**
1. Apakah kategori `below_target` (`70–79 mg/dL` sebelum makan) **perlu masuk hitungan risiko** di `v_patient_overview` (misalnya masuk ke level `'attention'` / *"Perlu Perhatian"*, atau kriteria berulang seperti `>= 2 dari 3 terakhir`), **ataukah cukup bersifat informatif** (tetap masuk `none` / `"Tidak ada penanda"` pada ringkasan risiko, sementara lencana tetap menampilkan `"Di bawah target"`)?
2. Nama internal `'below_target'` dan label `"Di bawah target"` dengan warna ungu (`violet`) + simbol wajik (`◆`) — apakah sudah disetujui?
3. Bagaimana perlakuan terhadap catatan lama `preprandial` `70–79` di database dev (dibiarkan karena data dummy, atau di-recalculate via `UPDATE`)?
4. Apakah artikel edukasi 04 (`Cara Membaca Hasil Gula Darah di Aplikasi`) perlu langsung dibuatkan pembaruan kontennya pada tahap implementasi nanti?

---

## F. Daftar Tes Baru / yang Diubah

1. **Tes Vitest baru (helper UI/referensi kategori)** — mis. `src/lib/glucoseCategories.test.js` atau perluasan `useGlucose` helper murni:
   - Memverifikasi `formatRangeNotation` untuk semua baris `preprandial` baru (`< 70 mg/dL`, `70 sampai 79 mg/dL`, `80 sampai 130 mg/dL`, `≥ 131 mg/dL`) dan `postprandial` (`< 70 mg/dL`, `70 sampai 179 mg/dL`, `≥ 180 mg/dL`).
   - Memverifikasi pemetaan label/fallback `below_target` dan (jika aturan risiko diubah) `mapPatientRisk` di `riskRules.js`.
2. **Tes SQL di `supabase/12_kategori_di_bawah_target.sql`** (blok `BEGIN ... ROLLBACK`):
   - `preprandial`: `69` (`low`), `70` (`below_target`), `79` (`below_target`), `80` (`normal`), `130` (`normal`), `131` (`high`).
   - `postprandial`: `70` (`normal`), `179` (`normal`), `180` (`high`).

---

## G. Perubahan `README.md` (untuk Tahap Implementasi)

Pada bagian **Urutan untuk Database BARU (Supabase)** di `README.md`, urutan saat ini (`01`, `02`, `03`, `09` + Blok A, `10`, `11`) akan ditambah langkah ke-7:
- `7. supabase/12_kategori_di_bawah_target.sql` — menambah kategori keempat `'below_target'` (`70–79 mg/dL` preprandial) serta memperbarui target normal preprandial menjadi `80–130 mg/dL` (idempoten).
- `supabase/01_schema.sql` dan `supabase/03_seed.sql` **tidak diedit**.
