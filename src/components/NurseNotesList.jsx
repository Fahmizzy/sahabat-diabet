// src/components/NurseNotesList.jsx
// Komponen pengelolaan catatan pemantauan perawat untuk pasien
import { useState } from 'react'
import { formatDateTimeIndonesian } from '../hooks/useGlucose'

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
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Catatan Tindak Lanjut</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Instruksi dan catatan pemantauan yang dapat dibaca oleh pasien
          </p>
        </div>
      </div>

      {/* Form Tambah Catatan */}
      {onAddNote && (
        <form onSubmit={handleSubmit} className="space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-xl">
          <label htmlFor="nurse_note_input" className="block text-sm font-semibold text-slate-800">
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
            className="w-full p-3 text-base border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-slate-100"
          />

          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>{1000 - newNote.length} karakter tersisa</span>
            {formError && <span className="text-rose-600 font-medium">{formError}</span>}
          </div>

          <button
            type="submit"
            disabled={submitting || !newNote.trim()}
            className="min-h-[44px] w-full sm:w-auto px-5 py-2.5 bg-indigo-700 hover:bg-indigo-800 disabled:bg-slate-400 text-white font-semibold text-sm rounded-xl transition duration-150 shadow-sm"
          >
            {submitting ? 'Sedang Menyimpan...' : 'Simpan Catatan'}
          </button>
        </form>
      )}

      {/* Pesan Error Global */}
      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-sm rounded-xl">
          {error}
        </div>
      )}

      {/* Daftar Catatan */}
      {loading ? (
        <div className="py-8 text-center text-sm text-slate-500">Memuat catatan...</div>
      ) : notes.length === 0 ? (
        <div className="py-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl text-slate-500 text-sm">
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
                className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition duration-150 space-y-2"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-100 pb-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-slate-700">
                      {authorLabel}
                    </span>
                    <span>•</span>
                    <span>{formatDateTimeIndonesian(item.created_at)}</span>
                  </div>

                  {/* Tombol Hapus: HANYA untuk catatan milik sendiri */}
                  {isMine && onDeleteNote && (
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => handleDelete(item.id)}
                      className="text-slate-400 hover:text-rose-600 text-xs font-semibold py-1 px-2 rounded-lg hover:bg-rose-50 transition duration-150 min-h-[36px]"
                    >
                      {isDeleting ? 'Menghapus...' : 'Hapus'}
                    </button>
                  )}
                </div>

                {/* Teks Catatan sebagai teks biasa */}
                <p className="text-sm sm:text-base text-slate-800 whitespace-pre-wrap break-words leading-relaxed">
                  {item.note}
                </p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default NurseNotesList
