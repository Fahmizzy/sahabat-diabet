// src/pages/PerawatDashboardPage.jsx
// Halaman Dashboard Perawat (/perawat) — daftar pasien tugas dengan status risiko
import { Link } from 'react-router-dom'
import { useNurseDashboard } from '../hooks/useNurseDashboard'
import { useAuth } from '../hooks/useAuth'
import NurseTopbar from '../components/NurseTopbar'
import CategoryBadge from '../components/CategoryBadge'
import PatientRiskBadge from '../components/PatientRiskBadge'
import { formatDateTimeIndonesian } from '../hooks/useGlucose'
import { RISK_LEVELS } from '../lib/riskRules'

function PerawatDashboardPage() {
  const { profile } = useAuth()
  const { patients, loading, error, refresh } = useNurseDashboard()

  const nurseName = profile?.full_name?.trim() || 'Perawat'

  // Pisahkan pasien yang perlu disorot dari yang tidak ada penanda
  const flaggedPatients = patients.filter((p) => p.risk.level !== RISK_LEVELS.NONE)
  const normalPatients = patients.filter((p) => p.risk.level === RISK_LEVELS.NONE)

  return (
    <div className="min-h-screen bg-slate-50">
      <NurseTopbar />

      <main className="max-w-4xl mx-auto px-4 py-5 space-y-6">
        {/* Header Ringkasan */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <span className="inline-block px-3 py-1 bg-indigo-100 text-indigo-800 text-xs font-semibold rounded-full mb-1">
                Portal Tenaga Medis
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                Selamat bertugas, {nurseName}
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                {loading ? '...' : `${patients.length} pasien tugas`}
              </p>
            </div>

            {/* Tombol Segarkan */}
            <button
              type="button"
              onClick={refresh}
              disabled={loading}
              className="min-h-[44px] px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 text-sm font-semibold rounded-xl transition duration-150 flex items-center gap-1.5"
            >
              <svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Segarkan
            </button>
          </div>
        </div>

        {/* Error State */}
        {!loading && error && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 text-center space-y-3">
            <p className="text-sm font-medium text-rose-800">{error}</p>
            <button type="button" onClick={refresh} className="min-h-[44px] px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold rounded-xl transition shadow-sm">
              Coba Lagi
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="py-16 text-center space-y-3">
            <div className="inline-block w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium text-slate-600">Memuat data pasien...</p>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Disclaimer Wajib */}
            <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl text-xs text-indigo-800 font-medium">
              ℹ️ Penandaan ini membantu prioritas pemantauan dan bukan diagnosis.
            </div>

            {/* Bagian Pasien Berpenanda */}
            {flaggedPatients.length > 0 && (
              <section aria-label="Pasien yang Memerlukan Perhatian">
                <h2 className="text-base font-bold text-slate-900 mb-3">
                  Perlu Perhatian ({flaggedPatients.length})
                </h2>
                <div className="space-y-3">
                  {flaggedPatients.map((p) => (
                    <PatientCard key={p.id} patient={p} />
                  ))}
                </div>
              </section>
            )}

            {/* Bagian Pasien Tanpa Penanda */}
            {normalPatients.length > 0 && (
              <section aria-label="Pasien Tanpa Penanda">
                <h2 className="text-base font-bold text-slate-900 mb-3">
                  Tidak ada penanda ({normalPatients.length})
                </h2>
                <div className="space-y-3">
                  {normalPatients.map((p) => (
                    <PatientCard key={p.id} patient={p} />
                  ))}
                </div>
              </section>
            )}

            {patients.length === 0 && (
              <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-sm text-sm text-slate-500">
                Belum ada pasien yang ditugaskan kepada Anda.
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}

// Sub-komponen kartu pasien di dashboard
function PatientCard({ patient }) {
  const { id, full_name, risk } = patient
  const lastLog = risk.lastLog

  return (
    <Link
      to={`/perawat/pasien/${id}`}
      className="block bg-white rounded-2xl border border-slate-200 shadow-sm p-4 hover:border-indigo-300 hover:shadow-md transition duration-150 group"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-800 transition">
          {full_name || 'Pasien Tanpa Nama'}
        </h3>
        <PatientRiskBadge level={risk.level} />
      </div>

      <p className="text-xs text-slate-600 mb-2.5 italic">{risk.reason}</p>

      {lastLog ? (
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-bold text-slate-800 text-sm">{lastLog.value_mgdl} mg/dL</span>
          <span>{lastLog.test_type === 'preprandial' ? 'Sebelum makan' : 'Setelah makan'}</span>
          <CategoryBadge category={lastLog.category} label={lastLog.category} size="xs" />
          <span>• {formatDateTimeIndonesian(lastLog.measured_at)}</span>
        </div>
      ) : (
        <p className="text-xs text-slate-400 italic">Tidak ada catatan dalam 30 hari</p>
      )}

      {risk.lastLogDate && risk.level === RISK_LEVELS.NO_DATA && (
        <p className="text-xs text-slate-500 mt-1">
          Catatan terakhir: {formatDateTimeIndonesian(risk.lastLogDate)}
        </p>
      )}
    </Link>
  )
}

export default PerawatDashboardPage
