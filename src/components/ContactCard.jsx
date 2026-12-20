// src/components/ContactCard.jsx
// Komponen kartu kontak darurat dengan tombol Telepon dan WhatsApp
import { buildTelLink, buildWaLink } from '../lib/contactLinks'
import Chip from './ui/Chip'
import Card from './ui/Card'

function getBadgeType(type) {
  switch (type) {
    case 'ambulance':
      return { label: 'Ambulans', tone: 'rose' }
    case 'hospital':
      return { label: 'Rumah Sakit', tone: 'blue' }
    case 'nurse':
    default:
      return { label: 'Perawat', tone: 'slate' }
  }
}

function ContactCard({ contact }) {
  const { name, phone, whatsapp, type, patient_id } = contact
  const typeBadge = getBadgeType(type)

  const telUrl = buildTelLink(phone)
  const waUrl = buildWaLink(whatsapp || phone)
  const isEmergencyType = type === 'ambulance' || type === 'hospital'

  return (
    <Card padding="p-5" className="flex flex-col justify-between gap-4">
      <div className="space-y-2 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Chip tone={typeBadge.tone} className="py-0.5 px-3">
            {typeBadge.label}
          </Chip>
          {patient_id && (
            <Chip tone="amber" className="py-0.5 px-3">
              Kontak Pribadi
            </Chip>
          )}
        </div>

        <h3 className="text-xl font-bold text-slate-900 break-words">
          {name}
        </h3>

        <div className="text-base text-slate-700 space-y-1">
          <p className="break-words">
            Telepon:{' '}
            {telUrl ? (
              <span className="font-mono text-slate-900 font-semibold break-all">{phone}</span>
            ) : (
              <span className="text-rose-700 font-medium">Nomor tidak valid</span>
            )}
          </p>
          {whatsapp && (
            <p className="break-words">
              WhatsApp:{' '}
              {waUrl ? (
                <span className="font-mono text-slate-900 font-semibold break-all">{whatsapp}</span>
              ) : (
                <span className="text-rose-700 font-medium">Nomor tidak valid</span>
              )}
            </p>
          )}
        </div>
      </div>

      {/* Tombol Aksi (minimal 44px, tanpa terpotong di 360px) */}
      <div className="flex flex-wrap gap-2.5 pt-3 border-t border-slate-100">
        {telUrl ? (
          <a
            href={telUrl}
            className={`flex-1 min-w-[130px] min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-white text-base font-semibold rounded-full transition duration-150 shadow-sm ${
              isEmergencyType
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            <span>Telepon</span>
          </a>
        ) : (
          <span className="flex-1 min-w-[130px] min-h-[44px] inline-flex items-center justify-center px-3 py-2 bg-slate-100 text-slate-600 text-base font-medium rounded-full text-center">
            Telepon tidak tersedia
          </span>
        )}

        {waUrl && (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-w-[130px] min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-300 text-base font-semibold rounded-full transition duration-150"
          >
            <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.297.144.35.491 1.199.534 1.286.043.087.072.188.014.303-.058.116-.087.188-.173.289l-.26.302c-.087.086-.177.18-.076.353.101.173.45 1.056 1.349 1.543.435.236.787.316.96.345.174.029.278-.026.379-.144.101-.116.433-.505.549-.679.116-.173.231-.144.39-.086.159.058 1.011.477 1.184.564.173.087.289.13.332.202.043.072.043.419-.101.824z" />
            </svg>
            <span>WhatsApp</span>
          </a>
        )}
      </div>
    </Card>
  )
}

export default ContactCard
