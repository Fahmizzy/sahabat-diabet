// src/pages/NursePatientsPage.jsx
// Halaman Daftar Pasien Tugas Perawat (/perawat/pasien)
import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useNurseDashboard } from '../hooks/useNurseDashboard'
import NurseTopbar from '../components/NurseTopbar'
import PatientRiskBadge from '../components/PatientRiskBadge'
import CategoryBadge from '../components/CategoryBadge'
import { formatDateTimeIndonesian } from '../hooks/useGlucose'

function NursePatientsPage() {
  const { patients, loading, error, refresh } = useNurseDashboard()
  const [searchQuery, setSearchQuery] = useState('')

  const filteredPatients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return patients
    return patients.filter((p) => (p.full_name || '').toLowerCase().includes(q))
  }, [patients, searchQuery])

  return (
    <div className="min-h-screen bg-slate-50">
      <NurseTopbar />

      <main className="max-w-4xl mx-auto px-4 py-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              Daftar Pasien Binaan
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Seluruh pasien diabetes melitus yang ditugaskan kepada Anda
            </p>
          </div>

          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="self-start sm:self-auto min-h-[44px] px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 text-sm font-semibold rounded-xl transition duration-150 flex items-center gap-1.5"
          >
            <svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Segarkan
          </button>
        </div>

        {/* Input Pencarian */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama pasien..."
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-base text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
          />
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
            <p className="text-sm font-medium text-slate-600">Memuat daftar pasien...</p>
          </div>
        )}

        {!loading && !error && (
          <div className="space-y-3">
            {filteredPatients.length > 0 ? (
              filteredPatients.map((patient) => {
                const { id, full_name, risk } = patient
                const lastLog = risk.lastLog

                return (
                  <Link
                    key={id}
                    to={`/perawat/pasien/${id}`}
                    className="block bg-white rounded-2xl border border-slate-200 shadow-sm p-4 hover:border-indigo-300 hover:shadow-md transition duration-150 group"
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <h2 className="text-base font-bold text-slate-900 group-hover:text-indigo-800 transition">
                        {full_name || 'Pasien Tanpa Nama'}
                      </h2>
                      <PatientRiskBadge level={risk.level} />
                    </div>

                    <p className="text-xs text-slate-500 mb-2 italic">{risk.reason}</p>

                    {lastLog ? (
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-bold text-slate-800">{lastLog.value_mgdl} mg/dL</span>
                        <span>{lastLog.test_type === 'preprandial' ? 'Sebelum makan' : 'Setelah makan'}</span>
                        <CategoryBadge category={lastLog.category} label={lastLog.category} size="xs" />
                        <span>• {formatDateTimeIndonesian(lastLog.measured_at)}</span>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">Tidak ada catatan dalam 30 hari</p>
                    )}
                  </Link>
                )
              })
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-sm text-sm text-slate-500">
                {searchQuery
                  ? 'Tidak ada pasien yang cocok dengan pencarian nama tersebut.'
                  : 'Belum ada pasien yang ditugaskan kepada Anda.'}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

export default NursePatientsPage
