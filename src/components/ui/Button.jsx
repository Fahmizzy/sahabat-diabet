// src/components/ui/Button.jsx
// Komponen tombol bersama dengan target sentuh minimal 44px dan teks minimal 16px
import { Link } from 'react-router-dom'

const VARIANTS = {
  primary:
    'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white shadow-sm border border-transparent',
  secondary:
    'bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-800 border border-slate-300',
  soft:
    'bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200',
  danger:
    'bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white shadow-sm border border-transparent',
  ghost:
    'bg-transparent hover:bg-slate-100 text-slate-700 border border-transparent',
}

function Button({
  children,
  to,
  href,
  variant = 'primary',
  pill = false,
  fullWidth = false,
  className = '',
  type = 'button',
  ...props
}) {
  const radiusClass = pill ? 'rounded-full' : 'rounded-[var(--radius-btn)]'
  const widthClass = fullWidth ? 'w-full' : ''
  const variantClass = VARIANTS[variant] || VARIANTS.primary

  const baseClass = `inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-base font-semibold transition duration-150 disabled:opacity-60 disabled:cursor-not-allowed ${radiusClass} ${widthClass} ${variantClass} ${className}`

  if (to) {
    return (
      <Link to={to} className={baseClass} {...props}>
        {children}
      </Link>
    )
  }

  if (href) {
    return (
      <a href={href} className={baseClass} {...props}>
        {children}
      </a>
    )
  }

  return (
    <button type={type} className={baseClass} {...props}>
      {children}
    </button>
  )
}

export default Button
