// src/lib/doseSchedule.js
// Helper murni perhitungan dosis harian, status kepatuhan, dan obat berikutnya
import {
  APP_UTC_OFFSET_HOURS,
  EARLY_MINUTES,
  GRACE_MINUTES,
  MAX_BACKDATE_DAYS,
  MISSED_WINDOW_HOURS,
} from './doseRules'

const OFFSET_MS = APP_UTC_OFFSET_HOURS * 60 * 60 * 1000
const MINUTE_MS = 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

/**
 * Mengambil string tanggal kalender 'YYYY-MM-DD' pada zona waktu tetap Asia/Jakarta (UTC+7).
 * @param {Date|string|number} [dateInput]
 * @returns {string}
 */
export function getJakartaDateString(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput)
  // Geser ke UTC+7 lalu baca komponen UTC agar tidak bergantung pada zona waktu perangkat
  const shifted = new Date(d.getTime() + OFFSET_MS)
  const y = shifted.getUTCFullYear()
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0')
  const day = String(shifted.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/**
 * Menggeser string tanggal 'YYYY-MM-DD' sebanyak deltaDays hari.
 * @param {string} dateStr
 * @param {number} deltaDays
 * @returns {string}
 */
export function shiftDateString(dateStr, deltaDays) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const utcMs = Date.UTC(y, m - 1, d) + deltaDays * DAY_MS
  const shifted = new Date(utcMs)
  const ny = shifted.getUTCFullYear()
  const nm = String(shifted.getUTCMonth() + 1).padStart(2, '0')
  const nd = String(shifted.getUTCDate()).padStart(2, '0')
  return `${ny}-${nm}-${nd}`
}

/**
 * Mengonversi tanggal 'YYYY-MM-DD' dan jam 'HH:MM' di zona WIB (UTC+7) menjadi ISO string UTC.
 * Contoh: ('2026-12-18', '07:00') -> '2026-12-18T00:00:00.000Z'
 * @param {string} dateStr
 * @param {string} hhmm
 * @returns {string}
 */
export function buildDueAtUtcIso(dateStr, hhmm) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const [hh, mm] = hhmm.split(':').map(Number)
  const utcMs = Date.UTC(y, m - 1, d, hh, mm, 0, 0) - OFFSET_MS
  return new Date(utcMs).toISOString()
}

/**
 * Memformat tanggal 'YYYY-MM-DD' menjadi label tanggal Indonesia yang ramah.
 * @param {string} dateStr
 * @returns {string}
 */
