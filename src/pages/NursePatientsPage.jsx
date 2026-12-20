// src/pages/NursePatientsPage.jsx
// Halaman Daftar Pasien Terdaftar (/perawat/pasien)
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useNurseDashboard } from '../hooks/useNurseDashboard'
import { formatDateTimeIndonesian } from '../hooks/useGlucose'
import AppShell from '../components/AppShell'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import StatusChip from '../components/ui/StatusChip'
import PatientRiskBadge from '../components/PatientRiskBadge'
import { PatientOverviewCard, PaginationBar } from '../components/PatientOverviewCard'

function NursePatientsPage() {
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  // Debounce pencarian 250ms sebelum melakukan query ke server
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

  return (
    <AppShell role="nurse">
      <div className="space-y-6">
        <PageHeader
          badge="Daftar Pasien"
          title="Pasien Terdaftar"
          subtitle="Seluruh pasien diabetes melitus yang terdaftar di sistem."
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

        {/* Input Pencarian */}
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
            <p className="text-base font-medium text-slate-700">Memuat daftar pasien...</p>
          </Card>
        )}

        {!loading && !error && (
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl text-base text-blue-950 font-medium">
              Penandaan ini membantu prioritas pemantauan dan bukan diagnosis.
            </div>

            {patients.length > 0 ? (
              <>
                {/* Desktop (>=1024px): Tabel Pasien Rapi */}
                <Card padding="p-0" className="hidden lg:block overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-base border-collapse">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-800">
                        <tr>
                          <th className="py-3.5 px-5 font-bold">Nama Pasien</th>
                          <th className="py-3.5 px-4 font-bold">Status Risiko</th>
                          <th className="py-3.5 px-4 font-bold">Gula Darah Terakhir</th>
                          <th className="py-3.5 px-4 font-bold">Obat Terlewat (3h)</th>
                          <th className="py-3.5 px-5 font-bold text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {patients.map((patient) => {
                          const catLabel =
                            getCategoryLabel && patient.last_category
                              ? getCategoryLabel(patient.last_test_type, patient.last_category)
                              : undefined

                          return (
                            <tr key={patient.patient_id} className="hover:bg-blue-50/40 transition">
                              <td className="py-4 px-5 align-top">
                                <p className="font-bold text-slate-900">
                                  {patient.full_name || 'Pasien Tanpa Nama'}
                                </p>
                                <p className="text-base text-slate-700 mt-0.5">
                                  {patient.risk.reason}
                                </p>
                              </td>
                              <td className="py-4 px-4 align-top">
                                <PatientRiskBadge level={patient.risk.level} />
                              </td>
                              <td className="py-4 px-4 align-top">
                                {patient.last_value != null && patient.last_measured_at ? (
                                  <div className="space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="font-extrabold text-slate-900">
                                        {patient.last_value} mg/dL
                                      </span>
                                      <StatusChip status={patient.last_category} label={catLabel} />
                                    </div>
                                    <p className="text-base text-slate-700">
                                      {formatDateTimeIndonesian(patient.last_measured_at)}
                                    </p>
                                  </div>
                                ) : (
                                  <span className="text-slate-700">Tidak ada catatan dalam 30 hari</span>
                                )}
                              </td>
                              <td className="py-4 px-4 align-top">
                                {patient.missed_dose_count_3d > 0 ? (
                                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-rose-100 border border-rose-300 text-base font-semibold text-rose-900">
                                    {patient.missed_dose_count_3d} dosis
                                  </span>
                                ) : (
                                  <span className="text-slate-700">0</span>
                                )}
                              </td>
                              <td className="py-4 px-5 align-top text-right">
                                <Link
                                  to={`/perawat/pasien/${patient.patient_id}`}
                                  className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-base font-semibold transition"
                                >
                                  Detail →
                                </Link>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </Card>

                {/* Mobile & Tablet (<1024px): Kartu Bertumpuk */}
                <div className="space-y-3 lg:hidden">
                  {patients.map((patient) => (
                    <PatientOverviewCard
                      key={patient.patient_id}
                      patient={patient}
                      getCategoryLabel={getCategoryLabel}
                    />
                  ))}
                </div>
              </>
            ) : (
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

export default NursePatientsPage
