// src/pages/NursePatientSchedulePage.jsx
// Halaman Kelola Jadwal Minum Obat Pasien oleh Perawat (/perawat/pasien/:id/jadwal)
import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { usePatientDetail } from '../hooks/usePatientDetail'
import { useNurseMedications } from '../hooks/useNurseMedications'
import { getJakartaDateString } from '../lib/doseSchedule'
import { formatDateTimeIndonesian } from '../hooks/useGlucose'
import NurseTopbar from '../components/NurseTopbar'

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
      <div className="min-h-screen bg-slate-50">
        <NurseTopbar />
        <main className="max-w-4xl mx-auto px-4 py-12 text-center">
          <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md mx-auto shadow-sm space-y-4">
            <h1 className="text-xl font-black text-slate-900">Pasien tidak ditemukan</h1>
            <p className="text-sm text-slate-600">
              Data pasien tidak ditemukan atau tautan tidak valid.
            </p>
            <Link
              to="/perawat/pasien"
              className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-semibold rounded-xl transition"
            >
              ← Kembali ke Daftar Pasien
            </Link>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <NurseTopbar />

      <main className="max-w-4xl mx-auto px-4 py-5 space-y-6">
        <div>
          <Link
            to={`/perawat/pasien/${id}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-700 hover:text-indigo-900 py-1 min-h-[44px]"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
            <span>Kembali ke Detail Pasien</span>
          </Link>
          <h1 className="text-2xl font-black text-slate-900 mt-1">
            Kelola Jadwal Minum Obat
          </h1>
          <p className="text-sm text-slate-600">
            Pasien: <span className="font-semibold text-slate-900">{profile?.full_name || '...'}</span>
          </p>
        </div>

        {actionMessage && (
          <div role="status" className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm font-medium rounded-xl">
            {actionMessage}
          </div>
        )}

        {actionError && (
          <div role="alert" className="p-4 bg-rose-50 border border-rose-300 text-rose-900 text-sm font-medium rounded-xl">
            {actionError}
          </div>
        )}

        {/* Form Tambah / Ubah Jadwal */}
        <section aria-label="Form Jadwal Obat" className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">
            {editingId ? 'Ubah Jadwal Obat' : 'Tambah Jadwal Obat Baru'}
          </h2>

          {formError && (
            <div role="alert" className="mb-4 p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-sm rounded-xl">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="drug_name" className="block text-sm font-semibold text-slate-800 mb-1">
                Nama Obat <span className="text-rose-500">*</span>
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
                className="w-full min-h-[44px] px-3.5 py-2.5 text-base border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="dose_input" className="block text-sm font-semibold text-slate-800 mb-1">
                Dosis / Aturan Minum <span className="text-rose-500">*</span>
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
                className="w-full min-h-[44px] px-3.5 py-2.5 text-base border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Jam Minum (1..6 jam HH:MM) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-semibold text-slate-800">
                  Jam Minum (WIB) <span className="text-rose-500">*</span>
                </span>
                {times.length < 6 && (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleAddTimeSlot}
                    className="min-h-[36px] px-3 py-1 text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-lg transition"
                  >
                    + Tambah Jam
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {times.map((t, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="time"
                      required
                      disabled={submitting}
                      value={t}
                      onChange={(e) => handleTimeChange(idx, e.target.value)}
                      aria-label={`Jam minum ke-${idx + 1}`}
                      className="flex-1 min-h-[44px] px-3 py-2 text-base border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    {times.length > 1 && (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleRemoveTimeSlot(idx)}
                        aria-label={`Hapus jam ke-${idx + 1}`}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center border border-slate-200 hover:bg-rose-50 text-slate-500 hover:text-rose-700 rounded-xl transition"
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
                <label htmlFor="start_date" className="block text-sm font-semibold text-slate-800 mb-1">
                  Tanggal Mulai <span className="text-rose-500">*</span>
                </label>
                <input
                  id="start_date"
                  type="date"
                  required
                  disabled={submitting}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 text-base border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label htmlFor="end_date" className="block text-sm font-semibold text-slate-800 mb-1">
                  Tanggal Selesai (Opsional)
                </label>
                <input
                  id="end_date"
                  type="date"
                  disabled={submitting}
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 text-base border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] px-6 py-2.5 bg-indigo-700 hover:bg-indigo-800 disabled:bg-slate-400 text-white text-base font-semibold rounded-xl transition shadow-sm"
              >
                {submitting
                  ? 'Menyimpan...'
                  : editingId
                    ? 'Simpan Perubahan'
                    : 'Tambah Jadwal'}
              </button>

              {editingId && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={resetForm}
                  className="min-h-[44px] px-5 py-2.5 border border-slate-300 hover:bg-slate-100 text-slate-700 text-base font-medium rounded-xl transition"
                >
                  Batal Ubah
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Daftar Jadwal Pasien */}
        <section aria-label="Daftar Jadwal Pasien" className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">
            Daftar Jadwal ({schedules.length})
          </h2>

          {loading ? (
            <div className="py-10 text-center text-sm text-slate-500">Memuat jadwal...</div>
          ) : error ? (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-sm">
              {error}
            </div>
          ) : schedules.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500 shadow-sm">
              Pasien ini belum memiliki jadwal minum obat.
            </div>
          ) : (
            <div className="space-y-3">
              {schedules.map((sched) => {
                const isStopped = Boolean(sched.stopped_at)
                const isEnded = Boolean(sched.end_date && sched.end_date < todayWib)
                const isInactive = isStopped || isEnded

                return (
                  <div
                    key={sched.id}
                    className={`bg-white border rounded-2xl p-4 sm:p-5 shadow-sm space-y-3 ${
                      isInactive ? 'border-slate-200 opacity-85' : 'border-indigo-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-lg font-bold text-slate-900 break-words">
                          {sched.drug_name}
                        </h3>
                        <p className="text-sm text-slate-700 break-words">{sched.dose}</p>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          isStopped
                            ? 'bg-slate-100 text-slate-700 border-slate-300'
                            : isEnded
                              ? 'bg-slate-100 text-slate-600 border-slate-200'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        }`}
                      >
                        {isStopped ? 'Dihentikan' : isEnded ? 'Berakhir' : 'Aktif'}
                      </span>
                    </div>

                    <div className="text-xs sm:text-sm text-slate-600 space-y-1">
                      <p>
                        Jam minum:{' '}
                        <span className="font-semibold text-slate-800">
                          {(sched.times || []).join(', ')} WIB
                        </span>
                      </p>
                      <p>
                        Berlaku: {sched.start_date} s.d. {sched.end_date || 'seterusnya'}
                      </p>
                      {sched.stopped_at && (
                        <p className="text-slate-500">
                          Dihentikan pada: {formatDateTimeIndonesian(sched.stopped_at)}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleEditClick(sched)}
                        className="min-h-[44px] px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 text-sm font-semibold rounded-xl transition"
                      >
                        Ubah
                      </button>

                      {!isStopped && (
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleStop(sched)}
                          className="min-h-[44px] px-4 py-2 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-sm font-semibold rounded-xl transition"
                        >
                          Hentikan
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleDelete(sched)}
                        className="min-h-[44px] px-4 py-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-sm font-semibold rounded-xl transition"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default NursePatientSchedulePage
