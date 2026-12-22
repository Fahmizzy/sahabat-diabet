// src/components/GlucoseChart.jsx
// Komponen murni (props-only) grafik tren kadar gula darah pasien menggunakan Recharts
import { useState, useMemo } from 'react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts'
import { formatDateTimeIndonesian } from '../hooks/useGlucose'

// Penanda titik grafik dengan perbedaan bentuk dan warna
const renderCustomDot = (props) => {
  const { cx, cy, payload } = props
  if (cx == null || cy == null || !payload) return null

  const category = payload.category

  // 1. Kategori Rendah: Simbol KOTAK warna oranye/kuning hangat
  if (category === 'low') {
    return (
      <rect
        key={`dot-${payload.id || cx}`}
        x={cx - 6}
        y={cy - 6}
        width={12}
        height={12}
        fill="#f59e0b"
        stroke="#ffffff"
        strokeWidth={2}
      />
    )
  }

  // 2. Kategori Di Bawah Target: Simbol WAJIK warna ungu
  if (category === 'below_target') {
    const points = `${cx},${cy - 7} ${cx + 7},${cy} ${cx},${cy + 7} ${cx - 7},${cy}`
    return (
      <polygon
        key={`dot-${payload.id || cx}`}
        points={points}
        fill="#7c3aed"
        stroke="#ffffff"
        strokeWidth={2}
      />
    )
  }

  // 3. Kategori Tinggi: Simbol SEGITIGA warna merah
  if (category === 'high') {
    const points = `${cx},${cy - 7} ${cx - 6},${cy + 5} ${cx + 6},${cy + 5}`
    return (
      <polygon
        key={`dot-${payload.id || cx}`}
        points={points}
        fill="#ef4444"
        stroke="#ffffff"
        strokeWidth={2}
      />
    )
  }

  // 3. Kategori Normal: Simbol LINGKARAN warna hijau emerald
  return (
    <circle
      key={`dot-${payload.id || cx}`}
      cx={cx}
      cy={cy}
      r={5}
      fill="#10b981"
      stroke="#ffffff"
      strokeWidth={2}
    />
  )
}

// Tooltip kustom saat titik grafik disentuh/diarahkan
const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload
    return (
      <div className="bg-slate-900 text-white p-3.5 rounded-xl shadow-lg text-base space-y-1 border border-slate-700">
        <div className="font-bold text-base text-emerald-400">
          {data.value_mgdl} mg/dL
        </div>
        <div className="text-slate-200 font-medium">
          {data.test_type === 'preprandial' ? 'Sebelum Makan' : '1–2 Jam Setelah Makan'}
        </div>
        <div className="text-slate-200">
          Kategori:{' '}
          <span className="font-semibold text-white">{data.categoryLabel}</span>
        </div>
        <div className="text-slate-300 text-base">
          {formatDateTimeIndonesian(data.measured_at)}
        </div>
        {data.note && (
          <div className="text-slate-200 border-t border-slate-700 pt-1.5 mt-1.5 italic">
            &ldquo;{data.note}&rdquo;
          </div>
        )}
      </div>
    )
  }
  return null
}

