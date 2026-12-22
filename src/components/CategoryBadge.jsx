// src/components/CategoryBadge.jsx
// Lencana kategori hasil gula darah dengan warna, simbol bentuk, dan teks deskriptif
import { getGlucoseCategoryMeta } from '../lib/glucoseCategories'

function CategoryBadge({ category, label, className = '' }) {
  const meta = getGlucoseCategoryMeta(category, label, 'Belum terklasifikasi')

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 text-base font-semibold border rounded-full ${meta.classes} ${className}`}
    >
      <span aria-hidden="true" className="text-base leading-none">
        {meta.symbol}
      </span>
      <span>{meta.label}</span>
    </span>
  )
}

export default CategoryBadge
