// src/components/NurseNotesList.jsx
// Komponen pengelolaan catatan pemantauan perawat untuk pasien
import { useState } from 'react'
import { formatDateTimeIndonesian } from '../hooks/useGlucose'
import Card from './ui/Card'
import Button from './ui/Button'

function NurseNotesList({
  notes = [],
  loading = false,
  error = null,
  submitting = false,
  onAddNote = null,
  onDeleteNote = null,
  currentUserId = null,
}) {
  const [newNote, setNewNote] = useState('')
  const [formError, setFormError] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!newNote.trim()) {
      setFormError('Catatan tidak boleh kosong.')
      return
    }

    if (newNote.length > 1000) {
      setFormError('Catatan maksimal 1000 karakter.')
      return
    }

    setFormError(null)
    try {
      if (onAddNote) {
        await onAddNote(newNote)
        setNewNote('')
      }
    } catch (err) {
      setFormError(err?.message || 'Gagal menyimpan catatan.')
    }
  }

  const handleDelete = async (noteId) => {
    const confirmed = window.confirm('Apakah Anda yakin ingin menghapus catatan ini?')
    if (!confirmed) return

    setDeletingId(noteId)
    try {
      if (onDeleteNote) {
        await onDeleteNote(noteId)
      }
    } catch (err) {
      alert(err?.message || 'Gagal menghapus catatan.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <Card className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Catatan Tindak Lanjut</h2>
        <p className="text-base text-slate-700 mt-1">
          Instruksi dan catatan pemantauan yang dapat dibaca oleh pasien
        </p>
      </div>

      {/* Form Tambah Catatan */}
      {onAddNote && (
        <form onSubmit={handleSubmit} className="space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-2xl">
          <label htmlFor="nurse_note_input" className="block text-base font-semibold text-slate-900">
            Tambah Catatan Baru
          </label>
          <textarea
            id="nurse_note_input"
            rows="3"
            maxLength={1000}
            disabled={submitting}
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Tuliskan evaluasi gula darah atau pesan penting untuk pasien..."
            className="w-full p-3.5 text-base bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-100"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 text-base text-slate-700">
            <span>{1000 - newNote.length} karakter tersisa</span>
            {formError && <span className="text-rose-700 font-semibold">{formError}</span>}
          </div>

          <Button
            type="submit"
            variant="primary"
            pill
            disabled={submitting || !newNote.trim()}
            className="w-full sm:w-auto"
          >
            {submitting ? 'Sedang Menyimpan...' : 'Simpan Catatan'}
          </Button>
        </form>
      )}

      {/* Pesan Error Global */}
      {error && (
        <div role="alert" className="p-4 bg-rose-50 border border-rose-200 text-rose-900 text-base rounded-2xl">
          {error}
        </div>
      )}

      {/* Daftar Catatan */}
      {loading ? (
        <div className="py-8 text-center text-base text-slate-700">Memuat catatan...</div>
      ) : notes.length === 0 ? (
        <div className="py-8 text-center bg-slate-50 border border-dashed border-slate-300 rounded-2xl text-slate-700 text-base">
          Belum ada catatan tindak lanjut untuk pasien ini.
        </div>
      ) : (
        <div className="space-y-3">
          {notes.map((item) => {
            const isMine = item.nurse_id === currentUserId
            const isDeleting = deletingId === item.id
            const authorLabel = item.nurse_name
              ? isMine
                ? `${item.nurse_name} (Anda)`
                : item.nurse_name
              : isMine
                ? 'Anda'
                : 'Perawat'

            return (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-slate-200 bg-white space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-base text-slate-700 border-b border-slate-100 pb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">{authorLabel}</span>
                    <span aria-hidden="true">•</span>
                    <span>{formatDateTimeIndonesian(item.created_at)}</span>
                  </div>

                  {/* Tombol Hapus: HANYA untuk catatan milik sendiri, minimal 44px */}
                  {isMine && onDeleteNote && (
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => handleDelete(item.id)}
                      className="min-h-[44px] px-3.5 py-2 text-rose-700 hover:bg-rose-50 border border-rose-200 text-base font-semibold rounded-xl transition duration-150"
                    >
                      {isDeleting ? 'Menghapus...' : 'Hapus'}
                    </button>
                  )}
                </div>

                {/* Teks Catatan sebagai teks biasa */}
                <p className="text-base text-slate-800 whitespace-pre-wrap break-words leading-relaxed">
                  {item.note}
                </p>
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}

export default NurseNotesList
