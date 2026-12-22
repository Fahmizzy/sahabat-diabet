// src/components/AuthLayout.jsx
// Tata letak bersama untuk halaman autentikasi (Login dan Daftar)
// Mobile (<768px): kepala biru melengkung di atas, kartu putih menimpa sebagian
// Tablet & Desktop (>=768px): kartu terbelah maksimal 960px di tengah latar biru bergradasi

function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-800 via-blue-700 to-sky-600 flex flex-col md:items-center md:justify-center md:p-6 lg:p-8 overflow-x-hidden">
      {/* Kepala Biru Ringkas Khusus Mobile (<768px) */}
      <div className="md:hidden relative overflow-hidden bg-gradient-to-b from-blue-900/50 to-transparent text-white px-5 pt-7 pb-12 rounded-b-[2rem]">
        {/* Bentuk lingkaran abstrak orisinal */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-10 w-36 h-36 rounded-full bg-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-10 -bottom-12 w-28 h-28 rounded-full bg-sky-300/20"
        />

        <div className="relative z-10 max-w-md mx-auto space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <span className="text-xl font-extrabold tracking-tight">SahabatDiabet</span>
          </div>
          <p className="text-lg font-bold text-white">Selamat datang</p>
          <p className="text-base text-blue-50 leading-relaxed">
            Pantau gula darah, ingat jadwal obat, dan terhubung dengan perawat Anda.
          </p>
        </div>
      </div>

      {/* Kartu Utama: di mobile menimpa kepala biru; di tablet/desktop kartu terbelah max ~960px */}
      <main className="w-full max-w-md md:max-w-[960px] mx-auto px-4 pb-8 -mt-6 md:mt-0 md:px-0 md:pb-0 relative z-10">
        <div className="bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-soft)] border border-slate-200/80 overflow-hidden grid grid-cols-1 md:grid-cols-12">
          {/* Panel Kiri Biru (Tablet & Desktop >=768px) */}
          <div className="hidden md:flex md:col-span-5 relative overflow-hidden bg-gradient-to-br from-blue-800 via-blue-700 to-sky-600 text-white p-8 lg:p-10 flex-col justify-between">
            {/* Bentuk lingkaran abstrak orisinal */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-14 -top-14 w-56 h-56 rounded-full bg-white/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-10 bottom-10 w-40 h-40 rounded-full bg-sky-300/20"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-6 -bottom-16 w-48 h-48 rounded-full bg-blue-950/25"
            />

            <div className="relative z-10 flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <span className="text-xl font-extrabold tracking-tight">SahabatDiabet</span>
            </div>

            <div className="relative z-10 space-y-3 my-8">
              <h2 className="text-3xl font-extrabold tracking-tight">Selamat datang</h2>
              <p className="text-base text-blue-50 leading-relaxed">
                Pantau gula darah, ingat jadwal obat, dan terhubung dengan perawat Anda.
              </p>
            </div>

            <p className="relative z-10 text-base text-blue-100">
              Self-Monitoring Diabetes Melitus
            </p>
          </div>

          {/* Panel Kanan Putih: Formulir */}
          <div className="md:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
            <div>
              <div className="mb-6">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-base text-slate-700 mt-1.5 leading-relaxed">
                    {subtitle}
                  </p>
                )}
              </div>

              {children}
            </div>

            <p className="mt-6 pt-4 border-t border-slate-200 text-base text-slate-700 text-center">
              Aplikasi ini bukan alat diagnosis.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}

export default AuthLayout
