# 03 — Database dan Keamanan (Supabase / PostgreSQL)

Dokumen ini mendefinisikan skema basis data, aturan Row Level Security (RLS), trigger klasifikasi, serta hak akses kolom untuk aplikasi **SahabatDiabet**. File SQL lengkap tersimpan di folder `supabase/`.

---

## Tabel

### profiles
Menyimpan profil pengguna yang terhubung langsung dengan `auth.users`.
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid (PK, FK auth.users.id) | Dibuat otomatis via trigger saat user mendaftar |
| full_name | text | Nama lengkap pengguna |
| role | text | `patient` / `nurse` / `admin` (default: `patient`) |
| phone | text | Nomor telepon / WhatsApp |
| created_at | timestamptz | default now() |

> **Catatan Keamanan Peran:**  
> Hak `UPDATE` pada tabel `profiles` dicabut dari `anon` dan `authenticated`, dan hanya diberikan untuk kolom `(full_name, phone)`. Pasien tidak dapat mengubah role sendiri. Akun perawat diangkat secara manual oleh pengelola sistem melalui SQL Editor:
> ```sql
> UPDATE public.profiles SET role = 'nurse' WHERE id = '<uuid_perawat>';
> ```

---

### patient_nurse *(Legacy)*
Tabel relasi penugasan lama antara perawat dan pasien. Sejak perubahan model akses perawat setara (2026-12-16), tabel ini **tidak lagi dipakai** sebagai syarat kontrol akses RLS dan dipertahankan sebagai tabel *legacy*.
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid (PK) | default gen_random_uuid() |
| patient_id | uuid (FK profiles) | Pasien yang dibina |
| nurse_id | uuid (FK profiles) | Perawat pembina |
| created_at | timestamptz | default now() |

*Constraint:* UNIQUE (patient_id, nurse_id).

---

### patient_details
Informasi klinis tambahan untuk pasien.
| Kolom | Tipe | Keterangan |
|---|---|---|
| patient_id | uuid (PK, FK profiles) | |
| birth_date | date | Tanggal lahir pasien |
| diabetes_type | text | Tipe diabetes (mis. Tipe 2) |
| notes | text | Catatan riwayat medis singkat |
| created_at | timestamptz | default now() |

---

### glucose_reference_ranges
Nilai rujukan glukosa darah resmi (target kendali harian & kriteria diagnosis).
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | serial (PK) | |
| test_type | text | `preprandial`, `postprandial`, `gdp`, `gd2pp`, `hba1c` |
| unit | text | `mg/dL` atau `%` |
| purpose | text | `control_target` (target kendali) atau `diagnostic` (kriteria diagnosis) |
| category | text | `low`, `below_target`, `normal`, `high`, `prediabetes`, `dm` (`below_target` khusus `preprandial` 70–79 mg/dL) |
| min_value | numeric | Batas bawah (inklusif: `>= min_value`) |
| max_value | numeric | Batas atas (eksklusif: `< max_value`) |
| label | text | Label deskriptif hasil pemeriksaan |
| source | text | Sumber pedoman resmi (PERKENI / ADA) |

*Constraint:* UNIQUE (purpose, test_type, category).

**Kueri Klasifikasi Glukosa (Interval Setengah Terbuka):**
```sql
SELECT category, label
FROM public.glucose_reference_ranges
WHERE purpose = 'control_target'
  AND test_type = :test_type
  AND :value >= min_value
  AND :value < max_value;
```

---

### glucose_logs
Catatan pemeriksaan glukosa mandiri pasien.
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid (PK) | default gen_random_uuid() |
| patient_id | uuid (FK profiles) | ID pasien pemilik data |
| value_mgdl | integer | Nilai glukosa (CHECK: 20 .. 1000 mg/dL) |
| test_type | text | `preprandial` (sebelum makan) / `postprandial` (setelah makan) |
| measured_at | timestamptz | Waktu pengukuran (default now()) |
| category | text | `low` / `below_target` / `normal` / `high` (dihitung otomatis oleh trigger; `below_target` hanya untuk `preprandial` 70–79 mg/dL) |
| note | text | Catatan kondisi fisik/makanan opsional |
| created_at | timestamptz | default now() |

