// src/pages/NilaiNormalPage.jsx
// Halaman informasi Tabel Nilai Normal rujukan (/gula-darah/nilai-normal)
import { useGlucose, formatRangeNotation } from '../hooks/useGlucose'
import AppShell from '../components/AppShell'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import CategoryBadge from '../components/CategoryBadge'

function NilaiNormalPage() {
  const { referenceRanges, loadingRanges } = useGlucose()

  // Pisahkan rentang target kendali harian dan kriteria diagnosis
  const controlTargets = referenceRanges.filter((r) => r.purpose === 'control_target')
  const diagnostics = referenceRanges.filter((r) => r.purpose === 'diagnostic')

  const formatTestTypeLabel = (type) => {
    switch (type) {
      case 'preprandial':
        return 'Sebelum Makan / Puasa'
      case 'postprandial':
        return '1–2 Jam Setelah Makan'
      case 'gdp':
        return 'Glukosa Darah Puasa (Lab)'
      case 'gd2pp':
        return 'Glukosa 2 Jam Post-Prandial (TTGO)'
      case 'hba1c':
        return 'Hemoglobin A1c (HbA1c)'
      default:
        return type
    }
  }

  return (
    <AppShell role="patient">
      <div className="space-y-6">
        <PageHeader
          badge="Rujukan Aplikasi"
          title="Tabel Nilai Rujukan"
          subtitle="Nilai rujukan yang digunakan aplikasi untuk mengelompokkan hasil pemeriksaan gula darah."
          action={
            <Button
              to="/gula-darah"
              variant="secondary"
              pill
              className="border-white/40 bg-white text-blue-800 hover:bg-blue-50 shadow-sm"
            >
              ← Kembali ke Gula Darah
            </Button>
          }
        />

        {loadingRanges ? (
          <Card className="p-12 text-center">
            <p className="text-base text-slate-700">
              Memuat tabel rujukan dari basis data...
            </p>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* BAGIAN 1: TARGET KENDALI GULA DARAH */}
            <Card className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  1. Target Kendali Gula Darah Mandiri
                </h2>
                <p className="text-base text-slate-700 mt-1">
                  Digunakan untuk menilai hasil pemeriksaan harian Anda menggunakan glukometer di rumah.
                </p>
              </div>

              {/* Tabel Responsif (dengan overflow-x-auto untuk layar 360px) */}
              <div className="overflow-x-auto -mx-2 px-2">
                <table className="w-full text-left text-base border-collapse min-w-[540px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-700">
                      <th className="py-3 px-2 font-bold">Pemeriksaan</th>
                      <th className="py-3 px-2 font-bold">Rentang Nilai</th>
                      <th className="py-3 px-2 font-bold">Kategori / Label</th>
                      <th className="py-3 px-2 font-bold">Sumber</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {controlTargets.map((item) => {
                      const isPlaceholder = item.source?.startsWith('PLACEHOLDER')
                      return (
                        <tr key={item.id} className="hover:bg-slate-50">
                          <td className="py-3 px-2 font-semibold text-slate-900">
                            {formatTestTypeLabel(item.test_type)}
                          </td>
                          <td className="py-3 px-2 font-bold text-slate-900 whitespace-nowrap">
                            {formatRangeNotation(item)}
                          </td>
                          <td className="py-3 px-2">
                            <CategoryBadge
                              category={item.category}
                              label={item.label}
                            />
                          </td>
                          <td className="py-3 px-2 text-base text-slate-700">
                            {item.source}
                            {isPlaceholder && (
                              <span className="block text-amber-800 font-semibold mt-0.5">
                                (belum diverifikasi)
                              </span>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* BAGIAN 2: KRITERIA DIAGNOSIS (INFORMASI EDUKASI UMUM) */}
            <Card className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  2. Kriteria Diagnosis Laboratorium
                </h2>
                <div className="mt-3 p-4 bg-blue-50 border border-blue-200 rounded-2xl text-blue-950 text-base">
                  <strong>Informasi Umum:</strong> Nilai ini digunakan oleh dokter di laboratorium untuk diagnosis medis. <em>Bukan</em> batas target kendali harian darah kapiler Anda di rumah.
                </div>
              </div>

              <div className="overflow-x-auto -mx-2 px-2">
                <table className="w-full text-left text-base border-collapse min-w-[540px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-700">
                      <th className="py-3 px-2 font-bold">Pemeriksaan</th>
                      <th className="py-3 px-2 font-bold">Rentang</th>
                      <th className="py-3 px-2 font-bold">Klasifikasi</th>
                      <th className="py-3 px-2 font-bold">Sumber</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {diagnostics.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="py-3 px-2 font-semibold text-slate-900">
                          {formatTestTypeLabel(item.test_type)}
                        </td>
                        <td className="py-3 px-2 font-bold text-slate-900 whitespace-nowrap">
                          {formatRangeNotation(item)}
                        </td>
                        <td className="py-3 px-2 font-semibold text-slate-800">
                          {item.label}
                        </td>
                        <td className="py-3 px-2 text-base text-slate-700">
                          {item.source}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}
      </div>
    </AppShell>
  )
}

export default NilaiNormalPage
