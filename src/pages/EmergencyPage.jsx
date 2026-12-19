// src/pages/EmergencyPage.jsx
// Halaman Kontak Darurat untuk Pasien (/darurat)
import { useMemo } from 'react'
import { useEmergencyContacts } from '../hooks/useEmergencyContacts'
import AppShell from '../components/AppShell'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Section from '../components/ui/Section'
import ContactCard from '../components/ContactCard'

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
    <AppShell role="patient">
      <div className="space-y-6">
        {/* Banner Darurat Merah Tegas */}
        <section className="relative overflow-hidden rounded-[var(--radius-card)] bg-gradient-to-r from-rose-700 via-rose-600 to-rose-500 text-white p-6 sm:p-7 shadow-md">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-12 w-44 h-44 rounded-full bg-white/10"
          />
          <div className="relative z-10 space-y-2">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full text-base font-semibold bg-white/20 text-white">
              Bantuan Segera
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Kontak Darurat
            </h1>
            <p className="text-base text-rose-50 leading-relaxed max-w-2xl">
              Hubungi perawat atau fasilitas kesehatan segera bila terjadi kondisi mendesak.
            </p>
          </div>
        </section>

        {/* Peringatan Ketersediaan Perawat */}
        <div
          role="alert"
          className="bg-amber-50 border border-amber-300 rounded-[var(--radius-card)] p-4 sm:p-5 text-base text-amber-950 font-semibold leading-relaxed"
        >
          Perawat tidak selalu dapat dihubungi. Untuk keadaan gawat langsung hubungi ambulans atau datang ke IGD.
        </div>

        {loading && (
          <Card className="py-16 text-center space-y-3">
            <div className="inline-block w-8 h-8 border-4 border-rose-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-base font-medium text-slate-700">Memuat kontak darurat...</p>
          </Card>
        )}

        {!loading && error && (
          <Card className="bg-rose-50 border-rose-200 text-center space-y-4">
            <p className="text-base font-medium text-rose-900">{error}</p>
            <Button type="button" variant="danger" pill onClick={refetchContacts}>
              Coba Lagi
            </Button>
          </Card>
        )}

        {!loading && !error && contacts.length === 0 && (
          <Card className="p-8 text-center">
            <p className="text-base text-slate-700">
              Belum ada kontak darurat yang tersedia. Hubungi perawat Anda untuk menambahkan kontak.
            </p>
          </Card>
        )}

        {!loading && !error && contacts.length > 0 && (
          <div className="space-y-6">
            {typeOrder.map((t) => {
              const list = groupedContacts[t]
              if (!list || list.length === 0) return null
              return (
                <Section key={t} title={TYPE_LABELS[t] || t}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {list.map((contact) => (
                      <ContactCard key={contact.id} contact={contact} />
                    ))}
                  </div>
                </Section>
              )
            })}
          </div>
        )}
      </div>
    </AppShell>
  )
}

export default EmergencyPage
