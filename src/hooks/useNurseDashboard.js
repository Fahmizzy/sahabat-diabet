// src/hooks/useNurseDashboard.js
// Hook untuk mengambil daftar ringkasan seluruh pasien terdaftar dari view `public.v_patient_overview`
// Mendukung pencarian nama aman (escape % dan _), pengurutan prioritas, dan paginasi 25 per halaman
import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from './useAuth'
import { mapPatientRisk } from '../lib/riskRules'

export const PATIENTS_PAGE_SIZE = 25

/**
 * Mengamankan karakter wildcard SQL LIKE/ILIKE (%, _, \) dari input pencarian pengguna
 * @param {string} value
 * @returns {string}
 */
export function escapeIlikePattern(value) {
  return value.replace(/[\\%_]/g, '\\$&')
}

export function useNurseDashboard({ page = 1, searchQuery = '', pageSize = PATIENTS_PAGE_SIZE } = {}) {
  const { user } = useAuth()
  const [patients, setPatients] = useState([])
  const [totalCount, setTotalCount] = useState(0)
  const [referenceRanges, setReferenceRanges] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const mountedRef = useRef(true)
  const fetchIdRef = useRef(0)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  // Ambil tabel rujukan target kendali satu kali untuk menampilkan label resmi kategori
  useEffect(() => {
    async function loadReferenceRanges() {
      try {
        const { data } = await supabase
          .from('glucose_reference_ranges')
          .select('test_type, category, label')
          .eq('purpose', 'control_target')

        if (data && mountedRef.current) {
          setReferenceRanges(data)
        }
      } catch {
        // Abaikan; CategoryBadge memiliki fallback label Indonesia
      }
    }
    loadReferenceRanges()
  }, [])

  const fetchDashboardData = useCallback(async () => {
    if (!user) return

    const currentFetchId = ++fetchIdRef.current

    try {
      setLoading(true)
      setError(null)

      const trimmedSearch = searchQuery.trim()
      const safePage = Math.max(1, page)
      const from = (safePage - 1) * pageSize
      const to = from + pageSize - 1

      // Query langsung ke view `v_patient_overview` (security_invoker = true, patuh RLS)
      let query = supabase
        .from('v_patient_overview')
        .select(
          'patient_id, full_name, last_value, last_test_type, last_category, last_measured_at, risk_level, priority_weight, missed_dose_count_3d',
          { count: 'exact' }
        )

      if (trimmedSearch) {
        const escaped = escapeIlikePattern(trimmedSearch)
        query = query.ilike('full_name', `%${escaped}%`)
      }

      query = query
        .order('priority_weight', { ascending: true })
        .order('full_name', { ascending: true, nullsFirst: false })
        .range(from, to)

      const { data, count, error: queryError } = await query

      if (queryError) throw queryError

      if (currentFetchId !== fetchIdRef.current || !mountedRef.current) return

      const enrichedPatients = (data || []).map((row) => ({
        ...row,
        id: row.patient_id,
        risk: mapPatientRisk(row),
      }))

      setPatients(enrichedPatients)
      setTotalCount(count || 0)
    } catch {
      if (currentFetchId === fetchIdRef.current && mountedRef.current) {
        setError('Gagal memuat data pasien. Silakan periksa koneksi Anda.')
      }
    } finally {
      if (currentFetchId === fetchIdRef.current && mountedRef.current) {
        setLoading(false)
      }
    }
  }, [user, page, pageSize, searchQuery])

  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  // Helper mengambil label kategori dari database glucose_reference_ranges
  const getCategoryLabel = useCallback(
    (testType, category) => {
      if (!category) return ''
      const matched = referenceRanges.find(
        (r) => r.test_type === testType && r.category === category
      )
      return matched?.label || ''
    },
    [referenceRanges]
  )

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))

  return {
    patients,
    totalCount,
    totalPages,
    loading,
    error,
    refresh: fetchDashboardData,
    getCategoryLabel,
  }
}
