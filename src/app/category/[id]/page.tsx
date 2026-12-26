import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import Header from "@/components/alafaq/Header";
import Footer from "@/components/alafaq/Footer";
import { getCategory, getArticlesByCategory } from '@/lib/data-adapter'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const category = await getCategory(id)

  if (!category) return { title: 'Category Not Found' }

  return {
    title: category.name,
    description: category.description,
  }
}

export default async function CategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const category = await getCategory(id)
  const articles = category ? await getArticlesByCategory(String(category.id)) : []

  if (!category) {
    notFound()
  }

  return (
    <div dir="rtl" className="min-h-screen flex flex-col" style={{ fontFamily: "'AlAfaq Font', 'Cairo', 'Changa', 'IBM-Plex-Sans', sans-serif" }}>
      <Header />
      <main className="flex-1 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">{category.name}</h1>
            {category.description && (
              <p className="mt-2 text-gray-600">{category.description}</p>
            )}
          </div>

          {articles.length === 0 ? (
            <p className="text-center text-gray-500 py-12">لا توجد مقالات في هذا القسم</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((article) => (
                <article key={article.id} className="bg-white rounded-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                  {article.featuredImage && (
                    <div className="relative w-full h-48">
                      <Image
                        src={article.featuredImage}
                        alt={article.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="p-4">
                    <h2 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
                      <Link href={`/article/${article.slug}`} className="hover:text-[#005C9D] transition-colors">
                        {article.title}
                      </Link>
                    </h2>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{article.summary}</p>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span>{article.author.name}</span>
                      <span>•</span>
                      <span>{article.publishedAt ? new Date(article.publishedAt).toLocaleDateString('ar-SA', { timeZone: 'UTC' }) : ''}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}