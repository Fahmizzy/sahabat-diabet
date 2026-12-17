// src/pages/PerawatDashboardPage.jsx
// Halaman Dashboard Perawat (/perawat) — memantau seluruh pasien terdaftar berdasarkan prioritas risiko
import { useState, useEffect } from 'react'
import { useNurseDashboard } from '../hooks/useNurseDashboard'
import { useAuth } from '../hooks/useAuth'
import NurseTopbar from '../components/NurseTopbar'
import { PatientOverviewCard, PaginationBar } from '../components/PatientOverviewCard'
import { RISK_LEVELS } from '../lib/riskRules'

function PerawatDashboardPage() {
  const { profile } = useAuth()
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  // Debounce pencarian 250ms agar tidak membanjiri query database saat mengetik
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput)
      setPage(1)
    }, 250)
    return () => clearTimeout(timer)
  }, [searchInput])

  const {
    patients,
    totalCount,
    totalPages,
    loading,
    error,
    refresh,
    getCategoryLabel,
  } = useNurseDashboard({ page, searchQuery: debouncedSearch })

  const nurseName = profile?.full_name?.trim() || 'Perawat'

  // Pisahkan pasien yang perlu perhatian dari yang tidak ada penanda pada halaman aktif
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
                {loading
                  ? '...'
                  : debouncedSearch.trim()
                    ? `${totalCount} hasil pencarian pasien`
                    : `${totalCount} pasien terdaftar`}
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

        {/* Input Pencarian Nama Pasien */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari nama pasien..."
            aria-label="Cari nama pasien"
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
                    <PatientOverviewCard
                      key={p.patient_id}
                      patient={p}
                      getCategoryLabel={getCategoryLabel}
                    />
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
                    <PatientOverviewCard
                      key={p.patient_id}
                      patient={p}
                      getCategoryLabel={getCategoryLabel}
                    />
                  ))}
                </div>
              </section>
            )}

            {patients.length === 0 && (
              <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-sm text-sm text-slate-500">
                {debouncedSearch.trim()
                  ? 'Tidak ada pasien yang cocok dengan pencarian nama tersebut.'
                  : 'Belum ada pasien terdaftar.'}
              </div>
            )}

            <PaginationBar
              page={page}
              totalPages={totalPages}
              totalCount={totalCount}
              onPageChange={setPage}
            />
          </>
        )}
      </main>
    </div>
  )
}

export default PerawatDashboardPage
