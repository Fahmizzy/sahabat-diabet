// src/components/PatientRiskBadge.jsx
// Badge status risiko pasien untuk dashboard perawat
// PENTING: Tidak menggunakan kata "aman", melainkan "Tidak ada penanda"
import { RISK_LEVELS } from '../lib/riskRules'

function PatientRiskBadge({ level }) {
  switch (level) {
    case RISK_LEVELS.HIGH:
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse" />
          Prioritas Tinggi
        </span>
      )
    case RISK_LEVELS.ATTENTION:
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
          Perlu Perhatian
        </span>
      )
    case RISK_LEVELS.NO_DATA:
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-300">
          Belum Mencatat
        </span>
      )
    case RISK_LEVELS.NONE:
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
          Tidak ada penanda
        </span>
      )
  }
}

export default PatientRiskBadge
