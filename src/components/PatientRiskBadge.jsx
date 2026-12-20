// src/components/PatientRiskBadge.jsx
// Badge status risiko pasien untuk dashboard perawat (warna + simbol bentuk + teks)
// PENTING: Tidak menggunakan kata "aman", melainkan "Tidak ada penanda"
import { RISK_LEVELS } from '../lib/riskRules'

function PatientRiskBadge({ level }) {
  switch (level) {
    case RISK_LEVELS.HIGH:
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-base font-bold bg-rose-100 text-rose-900 border border-rose-300">
          <span aria-hidden="true" className="text-sm leading-none">▲</span>
          <span>Prioritas Tinggi</span>
        </span>
      )
    case RISK_LEVELS.ATTENTION:
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-base font-bold bg-amber-100 text-amber-900 border border-amber-300">
          <span aria-hidden="true" className="text-sm leading-none">■</span>
          <span>Perlu Perhatian</span>
        </span>
      )
    case RISK_LEVELS.NO_DATA:
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-base font-semibold bg-slate-100 text-slate-800 border border-slate-300">
          <span aria-hidden="true" className="text-sm leading-none">○</span>
          <span>Belum Mencatat</span>
        </span>
      )
    case RISK_LEVELS.NONE:
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-base font-semibold bg-emerald-50 text-emerald-900 border border-emerald-300">
          <span aria-hidden="true" className="text-sm leading-none">●</span>
          <span>Tidak ada penanda</span>
        </span>
      )
  }
}

export default PatientRiskBadge
