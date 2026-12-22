// src/pages/LoginPage.jsx
// Halaman masuk untuk pasien dan perawat (/login)
// Satu jalur login untuk semua peran; pengalihan mengikuti profil dari useAuth
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth, getHomePath } from '../hooks/useAuth'
import AuthLayout from '../components/AuthLayout'
import Button from '../components/ui/Button'

function LoginPage() {
  const { user, profile, loading, signIn } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState(null)

  // Jika sudah terotentikasi dan profil selesai dimuat, langsung alihkan ke beranda perannya
  if (!loading && user && profile) {
    return <Navigate to={getHomePath(profile.role)} replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMessage(null)

    if (!email.trim() || !password) {
      setErrorMessage('Email dan kata sandi wajib diisi.')
      return
    }

    setSubmitting(true)

    try {
      await signIn({ email, password })
      // Setelah login berhasil, session & profile dimuat oleh AuthProvider,
      // lalu redirect otomatis ke beranda masing-masing (/ atau /perawat)
    } catch (err) {
      // Menggunakan pesan generik ramah untuk seluruh kegagalan kredensial
      setErrorMessage(err.message || 'Email atau kata sandi salah. Silakan periksa kembali.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Masuk"
      subtitle="Masuk dengan akun Anda untuk melanjutkan pemantauan."
    >
      {/* Banner Pesan Error (warna + ikon + teks) */}
      {errorMessage && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-base flex items-start gap-2.5"
        >
          <span aria-hidden="true" className="font-bold shrink-0">▲</span>
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Form Masuk */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="email"
            className="block text-base font-semibold text-slate-900 mb-1.5"
          >
            Alamat Email
          </label>
          <input
            id="email"
            type="email"
            inputMode="email"
            required
            autoComplete="email"
            disabled={submitting}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            className="w-full min-h-[44px] px-4 py-2.5 text-base text-slate-900 bg-white border border-slate-300 rounded-[var(--radius-btn)] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:border-blue-600 disabled:bg-slate-100"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-base font-semibold text-slate-900 mb-1.5"
          >
            Kata Sandi
          </label>
          <div className="relative flex items-center">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              disabled={submitting}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi Anda"
              className="w-full min-h-[44px] pl-4 pr-28 py-2.5 text-base text-slate-900 bg-white border border-slate-300 rounded-[var(--radius-btn)] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:border-blue-600 disabled:bg-slate-100"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-pressed={showPassword}
              aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              className="absolute right-1.5 min-h-[44px] px-3 text-base font-semibold text-blue-700 hover:text-blue-900 hover:bg-blue-50 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {showPassword ? 'Sembunyikan' : 'Tampilkan'}
            </button>
          </div>
        </div>

        <div className="pt-1">
          <Button
            type="submit"
            variant="primary"
            pill
            fullWidth
            disabled={submitting}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-600"
          >
            {submitting ? (
              <>
                <span
                  aria-hidden="true"
                  className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"
                />
                <span>Sedang Masuk...</span>
              </>
            ) : (
              'Masuk'
            )}
          </Button>
        </div>
      </form>

      {/* Tautan ke Halaman Registrasi */}
      <p className="mt-6 text-center text-base text-slate-700">
        Belum punya akun?{' '}
        <Link
          to="/daftar"
          className="inline-flex items-center min-h-[44px] px-1 text-blue-700 hover:text-blue-900 font-bold underline underline-offset-4 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          Daftar
        </Link>
      </p>
    </AuthLayout>
  )
}

export default LoginPage
