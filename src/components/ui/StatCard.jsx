// src/components/ui/StatCard.jsx
// Kartu ringkasan kecil untuk metrik utama di beranda/dashboard
import Card from './Card'

function StatCard({ title, value, unit, icon, footer, accent = 'blue', className = '' }) {
  const iconBg = {
    blue: 'bg-blue-50 text-blue-700 border-blue-100',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    amber: 'bg-amber-50 text-amber-700 border-amber-100',
    rose: 'bg-rose-50 text-rose-700 border-rose-100',
  }[accent] || 'bg-blue-50 text-blue-700 border-blue-100'

  return (
    <Card className={`flex flex-col justify-between gap-3 ${className}`} padding="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-base font-semibold text-slate-700">{title}</p>
          <div className="mt-1.5 flex items-baseline gap-2 flex-wrap">
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {value}
            </span>
            {unit && (
              <span className="text-base font-semibold text-slate-600">{unit}</span>
            )}
          </div>
        </div>

        {icon && (
          <div
            aria-hidden="true"
            className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${iconBg}`}
          >
            {icon}
          </div>
        )}
      </div>

      {footer && <div className="pt-2 border-t border-slate-100">{footer}</div>}
    </Card>
  )
}

export default StatCard
