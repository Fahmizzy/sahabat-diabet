// src/components/ArticleCard.jsx
// Kartu pratinjau artikel edukasi untuk daftar edukasi
import { Link } from 'react-router-dom'
import Chip from './ui/Chip'

/**
 * Membersihkan sintaks Markdown untuk menghasilkan teks cuplikan murni
 */
function stripMarkdown(text, maxLength = 120) {
  if (!text || typeof text !== 'string') {
    return ''
  }

  const plain = text
    .replace(/^#+\s+/gm, '') // Hapus heading #
    .replace(/!\[.*?\]\(.*?\)/g, '') // Hapus gambar
    .replace(/\[(.*?)\]\(.*?\)/g, '$1') // Ambil teks tautan saja
    .replace(/(\*\*|__)(.*?)\1/g, '$2') // Hapus tebal
    .replace(/(\*|_)(.*?)\1/g, '$2') // Hapus miring
    .replace(/^>\s+/gm, '') // Hapus blockquote
    .replace(/`{1,3}.*?`{1,3}/g, '') // Hapus kode
    .replace(/^\s*[-*+]\s+/gm, '') // Hapus bullet list
    .replace(/^\s*\d+\.\s+/gm, '') // Hapus numbered list
    .replace(/\s+/g, ' ') // Gabung spasi berlebih
    .trim()

  if (plain.length <= maxLength) {
    return plain
  }
  return plain.slice(0, maxLength).trim() + '...'
}

/**
 * Format tanggal ke Bahasa Indonesia
 */
function formatDate(dateString) {
  if (!dateString) return ''
  try {
    const d = new Date(dateString)
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return ''
  }
}

function ArticleCard({ article }) {
  const { id, title, category, content, video_url, created_at } = article
  const snippet = stripMarkdown(content)
  const formattedDate = formatDate(created_at)

  return (
    <Link
      to={`/edukasi/${id}`}
      className="flex flex-col justify-between bg-white p-5 sm:p-6 rounded-[var(--radius-card)] border border-slate-200/80 shadow-[var(--shadow-card)] hover:shadow-md hover:border-blue-300 transition duration-150 group min-h-[44px]"
      aria-label={`Buka artikel: ${title}`}
    >
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-3">
          {/* Badge Kategori */}
          <Chip tone="blue" className="py-0.5 px-3">
            {category || 'Edukasi'}
          </Chip>

          {/* Badge Video bila tersedia video_url */}
          {video_url && (
            <Chip tone="rose" className="py-0.5 px-3">
              <svg
                className="w-4 h-4 shrink-0"
                fill="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M10 16.5l6-4.5-6-4.5v9zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
              </svg>
              <span>Video</span>
            </Chip>
          )}
        </div>

        {/* Judul Artikel */}
        <h2 className="text-xl font-bold text-slate-900 group-hover:text-blue-700 transition line-clamp-2 mb-2">
          {title}
        </h2>

        {/* Cuplikan Teks Bersih */}
        <p className="text-base text-slate-700 leading-relaxed line-clamp-3">
          {snippet}
        </p>
      </div>

      {/* Footer Tanggal & Tombol Aksi Visual */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 text-base font-semibold text-blue-700 group-hover:text-blue-800">
          <span>Baca selengkapnya</span>
          <svg
            className="w-4 h-4 group-hover:translate-x-1 transition-transform"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M9 5l7 7-7 7" />
          </svg>
        </span>

        {formattedDate && (
          <span className="text-base text-slate-600 font-medium">
            {formattedDate}
          </span>
        )}
      </div>
    </Link>
  )
}

export default ArticleCard