> **Trigger Klasifikasi Otomatis:**  
> Trigger `trg_set_glucose_category` (`BEFORE INSERT OR UPDATE`) selalu menghitung ulang kolom `category` dari `glucose_reference_ranges` (purpose = 'control_target', setengah terbuka). Payload category dari klien diabaikan. Jika nilai di luar rentang, query dibatalkan via `RAISE EXCEPTION`.

---

### medication_schedules
Jadwal pengobatan pasien (dikelola oleh seluruh perawat terdaftar; `UPDATE` dibatasi hanya untuk kolom `drug_name`, `dose`, `times`, `start_date`, `end_date`, `stopped_at`).
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid (PK) | default gen_random_uuid() |
| patient_id | uuid (FK profiles) | Pasien penerima obat |
| drug_name | text | Nama obat dan kekuatan sediaan |
| dose | text | Dosis dan aturan minum (teks bebas) |
| times | text[] | Array waktu minum WIB `HH:MM` (1–6 item unik, divalidasi `is_valid_hhmm_array`) |
| start_date | date | Tanggal mulai konsumsi |
| end_date | date | Tanggal selesai (opsional, `>= start_date`) |
| stopped_at | timestamptz | Waktu penghentian jadwal (opsional; dosis `>= stopped_at` diabaikan) |
| created_by | uuid (FK profiles) | ID perawat pembuat jadwal |
| created_at | timestamptz | default now() |

---

### schedule_logs
Catatan pelaksanaan jadwal minum obat (hanya `INSERT` oleh pasien saat menekan "Sudah diminum"; `done_at` dan `status = 'done'` selalu diisi trigger server; tanpa `UPDATE` dan tanpa `DELETE`).
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid (PK) | default gen_random_uuid() |
| patient_id | uuid (FK profiles) | Pasien pemilik jadwal |
| schedule_type | text | `medication` |
| schedule_id | uuid (FK medication_schedules) | `NO ACTION DEFERRABLE INITIALLY DEFERRED` |
| due_at | timestamptz | Waktu yang dijadwalkan (`UNIQUE (schedule_id, due_at)`) |
| done_at | timestamptz | Diisi otomatis `now()` oleh trigger |
| status | text | Diisi otomatis `'done'` oleh trigger |
| created_at | timestamptz | default now() |

---

### education_articles
Artikel edukasi kesehatan diabetes melitus.
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid (PK) | default gen_random_uuid() |
| title | text | Judul artikel edukasi |
| category | text | Kategori artikel |
| content | text | Konten materi dalam format Markdown |
| video_url | text | URL embed video YouTube (opsional) |
| published | boolean | Status tayang (default: false) |
| created_at | timestamptz | default now() |

---

### emergency_contacts
Daftar kontak darurat medis dan perawat.
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid (PK) | default gen_random_uuid() |
| name | text | Nama instansi / kontak |
| phone | text | Nomor telepon darurat |
| whatsapp | text | Nomor WhatsApp (format internasional) |
| type | text | `nurse` / `hospital` / `ambulance` |
| patient_id | uuid (nullable) | NULL untuk kontak umum; terisi untuk kontak pasien |
| created_at | timestamptz | default now() |

---

### nurse_notes
Catatan tindak lanjut dan perkembangan kondisi dari perawat (seluruh perawat dapat membaca semua catatan; `UPDATE`/`DELETE` hanya pada catatan milik sendiri, dan `UPDATE` dibatasi hanya kolom `note`).
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid (PK) | default gen_random_uuid() |
| patient_id | uuid (FK profiles) | Pasien yang dipantau |
| nurse_id | uuid (FK profiles) | Perawat pencatat |
| note | text | Isi catatan klinis / rekomendasi |
| created_at | timestamptz | default now() |

---

