// src/components/ui/StatusChip.jsx
// Lencana status dengan warna semantik, ikon bentuk, dan teks wajib
// Status gula darah: low (amber + ■), below_target (ungu + ◆), normal (hijau + ●), high (merah + ▲)
import { getGlucoseCategoryMeta } from '../../lib/glucoseCategories'

function StatusChip({ status = 'neutral', label, className = '' }) {
  const meta = getGlucoseCategoryMeta(status, label, 'Belum ada data')

  return (
    <span
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-base font-semibold border ${meta.classes} ${className}`}
    >
      <span aria-hidden="true" className="text-sm leading-none">
        {meta.symbol}
      </span>
      <span>{meta.label}</span>
    </span>
  )
}

export default StatusChip
