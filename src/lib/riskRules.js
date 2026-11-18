// src/lib/riskRules.js
// Aturan penentuan status risiko pemantauan pasien untuk dashboard perawat

// Konstanta level risiko terurut untuk sorting prioritas
export const RISK_LEVELS = {
  HIGH: 'high', // Prioritas Tinggi
  ATTENTION: 'attention', // Perlu Perhatian
  NO_DATA: 'no_data', // Belum Mencatat
  NONE: 'none', // Tidak ada penanda (JANGAN gunakan kata 'aman')
}

// TODO: Ambang batas waktu (3 hari), kriteria hipoglikemia ('low'), dan kriteria
// hiperglikemia berulang (2 dari 3 'high') adalah aturan awal sistem dan harus
// disepakati bersama dosen pembimbing serta dirujuk ke pedoman klinis resmi (PERKENI / ADA).
// TODO: Aturan keterlambatan jadwal minum obat dan perawatan luka akan ditambahkan pada Tugas 7.

const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000

/**
 * Mengevaluasi status risiko pasien berdasarkan riwayat log glukosa (diurutkan DESC berdasarkan measured_at)
 * @param {Array} logs - Daftar log glukosa pasien (maksimal 30 hari, urut terbaru dulu)
 * @param {Date} [now] - Waktu acuan evaluasi
 * @returns {Object} { level, label, reason, lastLog, lastLogDateFormatted }
 */
export function evaluatePatientRisk(logs = [], now = new Date()) {
  const sortedLogs = [...logs].sort(
    (a, b) => new Date(b.measured_at) - new Date(a.measured_at)
  )

  const lastLog = sortedLogs[0] || null

  // 1. Kasus Tidak Ada Catatan Sama Sekali dalam 30 hari
  if (!lastLog) {
    return {
      level: RISK_LEVELS.NO_DATA,
      label: 'Belum Mencatat',
      reason: 'Tidak ada catatan dalam 30 hari',
      lastLog: null,
      lastLogDate: null,
    }
  }

  const lastLogTime = new Date(lastLog.measured_at).getTime()
  const isOlderThan3Days = now.getTime() - lastLogTime > THREE_DAYS_MS

  // 2. Prioritas Tinggi: Catatan terakhir berkategori 'low' (waspada hipoglikemia)
  if (lastLog.category === 'low') {
    return {
      level: RISK_LEVELS.HIGH,
      label: 'Prioritas Tinggi',
      reason: 'Catatan terakhir menunjukkan kadar gula darah rendah (waspada hipoglikemia)',
      lastLog,
      lastLogDate: lastLog.measured_at,
    }
  }

  // 3. Perlu Perhatian:
  // - Catatan terakhir 'high', ATAU
  // - Minimal 2 dari 3 catatan terakhir 'high'
  const lastThreeLogs = sortedLogs.slice(0, 3)
  const highCountInLastThree = lastThreeLogs.filter((l) => l.category === 'high').length

  if (lastLog.category === 'high' || highCountInLastThree >= 2) {
    const reasonText =
      lastLog.category === 'high'
        ? 'Catatan terakhir berada di atas target (tinggi)'
        : '2 dari 3 pemeriksaan terakhir berada di atas target (tinggi)'

    return {
      level: RISK_LEVELS.ATTENTION,
      label: 'Perlu Perhatian',
      reason: reasonText,
      lastLog,
      lastLogDate: lastLog.measured_at,
    }
  }

  // 4. Belum Mencatat: Tidak ada catatan dalam 3 hari terakhir (namun ada catatan lama)
  if (isOlderThan3Days) {
    return {
      level: RISK_LEVELS.NO_DATA,
      label: 'Belum Mencatat',
      reason: 'Tidak ada catatan dalam 3 hari terakhir',
      lastLog,
      lastLogDate: lastLog.measured_at,
    }
  }

  // 5. Tidak Ada Penanda (kondisi target tercapai dan aktif mencatat)
  // PENTING: Menggunakan label "Tidak ada penanda" dan bukan kata "aman"
  return {
    level: RISK_LEVELS.NONE,
    label: 'Tidak ada penanda',
    reason: 'Kadar gula darah dalam target kendali dan rutin mencatat',
    lastLog,
    lastLogDate: lastLog.measured_at,
  }
}

/**
 * Bobot numerik untuk mengurutkan risiko dari yang paling mendesak
 */
export function getRiskPriorityWeight(level) {
  switch (level) {
    case RISK_LEVELS.HIGH:
      return 1
    case RISK_LEVELS.ATTENTION:
      return 2
    case RISK_LEVELS.NO_DATA:
      return 3
    case RISK_LEVELS.NONE:
    default:
      return 4
  }
}
