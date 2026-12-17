// src/hooks/useMedicationSchedules.js
// Hook sisi pasien untuk membaca jadwal obat, log kepatuhan, dan menandai dosis "Sudah diminum"
import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from './useAuth'
import { MAX_BACKDATE_DAYS } from '../lib/doseRules'

export function useMedicationSchedules() {
  const { user } = useAuth()
  const [schedules, setSchedules] = useState([])
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [markingKey, setMarkingKey] = useState(null)

  const mountedRef = useRef(true)
  const fetchIdRef = useRef(0)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const fetchData = useCallback(async () => {
    if (!user?.id) {
      setSchedules([])
      setLogs([])
      setLoading(false)
      return
    }

    const currentFetchId = ++fetchIdRef.current

    try {
      setLoading(true)
      setError(null)

      // Ambil jadwal obat pasien dan log 4 hari terakhir (sesuai batas mundur trigger)
      const sinceIso = new Date(
        Date.now() - (MAX_BACKDATE_DAYS + 1) * 24 * 60 * 60 * 1000
      ).toISOString()

      const [schedRes, logsRes] = await Promise.all([
        supabase
          .from('medication_schedules')
          .select('id, patient_id, drug_name, dose, times, start_date, end_date, stopped_at, created_at')
          .eq('patient_id', user.id)
          .order('created_at', { ascending: true }),
        supabase
          .from('schedule_logs')
          .select('id, patient_id, schedule_type, schedule_id, due_at, done_at, status')
          .eq('patient_id', user.id)
          .eq('schedule_type', 'medication')
          .gte('due_at', sinceIso)
          .order('due_at', { ascending: false }),
      ])

      if (schedRes.error) throw schedRes.error
      if (logsRes.error) throw logsRes.error

      if (currentFetchId !== fetchIdRef.current || !mountedRef.current) return

      setSchedules(schedRes.data || [])
      setLogs(logsRes.data || [])
    } catch {
      if (currentFetchId === fetchIdRef.current && mountedRef.current) {
        setError('Gagal memuat jadwal minum obat. Silakan periksa koneksi Anda.')
      }
    } finally {
      if (currentFetchId === fetchIdRef.current && mountedRef.current) {
        setLoading(false)
      }
    }
  }, [user?.id])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  /**
   * Menandai satu dosis obat sebagai "Sudah diminum".
   * Server trigger selalu mengisi done_at = now() dan status = 'done'.
   */
  const markDoseDone = useCallback(
    async (scheduleId, dueAtIso, doseKey) => {
      if (!user?.id || !scheduleId || !dueAtIso) return { alreadyRecorded: false }

      setMarkingKey(doseKey || `${scheduleId}|${dueAtIso}`)

      try {
        const { error: insertError } = await supabase.from('schedule_logs').insert({
          patient_id: user.id,
          schedule_type: 'medication',
          schedule_id: scheduleId,
          due_at: dueAtIso,
        })

        if (insertError) {
          // Kode Postgres 23505 = unique_violation pada (schedule_id, due_at)
          if (insertError.code === '23505') {
            await fetchData()
            return { alreadyRecorded: true }
          }
          throw insertError
        }

        await fetchData()
        return { alreadyRecorded: false }
      } catch (err) {
        const msg = err?.message || ''
        if (msg.includes('4 hari')) {
          throw new Error('Dosis ini sudah melewati batas waktu pencatatan 4 hari.')
        }
        if (msg.includes('dihentikan')) {
          throw new Error('Jadwal obat ini sudah dihentikan oleh perawat.')
        }
        throw new Error('Gagal mencatat jadwal minum obat. Silakan coba lagi.')
      } finally {
        if (mountedRef.current) {
          setMarkingKey(null)
        }
      }
    },
    [user?.id, fetchData]
  )

  return {
    schedules,
    logs,
    loading,
    error,
    markingKey,
    markDoseDone,
    refresh: fetchData,
  }
}
