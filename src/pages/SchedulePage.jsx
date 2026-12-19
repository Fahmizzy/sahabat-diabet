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
import AppShell from '../components/AppShell'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Section from '../components/ui/Section'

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
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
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

  // Pisahkan kelompok "Terlambat" dan "Hari Ini" (dosis hari ini selain terlambat)
  const lateDoses = useMemo(
    () => todayDoses.filter((d) => d.status === 'late'),
    [todayDoses]
  )
  const nonLateTodayDoses = useMemo(
    () => todayDoses.filter((d) => d.status !== 'late'),
    [todayDoses]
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

  const renderDoseCard = (dose) => {
    const meta = getDoseStatusMeta(dose)
    const isMarking = markingKey === dose.key

    return (
      <Card key={dose.key} padding="p-4 sm:p-5" className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 space-y-1">
            <div className="text-base font-bold text-blue-800">
              Pukul {dose.time} WIB
            </div>
            <h3 className="text-lg font-bold text-slate-900 break-words">
              {dose.drug_name}
            </h3>
            <p className="text-base text-slate-700 break-words">
              Dosis: {dose.dose}
            </p>
          </div>

          <span
            className={`shrink-0 px-3 py-1 rounded-full text-base font-semibold border ${meta.badgeClass}`}
          >
            {meta.label}
          </span>
        </div>

        {dose.status === 'done' ? (
          <div className="text-base text-slate-700 pt-2 border-t border-slate-100">
            Dicatat pada: {formatDateTimeIndonesian(dose.done_at)}
          </div>
        ) : (
          <Button
            type="button"
            variant={dose.canMarkDone ? 'primary' : 'secondary'}
            pill
            fullWidth
            disabled={!dose.canMarkDone || markingKey !== null}
            onClick={() => handleMarkDone(dose)}
          >
            {isMarking
              ? 'Menyimpan...'
              : dose.canMarkDone
                ? 'Sudah diminum'
                : 'Belum masuk waktu minum'}
          </Button>
        )}
      </Card>
    )
  }

  return (
    <AppShell role="patient">
      <div className="space-y-6">
        <PageHeader
          badge="Pengingat Harian"
          title="Jadwal Minum Obat"
          subtitle={`${formatJakartaDateLabel(todayStr)} (WIB)`}
          action={
            <Button
              type="button"
              variant="secondary"
              pill
              disabled={loading}
              onClick={refresh}
              className="border-white/40 bg-white text-blue-800 hover:bg-blue-50 shadow-sm"
            >
              Segarkan
            </Button>
          }
        />

        {/* Teks anjuran wajib tanpa saran medis */}
        <div className="p-4 sm:p-5 bg-blue-50 border border-blue-200 rounded-[var(--radius-card)] text-base text-blue-950 font-medium leading-relaxed">
          {MEDICATION_DISCLAIMER}
        </div>

        {actionNotice && (
          <div
            role="status"
            className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-950 text-base font-medium rounded-2xl"
          >
            {actionNotice}
          </div>
        )}

        {actionError && (
          <div
            role="alert"
            className="p-4 bg-rose-50 border border-rose-300 text-rose-950 text-base font-medium rounded-2xl"
          >
            {actionError}
          </div>
        )}

        {loading && (
          <Card className="py-12 text-center space-y-3">
            <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-base font-medium text-slate-700">Memuat jadwal minum obat...</p>
          </Card>
        )}

        {!loading && error && (
          <Card className="bg-rose-50 border-rose-200 text-center space-y-4">
            <p className="text-base font-medium text-rose-900">{error}</p>
            <Button type="button" variant="danger" pill onClick={refresh}>
              Coba Lagi
            </Button>
          </Card>
        )}

        {!loading && !error && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Kolom Kiri: Terlambat + Hari Ini */}
            <div className="lg:col-span-7 space-y-6">
              {lateDoses.length > 0 && (
                <Section title="Terlambat">
                  <div className="space-y-3">
                    {lateDoses.map(renderDoseCard)}
                  </div>
                </Section>
              )}

              <Section title="Hari Ini">
                {todayDoses.length === 0 ? (
                  <Card className="text-center space-y-2">
                    <p className="text-lg font-bold text-slate-900">
                      Tidak ada jadwal minum obat hari ini
                    </p>
                    <p className="text-base text-slate-700">
                      Jadwal minum obat Anda akan muncul di sini setelah ditambahkan oleh perawat.
                    </p>
                  </Card>
                ) : nonLateTodayDoses.length === 0 ? (
                  <Card className="text-center">
                    <p className="text-base text-slate-700">
                      Semua dosis hari ini yang belum diminum berada pada bagian Terlambat di atas.
                    </p>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {nonLateTodayDoses.map(renderDoseCard)}
                  </div>
                )}
              </Section>
            </div>

            {/* Kolom Kanan: Riwayat 3 Hari Terakhir (Hanya Baca) */}
            <div className="lg:col-span-5">
              <Section title="Riwayat 3 Hari Terakhir">
                {pastThreeDays.length === 0 ? (
                  <Card className="border-dashed border-slate-300 text-center text-base text-slate-700">
                    Belum ada riwayat jadwal obat dalam 3 hari terakhir.
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {pastThreeDays.map((day) => (
                      <Card key={day.dateStr} padding="p-4 sm:p-5" className="space-y-3">
                        <h3 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-2">
                          {day.label}
                        </h3>
                        <div className="divide-y divide-slate-100">
                          {day.doses.map((dose) => {
                            const meta = getDoseStatusMeta(dose)
                            return (
                              <div
                                key={dose.key}
                                className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <p className="text-base font-semibold text-slate-900 break-words">
                                    {dose.time} WIB — {dose.drug_name}
                                  </p>
                                  <p className="text-base text-slate-700 break-words">
                                    {dose.dose}
                                  </p>
                                </div>
                                <span
                                  className={`shrink-0 px-3 py-1 rounded-full text-base font-semibold border ${meta.badgeClass}`}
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
                      </Card>
                    ))}
                  </div>
                )}
              </Section>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  )
}

export default SchedulePage
