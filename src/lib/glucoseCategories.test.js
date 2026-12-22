import { describe, it, expect } from 'vitest'
import {
  getGlucoseCategoryMeta,
  formatRangeNotation,
  GLUCOSE_CATEGORY_STYLES,
} from './glucoseCategories'

describe('glucoseCategories — pemetaan kategori & formatRangeNotation', () => {
  it('memetakan kategori resmi termasuk below_target ke label, simbol, dan gaya kontras tinggi', () => {
    const low = getGlucoseCategoryMeta('low')
    expect(low.label).toBe('Rendah, waspada hipoglikemia')
    expect(low.symbol).toBe('■')
    expect(low.classes).toContain('bg-amber-100')

    const belowTarget = getGlucoseCategoryMeta('below_target')
    expect(belowTarget.label).toBe('Di bawah target')
    expect(belowTarget.symbol).toBe('◆')
    expect(belowTarget.classes).toBe(GLUCOSE_CATEGORY_STYLES.below_target.classes)
    expect(belowTarget.classes).toContain('bg-violet-100')
    expect(belowTarget.classes).toContain('text-violet-900')

    const normal = getGlucoseCategoryMeta('normal')
    expect(normal.label).toBe('Dalam target')
    expect(normal.symbol).toBe('●')
    expect(normal.classes).toContain('bg-emerald-100')

    const high = getGlucoseCategoryMeta('high')
    expect(high.label).toBe('Di atas target')
    expect(high.symbol).toBe('▲')
    expect(high.classes).toContain('bg-rose-100')
  })

  it('memakai label kustom dari database bila tersedia dan jatuh aman pada kategori tidak dikenal', () => {
    const custom = getGlucoseCategoryMeta('below_target', 'Di bawah target (DB)')
    expect(custom.label).toBe('Di bawah target (DB)')
    expect(custom.symbol).toBe('◆')

    const unknown = getGlucoseCategoryMeta('kategori_asing')
    expect(unknown.symbol).toBe('○')
    expect(unknown.classes).toBe(GLUCOSE_CATEGORY_STYLES.neutral.classes)
    expect(unknown.label).toBe('kategori_asing')

    const empty = getGlucoseCategoryMeta(null)
    expect(empty.symbol).toBe('○')
    expect(empty.label).toBe('Belum terklasifikasi')

    const emptyCustomDefault = getGlucoseCategoryMeta(undefined, null, 'Belum ada data')
    expect(emptyCustomDefault.symbol).toBe('○')
    expect(emptyCustomDefault.label).toBe('Belum ada data')
  })

  it('memformat notasi rentang preprandial baru (termasuk below_target 70-79 dan normal 80-130)', () => {
    expect(
      formatRangeNotation({
        purpose: 'control_target',
        test_type: 'preprandial',
        category: 'low',
        min_value: 20,
        max_value: 70,
        unit: 'mg/dL',
      })
    ).toBe('< 70 mg/dL')

    expect(
      formatRangeNotation({
        purpose: 'control_target',
        test_type: 'preprandial',
        category: 'below_target',
        min_value: 70,
        max_value: 80,
        unit: 'mg/dL',
      })
    ).toBe('70 sampai 79 mg/dL')

    expect(
      formatRangeNotation({
        purpose: 'control_target',
        test_type: 'preprandial',
        category: 'normal',
        min_value: 80,
        max_value: 131,
        unit: 'mg/dL',
      })
    ).toBe('80 sampai 130 mg/dL')

    expect(
      formatRangeNotation({
        purpose: 'control_target',
        test_type: 'preprandial',
        category: 'high',
        min_value: 131,
        max_value: 1001,
        unit: 'mg/dL',
      })
    ).toBe('≥ 131 mg/dL')
  })

  it('mempertahankan format rentang postprandial dan HbA1c (%)', () => {
    expect(
      formatRangeNotation({
        purpose: 'control_target',
        test_type: 'postprandial',
        category: 'normal',
        min_value: 70,
        max_value: 180,
        unit: 'mg/dL',
      })
    ).toBe('70 sampai 179 mg/dL')

    expect(
      formatRangeNotation({
        purpose: 'diagnostic',
        test_type: 'hba1c',
        category: 'prediabetes',
        min_value: 5.7,
        max_value: 6.5,
        unit: '%',
      })
    ).toBe('5,7 sampai 6,4 %')
  })
})
