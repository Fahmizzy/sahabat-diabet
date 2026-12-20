// src/components/AppShell.jsx
// Kerangka navigasi responsif (mobile: header + bottom navbar; tablet: sidebar ikon; desktop: sidebar biru penuh)
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import BottomNavbar from './BottomNavbar'
import Chip from './ui/Chip'

// Ikon garis sederhana (SVG inline, tanpa dependensi eksternal)
function NavIcon({ name, active }) {
  const stroke = active ? 'currentColor' : 'currentColor'
  const common = {
    className: 'w-6 h-6 shrink-0',
    fill: 'none',
    stroke,
    viewBox: '0 0 24 24',
    'aria-hidden': 'true',
  }

  switch (name) {
    case 'home':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      )
    case 'glucose':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      )
    case 'schedule':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    case 'education':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      )
    case 'emergency':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
        </svg>
      )
    case 'patients':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      )
    default:
      return null
  }
}

const PATIENT_MENUS = [
  { to: '/', label: 'Beranda', icon: 'home', exact: true },
  { to: '/gula-darah', label: 'Gula Darah', icon: 'glucose' },
  { to: '/jadwal', label: 'Jadwal', icon: 'schedule' },
  { to: '/edukasi', label: 'Edukasi', icon: 'education' },
  { to: '/darurat', label: 'Darurat', icon: 'emergency', isEmergency: true },
]

const NURSE_MENUS = [
  { to: '/perawat', label: 'Dashboard', icon: 'home', exact: true },
  { to: '/perawat/pasien', label: 'Pasien', icon: 'patients' },
]

function AppShell({ role = 'patient', children }) {
  const { profile, signOut } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const menus = role === 'nurse' ? NURSE_MENUS : PATIENT_MENUS
  const userName = profile?.full_name?.trim() || (role === 'nurse' ? 'Perawat' : 'Pasien')
  const roleLabel = role === 'nurse' ? 'Perawat' : 'Pasien'

  const isItemActive = (item) =>
    item.exact ? location.pathname === item.to : location.pathname.startsWith(item.to)

  const handleSignOut = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[var(--app-bg)] text-slate-900 flex">
      {/* Sidebar Tablet (ikon saja, md..lg) & Desktop (ikon + label, lg+) */}
      <aside
        aria-label={role === 'nurse' ? 'Navigasi Perawat' : 'Navigasi Utama Pasien'}
        className="hidden md:flex md:flex-col md:w-20 lg:w-64 shrink-0 bg-gradient-to-b from-blue-800 via-blue-700 to-blue-900 text-white sticky top-0 h-screen z-30 shadow-lg"
      >
        {/* Logo SahabatDiabet */}
        <div className="h-16 px-3 lg:px-5 flex items-center justify-center lg:justify-start gap-3 border-b border-white/15">
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <span className="hidden lg:inline text-lg font-extrabold tracking-tight text-white">
            SahabatDiabet
          </span>
        </div>

        {/* Daftar Menu Sidebar */}
        <nav className="flex-1 px-2.5 lg:px-3 py-5 space-y-2 overflow-y-auto">
          {menus.map((item) => {
            const active = isItemActive(item)
            const baseItem =
              'flex items-center justify-center lg:justify-start gap-3 min-h-[44px] px-3 py-2.5 rounded-xl text-base font-semibold transition duration-150'

            let stateClass = 'text-blue-100 hover:bg-white/15 hover:text-white'
            if (active && item.isEmergency) {
              stateClass = 'bg-rose-600 text-white shadow-sm'
            } else if (active) {
              stateClass = 'bg-white text-blue-800 shadow-sm'
            } else if (item.isEmergency) {
              stateClass = 'bg-rose-500/20 text-rose-100 hover:bg-rose-600 hover:text-white border border-rose-300/30'
            }

            return (
              <Link
                key={item.to}
                to={item.to}
                title={item.label}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                className={`${baseItem} ${stateClass}`}
              >
                <NavIcon name={item.icon} active={active} />
                <span className="hidden lg:inline truncate">{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Tombol Keluar di Bawah Sidebar */}
        <div className="p-2.5 lg:p-3 border-t border-white/15">
          <button
            type="button"
            onClick={handleSignOut}
            title="Keluar"
            aria-label="Keluar dari akun"
            className="w-full flex items-center justify-center lg:justify-start gap-3 min-h-[44px] px-3 py-2.5 rounded-xl text-base font-semibold text-blue-100 hover:bg-white/15 hover:text-white transition duration-150"
          >
            <svg className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span className="hidden lg:inline">Keluar</span>
          </button>
        </div>
      </aside>

      {/* Kolom Kanan: Top Bar + Konten Utama */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Header Ringkas Mobile (<768px) */}
        <header className="md:hidden sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 py-3">
          <div className="max-w-xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <div className="min-w-0">
                <p className="text-base font-extrabold text-slate-900 leading-tight truncate">
                  SahabatDiabet
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Chip tone="blue" className="py-0.5 px-3 text-base">
                {roleLabel}
              </Chip>
              <button
                type="button"
                onClick={handleSignOut}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-base font-semibold transition"
              >
                Keluar
              </button>
            </div>
          </div>
        </header>

        {/* Top Bar Tablet & Desktop (>=768px) */}
        <header className="hidden md:flex sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-6 lg:px-8 h-16 items-center justify-between gap-4">
          <p className="text-base font-semibold text-slate-800 truncate">
            Halo, <span className="font-bold text-slate-900">{userName}</span>
          </p>
          <div className="flex items-center gap-3 shrink-0">
            <Chip tone="blue">{roleLabel}</Chip>
            {role === 'patient' && (
              <Link
                to="/darurat"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-base font-semibold transition shadow-sm"
              >
                <NavIcon name="emergency" active />
                <span>Darurat</span>
              </Link>
            )}
          </div>
        </header>

        {/* Area Konten Utama */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-28 md:pb-8">
          {children}
        </main>
      </div>

      {/* Navbar Bawah Mobile (<768px) */}
      {role === 'patient' ? (
        <div className="md:hidden">
          <BottomNavbar />
        </div>
      ) : (
        <nav
          aria-label="Navigasi Perawat Mobile"
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200 shadow-lg"
          style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 0.35rem)' }}
        >
          <div className="max-w-md mx-auto px-2 flex items-center justify-around h-16 gap-2">
            {NURSE_MENUS.map((item) => {
              const active = isItemActive(item)
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex-1 flex items-center justify-center gap-2 min-h-[44px] rounded-xl text-base font-semibold transition ${
                    active ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <NavIcon name={item.icon} active={active} />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </div>
        </nav>
      )}
    </div>
  )
}

export default AppShell
