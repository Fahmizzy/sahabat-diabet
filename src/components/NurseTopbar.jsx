// src/components/NurseTopbar.jsx
// Header navigasi horizontal untuk tampilan perawat
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

function NurseTopbar() {
  const { profile, signOut } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const path = location.pathname

  const handleSignOut = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  const linkClass = (active) =>
    `min-h-[44px] inline-flex items-center px-3 py-2 text-sm font-semibold rounded-xl transition duration-150 ${
      active
        ? 'bg-indigo-100 text-indigo-900'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          {/* Nama singkat perawat */}
          <span className="hidden sm:inline text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-full px-2.5 py-0.5 mr-2">
            {profile?.full_name?.trim() || 'Perawat'}
          </span>

          <Link to="/perawat" className={linkClass(path === '/perawat')}>
            Dashboard
          </Link>
          <Link to="/perawat/pasien" className={linkClass(path.startsWith('/perawat/pasien'))}>
            Pasien
          </Link>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="min-h-[44px] px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 font-medium text-sm rounded-xl transition duration-150"
        >
          Keluar
        </button>
      </div>
    </header>
  )
}

export default NurseTopbar
