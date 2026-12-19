// src/components/ui/Card.jsx
// Komponen kartu putih bersudut membulat dengan bayangan lembut

function Card({ children, className = '', padding = 'p-5 sm:p-6' }) {
  return (
    <div
      className={`bg-white rounded-[var(--radius-card)] border border-slate-200/80 shadow-[var(--shadow-card)] ${padding} ${className}`}
    >
      {children}
    </div>
  )
}

export default Card
