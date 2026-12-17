// src/pages/SchedulePage.jsx
// Halaman Jadwal Minum Obat untuk Pasien (/jadwal)
import { useState, useMemo } from 'react'
import { useMedicationSchedules } from '../hooks/useMedicationSchedules'
import { MEDICATION_DISCLAIMER } from '../lib/doseRules'
import {
  formatJakartaDateLabel,
  generateDailyDoses,
  getJakartaDateString,
  shiftDateString,
} from '../lib/doseSchedule'
import { formatDateTimeIndonesian } from '../hooks/useGlucose'
import BottomNavbar from '../components/BottomNavbar'

function getDoseStatusMeta(dose) {
  if (dose.status === 'done') {
    if (dose.isLateDone) {
      return {
        label: 'Sudah (dicatat terlambat)',
        badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
      }
    }
    return {
      label: 'Sudah diminum',
      badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    }
  }
  if (dose.status === 'late') {
    return {
      label: 'Terlambat',
      badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
    }
  }
  if (dose.status === 'due') {
    return {
      label: 'Waktunya minum',
      badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    }
  }
  return {
    label: 'Akan datang',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
  }
}

function SchedulePage() {
  const { schedules, logs, loading, error, markingKey, markDoseDone, refresh } =
    useMedicationSchedules()
  const [actionNotice, setActionNotice] = useState(null)
  const [actionError, setActionError] = useState(null)

  const now = new Date()
  const todayStr = getJakartaDateString(now)

  // Dosis hari ini di zona Asia/Jakarta
  const todayDoses = useMemo(
    () => generateDailyDoses(schedules, logs, todayStr, now),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [schedules, logs, todayStr]
  )

  // Riwayat 3 hari terakhir (kemarin, 2 hari lalu, 3 hari lalu) — hanya baca
  const pastThreeDays = useMemo(() => {
    const days = []
    for (let offset = -1; offset >= -3; offset -= 1) {
      const dateStr = shiftDateString(todayStr, offset)
      const doses = generateDailyDoses(schedules, logs, dateStr, now)
      if (doses.length > 0) {
        days.push({
          dateStr,
          label: formatJakartaDateLabel(dateStr),
          doses,
        })
      }
    }
    return days
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schedules, logs, todayStr])

  const handleMarkDone = async (dose) => {
    setActionNotice(null)
    setActionError(null)
    try {
      const res = await markDoseDone(dose.schedule_id, dose.due_at, dose.key)
      if (res?.alreadyRecorded) {
        setActionNotice('Dosis ini sudah tercatat diminum.')
      } else {
        setActionNotice(`Berhasil mencatat ${dose.drug_name} (${dose.time} WIB).`)
      }
    } catch (err) {
      setActionError(err?.message || 'Gagal mencatat jadwal.')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-28">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">
              Jadwal Minum Obat
            </h1>
            <p className="text-xs text-slate-600 mt-0.5">
              {formatJakartaDateLabel(todayStr)} (WIB)
            </p>
          </div>
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="min-h-[44px] px-3.5 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 text-sm font-semibold rounded-xl transition"
          >
            Segarkan
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-5 space-y-5">
        {/* Teks anjuran wajib tanpa saran medis */}
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-sm text-emerald-950 font-medium leading-relaxed">
          {MEDICATION_DISCLAIMER}
        </div>

        {actionNotice && (
          <div
            role="status"
            className="p-3.5 bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm font-medium rounded-xl"
          >
            {actionNotice}
          </div>
        )}

        {actionError && (
          <div
            role="alert"
            className="p-3.5 bg-rose-50 border border-rose-300 text-rose-900 text-sm font-medium rounded-xl"
          >
            {actionError}
          </div>
        )}

        {loading && (
          <div className="py-12 text-center space-y-3">
            <div className="inline-block w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium text-slate-600">Memuat jadwal minum obat...</p>
          </div>
        )}

        {!loading && error && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 text-center space-y-3">
            <p className="text-sm font-medium text-rose-800">{error}</p>
            <button
              type="button"
              onClick={refresh}
              className="min-h-[44px] px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold rounded-xl transition"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Daftar Dosis Hari Ini */}
            <section aria-label="Dosis Hari Ini" className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">Dosis Hari Ini</h2>

              {todayDoses.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-2 shadow-sm">
                  <p className="text-base font-semibold text-slate-800">
                    Tidak ada jadwal minum obat hari ini
                  </p>
                  <p className="text-sm text-slate-600">
                    Jadwal minum obat Anda akan muncul di sini setelah ditambahkan oleh perawat.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {todayDoses.map((dose) => {
                    const meta = getDoseStatusMeta(dose)
                    const isMarking = markingKey === dose.key

                    return (
                      <div
                        key={dose.key}
                        className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-emerald-800">
                              Pukul {dose.time} WIB
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 break-words">
                              {dose.drug_name}
                            </h3>
                            <p className="text-sm text-slate-700 break-words">
                              Dosis: {dose.dose}
                            </p>
                          </div>

                          <span
                            className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold border ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                        </div>

                        {dose.status === 'done' ? (
                          <div className="text-xs text-slate-500 pt-1 border-t border-slate-100">
                            Dicatat pada: {formatDateTimeIndonesian(dose.done_at)}
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={!dose.canMarkDone || markingKey !== null}
                            onClick={() => handleMarkDone(dose)}
                            className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl text-base font-semibold transition shadow-sm ${
                              dose.canMarkDone
                                ? 'bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white'
                                : 'bg-slate-100 text-slate-500 border border-slate-200 cursor-not-allowed'
                            }`}
                          >
                            {isMarking
                              ? 'Menyimpan...'
                              : dose.canMarkDone
                                ? 'Sudah diminum'
                                : 'Belum masuk waktu minum'}
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </section>

            {/* Riwayat 3 Hari Terakhir (Hanya Baca) */}
            <section aria-label="Riwayat 3 Hari Terakhir" className="space-y-3 pt-2">
              <h2 className="text-lg font-bold text-slate-900">
                Riwayat 3 Hari Terakhir
              </h2>

              {pastThreeDays.length === 0 ? (
                <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-5 text-center text-sm text-slate-500">
                  Belum ada riwayat jadwal obat dalam 3 hari terakhir.
                </div>
              ) : (
                <div className="space-y-4">
                  {pastThreeDays.map((day) => (
                    <div
                      key={day.dateStr}
                      className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2.5"
                    >
                      <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">
                        {day.label}
                      </h3>
                      <div className="divide-y divide-slate-100">
                        {day.doses.map((dose) => {
                          const meta = getDoseStatusMeta(dose)
                          return (
                            <div
                              key={dose.key}
                              className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-900 break-words">
                                  {dose.time} WIB — {dose.drug_name}
                                </p>
                                <p className="text-xs text-slate-600 break-words">
                                  {dose.dose}
                                </p>
                              </div>
                              <span
                                className={`shrink-0 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${meta.badgeClass}`}
                              >
                                {dose.status === 'done'
                                  ? dose.isLateDone
                                    ? 'Sudah (terlambat)'
                                    : 'Sudah'
                                  : 'Terlewat'}
                              </span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <BottomNavbar />
    </div>
  )
}

export default SchedulePage
