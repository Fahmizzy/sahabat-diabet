// src/components/BottomNavbar.jsx
// Navigasi bawah (bottom navbar) khusus pengguna pasien (mobile-first, <768px)
// 5 menu: Beranda, Gula Darah, Jadwal, Edukasi, Darurat — dirancang muat di 360px
import { Link, useLocation } from 'react-router-dom'

function BottomNavbar() {
  const location = useLocation()
  const currentPath = location.pathname

  const isHomeActive = currentPath === '/'
  const isGlucoseActive = currentPath.startsWith('/gula-darah')
  const isScheduleActive = currentPath.startsWith('/jadwal')
  const isEducationActive = currentPath.startsWith('/edukasi')
  const isEmergencyActive = currentPath.startsWith('/darurat')

  const menuClass = (active, isEmergency = false) => {
    const base =
      'flex-1 min-w-0 flex flex-col items-center justify-center min-h-[44px] py-1 px-0.5 transition duration-150 rounded-xl'
    if (isEmergency) {
      return `${base} ${
        active
          ? 'text-rose-700 bg-rose-50 font-bold'
          : 'text-rose-700 hover:bg-rose-50 font-semibold'
      }`
    }
    return `${base} ${
      active
        ? 'text-blue-700 bg-blue-50 font-bold'
        : 'text-slate-700 hover:text-slate-900 font-medium'
    }`
  }

  return (
    <nav
      aria-label="Navigasi Utama Pasien"
      className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200 shadow-lg"
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 0.35rem)' }}
    >
      <div className="max-w-md mx-auto px-1 flex items-center justify-around h-16">
        {/* Menu Beranda */}
        <Link to="/" className={menuClass(isHomeActive)} aria-current={isHomeActive ? 'page' : undefined}>
          <svg className="w-5 h-5 sm:w-6 sm:h-6 mb-0.5" fill={isHomeActive ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span className="text-xs leading-tight truncate max-w-full">Beranda</span>
        </Link>

        {/* Menu Gula Darah */}
        <Link to="/gula-darah" className={menuClass(isGlucoseActive)} aria-current={isGlucoseActive ? 'page' : undefined}>
          <svg className="w-5 h-5 sm:w-6 sm:h-6 mb-0.5" fill={isGlucoseActive ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <span className="text-xs leading-tight truncate max-w-full">Gula Darah</span>
        </Link>

        {/* Menu Jadwal Obat */}
        <Link to="/jadwal" className={menuClass(isScheduleActive)} aria-current={isScheduleActive ? 'page' : undefined}>
          <svg className="w-5 h-5 sm:w-6 sm:h-6 mb-0.5" fill={isScheduleActive ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-xs leading-tight truncate max-w-full">Jadwal</span>
        </Link>

        {/* Menu Edukasi */}
        <Link to="/edukasi" className={menuClass(isEducationActive)} aria-current={isEducationActive ? 'page' : undefined}>
          <svg className="w-5 h-5 sm:w-6 sm:h-6 mb-0.5" fill={isEducationActive ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <span className="text-xs leading-tight truncate max-w-full">Edukasi</span>
        </Link>

        {/* Menu Darurat */}
        <Link to="/darurat" className={menuClass(isEmergencyActive, true)} aria-current={isEmergencyActive ? 'page' : undefined}>
          <svg className="w-5 h-5 sm:w-6 sm:h-6 mb-0.5" fill={isEmergencyActive ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
          </svg>
          <span className="text-xs leading-tight truncate max-w-full">Darurat</span>
        </Link>
      </div>
    </nav>
  )
}

export default BottomNavbar
