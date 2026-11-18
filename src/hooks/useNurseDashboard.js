// src/hooks/useNurseDashboard.js
// Hook untuk data dashboard perawat: penugasan, profil pasien, dan log glukosa 30 hari
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from './useAuth'
import { evaluatePatientRisk, getRiskPriorityWeight } from '../lib/riskRules'

export function useNurseDashboard() {
  const { user } = useAuth()
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchDashboardData = useCallback(async () => {
    if (!user) return

    try {
      setLoading(true)
      setError(null)

      // 1. Ambil semua penugasan perawat saat ini
      const { data: assignments, error: assignError } = await supabase
        .from('patient_nurse')
        .select('patient_id')
        .eq('nurse_id', user.id)

      if (assignError) throw assignError
      if (!assignments || assignments.length === 0) {
        setPatients([])
        setLoading(false)
        return
      }

      const patientIds = assignments.map((a) => a.patient_id)

      // 2. Ambil profil semua pasien yang ditugaskan
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, full_name, phone')
        .in('id', patientIds)

      if (profilesError) throw profilesError

      // 3. Ambil log glukosa 30 hari terakhir untuk SEMUA pasien dalam satu kueri .in()
      // TODO: PostgREST membatasi baris per permintaan (default 1000). Jika jumlah pasien
      //       banyak, perlu paginasi atau Edge Function terpisah. Saat ini aman untuk prototipe.
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()

      const { data: allLogs, error: logsError } = await supabase
        .from('glucose_logs')
        .select('id, patient_id, value_mgdl, test_type, category, measured_at')
        .in('patient_id', patientIds)
        .gte('measured_at', thirtyDaysAgo)
        .order('measured_at', { ascending: false })

      if (logsError) throw logsError

      // 4. Kelompokkan log per pasien di sisi klien
      const logsByPatient = {}
      ;(allLogs || []).forEach((log) => {
        if (!logsByPatient[log.patient_id]) {
          logsByPatient[log.patient_id] = []
        }
        logsByPatient[log.patient_id].push(log)
      })

      // 5. Hitung status risiko setiap pasien di klien
      const enrichedPatients = (profiles || []).map((profile) => {
        const logs = logsByPatient[profile.id] || []
        const risk = evaluatePatientRisk(logs)
        return { ...profile, logs, risk }
      })

      // 6. Urutkan berdasarkan prioritas risiko (tinggi → perhatian → belum mencatat → tidak ada)
      enrichedPatients.sort(
        (a, b) =>
          getRiskPriorityWeight(a.risk.level) - getRiskPriorityWeight(b.risk.level)
      )

      setPatients(enrichedPatients)
    } catch {
      setError('Gagal memuat data dashboard. Silakan periksa koneksi Anda.')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  return {
    patients,
    loading,
    error,
    refresh: fetchDashboardData,
  }
}
