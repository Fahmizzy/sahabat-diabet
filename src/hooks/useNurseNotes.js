// src/hooks/useNurseNotes.js
// Hook untuk CRUD catatan perawat (nurse_notes) untuk satu pasien
import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from './useAuth'

/**
 * Mengambil, menambah, dan menghapus catatan perawat untuk pasien tertentu
 * @param {string} patientId - UUID pasien
 */
export function useNurseNotes(patientId) {
  const { user } = useAuth()
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  // Ref untuk mencegah update state pada komponen yang sudah dilepas
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  // Ref untuk mencegah respons usang saat patientId berubah
  const fetchIdRef = useRef(0)

  const fetchNotes = useCallback(async () => {
    if (!patientId) return

    const currentFetchId = ++fetchIdRef.current

    try {
      setLoading(true)
      setError(null)

      const { data, error: queryError } = await supabase
        .from('nurse_notes')
        .select('id, patient_id, nurse_id, note, created_at')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false })
        .limit(50)

      if (queryError) throw queryError

      // Ambil nama penulis perawat dari tabel profiles (diizinkan oleh RLS untuk role 'nurse')
      const notesList = data || []
      const uniqueNurseIds = [...new Set(notesList.map((n) => n.nurse_id).filter(Boolean))]
      let nurseNameMap = {}

      if (uniqueNurseIds.length > 0) {
        const { data: nurseProfiles } = await supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', uniqueNurseIds)

        if (nurseProfiles) {
          nurseNameMap = Object.fromEntries(
            nurseProfiles.map((p) => [p.id, p.full_name?.trim() || ''])
          )
        }
      }

      // Abaikan respons usang jika patientId sudah berubah
      if (currentFetchId !== fetchIdRef.current || !mountedRef.current) return

      setNotes(
        notesList.map((item) => ({
          ...item,
          nurse_name: nurseNameMap[item.nurse_id] || '',
        }))
      )
    } catch {
      if (currentFetchId === fetchIdRef.current && mountedRef.current) {
        setError('Gagal memuat catatan perawat. Silakan periksa koneksi Anda.')
      }
    } finally {
      if (currentFetchId === fetchIdRef.current && mountedRef.current) {
        setLoading(false)
      }
    }
  }, [patientId])

  useEffect(() => {
    fetchNotes()
  }, [fetchNotes])

  /**
   * Menambahkan catatan perawat baru
   * Hanya mengirim patient_id, nurse_id (dari sesi), dan note
   */
  const addNote = useCallback(
    async (noteText) => {
      if (!user || !patientId) return

      setSubmitting(true)

      try {
        const { error: insertError } = await supabase
          .from('nurse_notes')
          .insert({
            patient_id: patientId,
            nurse_id: user.id,
            note: noteText.trim(),
          })

        if (insertError) throw insertError

        // Refresh daftar catatan setelah berhasil insert
        await fetchNotes()
      } catch {
        throw new Error('Gagal menyimpan catatan. Silakan coba lagi.')
      } finally {
        if (mountedRef.current) {
          setSubmitting(false)
        }
      }
    },
    [user, patientId, fetchNotes]
  )

  /**
   * Menghapus catatan perawat milik sendiri
   */
  const deleteNote = useCallback(
    async (noteId) => {
      try {
        const { error: deleteError } = await supabase
          .from('nurse_notes')
          .delete()
          .eq('id', noteId)

        if (deleteError) throw deleteError

        // Refresh daftar catatan setelah berhasil hapus
        await fetchNotes()
      } catch {
        throw new Error('Gagal menghapus catatan. Silakan coba lagi.')
      }
    },
    [fetchNotes]
  )

  return {
    notes,
    loading,
    error,
    submitting,
    addNote,
    deleteNote,
    refetchNotes: fetchNotes,
    currentUserId: user?.id || null,
  }
}

/**
 * Hook untuk memuat catatan perawat DARI SISI PASIEN (hanya baca, maksimal 3 terbaru)
 * @param {string} patientId - UUID pasien (dari sesi)
 */
export function usePatientNurseNotes(patientId) {
  const [notes, setNotes] = useState([])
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

  const fetchNotes = useCallback(async () => {
    if (!patientId) return

    const currentFetchId = ++fetchIdRef.current

    try {
      setLoading(true)
      setError(null)

      const { data, error: queryError } = await supabase
        .from('nurse_notes')
        .select('id, note, created_at')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false })
        .limit(3)

      if (queryError) throw queryError

      if (currentFetchId !== fetchIdRef.current || !mountedRef.current) return

      setNotes(data || [])
    } catch {
      if (currentFetchId === fetchIdRef.current && mountedRef.current) {
        setError('Gagal memuat catatan dari perawat.')
      }
    } finally {
      if (currentFetchId === fetchIdRef.current && mountedRef.current) {
        setLoading(false)
      }
    }
  }, [patientId])

  useEffect(() => {
    fetchNotes()
  }, [fetchNotes])

  return { notes, loading, error }
}
