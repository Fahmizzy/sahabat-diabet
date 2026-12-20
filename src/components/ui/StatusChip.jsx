// src/components/ui/StatusChip.jsx
// Lencana status dengan warna semantik, ikon bentuk, dan teks wajib
// Status gula darah: normal (hijau + ●), low (kuning/amber + ■), high (merah + ▲)

const STATUS_STYLES = {
  normal: {
    classes: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    symbol: '●',
    defaultLabel: 'Dalam target',
  },
  low: {
    classes: 'bg-amber-100 text-amber-900 border-amber-300',
    symbol: '■',
    defaultLabel: 'Rendah, waspada hipoglikemia',
  },
  high: {
    classes: 'bg-rose-100 text-rose-900 border-rose-300',
    symbol: '▲',
    defaultLabel: 'Di atas target',
  },
  neutral: {
    classes: 'bg-slate-100 text-slate-800 border-slate-300',
    symbol: '○',
    defaultLabel: 'Belum ada data',
  },
}

function StatusChip({ status = 'neutral', label, className = '' }) {
  const meta = STATUS_STYLES[status] || STATUS_STYLES.neutral
  const text = label || meta.defaultLabel

  return (
    <span
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-base font-semibold border ${meta.classes} ${className}`}
    >
      <span aria-hidden="true" className="text-sm leading-none">
        {meta.symbol}
      </span>
      <span>{text}</span>
    </span>
  )
}

export default StatusChip
