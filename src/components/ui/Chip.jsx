// src/components/ui/Chip.jsx
// Lencana pil ringan untuk peran pengguna, kategori, atau metadata

const CHIP_TONES = {
  blue: 'bg-blue-50 text-blue-800 border-blue-200',
  slate: 'bg-slate-100 text-slate-800 border-slate-300',
  rose: 'bg-rose-100 text-rose-900 border-rose-300',
  amber: 'bg-amber-100 text-amber-900 border-amber-300',
  emerald: 'bg-emerald-100 text-emerald-900 border-emerald-300',
}

function Chip({ children, tone = 'blue', className = '' }) {
  const toneClass = CHIP_TONES[tone] || CHIP_TONES.blue
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-base font-semibold border ${toneClass} ${className}`}
    >
      {children}
    </span>
  )
}

export default Chip
