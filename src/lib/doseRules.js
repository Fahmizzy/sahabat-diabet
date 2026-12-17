// src/lib/doseRules.js
// Konstanta aturan pengingat jadwal minum obat (Tahap 1 — pengingat di dalam aplikasi)

// Zona waktu dikunci ke Asia/Jakarta (UTC+7 tetap) untuk konsistensi perhitungan "hari ini" dan due_at.
// KETERBATASAN: Pengguna di zona waktu WITA (UTC+8) atau WIT (UTC+9) akan mengikuti acuan WIB (UTC+7).
export const APP_TIMEZONE = 'Asia/Jakarta'
export const APP_UTC_OFFSET_HOURS = 7

// TODO: Nilai GRACE_MINUTES (60) dan EARLY_MINUTES (60) adalah aturan operasional awal
//       dan harus disepakati bersama dosen pembimbing.
export const GRACE_MINUTES = 60 // Dosis dianggap "terlambat" jika lewat 60 menit tanpa tanda sudah
export const EARLY_MINUTES = 60 // Tombol "Sudah diminum" aktif mulai 60 menit sebelum jam jadwal

// Jendela bergulir 72 jam untuk menghitung dosis terlewat (konsisten dengan view v_patient_overview)
export const MISSED_WINDOW_HOURS = 72

// Batas maksimal pencatatan mundur oleh pasien (sesuai trigger database: 4 hari)
export const MAX_BACKDATE_DAYS = 4

// Teks anjuran wajib tanpa saran medis/dosis
export const MEDICATION_DISCLAIMER =
  'Jadwal ini diatur oleh perawat. Jangan mengubah dosis sendiri. Hubungi perawat jika ragu.'
