// src/pages/EmergencyPage.jsx
// Halaman Kontak Darurat untuk Pasien (/darurat)
import { useMemo } from 'react'
import { useEmergencyContacts } from '../hooks/useEmergencyContacts'
import ContactCard from '../components/ContactCard'
import BottomNavbar from '../components/BottomNavbar'

// Label tampilan per tipe kontak
const TYPE_LABELS = {
  ambulance: 'Ambulans / Gawat Darurat',
  hospital: 'Rumah Sakit / Fasilitas Kesehatan',
  nurse: 'Perawat Pembina',
}

function EmergencyPage() {
  const { contacts, loading, error, refetchContacts } = useEmergencyContacts()

  // Kelompokkan kontak berdasarkan tipe
  const groupedContacts = useMemo(() => {
    const groups = {}
    contacts.forEach((c) => {
      const t = c.type || 'nurse'
      if (!groups[t]) groups[t] = []
      groups[t].push(c)
    })
    return groups
  }, [contacts])

  // Urutan tampil: Ambulans/IGD, Rumah Sakit, lalu Perawat
  const typeOrder = ['ambulance', 'hospital', 'nurse']

  return (
    <div className="min-h-screen bg-slate-50 pb-28">
      <header className="bg-rose-600 text-white sticky top-0 z-20 shadow-sm">
        <div className="max-w-md mx-auto px-4 py-4">
          <h1 className="text-xl font-black tracking-tight">Kontak Darurat</h1>
          <p className="text-xs text-rose-100 mt-0.5">
            Hubungi perawat atau fasilitas kesehatan segera
          </p>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-5 space-y-6">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-900 font-medium leading-relaxed">
          Perawat tidak selalu dapat dihubungi. Untuk keadaan gawat langsung hubungi ambulans atau datang ke IGD.
        </div>

        {loading && (
          <div className="py-16 text-center space-y-3">
            <div className="inline-block w-8 h-8 border-4 border-rose-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium text-slate-600">Memuat kontak darurat...</p>
          </div>
        )}

        {!loading && error && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 text-center space-y-3">
            <p className="text-sm font-medium text-rose-800">{error}</p>
            <button
              type="button"
              onClick={refetchContacts}
              className="min-h-[44px] px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold rounded-xl transition shadow-sm"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {!loading && !error && contacts.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm">
            <p className="text-sm text-slate-600">
              Belum ada kontak darurat yang tersedia. Hubungi perawat Anda untuk menambahkan kontak.
            </p>
          </div>
        )}

        {!loading && !error && contacts.length > 0 && (
          <>
            {typeOrder.map((t) => {
              const list = groupedContacts[t]
              if (!list || list.length === 0) return null
              return (
                <section key={t} aria-label={TYPE_LABELS[t] || t}>
                  <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide mb-3">
                    {TYPE_LABELS[t] || t}
                  </h2>
                  <div className="space-y-3">
                    {list.map((contact) => (
                      <ContactCard key={contact.id} contact={contact} />
                    ))}
                  </div>
                </section>
              )
            })}
          </>
        )}
      </main>

      <BottomNavbar />
    </div>
  )
}

export default EmergencyPage
