// src/components/PatientOverviewCard.jsx
// Kartu ringkasan pasien dari view `v_patient_overview` + kontrol paginasi halaman
import { Link } from 'react-router-dom'
import PatientRiskBadge from './PatientRiskBadge'
import CategoryBadge from './CategoryBadge'
import { formatDateTimeIndonesian } from '../hooks/useGlucose'
import { RISK_LEVELS } from '../lib/riskRules'

export function PatientOverviewCard({ patient, getCategoryLabel }) {
  const {
    patient_id,
    full_name,
    last_value,
    last_test_type,
    last_category,
    last_measured_at,
    missed_dose_count_3d,
    risk,
  } = patient

  const categoryLabel =
    getCategoryLabel && last_category
      ? getCategoryLabel(last_test_type, last_category)
      : undefined

  return (
    <Link
      to={`/perawat/pasien/${patient_id}`}
      className="block bg-white rounded-2xl border border-slate-200 shadow-sm p-4 hover:border-indigo-300 hover:shadow-md transition duration-150 group"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-800 transition break-words">
          {full_name || 'Pasien Tanpa Nama'}
        </h3>
        <PatientRiskBadge level={risk.level} />
      </div>

      <p className="text-xs text-slate-600 mb-2.5 italic">{risk.reason}</p>

      {last_value != null && last_measured_at ? (
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-bold text-slate-800 text-sm">{last_value} mg/dL</span>
          <span>{last_test_type === 'preprandial' ? 'Sebelum makan' : 'Setelah makan'}</span>
          <CategoryBadge category={last_category} label={categoryLabel} />
          <span>• {formatDateTimeIndonesian(last_measured_at)}</span>
        </div>
      ) : (
        <p className="text-xs text-slate-400 italic">Tidak ada catatan dalam 30 hari</p>
      )}

      {last_measured_at && risk.level === RISK_LEVELS.NO_DATA && (
        <p className="text-xs text-slate-500 mt-1">
          Catatan terakhir: {formatDateTimeIndonesian(last_measured_at)}
        </p>
      )}

      {missed_dose_count_3d > 0 && (
        <div className="mt-2 inline-flex items-center px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
          Obat terlewat: {missed_dose_count_3d} dosis (3 hari)
        </div>
      )}
    </Link>
  )
}

export function PaginationBar({ page, totalPages, totalCount, onPageChange }) {
  if (totalCount === 0) return null

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
      <p className="text-xs text-slate-600">
        Halaman <span className="font-semibold text-slate-800">{page}</span> dari{' '}
        <span className="font-semibold text-slate-800">{totalPages}</span> ({totalCount} pasien)
      </p>

      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="min-h-[44px] px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-50 disabled:pointer-events-none text-slate-700 text-sm font-semibold rounded-xl transition"
          >
            ← Sebelumnya
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="min-h-[44px] px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-50 disabled:pointer-events-none text-slate-700 text-sm font-semibold rounded-xl transition"
          >
            Berikutnya →
          </button>
        </div>
      )}
    </div>
  )
}
