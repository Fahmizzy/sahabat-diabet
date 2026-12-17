// src/pages/PatientDetailPage.jsx
// Halaman Detail Pasien untuk Perawat (/perawat/pasien/:id)
import { useParams, Link } from 'react-router-dom'
import { usePatientDetail } from '../hooks/usePatientDetail'
import { usePatientGlucose } from '../hooks/usePatientGlucose'
import { useNurseNotes } from '../hooks/useNurseNotes'
import { useNurseMedications } from '../hooks/useNurseMedications'
import { calculateAdherenceSummary } from '../lib/doseSchedule'
import NurseTopbar from '../components/NurseTopbar'
import GlucoseChart from '../components/GlucoseChart'
import GlucoseHistory from '../components/GlucoseHistory'
import NurseNotesList from '../components/NurseNotesList'
import { buildTelLink, buildWaLink } from '../lib/contactLinks'

function PatientDetailPage() {
  const { id } = useParams()
  const { profile, details, loading: loadingPatient, error: patientError, notFound } =
    usePatientDetail(id)

  const {
    logs,
    referenceRanges,
    loading: loadingGlucose,
    error: glucoseError,
    dateFilter,
    setDateFilter,
  } = usePatientGlucose(id)

  const {
    notes,
    loading: loadingNotes,
    error: notesError,
    submitting: submittingNote,
    addNote,
    deleteNote,
    currentUserId,
  } = useNurseNotes(id)

  const {
    schedules: medSchedules,
    logs: medLogs,
    loading: loadingMedSummary,
  } = useNurseMedications(id)

  const adherenceSummary = calculateAdherenceSummary(medSchedules, medLogs, 7)

  // Status jika pasien tidak ditemukan atau format UUID tidak valid
  if (!loadingPatient && (notFound || !profile)) {
    return (
      <div className="min-h-screen bg-slate-50">
        <NurseTopbar />
        <main className="max-w-4xl mx-auto px-4 py-12 text-center">
          <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md mx-auto shadow-sm space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 text-xl font-bold">
              !
            </div>
            <h1 className="text-xl font-black text-slate-900">Pasien tidak ditemukan</h1>
            <p className="text-sm text-slate-600">
              Data pasien tidak ditemukan atau tautan tidak valid.
            </p>
            <Link
              to="/perawat/pasien"
              className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-semibold rounded-xl transition duration-150 shadow-sm"
            >
              ← Kembali ke Daftar Pasien
            </Link>
          </div>
        </main>
      </div>
    )
  }

  const telUrl = profile?.phone ? buildTelLink(profile.phone) : null
  const waUrl = profile?.phone ? buildWaLink(profile.phone) : null

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <NurseTopbar />

      <main className="max-w-4xl mx-auto px-4 py-5 space-y-6">
        {/* Navigasi Breadcrumb Kembali */}
        <div>
          <Link
            to="/perawat/pasien"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-700 hover:text-indigo-900 py-1 min-h-[44px]"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
            <span>Daftar Pasien</span>
          </Link>
        </div>

        {patientError && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-sm">
            {patientError}
          </div>
        )}

        {/* 1. Header Profil Pasien & Kontak */}
        <section aria-labelledby="patient-profile-heading" className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <span className="inline-block px-2.5 py-0.5 bg-slate-100 text-slate-700 text-xs font-semibold rounded-full mb-1">
                Pasien Terdaftar
              </span>
              <h1 id="patient-profile-heading" className="text-2xl font-black text-slate-900">
                {profile?.full_name || 'Pasien Tanpa Nama'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Nomor HP: {profile?.phone ? profile.phone : <span className="italic">Nomor belum diisi</span>}
              </p>
            </div>

            {/* Tombol Hubungi Pasien */}
            {profile?.phone && (
              <div className="flex flex-wrap gap-2">
                {telUrl ? (
                  <a
                    href={telUrl}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold rounded-xl transition duration-150 shadow-sm"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <span>Telepon</span>
                  </a>
                ) : (
                  <span className="text-xs text-rose-500 italic">Nomor telepon tidak valid</span>
                )}

                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-xs sm:text-sm font-semibold rounded-xl transition duration-150 shadow-sm"
                  >
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Data Klinis (patient_details) */}
          <div className="mt-5 pt-4 border-t border-slate-100">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Informasi Klinis Pasien
            </h2>
            {details ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-xs text-slate-500 block">Tipe Diabetes</span>
                  <span className="font-semibold text-slate-800">
                    {details.diabetes_type || '-'}
                  </span>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-xs text-slate-500 block">Tanggal Lahir</span>
                  <span className="font-semibold text-slate-800">
                    {details.birth_date || '-'}
                  </span>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 sm:col-span-2">
                  <span className="text-xs text-slate-500 block">Catatan Medis</span>
                  <span className="font-semibold text-slate-800">
                    {details.notes || '-'}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic bg-slate-50 p-3 rounded-xl border border-slate-100">
                Data klinis belum diisi.
              </p>
            )}
          </div>
        </section>

        {/* 1b. Ringkasan Kepatuhan Minum Obat (7 Hari) + Tautan Kelola Jadwal */}
        <section
          aria-labelledby="medication-adherence-heading"
          className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 id="medication-adherence-heading" className="text-lg font-bold text-slate-900">
                Kepatuhan Minum Obat (7 Hari)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Ringkasan laporan mandiri pasien selama 7 hari terakhir
              </p>
            </div>
            <Link
              to={`/perawat/pasien/${id}/jadwal`}
              className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-semibold rounded-xl transition shadow-sm"
            >
              Kelola Jadwal →
            </Link>
          </div>

          {loadingMedSummary ? (
            <p className="text-sm text-slate-500">Memuat ringkasan kepatuhan...</p>
          ) : adherenceSummary.totalScheduled === 0 ? (
            <p className="text-sm text-slate-500 italic bg-slate-50 p-3 rounded-xl border border-slate-100">
              Belum ada dosis terjadwal dalam 7 hari terakhir.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-xs text-slate-500 block">Kepatuhan</span>
                <span className="text-lg font-bold text-slate-900">
                  {adherenceSummary.percentage}% ({adherenceSummary.totalDone}/{adherenceSummary.totalScheduled})
                </span>
              </div>
              <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100">
                <span className="text-xs text-emerald-800 block">Tepat Waktu</span>
                <span className="text-lg font-bold text-emerald-900">
                  {adherenceSummary.doneOnTime} dosis
                </span>
              </div>
              <div className="bg-amber-50 p-3 rounded-xl border border-amber-100">
                <span className="text-xs text-amber-800 block">Dicatat Terlambat</span>
                <span className="text-lg font-bold text-amber-900">
                  {adherenceSummary.doneLate} dosis
                </span>
              </div>
              <div className="bg-rose-50 p-3 rounded-xl border border-rose-100">
                <span className="text-xs text-rose-800 block">Terlewat</span>
                <span className="text-lg font-bold text-rose-900">
                  {adherenceSummary.missed} dosis
                </span>
              </div>
            </div>
          )}
        </section>

        {/* 2. Grafik Tren Gula Darah Pasien (Hanya Baca) */}
        <section aria-labelledby="chart-heading">
          <GlucoseChart
            logs={logs}
            referenceRanges={referenceRanges}
            loading={loadingGlucose}
          />
        </section>

        {/* 3. Riwayat Gula Darah Pasien (Hanya Baca, tanpa tombol hapus) */}
        <section aria-labelledby="history-heading">
          <GlucoseHistory
            logs={logs}
            loading={loadingGlucose}
            error={glucoseError}
            referenceRanges={referenceRanges}
            readOnly={true}
            dateFilter={dateFilter}
            onDateFilterChange={setDateFilter}
          />
        </section>

        {/* 4. Bagian Catatan Tindak Lanjut Perawat */}
        <section aria-labelledby="notes-heading">
          <NurseNotesList
            notes={notes}
            loading={loadingNotes}
            error={notesError}
            submitting={submittingNote}
            onAddNote={addNote}
            onDeleteNote={deleteNote}
            currentUserId={currentUserId}
          />
        </section>
      </main>
    </div>
  )
}

export default PatientDetailPage
