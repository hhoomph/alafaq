import Header from "@/components/alafaq/Header";
import Footer from "@/components/alafaq/Footer";
import SafeImage from "@/components/alafaq/SafeImage";
import { ArticleCard } from "@/components/alafaq/ArticleCard";
import { getPremiumArticles, getRecentArticles } from "@/lib/data-adapter";
import Link from "next/link";

export const dynamic = 'force-dynamic'

export default async function MasterClassPage() {
  const [premium, recent] = await Promise.all([getPremiumArticles(8), getRecentArticles(12)]);
  const all = recent.filter((a) => !a.isPremium).slice(0, 6);
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <div className="bg-gradient-to-l from-[#005C9D] to-[#4FCFFF] py-10 text-white">
          <div className="max-w-7xl mx-auto px-4">
            <h1 className="text-3xl font-bold">ماستر كلاس</h1>
            <p className="text-white/80 text-sm mt-1">المحتوى الحصري والمقالات المميزة</p>
          </div>
        </div>
        <section className="max-w-7xl mx-auto px-4 py-8">
          {premium.length > 0 && (
            <div className="mb-10">
              <h2 className="text-xl font-bold mb-4 text-gray-900">محتوى مميز</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {premium.map((article) => (
                  <Link key={article.id} href={`/article/${encodeURIComponent(article.slug)}`} className="bg-white rounded-sm border border-gray-200 p-4 flex gap-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="w-32 h-24 flex-shrink-0 overflow-hidden rounded-sm relative">
                      <SafeImage
                        src={article.featuredImage || "/images/placeholder.jpg"}
                        alt={article.title}
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm leading-snug line-clamp-2">{article.title}</h3>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">{article.summary}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
          <h2 className="text-xl font-bold mb-4 text-gray-900">مقالات حديثة</h2>
          {all.length === 0 ? (
            <p className="text-gray-500">لا توجد مقالات منشورة بعد</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {all.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
