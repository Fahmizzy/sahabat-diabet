// src/components/ui/Section.jsx
// Pembungkus bagian halaman dengan judul jelas dan tautan aksi opsional
import { Link } from 'react-router-dom'

function Section({ title, actionLabel, actionTo, children, className = '' }) {
  return (
    <section className={`space-y-3 ${className}`}>
      {(title || actionLabel) && (
        <div className="flex items-center justify-between gap-3 flex-wrap">
          {title && (
            <h2 className="text-xl font-bold text-slate-900">{title}</h2>
          )}
          {actionLabel && actionTo && (
            <Link
              to={actionTo}
              className="inline-flex items-center min-h-[44px] px-2 text-base font-semibold text-blue-700 hover:text-blue-800 underline underline-offset-4"
            >
              {actionLabel}
            </Link>
          )}
        </div>
      )}
      {children}
    </section>
  )
}

export default Section
