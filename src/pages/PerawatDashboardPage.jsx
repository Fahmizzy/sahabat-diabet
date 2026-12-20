// src/pages/PerawatDashboardPage.jsx
// Halaman Dashboard Perawat (/perawat) — memantau seluruh pasien terdaftar berdasarkan prioritas risiko
import { useState, useEffect } from 'react'
import { useNurseDashboard } from '../hooks/useNurseDashboard'
import { useAuth } from '../hooks/useAuth'
import AppShell from '../components/AppShell'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import StatCard from '../components/ui/StatCard'
import Button from '../components/ui/Button'
import Section from '../components/ui/Section'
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
    <AppShell role="nurse">
      <div className="space-y-6">
        <PageHeader
          badge="Portal Tenaga Medis"
          title={`Selamat bertugas, ${nurseName}`}
          subtitle={
            loading
              ? 'Memuat ringkasan pasien...'
              : debouncedSearch.trim()
                ? `Menampilkan ${totalCount} hasil pencarian pasien`
                : `Memantau ${totalCount} pasien terdaftar di sistem`
          }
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

        {/* Ringkasan Angka (hanya dari data yang sudah dimuat) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard
            title="Total Pasien"
            value={loading ? '...' : totalCount}
            unit="pasien"
            accent="blue"
            footer={<span className="text-base text-slate-700">Seluruh pasien terdaftar</span>}
          />
          <StatCard
            title="Perlu Perhatian"
            value={loading ? '...' : flaggedPatients.length}
            unit="di halaman ini"
            accent="amber"
            footer={<span className="text-base text-slate-700">Prioritas tinggi, perhatian, belum catat</span>}
          />
          <StatCard
            title="Tidak Ada Penanda"
            value={loading ? '...' : normalPatients.length}
            unit="di halaman ini"
            accent="blue"
            footer={<span className="text-base text-slate-700">Dalam pemantauan rutin</span>}
          />
        </div>

        {/* Input Pencarian Nama Pasien */}
        <Card padding="p-4">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-slate-500">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari nama pasien..."
              aria-label="Cari nama pasien"
              className="w-full min-h-[44px] pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-full text-base text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </Card>

        {/* Error State */}
        {!loading && error && (
          <Card className="bg-rose-50 border-rose-200 text-center space-y-4">
            <p className="text-base font-medium text-rose-900">{error}</p>
            <Button type="button" variant="danger" pill onClick={refresh}>
              Coba Lagi
            </Button>
          </Card>
        )}

        {/* Loading State */}
        {loading && (
          <Card className="py-16 text-center space-y-3">
            <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-base font-medium text-slate-700">Memuat data pasien...</p>
          </Card>
        )}

        {!loading && !error && (
          <div className="space-y-6">
            {/* Disclaimer Wajib */}
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl text-base text-blue-950 font-medium">
              Penandaan ini membantu prioritas pemantauan dan bukan diagnosis.
            </div>

            {/* Bagian Pasien Berpenanda */}
            {flaggedPatients.length > 0 && (
              <Section title={`Perlu Perhatian (${flaggedPatients.length})`}>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {flaggedPatients.map((p) => (
                    <PatientOverviewCard
                      key={p.patient_id}
                      patient={p}
                      getCategoryLabel={getCategoryLabel}
                    />
                  ))}
                </div>
              </Section>
            )}

            {/* Bagian Pasien Tanpa Penanda */}
            {normalPatients.length > 0 && (
              <Section title={`Tidak ada penanda (${normalPatients.length})`}>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {normalPatients.map((p) => (
                    <PatientOverviewCard
                      key={p.patient_id}
                      patient={p}
                      getCategoryLabel={getCategoryLabel}
                    />
                  ))}
                </div>
              </Section>
            )}

            {patients.length === 0 && (
              <Card className="p-10 text-center text-base text-slate-700">
                {debouncedSearch.trim()
                  ? 'Tidak ada pasien yang cocok dengan pencarian nama tersebut.'
                  : 'Belum ada pasien terdaftar.'}
              </Card>
            )}

            <PaginationBar
              page={page}
              totalPages={totalPages}
              totalCount={totalCount}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>
    </AppShell>
  )
}

export default PerawatDashboardPage
