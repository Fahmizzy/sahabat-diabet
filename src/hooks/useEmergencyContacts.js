// src/hooks/useEmergencyContacts.js
// Hook untuk mengambil daftar kontak darurat (umum dan pribadi) dari Supabase
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabaseClient'

export function useEmergencyContacts() {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchContacts = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      // Keamanan data dikendalikan penuh oleh Row Level Security (RLS):
      // Pasien hanya dapat membaca kontak umum (patient_id IS NULL) dan kontak miliknya.
      // Perawat dapat membaca kontak umum dan kontak milik pasien binaannya.
      const { data, error: queryError } = await supabase
        .from('emergency_contacts')
        .select('id, name, phone, whatsapp, type, patient_id, created_at')
        .order('created_at', { ascending: true })

      if (queryError) {
        throw queryError
      }

      setContacts(data || [])
    } catch {
      setError('Gagal memuat daftar kontak darurat. Silakan periksa koneksi Anda.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchContacts()
  }, [fetchContacts])

  return {
    contacts,
    loading,
    error,
    refetchContacts: fetchContacts,
  }
}
