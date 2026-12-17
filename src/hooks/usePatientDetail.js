// src/hooks/usePatientDetail.js
// Hook untuk mengambil profil dan detail klinis pasien tertentu
import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '../lib/supabaseClient'
import { isUuid } from './useEducation'

export function usePatientDetail(patientId) {
  const [profile, setProfile] = useState(null)
  const [details, setDetails] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [notFound, setNotFound] = useState(false)

  const mountedRef = useRef(true)
  const fetchIdRef = useRef(0)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const fetchPatient = useCallback(async () => {
    // 1. Validasi format UUID di frontend
    if (!patientId || !isUuid(patientId)) {
      setProfile(null)
      setDetails(null)
      setNotFound(true)
      setLoading(false)
      setError(null)
      return
    }

    const currentFetchId = ++fetchIdRef.current

    try {
      setLoading(true)
      setError(null)
      setNotFound(false)

      // 2. Ambil profil pasien dengan filter role = 'patient' dan .maybeSingle()
      //    Agar UUID yang tidak ada atau bukan milik pasien menghasilkan null
      const { data: profileData, error: profileErr } = await supabase
        .from('profiles')
        .select('id, full_name, phone, role, created_at')
        .eq('id', patientId)
        .eq('role', 'patient')
        .maybeSingle()

      if (profileErr) throw profileErr

      // Jika data profil null, langsung tandai notFound tanpa membedakan alasannya
      if (!profileData) {
        if (currentFetchId === fetchIdRef.current && mountedRef.current) {
          setProfile(null)
          setDetails(null)
          setNotFound(true)
        }
        return
      }

      // 3. Ambil data klinis (patient_details) jika profil ditemukan
      const { data: detailsData } = await supabase
        .from('patient_details')
        .select('birth_date, diabetes_type, notes')
        .eq('patient_id', patientId)
        .maybeSingle()

      if (currentFetchId !== fetchIdRef.current || !mountedRef.current) return

      setProfile(profileData)
      setDetails(detailsData || null)
      setNotFound(false)
    } catch {
      if (currentFetchId === fetchIdRef.current && mountedRef.current) {
        setError('Gagal memuat data pasien. Silakan periksa koneksi Anda.')
      }
    } finally {
      if (currentFetchId === fetchIdRef.current && mountedRef.current) {
        setLoading(false)
      }
    }
  }, [patientId])

  useEffect(() => {
    fetchPatient()
  }, [fetchPatient])

  return {
    profile,
    details,
    loading,
    error,
    notFound,
    refetchPatient: fetchPatient,
  }
}
