// src/pages/NursePatientSchedulePage.jsx
// Halaman Kelola Jadwal Minum Obat Pasien oleh Perawat (/perawat/pasien/:id/jadwal)
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { usePatientDetail } from '../hooks/usePatientDetail'
import { useNurseMedications } from '../hooks/useNurseMedications'
import { getJakartaDateString } from '../lib/doseSchedule'
import { formatDateTimeIndonesian } from '../hooks/useGlucose'
import AppShell from '../components/AppShell'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Section from '../components/ui/Section'

const HHMM_REGEX = /^([01][0-9]|2[0-3]):[0-5][0-9]$/

function NursePatientSchedulePage() {
  const { id } = useParams()
  const { profile, loading: loadingPatient, notFound } = usePatientDetail(id)
  const {
    schedules,
    loading,
    error,
    submitting,
    createSchedule,
    updateSchedule,
    stopSchedule,
    deleteSchedule,
  } = useNurseMedications(id)

  const todayWib = getJakartaDateString(new Date())

  const [editingId, setEditingId] = useState(null)
  const [drugName, setDrugName] = useState('')
  const [dose, setDose] = useState('')
  const [times, setTimes] = useState(['08:00'])
  const [startDate, setStartDate] = useState(todayWib)
  const [endDate, setEndDate] = useState('')

  const [formError, setFormError] = useState(null)
  const [actionMessage, setActionMessage] = useState(null)
  const [actionError, setActionError] = useState(null)

  const resetForm = () => {
    setEditingId(null)
    setDrugName('')
    setDose('')
    setTimes(['08:00'])
    setStartDate(todayWib)
    setEndDate('')
    setFormError(null)
  }

  const handleEditClick = (sched) => {
    setEditingId(sched.id)
    setDrugName(sched.drug_name || '')
    setDose(sched.dose || '')
    setTimes(Array.isArray(sched.times) && sched.times.length > 0 ? sched.times : ['08:00'])
    setStartDate(sched.start_date || todayWib)
    setEndDate(sched.end_date || '')
    setFormError(null)
    setActionMessage(null)
    setActionError(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleAddTimeSlot = () => {
    if (times.length >= 6) return
    setTimes([...times, '12:00'])
  }

  const handleRemoveTimeSlot = (index) => {
    if (times.length <= 1) return
    setTimes(times.filter((_, idx) => idx !== index))
  }

  const handleTimeChange = (index, val) => {
    const next = [...times]
    next[index] = val
    setTimes(next)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError(null)
    setActionMessage(null)
    setActionError(null)

    const trimmedDrug = drugName.trim()
    const trimmedDose = dose.trim()

    if (trimmedDrug.length < 1 || trimmedDrug.length > 100) {
      setFormError('Nama obat wajib diisi (1–100 karakter).')
      return
    }

    if (trimmedDose.length < 1 || trimmedDose.length > 100) {
      setFormError('Dosis / aturan minum wajib diisi (1–100 karakter).')
      return
    }

    if (times.length < 1 || times.length > 6) {
      setFormError('Jumlah jam minum obat harus antara 1 sampai 6 kali sehari.')
      return
    }

    for (const t of times) {
      if (!HHMM_REGEX.test(t)) {
        setFormError('Semua jam minum obat harus diisi dengan format HH:MM yang valid.')
        return
      }
    }

    const uniqueTimes = [...new Set(times)]
    if (uniqueTimes.length !== times.length) {
      setFormError('Jam minum obat tidak boleh ada yang sama (duplikat).')
      return
    }

    const sortedTimes = [...uniqueTimes].sort()

    if (!startDate) {
      setFormError('Tanggal mulai wajib diisi.')
      return
    }

    if (endDate && endDate < startDate) {
      setFormError('Tanggal selesai tidak boleh lebih awal dari tanggal mulai.')
      return
    }

    try {
      const payload = {
        drug_name: trimmedDrug,
        dose: trimmedDose,
        times: sortedTimes,
        start_date: startDate,
        end_date: endDate || null,
      }

      if (editingId) {
        await updateSchedule(editingId, payload)
        setActionMessage('Jadwal obat berhasil diperbarui.')
      } else {
        await createSchedule(payload)
        setActionMessage('Jadwal obat baru berhasil ditambahkan.')
      }
      resetForm()
    } catch (err) {
      setFormError(err?.message || 'Gagal menyimpan jadwal.')
    }
  }

  const handleStop = async (sched) => {
    setActionMessage(null)
    setActionError(null)
    const confirmed = window.confirm(
      `Hentikan jadwal "${sched.drug_name}" mulai sekarang? Riwayat minum obat sebelumnya tetap tersimpan.`
    )
    if (!confirmed) return

    try {
      await stopSchedule(sched)
      setActionMessage(`Jadwal "${sched.drug_name}" berhasil dihentikan.`)
    } catch (err) {
      setActionError(err?.message || 'Gagal menghentikan jadwal.')
    }
  }

  const handleDelete = async (sched) => {
    setActionMessage(null)
    setActionError(null)
    const confirmed = window.confirm(
      `Hapus jadwal "${sched.drug_name}" secara permanen?`
    )
    if (!confirmed) return

    try {
      await deleteSchedule(sched.id)
      if (editingId === sched.id) resetForm()
      setActionMessage(`Jadwal "${sched.drug_name}" berhasil dihapus.`)
    } catch (err) {
      setActionError(err?.message || 'Gagal menghapus jadwal.')
    }
  }

  if (!loadingPatient && (notFound || !profile)) {
    return (
      <AppShell role="nurse">
        <div className="py-12 flex justify-center">
          <Card className="max-w-md w-full p-8 text-center space-y-4">
            <h1 className="text-xl font-black text-slate-900">Pasien tidak ditemukan</h1>
            <p className="text-base text-slate-700">
              Data pasien tidak ditemukan atau tautan tidak valid.
            </p>
            <Button to="/perawat/pasien" variant="primary" pill>
              ← Kembali ke Daftar Pasien
            </Button>
          </Card>
        </div>
      </AppShell>
    )
  }

  return (
    <AppShell role="nurse">
      <div className="space-y-6">
        <div>
          <Button to={`/perawat/pasien/${id}`} variant="secondary" pill>
            ← Kembali ke Detail Pasien
          </Button>
        </div>

        <PageHeader
          badge="Pengelolaan Jadwal"
          title="Kelola Jadwal Minum Obat"
          subtitle={`Pasien: ${profile?.full_name || '...'}`}
        />

        {actionMessage && (
          <div role="status" className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-950 text-base font-medium rounded-2xl">
            {actionMessage}
          </div>
        )}

        {actionError && (
          <div role="alert" className="p-4 bg-rose-50 border border-rose-300 text-rose-950 text-base font-medium rounded-2xl">
            {actionError}
          </div>
        )}

        {/* Grid 2 Kolom Desktop: Kiri Form | Kanan Daftar Jadwal */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Form Tambah / Ubah Jadwal */}
          <Card className="lg:col-span-5 space-y-4">
            <h2 className="text-xl font-bold text-slate-900">
              {editingId ? 'Ubah Jadwal Obat' : 'Tambah Jadwal Obat Baru'}
            </h2>

            {formError && (
              <div role="alert" className="p-4 bg-rose-50 border border-rose-200 text-rose-900 text-base rounded-2xl">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="drug_name" className="block text-base font-semibold text-slate-900 mb-1">
                  Nama Obat <span className="text-rose-600">*</span>
                </label>
                <input
                  id="drug_name"
                  type="text"
                  required
                  maxLength={100}
                  disabled={submitting}
                  value={drugName}
                  onChange={(e) => setDrugName(e.target.value)}
                  placeholder="Contoh: Metformin 500 mg"
                  className="w-full min-h-[44px] px-3.5 py-2.5 text-base border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="dose_input" className="block text-base font-semibold text-slate-900 mb-1">
                  Dosis / Aturan Minum <span className="text-rose-600">*</span>
                </label>
                <input
                  id="dose_input"
                  type="text"
                  required
                  maxLength={100}
                  disabled={submitting}
                  value={dose}
                  onChange={(e) => setDose(e.target.value)}
                  placeholder="Contoh: 1 tablet sesudah makan"
                  className="w-full min-h-[44px] px-3.5 py-2.5 text-base border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Jam Minum (1..6 jam HH:MM) */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-base font-semibold text-slate-900">
                    Jam Minum (WIB) <span className="text-rose-600">*</span>
                  </span>
                  {times.length < 6 && (
                    <Button
                      type="button"
                      variant="soft"
                      disabled={submitting}
                      onClick={handleAddTimeSlot}
                      className="px-3.5 py-2"
                    >
                      + Tambah Jam
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {times.map((t, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="time"
                        required
                        disabled={submitting}
                        value={t}
                        onChange={(e) => handleTimeChange(idx, e.target.value)}
                        aria-label={`Jam minum ke-${idx + 1}`}
                        className="flex-1 min-h-[44px] px-3 py-2 text-base border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      {times.length > 1 && (
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleRemoveTimeSlot(idx)}
                          aria-label={`Hapus jam ke-${idx + 1}`}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center border border-slate-300 hover:bg-rose-50 text-slate-700 hover:text-rose-700 rounded-xl transition text-base font-bold"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Rentang Tanggal */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="start_date" className="block text-base font-semibold text-slate-900 mb-1">
                    Tanggal Mulai <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="start_date"
                    type="date"
                    required
                    disabled={submitting}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 text-base border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label htmlFor="end_date" className="block text-base font-semibold text-slate-900 mb-1">
                    Tanggal Selesai (Opsional)
                  </label>
                  <input
                    id="end_date"
                    type="date"
                    disabled={submitting}
                    value={endDate}
                    min={startDate || undefined}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 text-base border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <Button type="submit" variant="primary" pill disabled={submitting}>
                  {submitting
                    ? 'Menyimpan...'
                    : editingId
                      ? 'Simpan Perubahan'
                      : 'Tambah Jadwal'}
                </Button>

                {editingId && (
                  <Button
                    type="button"
                    variant="secondary"
                    pill
                    disabled={submitting}
                    onClick={resetForm}
                  >
                    Batal Ubah
                  </Button>
                )}
              </div>
            </form>
          </Card>

          {/* Daftar Jadwal Pasien */}
          <div className="lg:col-span-7">
            <Section title={`Daftar Jadwal (${schedules.length})`}>
              {loading ? (
                <Card className="py-10 text-center text-base text-slate-700">Memuat jadwal...</Card>
              ) : error ? (
                <Card className="bg-rose-50 border-rose-200 text-rose-900 text-base">
                  {error}
                </Card>
              ) : schedules.length === 0 ? (
                <Card className="p-8 text-center text-base text-slate-700">
                  Pasien ini belum memiliki jadwal minum obat.
                </Card>
              ) : (
                <div className="space-y-3">
                  {schedules.map((sched) => {
                    const isStopped = Boolean(sched.stopped_at)
                    const isEnded = Boolean(sched.end_date && sched.end_date < todayWib)
                    const isInactive = isStopped || isEnded

                    return (
                      <Card
                        key={sched.id}
                        padding="p-5"
                        className={`space-y-3 ${isInactive ? 'opacity-85' : 'border-blue-200'}`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="text-lg font-bold text-slate-900 break-words">
                              {sched.drug_name}
                            </h3>
                            <p className="text-base text-slate-700 break-words">{sched.dose}</p>
                          </div>

                          <span
                            className={`px-3 py-1 rounded-full text-base font-semibold border ${
                              isStopped
                                ? 'bg-slate-100 text-slate-800 border-slate-300'
                                : isEnded
                                  ? 'bg-slate-100 text-slate-700 border-slate-300'
                                  : 'bg-blue-50 text-blue-900 border-blue-200'
                            }`}
                          >
                            {isStopped ? '● Dihentikan' : isEnded ? '○ Berakhir' : '● Aktif'}
                          </span>
                        </div>

                        <div className="text-base text-slate-700 space-y-1">
                          <p>
                            Jam minum:{' '}
                            <span className="font-bold text-slate-900">
                              {(sched.times || []).join(', ')} WIB
                            </span>
                          </p>
                          <p>
                            Berlaku: {sched.start_date} s.d. {sched.end_date || 'seterusnya'}
                          </p>
                          {sched.stopped_at && (
                            <p className="text-slate-700">
                              Dihentikan pada: {formatDateTimeIndonesian(sched.stopped_at)}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-2.5 pt-3 border-t border-slate-100">
                          <Button
                            type="button"
                            variant="secondary"
                            disabled={submitting}
                            onClick={() => handleEditClick(sched)}
                          >
                            Ubah
                          </Button>

                          {!isStopped && (
                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() => handleStop(sched)}
                              className="min-h-[44px] px-4 py-2 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 text-base font-semibold rounded-[var(--radius-btn)] transition"
                            >
                              Hentikan
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => handleDelete(sched)}
                            className="min-h-[44px] px-4 py-2 bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-900 text-base font-semibold rounded-[var(--radius-btn)] transition"
                          >
                            Hapus
                          </button>
                        </div>
                      </Card>
                    )
                  })}
                </div>
              )}
            </Section>
          </div>
        </div>
      </div>
    </AppShell>
  )
}

export default NursePatientSchedulePage