function GlucoseChart({ logs = [], referenceRanges = [], loading = false }) {
  // Tab jenis pemeriksaan: 'preprandial' atau 'postprandial'
  const [activeTab, setActiveTab] = useState('preprandial')

  // Ambil batas garis referensi target normal dari database (purpose='control_target')
  const { lowerTarget, upperTarget } = useMemo(() => {
    const normalRef = (referenceRanges || []).find(
      (r) =>
        r.purpose === 'control_target' &&
        r.test_type === activeTab &&
        r.category === 'normal'
    )

    if (normalRef) {
      const minVal = Number(normalRef.min_value)
      const maxVal = Number(normalRef.max_value)
      const upper = activeTab === 'preprandial' ? maxVal - 1 : maxVal
      return { lowerTarget: minVal, upperTarget: upper }
    }

    // Fallback default jika referensi belum termuat (preprandial 80–130, postprandial 70–180)
    return activeTab === 'preprandial'
      ? { lowerTarget: 80, upperTarget: 130 }
      : { lowerTarget: 70, upperTarget: 180 }
  }, [referenceRanges, activeTab])

  // Data grafik: disaring berdasarkan tab, diurutkan MENAIK menurut waktu (measured_at ASC)
  const chartData = useMemo(() => {
    const filtered = (logs || []).filter((item) => item.test_type === activeTab)

    return [...filtered]
      .sort((a, b) => new Date(a.measured_at) - new Date(b.measured_at))
      .map((item) => {
        // Temukan label rujukan
        const matched = (referenceRanges || []).find(
          (r) =>
            r.purpose === 'control_target' &&
            r.test_type === item.test_type &&
            r.category === item.category
        )

        return {
          ...item,
          categoryLabel: matched?.label || item.category,
          dateLabel: new Date(item.measured_at).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
          }),
        }
      })
  }, [logs, activeTab, referenceRanges])

  return (
    <div className="w-full bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] border border-slate-200/80 p-5 sm:p-6">
      <div className="flex flex-col gap-3 mb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Grafik Tren Gula Darah</h2>
          <p className="text-base text-slate-700 mt-0.5">
            Target kendali dibaca otomatis dari pedoman resmi (PERKENI)
          </p>
        </div>

        {/* Tab Pemisah: Sebelum vs Setelah Makan */}
        <div className="grid grid-cols-1 sm:inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 self-stretch sm:self-start gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('preprandial')}
            className={`min-h-[44px] px-4 py-2 text-base font-semibold rounded-lg transition duration-150 ${
              activeTab === 'preprandial'
                ? 'bg-white text-blue-800 shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            Sebelum Makan (Puasa)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('postprandial')}
            className={`min-h-[44px] px-4 py-2 text-base font-semibold rounded-lg transition duration-150 ${
              activeTab === 'postprandial'
                ? 'bg-white text-blue-800 shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            1–2 Jam Setelah Makan
          </button>
        </div>
      </div>

      {/* Target Angka Sesuai Tab */}
      <div className="mb-4 flex flex-wrap items-center gap-2 text-base">
        <span className="font-semibold text-slate-800">Target Normal:</span>
        <span className="px-3 py-1 bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-lg font-semibold">
          {lowerTarget} – {upperTarget} mg/dL
        </span>
        <span className="text-slate-700 text-base">
          (Batas bawah: {lowerTarget}, Batas atas: {upperTarget})
        </span>
      </div>

      {/* Container Grafik Responsif */}
      {loading ? (
        <div className="py-16 text-center text-slate-700 text-base">
          Memuat grafik tren...
        </div>
      ) : chartData.length === 0 ? (
        <div className="py-16 px-4 text-center bg-slate-50 border border-dashed border-slate-300 rounded-xl space-y-2">
          <p className="text-base font-semibold text-slate-800">
            Belum ada catatan untuk{' '}
            {activeTab === 'preprandial' ? 'Sebelum Makan' : 'Setelah Makan'}.
          </p>
          <p className="text-base text-slate-700">
            Catatan pemeriksaan akan ditampilkan sebagai titik tren di sini.
          </p>
        </div>
      ) : (
        <div className="w-full h-64 sm:h-80 overflow-hidden">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 20, right: 16, left: 0, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="dateLabel"
                stroke="#475569"
                tick={{ fontSize: 14 }}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={['auto', 'auto']}
                stroke="#475569"
                tick={{ fontSize: 14 }}
                unit=" "
              />
              <Tooltip content={<CustomTooltip />} />

              {/* Garis Batas Bawah Target Normal */}
              <ReferenceLine
                y={lowerTarget}
                stroke="#059669"
                strokeDasharray="4 4"
                label={{
                  value: `Bawah (${lowerTarget})`,
                  position: 'insideBottomLeft',
                  fill: '#065f46',
                  fontSize: 14,
                }}
              />

              {/* Garis Batas Atas Target Normal */}
              <ReferenceLine
                y={upperTarget}
                stroke="#059669"
                strokeDasharray="4 4"
                label={{
                  value: `Atas (${upperTarget})`,
                  position: 'insideTopLeft',
                  fill: '#065f46',
                  fontSize: 14,
                }}
              />

              <Line
                type="monotone"
                dataKey="value_mgdl"
                stroke="#047857"
                strokeWidth={2.5}
                dot={renderCustomDot}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Legenda Bentuk & Warna (minimal 14px, pengecualian grafik) */}
      <div className="mt-4 pt-3 border-t border-slate-200 flex flex-wrap items-center justify-center gap-4 text-sm text-slate-800">
        <div className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 bg-amber-500 rounded-xs" />
          <span>Rendah (Kotak Kuning/Oranye)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span aria-hidden="true" className="text-violet-700 leading-none">◆</span>
          <span>Di Bawah Target (Wajik Ungu)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 bg-emerald-500 rounded-full" />
          <span>Target Normal (Lingkaran Hijau)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[10px] border-b-red-500" />
          <span>Tinggi (Segitiga Merah)</span>
        </div>
      </div>
    </div>
  )
}

export default GlucoseChart
