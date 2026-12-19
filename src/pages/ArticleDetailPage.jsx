// src/pages/ArticleDetailPage.jsx
// Halaman baca detail artikel edukasi dan pemutaran video
import { useParams } from 'react-router-dom'
import { useEducationDetail } from '../hooks/useEducation'
import AppShell from '../components/AppShell'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Chip from '../components/ui/Chip'
import ArticleContent from '../components/ArticleContent'
import YouTubeEmbed from '../components/YouTubeEmbed'

function formatDate(dateString) {
  if (!dateString) return ''
  try {
    const d = new Date(dateString)
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  } catch {
    return ''
  }
}

function ArticleDetailPage() {
  const { id } = useParams()
  const { article, loading, error, notFound, refetch } = useEducationDetail(id)

  return (
    <AppShell role="patient">
      {/* Kolom baca maksimal ~720px agar nyaman dibaca di desktop */}
      <div className="max-w-[720px] mx-auto space-y-5">
        <div>
          <Button to="/edukasi" variant="secondary" pill>
            ← Daftar Edukasi
          </Button>
        </div>

        {/* Status Loading */}
        {loading && (
          <Card className="py-16 text-center space-y-3">
            <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-base font-medium text-slate-700">
              Memuat artikel...
            </p>
          </Card>
        )}

        {/* Status Error Jaringan / Database */}
        {!loading && error && (
          <Card className="bg-rose-50 border-rose-200 text-center space-y-4">
            <p className="text-base font-medium text-rose-900">{error}</p>
            <Button type="button" variant="danger" pill onClick={refetch}>
              Coba Lagi
            </Button>
          </Card>
        )}

        {/* Status Artikel Tidak Ditemukan / Tidak Published / Format UUID Salah */}
        {!loading && !error && notFound && (
          <Card className="p-8 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <svg
                className="w-7 h-7"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900">
                Artikel tidak ditemukan
              </h1>
              <p className="text-base text-slate-700 mt-1">
                Artikel yang Anda cari tidak tersedia, sudah dihapus, atau belum dipublikasikan.
              </p>
            </div>
            <Button to="/edukasi" variant="primary" pill>
              Kembali ke Halaman Edukasi
            </Button>
          </Card>
        )}

        {/* Konten Artikel Lengkap */}
        {!loading && !error && !notFound && article && (
          <Card padding="p-5 sm:p-8" className="space-y-6">
            <article className="space-y-6">
              {/* Metadata Artikel + Judul Tunggal <h1> */}
              <div className="space-y-3 border-b border-slate-200 pb-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Chip tone="blue">{article.category || 'Edukasi'}</Chip>
                  {article.created_at && (
                    <span className="text-base text-slate-700 font-medium">
                      {formatDate(article.created_at)}
                    </span>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug break-words">
                  {article.title}
                </h1>
              </div>

              {/* Video Edukasi jika tersedia URL video */}
              {article.video_url && (
                <section aria-label="Video Pendukung">
                  <YouTubeEmbed url={article.video_url} />
                </section>
              )}

              {/* Render Isi Artikel dari Markdown secara Aman */}
              <section aria-label="Isi Artikel">
                <ArticleContent content={article.content} />
              </section>

              {/* Catatan Disclaimer Medis Wajib */}
              <footer className="pt-5 border-t border-slate-200">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl text-base text-blue-950 leading-relaxed text-center">
                  Informasi ini bersifat edukasi umum dan tidak menggantikan anjuran perawat atau dokter Anda.
                </div>
              </footer>
            </article>
          </Card>
        )}
      </div>
    </AppShell>
  )
}

export default ArticleDetailPage
