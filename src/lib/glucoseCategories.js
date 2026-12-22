// src/lib/glucoseCategories.js
// Helper murni untuk pemetaan kategori glukosa darah (warna, simbol bentuk, label)
// dan pemformatan notasi rentang nilai rujukan.

export const GLUCOSE_CATEGORY_STYLES = {
  low: {
    classes: 'bg-amber-100 text-amber-900 border-amber-300',
    symbol: '■',
    defaultLabel: 'Rendah, waspada hipoglikemia',
  },
  below_target: {
    classes: 'bg-violet-100 text-violet-900 border-violet-300',
    symbol: '◆',
    defaultLabel: 'Di bawah target',
  },
  normal: {
    classes: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    symbol: '●',
    defaultLabel: 'Dalam target',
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

/**
 * Mengambil metadata tampilan (kelas warna kontras tinggi, simbol bentuk, dan label)
 * untuk suatu kategori glukosa. Kategori tidak dikenal jatuh aman ke gaya netral.
 * @param {string|null|undefined} category
 * @param {string|null|undefined} customLabel
 * @param {string} [fallbackLabel='Belum terklasifikasi']
 * @returns {{ classes: string, symbol: string, label: string }}
 */
export function getGlucoseCategoryMeta(
  category,
  customLabel,
  fallbackLabel = 'Belum terklasifikasi'
) {
  const matched = category && GLUCOSE_CATEGORY_STYLES[category]
  if (matched) {
    return {
      classes: matched.classes,
      symbol: matched.symbol,
      label: customLabel || matched.defaultLabel,
    }
  }

  return {
    classes: GLUCOSE_CATEGORY_STYLES.neutral.classes,
    symbol: GLUCOSE_CATEGORY_STYLES.neutral.symbol,
    label: customLabel || (typeof category === 'string' && category.trim() ? category : fallbackLabel),
  }
}

/**
 * Memformat rentang nilai menjadi notasi manusiawi.
 * - Baris terendah: "< max"
 * - Baris tertinggi: "≥ min"
 * - Baris tengah (termasuk below_target dan normal): "min sampai (max - 1)" untuk mg/dL atau "(max - 0,1)" untuk %
 * Nilai batas buatan (20, 1001, 25) tidak ditampilkan.
 * @param {Object} item - baris dari glucose_reference_ranges
 * @returns {string} notasi rentang ramah pengguna
 */
export function formatRangeNotation(item) {
  if (!item) return '-'
  const { category, min_value, max_value, unit, purpose } = item
  const numMin = Number(min_value)
  const numMax = Number(max_value)
  const isPercent = unit === '%'

  const formatNum = (val) => {
    if (isPercent) {
      return val.toFixed(1).replace('.', ',')
    }
    return Math.round(val).toString()
  }

  // Kategori terendah: 'low' pada target kendali, atau 'normal' pada kriteria diagnosis
  const isLowest = category === 'low' || (purpose === 'diagnostic' && category === 'normal')
  // Kategori tertinggi: 'high' pada target kendali, atau 'dm' pada kriteria diagnosis
  const isHighest = category === 'high' || category === 'dm'

  if (isLowest) {
    return `< ${formatNum(numMax)} ${unit}`
  }

  if (isHighest) {
    return `≥ ${formatNum(numMin)} ${unit}`
  }

  // Baris tengah: kurangi batas atas dengan 1 (mg/dL) atau 0.1 (%)
  const subtractor = isPercent ? 0.1 : 1
  const upperBoundary = numMax - subtractor
  return `${formatNum(numMin)} sampai ${formatNum(upperBoundary)} ${unit}`
}
