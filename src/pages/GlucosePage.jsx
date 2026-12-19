// src/pages/GlucosePage.jsx
// Halaman utama pencatatan dan riwayat gula darah pasien (/gula-darah)
import { useGlucose } from '../hooks/useGlucose'
import AppShell from '../components/AppShell'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import GlucoseForm from '../components/GlucoseForm'
import GlucoseChart from '../components/GlucoseChart'
import GlucoseHistory from '../components/GlucoseHistory'

function GlucosePage() {
  const {
    filteredLogs,
    referenceRanges,
    loadingLogs,
    logsError,
    dateFilter,
    setDateFilter,
    deleteLog,
  } = useGlucose()

  return (
    <AppShell role="patient">
      <div className="space-y-6">
        <PageHeader
          badge="Pemantauan Harian"
          title="Gula Darah"
          subtitle="Catat dan pantau kestabilan gula darah mandiri Anda. Hasil ini bukan diagnosis."
          action={
            <Button
              to="/gula-darah/nilai-normal"
              variant="secondary"
              pill
              className="border-white/40 bg-white text-blue-800 hover:bg-blue-50 shadow-sm"
            >
              Tabel Nilai Normal
            </Button>
          }
        />

        {/* Desktop: 2 kolom (form di kiri; grafik dan riwayat di kanan). Mobile: 1 kolom */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 1. Form Pencatatan */}
          <section aria-labelledby="form-section" className="lg:col-span-5">
            <GlucoseForm />
          </section>

          {/* 2. Grafik Tren + Daftar Riwayat */}
          <div className="lg:col-span-7 space-y-6">
            <section aria-labelledby="chart-section">
              <GlucoseChart
                logs={filteredLogs}
                referenceRanges={referenceRanges}
                loading={loadingLogs}
              />
            </section>

            <section aria-labelledby="history-section">
              <GlucoseHistory
                logs={filteredLogs}
                loading={loadingLogs}
                error={logsError}
                referenceRanges={referenceRanges}
                dateFilter={dateFilter}
                onDateFilterChange={setDateFilter}
                onDelete={deleteLog}
                readOnly={false}
              />
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  )
}

export default GlucosePage
