// src/lib/riskRules.js
// Pemetaan status risiko pemantauan pasien untuk dashboard dan daftar pasien perawat.
// CATATAN ARSITEKTUR:
// Sumber kebenaran perhitungan risk_level dan priority_weight berada di view
// database `public.v_patient_overview`. Berkas ini HANYA memetakan hasil view
// menjadi label tampilan dan teks alasan dalam Bahasa Indonesia.
import { formatDateTimeIndonesian } from '../hooks/useGlucose'

// Konstanta level risiko (JANGAN gunakan kata 'aman')
export const RISK_LEVELS = {
  HIGH: 'high', // Prioritas Tinggi
  ATTENTION: 'attention', // Perlu Perhatian
  NO_DATA: 'no_data', // Belum Mencatat
  NONE: 'none', // Tidak ada penanda
}

// TODO: Ambang batas waktu (3 hari), kriteria hipoglikemia ('low'), dan kriteria
// hiperglikemia berulang (2 dari 3 'high') adalah definisi operasional awal dan harus
// disepakati bersama dosen pembimbing serta dirujuk ke pedoman klinis resmi (PERKENI / ADA).
// TODO: Aturan keterlambatan jadwal minum obat akan ditambahkan pada Tugas 7.

/**
 * Memetakan baris ringkasan dari `public.v_patient_overview` ke label dan alasan risiko.
 * @param {Object} overviewRow - Baris dari public.v_patient_overview
 * @returns {{ level: string, label: string, reason: string }}
 */
export function mapPatientRisk(overviewRow) {
  if (!overviewRow) {
    return {
      level: RISK_LEVELS.NO_DATA,
      label: 'Belum Mencatat',
      reason: 'Tidak ada catatan dalam 30 hari',
    }
  }

  const { risk_level, last_category, last_measured_at } = overviewRow

  switch (risk_level) {
    case RISK_LEVELS.HIGH:
      return {
        level: RISK_LEVELS.HIGH,
        label: 'Prioritas Tinggi',
        reason: 'Catatan terakhir menunjukkan kadar gula darah rendah (waspada hipoglikemia)',
      }

    case RISK_LEVELS.ATTENTION:
      return {
        level: RISK_LEVELS.ATTENTION,
        label: 'Perlu Perhatian',
        reason:
          last_category === 'high'
            ? 'Catatan terakhir berada di atas target (tinggi)'
            : '2 dari 3 pemeriksaan terakhir berada di atas target (tinggi)',
      }

    case RISK_LEVELS.NO_DATA:
      return {
        level: RISK_LEVELS.NO_DATA,
        label: 'Belum Mencatat',
        reason: last_measured_at
          ? `Tidak ada catatan dalam 3 hari terakhir (terakhir: ${formatDateTimeIndonesian(last_measured_at)})`
          : 'Tidak ada catatan dalam 30 hari',
      }

    case RISK_LEVELS.NONE:
    default:
      // PENTING: Menggunakan label "Tidak ada penanda" dan bukan kata "aman".
      // Catatan: kategori glukosa 'below_target' (70–79 preprandial) dan kategori
      // tidak dikenal tidak dihitung sebagai 'low'/'high' dan jatuh aman ke sini.
      return {
        level: RISK_LEVELS.NONE,
        label: 'Tidak ada penanda',
        reason: 'Kadar gula darah dalam target kendali dan rutin mencatat',
      }
  }
}
