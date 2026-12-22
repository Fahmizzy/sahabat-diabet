// src/pages/RegisterPage.jsx
// Halaman pendaftaran pasien baru (/daftar)
// Memakai AuthLayout yang sama dengan LoginPage; tanpa pilihan peran (otomatis 'patient')
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth, getHomePath } from '../hooks/useAuth'
import AuthLayout from '../components/AuthLayout'
import Button from '../components/ui/Button'

function RegisterPage() {
  const { user, profile, loading, signUp } = useAuth()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [consent, setConsent] = useState(false)

  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState(null)
  const [confirmationNotice, setConfirmationNotice] = useState(false)

  // Jika sudah terotentikasi dan profil selesai dimuat, alihkan ke beranda peran masing-masing
  if (!loading && user && profile) {
    return <Navigate to={getHomePath(profile.role)} replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMessage(null)

    // Validasi form sisi klien
    if (!fullName.trim()) {
      setErrorMessage('Nama lengkap wajib diisi.')
      return
    }

    if (!email.trim()) {
      setErrorMessage('Alamat email wajib diisi.')
      return
    }

    if (password.length < 8) {
      setErrorMessage('Kata sandi harus minimal 8 karakter.')
      return
    }

    if (password !== confirmPassword) {
      setErrorMessage('Konfirmasi kata sandi tidak cocok.')
      return
    }

    if (!consent) {
      setErrorMessage('Anda wajib menyetujui persetujuan pencatatan data kesehatan untuk mendaftar.')
      return
    }

    setSubmitting(true)

    try {
      // Panggil fungsi signUp (role TIDAK dikirimkan; trigger handle_new_user memastikan role 'patient')
      const result = await signUp({
        email,
        password,
        full_name: fullName,
        phone,
        consent_version: 'v2-akses-perawat-setara',
      })

      // Jika pendaftaran berhasil tetapi Supabase mengaktifkan konfirmasi email (tidak langsung ada session)
      if (result?.user && !result?.session) {
        setConfirmationNotice(true)
      } else {
        // Jika langsung ada session, redirect ke beranda pasien
        navigate('/', { replace: true })
      }
    } catch (err) {
      setErrorMessage(err.message || 'Pendaftaran gagal. Silakan coba lagi.')
    } finally {
      setSubmitting(false)
    }
  }

  // Tampilan pemberitahuan jika pendaftaran butuh konfirmasi email
  if (confirmationNotice) {
    return (
      <AuthLayout
        title="Pendaftaran Berhasil!"
        subtitle="Satu langkah lagi sebelum masuk ke aplikasi."
      >
        <div className="py-4 text-center space-y-5">
          <div
            aria-hidden="true"
            className="w-16 h-16 bg-blue-50 border border-blue-200 text-blue-700 rounded-full flex items-center justify-center mx-auto text-2xl font-bold"
          >
            ✓
          </div>
          <p className="text-base text-slate-800 leading-relaxed">
            Cek email Anda untuk konfirmasi pendaftaran sebelum masuk ke aplikasi.
          </p>
          <Button to="/login" variant="primary" pill fullWidth>
            Menuju Halaman Masuk
          </Button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Daftar"
      subtitle="Buat akun pasien baru untuk mulai memantau kesehatan Anda."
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

      {/* Form Pendaftaran */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="fullName"
            className="block text-base font-semibold text-slate-900 mb-1.5"
          >
            Nama Lengkap <span className="text-rose-600">*</span>
          </label>
          <input
            id="fullName"
            type="text"
            required
            autoComplete="name"
            disabled={submitting}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="contoh: Budi Santoso"
            className="w-full min-h-[44px] px-4 py-2.5 text-base text-slate-900 bg-white border border-slate-300 rounded-[var(--radius-btn)] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:border-blue-600 disabled:bg-slate-100"
          />
        </div>

        <div>
          <label
            htmlFor="phone"
            className="block text-base font-semibold text-slate-900 mb-1.5"
          >
            Nomor HP / WhatsApp
          </label>
          <input
            id="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            disabled={submitting}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="contoh: 081234567890"
            className="w-full min-h-[44px] px-4 py-2.5 text-base text-slate-900 bg-white border border-slate-300 rounded-[var(--radius-btn)] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:border-blue-600 disabled:bg-slate-100"
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-base font-semibold text-slate-900 mb-1.5"
          >
            Alamat Email <span className="text-rose-600">*</span>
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
            Kata Sandi <span className="text-rose-600">*</span>
          </label>
          <div className="relative flex items-center">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="new-password"
              disabled={submitting}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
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

        <div>
          <label
            htmlFor="confirmPassword"
            className="block text-base font-semibold text-slate-900 mb-1.5"
          >
            Ulangi Kata Sandi <span className="text-rose-600">*</span>
          </label>
          <div className="relative flex items-center">
            <input
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              required
              autoComplete="new-password"
              disabled={submitting}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Masukkan kata sandi yang sama"
              className="w-full min-h-[44px] pl-4 pr-28 py-2.5 text-base text-slate-900 bg-white border border-slate-300 rounded-[var(--radius-btn)] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:border-blue-600 disabled:bg-slate-100"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-pressed={showConfirmPassword}
              aria-label={
                showConfirmPassword ? 'Sembunyikan konfirmasi kata sandi' : 'Tampilkan konfirmasi kata sandi'
              }
              className="absolute right-1.5 min-h-[44px] px-3 text-base font-semibold text-blue-700 hover:text-blue-900 hover:bg-blue-50 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {showConfirmPassword ? 'Sembunyikan' : 'Tampilkan'}
            </button>
          </div>
        </div>

        {/* Checkbox Persetujuan (Consent) Data Kesehatan — WAJIB */}
        <div className="pt-2">
          <label className="flex items-start gap-3 cursor-pointer min-h-[44px] py-1">
            <input
              type="checkbox"
              required
              disabled={submitting}
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-1 w-6 h-6 min-w-[24px] rounded accent-blue-600 text-blue-600 focus:ring-blue-600 border-slate-300"
            />
            <span className="text-base text-slate-800 leading-snug">
              Saya menyetujui data kesehatan saya dicatat dan dapat dilihat oleh seluruh perawat terdaftar di aplikasi ini untuk keperluan pemantauan. Data ini bersifat pribadi dan ini adalah aplikasi prototipe.
            </span>
          </label>
        </div>

        {/* Tombol Kirim Pendaftaran */}
        <div className="pt-2">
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
                <span>Sedang Mendaftarkan...</span>
              </>
            ) : (
              'Daftar Sekarang'
            )}
          </Button>
        </div>
      </form>

      {/* Tautan ke Halaman Masuk */}
      <p className="mt-6 text-center text-base text-slate-700">
        Sudah punya akun?{' '}
        <Link
          to="/login"
          className="inline-flex items-center min-h-[44px] px-1 text-blue-700 hover:text-blue-900 font-bold underline underline-offset-4 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          Masuk
        </Link>
      </p>
    </AuthLayout>
  )
}

export default RegisterPage
