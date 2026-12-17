// src/hooks/useNurseMedications.js
// Hook sisi perawat untuk mengelola jadwal minum obat pasien dan membaca ringkasan kepatuhan
import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from './useAuth'
import { isUuid } from './useEducation'
import { getJakartaDateString } from '../lib/doseSchedule'

export function useNurseMedications(patientId) {
  const { user } = useAuth()
  const [schedules, setSchedules] = useState([])
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const mountedRef = useRef(true)
  const fetchIdRef = useRef(0)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const fetchData = useCallback(async () => {
    if (!patientId || !isUuid(patientId)) {
      setSchedules([])
      setLogs([])
      setLoading(false)
      return
    }

    const currentFetchId = ++fetchIdRef.current

    try {
      setLoading(true)
      setError(null)

      // Ambil log 8 hari terakhir untuk menghitung ringkasan kepatuhan 7 hari secara akurat
      const sinceIso = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString()

      const [schedRes, logsRes] = await Promise.all([
        supabase
          .from('medication_schedules')
          .select('id, patient_id, drug_name, dose, times, start_date, end_date, stopped_at, created_by, created_at')
          .eq('patient_id', patientId)
          .order('created_at', { ascending: false }),
        supabase
          .from('schedule_logs')
          .select('id, patient_id, schedule_type, schedule_id, due_at, done_at, status')
          .eq('patient_id', patientId)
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
        setError('Gagal memuat data jadwal obat pasien.')
      }
    } finally {
      if (currentFetchId === fetchIdRef.current && mountedRef.current) {
        setLoading(false)
      }
    }
  }, [patientId])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  /**
   * Menambah jadwal obat baru oleh perawat (created_by = id sesi)
   */
  const createSchedule = useCallback(
    async ({ drug_name, dose, times, start_date, end_date }) => {
      if (!user?.id || !patientId) return
      setSubmitting(true)
      try {
        const { error: insertError } = await supabase
          .from('medication_schedules')
          .insert({
            patient_id: patientId,
            drug_name: drug_name.trim(),
            dose: dose.trim(),
            times,
            start_date,
            end_date: end_date || null,
            created_by: user.id,
          })

        if (insertError) throw insertError
        await fetchData()
      } catch {
        throw new Error('Gagal menyimpan jadwal obat baru. Periksa kembali isian dan coba lagi.')
      } finally {
        if (mountedRef.current) setSubmitting(false)
      }
    },
    [user?.id, patientId, fetchData]
  )

  /**
   * Mengubah jadwal obat (HANYA mengirim kolom yang diizinkan GRANT UPDATE)
   */
  const updateSchedule = useCallback(
    async (scheduleId, { drug_name, dose, times, start_date, end_date }) => {
      if (!scheduleId) return
      setSubmitting(true)
      try {
        const { error: updateError } = await supabase
          .from('medication_schedules')
          .update({
            drug_name: drug_name.trim(),
            dose: dose.trim(),
            times,
            start_date,
            end_date: end_date || null,
          })
          .eq('id', scheduleId)

        if (updateError) throw updateError
        await fetchData()
      } catch {
        throw new Error('Gagal memperbarui jadwal obat. Silakan coba lagi.')
      } finally {
        if (mountedRef.current) setSubmitting(false)
      }
    },
    [fetchData]
  )

  /**
   * Menghentikan jadwal obat: mengisi stopped_at = now() dan end_date = hari ini WIB
   * bila end_date kosong atau lebih besar dari hari ini (menjaga chk_medication_dates).
   */
  const stopSchedule = useCallback(
    async (schedule) => {
      if (!schedule?.id) return
      setSubmitting(true)
      try {
        const todayWib = getJakartaDateString(new Date())
        let nextEndDate = schedule.end_date

        if (!nextEndDate || nextEndDate > todayWib) {
          // Jika jadwal belum mulai (start_date > hari ini), samakan end_date dengan start_date
          nextEndDate = schedule.start_date > todayWib ? schedule.start_date : todayWib
        }

        const { error: updateError } = await supabase
          .from('medication_schedules')
          .update({
            stopped_at: new Date().toISOString(),
            end_date: nextEndDate,
          })
          .eq('id', schedule.id)

        if (updateError) throw updateError
        await fetchData()
      } catch {
        throw new Error('Gagal menghentikan jadwal obat. Silakan coba lagi.')
      } finally {
        if (mountedRef.current) setSubmitting(false)
      }
    },
    [fetchData]
  )

  /**
   * Menghapus jadwal obat. Jika ditolak oleh foreign key karena sudah punya riwayat log,
   * berikan pesan ramah yang mengarahkan perawat untuk menggunakan tombol "Hentikan".
   */
  const deleteSchedule = useCallback(
    async (scheduleId) => {
      if (!scheduleId) return
      setSubmitting(true)
      try {
        const { error: deleteError } = await supabase
          .from('medication_schedules')
          .delete()
          .eq('id', scheduleId)

        if (deleteError) {
          if (
            deleteError.code === '23503' ||
            (deleteError.message || '').toLowerCase().includes('foreign key')
          ) {
            throw new Error(
              'Jadwal tidak dapat dihapus karena sudah memiliki riwayat minum obat. Gunakan tombol "Hentikan" untuk menonaktifkannya.'
            )
          }
          throw deleteError
        }
        await fetchData()
      } catch (err) {
        throw new Error(err?.message || 'Gagal menghapus jadwal obat.')
      } finally {
        if (mountedRef.current) setSubmitting(false)
      }
    },
    [fetchData]
  )

  return {
    schedules,
    logs,
    loading,
    error,
    submitting,
    createSchedule,
    updateSchedule,
    stopSchedule,
    deleteSchedule,
    refresh: fetchData,
  }
}
