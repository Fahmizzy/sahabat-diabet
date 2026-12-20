// src/pages/PatientDetailPage.jsx
// Halaman Detail Pasien untuk Perawat (/perawat/pasien/:id)
import { useParams } from 'react-router-dom'
import { usePatientDetail } from '../hooks/usePatientDetail'
import { usePatientGlucose } from '../hooks/usePatientGlucose'
import { useNurseNotes } from '../hooks/useNurseNotes'
import { useNurseMedications } from '../hooks/useNurseMedications'
import { calculateAdherenceSummary } from '../lib/doseSchedule'
import { formatDateTimeIndonesian } from '../hooks/useGlucose'
import { buildTelLink, buildWaLink } from '../lib/contactLinks'
import AppShell from '../components/AppShell'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Chip from '../components/ui/Chip'
import StatusChip from '../components/ui/StatusChip'
import GlucoseChart from '../components/GlucoseChart'
import GlucoseHistory from '../components/GlucoseHistory'
import NurseNotesList from '../components/NurseNotesList'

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
      <AppShell role="nurse">
        <div className="py-12 flex justify-center">
          <Card className="max-w-md w-full p-8 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-800 text-xl font-bold">
              !
            </div>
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

  const telUrl = profile?.phone ? buildTelLink(profile.phone) : null
  const waUrl = profile?.phone ? buildWaLink(profile.phone) : null
  const latestLog = logs && logs.length > 0 ? logs[0] : null
  const latestRange = latestLog
    ? referenceRanges.find(
        (r) =>
          r.purpose === 'control_target' &&
          r.test_type === latestLog.test_type &&
          r.category === latestLog.category
      )
    : null

  return (
    <AppShell role="nurse">
      <div className="space-y-6">
        {/* Tombol Kembali */}
        <div>
          <Button to="/perawat/pasien" variant="secondary" pill>
            ← Daftar Pasien
          </Button>
        </div>

        {patientError && (
          <div role="alert" className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-900 text-base">
            {patientError}
          </div>
        )}

        {/* 1. Header Profil Pasien, Kontak, dan Informasi Klinis */}
        <Card className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <Chip tone="blue" className="py-0.5 px-3">
                Pasien Terdaftar
              </Chip>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 break-words">
                {profile?.full_name || 'Pasien Tanpa Nama'}
              </h1>
              <p className="text-base text-slate-700">
                Nomor HP:{' '}
                {profile?.phone ? (
                  <span className="font-semibold text-slate-900">{profile.phone}</span>
                ) : (
                  <span className="text-slate-600">Nomor belum diisi</span>
                )}
              </p>
            </div>

            {/* Tombol Hubungi Pasien */}
            {profile?.phone && (
              <div className="flex flex-wrap gap-2.5 shrink-0">
                {telUrl ? (
                  <a
                    href={telUrl}
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-base font-semibold rounded-full transition duration-150 shadow-sm"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <span>Telepon</span>
                  </a>
                ) : (
                  <span className="text-base text-rose-700 font-medium">Nomor telepon tidak valid</span>
                )}

                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-300 text-base font-semibold rounded-full transition duration-150"
                  >
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Ringkasan Gula Darah Terakhir */}
          <div className="pt-4 border-t border-slate-200 space-y-2">
            <h2 className="text-lg font-bold text-slate-900">Gula Darah Terakhir</h2>
            {loadingGlucose ? (
              <p className="text-base text-slate-700">Memeriksa catatan terakhir...</p>
            ) : latestLog ? (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-2xl font-extrabold text-slate-900">
                      {latestLog.value_mgdl} mg/dL
                    </span>
                    <span className="text-base text-slate-700">
                      ({latestLog.test_type === 'preprandial' ? 'Sebelum makan / puasa' : '1–2 jam setelah makan'})
                    </span>
                  </div>
                  <p className="text-base text-slate-700">
                    {formatDateTimeIndonesian(latestLog.measured_at)}
                  </p>
                </div>
                <StatusChip status={latestLog.category} label={latestRange?.label} />
              </div>
            ) : (
              <p className="text-base text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                Belum ada catatan gula darah tersimpan.
              </p>
            )}
            <p className="text-base text-slate-700">
              Hasil ini bukan diagnosis. Gunakan sebagai informasi pendukung pemantauan.
            </p>
          </div>

          {/* Data Klinis (patient_details) */}
          <div className="pt-4 border-t border-slate-200">
            <h2 className="text-lg font-bold text-slate-900 mb-3">
              Informasi Klinis Pasien
            </h2>
            {details ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-base">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <span className="text-base text-slate-700 block">Tipe Diabetes</span>
                  <span className="font-bold text-slate-900">
                    {details.diabetes_type || '-'}
                  </span>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <span className="text-base text-slate-700 block">Tanggal Lahir</span>
                  <span className="font-bold text-slate-900">
                    {details.birth_date || '-'}
                  </span>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 sm:col-span-2">
                  <span className="text-base text-slate-700 block">Catatan Medis</span>
                  <span className="font-bold text-slate-900 break-words">
                    {details.notes || '-'}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-base text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                Data klinis belum diisi.
              </p>
            )}
          </div>
        </Card>

        {/* 1b. Ringkasan Kepatuhan Minum Obat (7 Hari) + Tautan Kelola Jadwal */}
        <Card className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Kepatuhan Minum Obat (7 Hari)
              </h2>
              <p className="text-base text-slate-700 mt-0.5">
                Ringkasan laporan mandiri pasien selama 7 hari terakhir
              </p>
            </div>
            <Button to={`/perawat/pasien/${id}/jadwal`} variant="primary" pill>
              Kelola Jadwal →
            </Button>
          </div>

          {loadingMedSummary ? (
            <p className="text-base text-slate-700">Memuat ringkasan kepatuhan...</p>
          ) : adherenceSummary.totalScheduled === 0 ? (
            <p className="text-base text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              Belum ada dosis terjadwal dalam 7 hari terakhir.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-base">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <span className="text-base text-slate-700 block">Kepatuhan</span>
                <span className="text-xl font-extrabold text-slate-900">
                  {adherenceSummary.percentage}% ({adherenceSummary.totalDone}/{adherenceSummary.totalScheduled})
                </span>
              </div>
              <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200">
                <span className="text-base text-emerald-900 block">Tepat Waktu</span>
                <span className="text-xl font-extrabold text-emerald-950">
                  {adherenceSummary.doneOnTime} dosis
                </span>
              </div>
              <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200">
                <span className="text-base text-amber-900 block">Dicatat Terlambat</span>
                <span className="text-xl font-extrabold text-amber-950">
                  {adherenceSummary.doneLate} dosis
                </span>
              </div>
              <div className="bg-rose-50 p-4 rounded-2xl border border-rose-200">
                <span className="text-base text-rose-900 block">Terlewat</span>
                <span className="text-xl font-extrabold text-rose-950">
                  {adherenceSummary.missed} dosis
                </span>
              </div>
            </div>
          )}
        </Card>

        {/* Grid 2 Kolom Desktop: Kiri (Grafik & Riwayat Gula Darah) | Kanan (Catatan Perawat) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-6">
            <GlucoseChart
              logs={logs}
              referenceRanges={referenceRanges}
              loading={loadingGlucose}
            />

            <GlucoseHistory
              logs={logs}
              loading={loadingGlucose}
              error={glucoseError}
              referenceRanges={referenceRanges}
              readOnly={true}
              dateFilter={dateFilter}
              onDateFilterChange={setDateFilter}
            />
          </div>

          <div className="lg:col-span-5">
            <NurseNotesList
              notes={notes}
              loading={loadingNotes}
              error={notesError}
              submitting={submittingNote}
              onAddNote={addNote}
              onDeleteNote={deleteNote}
              currentUserId={currentUserId}
            />
          </div>
        </div>
      </div>
    </AppShell>
  )
}

export default PatientDetailPage
