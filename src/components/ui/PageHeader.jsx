// src/components/ui/PageHeader.jsx
// Banner sapaan/judul halaman dengan bentuk geometris abstrak orisinal

function PageHeader({ title, subtitle, badge, action, className = '' }) {
  return (
    <section
      className={`relative overflow-hidden rounded-[var(--radius-card)] bg-gradient-to-r from-blue-700 via-blue-600 to-sky-600 text-white p-6 sm:p-7 shadow-[var(--shadow-soft)] ${className}`}
    >
      {/* Bentuk abstrak dekoratif orisinal (tanpa ilustrasi karakter) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-12 w-44 h-44 rounded-full bg-white/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-14 -bottom-16 w-36 h-36 rounded-full bg-sky-300/20"
      />

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-2 min-w-0">
          {badge && (
            <span className="inline-flex items-center px-3.5 py-1 rounded-full text-base font-semibold bg-white/20 text-white backdrop-blur-sm">
              {badge}
            </span>
          )}
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight break-words">
            {title}
          </h1>
          {subtitle && (
            <p className="text-base text-blue-50 leading-relaxed max-w-2xl">
              {subtitle}
            </p>
          )}
        </div>

        {action && <div className="shrink-0">{action}</div>}
      </div>
    </section>
  )
}

export default PageHeader
