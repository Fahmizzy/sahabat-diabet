// src/hooks/usePatientGlucose.js
// Hook untuk membaca catatan gula darah pasien tertentu (khusus perawat / mode baca-saja)
import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { supabase } from '../lib/supabaseClient'
import { isUuid } from './useEducation'

export function usePatientGlucose(patientId) {
  const [logs, setLogs] = useState([])
  const [referenceRanges, setReferenceRanges] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [dateFilter, setDateFilter] = useState('all')

  const mountedRef = useRef(true)
  const fetchIdRef = useRef(0)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  // 1. Ambil nilai rujukan glukosa
  useEffect(() => {
    async function loadRanges() {
      try {
        const { data } = await supabase
          .from('glucose_reference_ranges')
          .select('*')
        if (data && mountedRef.current) {
          setReferenceRanges(data)
        }
      } catch {
        // Fallback hening jika referensi gagal
      }
    }
    loadRanges()
  }, [])

  // 2. Ambil catatan glukosa pasien (maksimal 50)
  const fetchLogs = useCallback(async () => {
    if (!patientId || !isUuid(patientId)) {
      setLogs([])
      setLoading(false)
      return
    }

    const currentFetchId = ++fetchIdRef.current

    try {
      setLoading(true)
      setError(null)

      const { data, error: queryError } = await supabase
        .from('glucose_logs')
        .select('id, patient_id, value_mgdl, test_type, measured_at, category, note, created_at')
        .eq('patient_id', patientId)
        .order('measured_at', { ascending: false })
        .limit(50)

      if (queryError) throw queryError

      if (currentFetchId !== fetchIdRef.current || !mountedRef.current) return

      setLogs(data || [])
    } catch {
      if (currentFetchId === fetchIdRef.current && mountedRef.current) {
        setError('Gagal memuat catatan gula darah pasien.')
      }
    } finally {
      if (currentFetchId === fetchIdRef.current && mountedRef.current) {
        setLoading(false)
      }
    }
  }, [patientId])

  useEffect(() => {
    fetchLogs()
  }, [fetchLogs])

  // 3. Filter berdasarkan tanggal
  const filteredLogs = useMemo(() => {
    if (dateFilter === 'all') return logs

    const now = new Date()
    const days = dateFilter === '7_days' ? 7 : 30
    const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)

    return logs.filter((item) => new Date(item.measured_at) >= cutoff)
  }, [logs, dateFilter])

  return {
    logs: filteredLogs,
    allLogs: logs,
    referenceRanges,
    loading,
    error,
    dateFilter,
    setDateFilter,
    refetch: fetchLogs,
  }
}