export function formatJakartaDateLabel(dateStr) {
  if (!dateStr) return '-'
  const [y, m, d] = dateStr.split('-').map(Number)
  const dateObj = new Date(Date.UTC(y, m - 1, d))
  return dateObj.toLocaleDateString('id-ID', {
    timeZone: 'UTC',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

/**
 * Menghasilkan daftar dosis untuk satu tanggal kalender tertentu di Asia/Jakarta,
 * diurutkan menaik berdasarkan jam jadwal.
 *
 * Aturan inklusi:
 * - dateStr berada dalam start_date .. end_date (inklusif)
 * - due_at > schedule.created_at (jadwal baru tidak langsung menghasilkan dosis terlewat)
 * - jika schedule.stopped_at ada, due_at < schedule.stopped_at
 *
 * @param {Array} schedules
 * @param {Array} logs
 * @param {string} targetDateStr - format 'YYYY-MM-DD' (zona Asia/Jakarta)
 * @param {Date|string|number} [nowInput]
 * @returns {Array}
 */
export function generateDailyDoses(schedules = [], logs = [], targetDateStr, nowInput = new Date()) {
  const nowMs = (nowInput instanceof Date ? nowInput : new Date(nowInput)).getTime()
  const graceMs = GRACE_MINUTES * MINUTE_MS
  const earlyMs = EARLY_MINUTES * MINUTE_MS
  const maxBackdateMs = MAX_BACKDATE_DAYS * DAY_MS

  // Indeks log 'done' berdasarkan kunci `${schedule_id}|${dueAtMs}` untuk pencarian cepat O(1)
  const logMap = new Map()
  for (const log of logs || []) {
    if (log && log.status === 'done' && log.schedule_id && log.due_at) {
      const dueMs = new Date(log.due_at).getTime()
      logMap.set(`${log.schedule_id}|${dueMs}`, log)
    }
  }

  const doses = []

  for (const sched of schedules || []) {
    if (!sched || !sched.id || !Array.isArray(sched.times)) continue
    if (sched.start_date && targetDateStr < sched.start_date) continue
    if (sched.end_date && targetDateStr > sched.end_date) continue

    const createdAtMs = sched.created_at ? new Date(sched.created_at).getTime() : 0
    const stoppedAtMs = sched.stopped_at ? new Date(sched.stopped_at).getTime() : null

    for (const timeStr of sched.times) {
      if (!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(timeStr)) continue

      const dueAtIso = buildDueAtUtcIso(targetDateStr, timeStr)
      const dueAtMs = new Date(dueAtIso).getTime()

      // Abaikan dosis sebelum atau tepat pada waktu pembuatan jadwal
      if (sched.created_at && dueAtMs <= createdAtMs) continue

      // Abaikan dosis pada atau setelah waktu penghentian jadwal
      if (stoppedAtMs !== null && dueAtMs >= stoppedAtMs) continue

      const matchedLog = logMap.get(`${sched.id}|${dueAtMs}`) || null

      let status = 'upcoming'
      let isLateDone = false
      let doneAt = null

      if (matchedLog) {
        status = 'done'
        doneAt = matchedLog.done_at || null
        if (doneAt) {
          const doneAtMs = new Date(doneAt).getTime()
          if (doneAtMs > dueAtMs + graceMs) {
            isLateDone = true
          }
        }
      } else if (nowMs > dueAtMs + graceMs) {
        status = 'late'
      } else if (nowMs >= dueAtMs - earlyMs) {
        status = 'due'
      } else {
        status = 'upcoming'
      }

      // Tombol "Sudah diminum" aktif mulai EARLY_MINUTES sebelum jadwal hingga MAX_BACKDATE_DAYS ke belakang
      const canMarkDone =
        !matchedLog &&
        nowMs >= dueAtMs - earlyMs &&
        nowMs - dueAtMs <= maxBackdateMs

      doses.push({
        key: `${sched.id}|${dueAtIso}`,
        schedule_id: sched.id,
        patient_id: sched.patient_id,
        drug_name: sched.drug_name,
        dose: sched.dose,
        time: timeStr,
        date: targetDateStr,
        due_at: dueAtIso,
        due_at_ms: dueAtMs,
        status,
        isLateDone,
        done_at: doneAt,
        canMarkDone,
      })
    }
  }

  // Urutkan menaik berdasarkan jam jadwal, lalu nama obat agar deterministik
  doses.sort((a, b) => {
    if (a.due_at_ms !== b.due_at_ms) return a.due_at_ms - b.due_at_ms
    return (a.drug_name || '').localeCompare(b.drug_name || '')
  })

  return doses
}

/**
 * Menghasilkan ringkasan jumlah dosis untuk satu hari.
 * @param {Array} dailyDoses
 */
export function summarizeDailyDoses(dailyDoses = []) {
  const total = dailyDoses.length
  let doneCount = 0
  let lateCount = 0
  let dueCount = 0
  let upcomingCount = 0

  for (const d of dailyDoses) {
    if (d.status === 'done') doneCount += 1
    else if (d.status === 'late') lateCount += 1
    else if (d.status === 'due') dueCount += 1
    else upcomingCount += 1
  }

  return { total, doneCount, lateCount, dueCount, upcomingCount }
}

/**
 * Mencari dosis berikutnya yang belum ditandai selesai, mulai dari hari ini hingga besok.
 * Mengembalikan null bila tidak ada dosis tersisa hari ini maupun besok.
 * @param {Array} schedules
 * @param {Array} logs
 * @param {Date|string|number} [nowInput]
 */
export function getNextDose(schedules = [], logs = [], nowInput = new Date()) {
  const now = nowInput instanceof Date ? nowInput : new Date(nowInput)
  const todayStr = getJakartaDateString(now)
  const tomorrowStr = shiftDateString(todayStr, 1)

  const todayDoses = generateDailyDoses(schedules, logs, todayStr, now)
  const pendingToday = todayDoses.filter((d) => d.status !== 'done')

  if (pendingToday.length > 0) {
    // Prioritaskan dosis due/upcoming terdekat; jika hanya ada yang late hari ini, kembalikan yang paling awal
    const upcomingOrDue = pendingToday.find((d) => d.status === 'due' || d.status === 'upcoming')
    const chosen = upcomingOrDue || pendingToday[0]
    return { ...chosen, isTomorrow: false }
  }

  // Jika seluruh dosis hari ini sudah selesai atau tidak ada, cari dosis pertama besok
  const tomorrowDoses = generateDailyDoses(schedules, logs, tomorrowStr, now)
  const pendingTomorrow = tomorrowDoses.find((d) => d.status !== 'done')
  if (pendingTomorrow) {
    return { ...pendingTomorrow, isTomorrow: true }
  }

  return null
}

/**
 * Menghitung jumlah dosis terlewat dalam jendela bergulir 72 jam terakhir.
 * Logika ini harus identik dengan kolom `missed_dose_count_3d` pada view SQL `v_patient_overview`:
 * - due_at antara (now - 72 jam) [inklusif] dan (now - GRACE_MINUTES) [eksklusif]
 * - belum memiliki log status 'done'
 *
 * @param {Array} schedules
 * @param {Array} logs
 * @param {Date|string|number} [nowInput]
 * @returns {number}
 */
export function countMissedDoses72h(schedules = [], logs = [], nowInput = new Date()) {
  const now = nowInput instanceof Date ? nowInput : new Date(nowInput)
  const nowMs = now.getTime()
  const windowStartMs = nowMs - MISSED_WINDOW_HOURS * 60 * 60 * 1000
  const cutoffMs = nowMs - GRACE_MINUTES * MINUTE_MS
  const todayStr = getJakartaDateString(now)

  let missedCount = 0

  // Periksa 4 hari kalender terakhir (hari ini - 3 .. hari ini) agar mencakup penuh 72 jam
  for (let offset = -3; offset <= 0; offset += 1) {
    const dateStr = shiftDateString(todayStr, offset)
    const doses = generateDailyDoses(schedules, logs, dateStr, now)
    for (const d of doses) {
      if (d.due_at_ms >= windowStartMs && d.due_at_ms < cutoffMs && d.status !== 'done') {
        missedCount += 1
      }
    }
  }

  return missedCount
}

/**
 * Menghitung ringkasan kepatuhan minum obat selama N hari terakhir (default 7 hari)
 * untuk ditampilkan di halaman detail pasien (hanya-baca).
 * Hanya menghitung dosis dengan due_at <= now.
 *
 * @param {Array} schedules
 * @param {Array} logs
 * @param {number} [days=7]
 * @param {Date|string|number} [nowInput]
 */
export function calculateAdherenceSummary(
  schedules = [],
  logs = [],
  days = 7,
  nowInput = new Date()
) {
  const now = nowInput instanceof Date ? nowInput : new Date(nowInput)
  const nowMs = now.getTime()
  const todayStr = getJakartaDateString(now)

  let totalScheduled = 0
  let doneOnTime = 0
  let doneLate = 0
  let missed = 0
  let pendingGrace = 0

  for (let offset = -(days - 1); offset <= 0; offset += 1) {
    const dateStr = shiftDateString(todayStr, offset)
    const doses = generateDailyDoses(schedules, logs, dateStr, now)
    for (const d of doses) {
      if (d.due_at_ms > nowMs) continue
      totalScheduled += 1
      if (d.status === 'done') {
        if (d.isLateDone) doneLate += 1
        else doneOnTime += 1
      } else if (d.status === 'late') {
        missed += 1
      } else {
        pendingGrace += 1
      }
    }
  }

  const totalDone = doneOnTime + doneLate
  const percentage =
    totalScheduled > 0 ? Math.round((totalDone / totalScheduled) * 100) : null

  return {
    days,
    totalScheduled,
    totalDone,
    doneOnTime,
    doneLate,
    missed,
    pendingGrace,
    percentage,
  }
}
