// src/pages/EducationPage.jsx
// Halaman daftar artikel edukasi kesehatan untuk pasien
import { useState, useMemo } from 'react'
import { useEducationList } from '../hooks/useEducation'
import AppShell from '../components/AppShell'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import ArticleCard from '../components/ArticleCard'

function EducationPage() {
  const { articles, loading, error, refreshArticles } = useEducationList()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Semua')

  // Ekstraksi kategori unik secara dinamis dari data artikel
  const categories = useMemo(() => {
    const unique = new Set()
    articles.forEach((a) => {
      if (a.category && a.category.trim()) {
        unique.add(a.category.trim())
      }
    })
    return ['Semua', ...Array.from(unique)]
  }, [articles])

  // Penyaringan artikel berdasarkan kata kunci pencarian dan filter kategori
  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return articles.filter((article) => {
      const matchCategory =
        selectedCategory === 'Semua' || article.category === selectedCategory

      const matchSearch =
        !q ||
        (article.title && article.title.toLowerCase().includes(q)) ||
        (article.category && article.category.toLowerCase().includes(q))

      return matchCategory && matchSearch
    })
  }, [articles, searchQuery, selectedCategory])

  const handleResetFilters = () => {
    setSearchQuery('')
    setSelectedCategory('Semua')
  }

  return (
    <AppShell role="patient">
      <div className="space-y-6">
        <PageHeader
          badge="Materi Kesehatan"
          title="Edukasi Kesehatan"
          subtitle="Panduan mandiri pemantauan dan pengelolaan diabetes melitus. Informasi ini bersifat umum dan bukan pengganti anjuran perawat atau dokter."
        />

        {/* Kolom Pencarian & Filter Kategori */}
        <Card padding="p-4 sm:p-5" className="space-y-4">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-slate-500">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul atau topik materi..."
              className="w-full min-h-[44px] pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-full text-base text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              aria-label="Cari artikel edukasi"
            />
          </div>

          {categories.length > 1 && (
            <div aria-label="Filter Kategori" className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const isActive = selectedCategory === cat
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`min-h-[44px] px-4 py-2 rounded-full text-base font-semibold transition ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-800 border border-slate-300 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                )
              })}
            </div>
          )}
        </Card>

        {/* Status Loading */}
        {loading && (
          <Card className="py-12 text-center space-y-3">
            <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-base font-medium text-slate-700">
              Memuat materi edukasi...
            </p>
          </Card>
        )}

        {/* Status Error Jaringan */}
        {!loading && error && (
          <Card className="bg-rose-50 border-rose-200 text-center space-y-4">
            <p className="text-base font-medium text-rose-900">{error}</p>
            <Button type="button" variant="danger" pill onClick={refreshArticles}>
              Coba Lagi
            </Button>
          </Card>
        )}

        {/* Daftar Artikel atau Keadaan Kosong */}
        {!loading && !error && (
          <section aria-label="Daftar Artikel" className="space-y-4">
            {filteredArticles.length > 0 ? (
              <>
                <p className="text-base font-semibold text-slate-700">
                  Menampilkan {filteredArticles.length} artikel
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredArticles.map((article) => (
                    <ArticleCard key={article.id} article={article} />
                  ))}
                </div>
              </>
            ) : (
              <Card className="p-8 text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h2 className="text-lg font-bold text-slate-900">
                  Artikel Tidak Ditemukan
                </h2>
                <p className="text-base text-slate-700">
                  {searchQuery || selectedCategory !== 'Semua'
                    ? 'Tidak ada artikel yang cocok dengan pencarian atau filter yang dipilih.'
                    : 'Belum ada artikel edukasi yang dipublikasikan.'}
                </p>
                {(searchQuery || selectedCategory !== 'Semua') && (
                  <Button
                    type="button"
                    variant="soft"
                    pill
                    onClick={handleResetFilters}
                  >
                    Reset Pencarian & Filter
                  </Button>
                )}
              </Card>
            )}
          </section>
        )}
      </div>
    </AppShell>
  )
}

export default EducationPage