### v_patient_overview *(View, `security_invoker = true`)*
View ringkasan pasien (`role = 'patient'`) untuk dashboard dan daftar pasien perawat. Menghitung `risk_level`, `priority_weight`, dan `missed_dose_count_3d` (jumlah dosis terlewat dalam jendela bergulir 72 jam di zona `Asia/Jakarta`) langsung di database.
- Kolom: `patient_id`, `full_name`, `last_value`, `last_test_type`, `last_category`, `last_measured_at`, `risk_level`, `priority_weight`, `missed_dose_count_3d`.
- Hak akses: `REVOKE ALL` dari `PUBLIC`, `anon`, dan `authenticated`; `GRANT SELECT` ke `authenticated`. Karena `security_invoker = true`, pasien hanya melihat baris miliknya sendiri dan perawat melihat seluruh pasien.
- Urutan evaluasi `risk_level`: (1) `last_measured_at` kosong atau > 3 hari lalu → `no_data` (bobot 3); (2) `last_category = 'low'` → `high` (bobot 1); (3) `last_category = 'high'` atau 2 dari 3 terakhir `'high'` → `attention` (bobot 2); (4) selainnya (termasuk `'below_target'`) → `none` (bobot 4). `missed_dose_count_3d` menjadi penanda tambahan tanpa mengubah `priority_weight`. *(Catatan terbuka untuk pembimbing: apakah `below_target` perlu masuk hitungan risiko atau tetap informatif.)*

---

## Indeks Performa
1. `idx_glucose_logs_patient_measured`: `glucose_logs(patient_id, measured_at DESC)`
2. `idx_patient_nurse_nurse_id`: `patient_nurse(nurse_id)`
3. `idx_patient_nurse_patient_id`: `patient_nurse(patient_id)`
4. `idx_schedule_logs_patient_due`: `schedule_logs(patient_id, due_at)`

---

## Aturan Row Level Security (RLS)
Semua tabel wajib mengaktifkan Row Level Security (`ENABLE ROW LEVEL SECURITY`) dan menggunakan klausa `TO authenticated` serta `(SELECT auth.uid())`:

| Tabel / View | Pasien | Perawat (`is_nurse()`) | Publik / Anon |
|---|---|---|---|
| `profiles` | SELECT & UPDATE (`full_name`, `phone`) miliknya | SELECT seluruh profil (pasien & perawat) | Ditolak |
| `patient_nurse` *(legacy)* | SELECT relasi miliknya | SELECT relasi miliknya | Ditolak |
| `patient_details` | SELECT, INSERT, UPDATE miliknya | SELECT, INSERT, UPDATE semua pasien | Ditolak |
| `glucose_reference_ranges` | SELECT seluruh baris | SELECT seluruh baris | Ditolak |
| `glucose_logs` | SELECT, INSERT, UPDATE, DELETE miliknya | SELECT semua pasien (tanpa tulis/hapus) | Ditolak |
| `medication_schedules` | SELECT miliknya | SELECT, INSERT (`created_by=uid`), UPDATE (kolom terbatas termasuk `stopped_at`), DELETE semua pasien (ditolak bila punya log) | Ditolak |
| `schedule_logs` | SELECT & INSERT (hanya jadwal miliknya, `due_at` <= +60m, tanpa UPDATE/DELETE) | SELECT semua pasien | Ditolak |
| `education_articles` | SELECT baris `published = true` | SELECT semua, INSERT, UPDATE, DELETE (`nurse`/`admin`) | Ditolak |
| `emergency_contacts` | SELECT (kontak umum + miliknya) | SELECT, INSERT, UPDATE, DELETE semua kontak | Ditolak |
| `nurse_notes` | SELECT miliknya | SELECT semua; INSERT (`nurse_id=uid`); UPDATE (`note` saja) & DELETE hanya miliknya | Ditolak |
| `v_patient_overview` *(View)* | SELECT baris miliknya (`security_invoker`) | SELECT seluruh pasien | Ditolak |

---

## Hak Akses Fungsi (Function Privileges)
Fungsi pembantu `current_user_role()`, `is_nurse()`, dan `is_valid_hhmm_array(text[])` dicabut dari `PUBLIC` dan `anon` via `REVOKE EXECUTE ... FROM PUBLIC, anon` dan hanya diberikan kepada peran `authenticated` (`GRANT EXECUTE ... TO authenticated`). Fungsi trigger (`handle_new_user`, `set_glucose_category`, `validate_and_finalize_schedule_log`) dicabut dari semua peran termasuk `authenticated`. Fungsi lama `is_assigned_nurse(uuid)` telah dihapus.

---

## Panduan Pengujian RLS
Langkah pengujian verifikasi 9 skenario keamanan (a s.d. i) tersedia lengkap di [supabase/04_rls_test.md](file:///c:/Users/Fahmi%20Alfarizi/Documents/pentink\SahabatDiabet\supabase\04_rls_test.md).
