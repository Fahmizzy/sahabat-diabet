// src/components/PatientOverviewCard.jsx
// Kartu ringkasan pasien dari view `v_patient_overview` + kontrol paginasi halaman
import { Link } from 'react-router-dom'
import PatientRiskBadge from './PatientRiskBadge'
import StatusChip from './ui/StatusChip'
import Button from './ui/Button'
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
      className="block bg-white rounded-[var(--radius-card)] border border-slate-200/80 shadow-[var(--shadow-card)] p-5 hover:border-blue-300 hover:shadow-md transition duration-150 group min-h-[44px]"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 mb-2.5">
        <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-700 transition break-words">
          {full_name || 'Pasien Tanpa Nama'}
        </h3>
        <PatientRiskBadge level={risk.level} />
      </div>

      <p className="text-base text-slate-700 mb-3">{risk.reason}</p>

      {last_value != null && last_measured_at ? (
        <div className="flex flex-wrap items-center gap-2.5 text-base text-slate-700">
          <span className="font-extrabold text-slate-900">{last_value} mg/dL</span>
          <span>({last_test_type === 'preprandial' ? 'Sebelum makan' : 'Setelah makan'})</span>
          <StatusChip status={last_category} label={categoryLabel} />
          <span className="text-slate-700">• {formatDateTimeIndonesian(last_measured_at)}</span>
        </div>
      ) : (
        <p className="text-base text-slate-700">Tidak ada catatan dalam 30 hari</p>
      )}

      {last_measured_at && risk.level === RISK_LEVELS.NO_DATA && (
        <p className="text-base text-slate-700 mt-2">
          Catatan terakhir: {formatDateTimeIndonesian(last_measured_at)}
        </p>
      )}

      {missed_dose_count_3d > 0 && (
        <div className="mt-3 inline-flex items-center px-3.5 py-1 rounded-full bg-rose-50 border border-rose-300 text-base font-semibold text-rose-900">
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
      <p className="text-base text-slate-700">
        Halaman <span className="font-bold text-slate-900">{page}</span> dari{' '}
        <span className="font-bold text-slate-900">{totalPages}</span> ({totalCount} pasien)
      </p>

      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            ← Sebelumnya
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Berikutnya →
          </Button>
        </div>
      )}
    </div>
  )
}
