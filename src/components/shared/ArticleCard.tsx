import Link from 'next/link'
import Image from 'next/image'
import { Calendar, Eye } from 'lucide-react'
import { Article } from '@/types/alafaq'

interface ArticleCardProps {
  article: Article
  variant?: 'default' | 'featured' | 'compact'
}

export function ArticleCard({ article, variant = 'default' }: ArticleCardProps) {
  const formatDate = (date: Date | string) => {
    const d = new Date(date)
    return d.toLocaleDateString('ar-KW', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    })
  }

  if (variant === 'featured') {
    return (
      <article className="group bg-white rounded-sm overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 border border-gray-200">
        <Link href={`/article/${article.slug}`} className="block">
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-gray-200">
            <Image
              src={article.featuredImage || '/images/alafaq/placeholder.jpg'}
              alt={article.title}
              loading="eager"
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          <div className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <span
                className="text-xs font-semibold px-2 py-0.5 rounded-sm"
                style={{
                  backgroundColor: article.category.color,
                  color: '#ffffff',
                }}
              >
                {article.category.name}
              </span>
            </div>
            <h3 className="text-base font-bold text-alafaq-dark mb-1 line-clamp-2 group-hover:text-alafaq-blue transition-colors leading-snug">
              {article.title}
            </h3>
            {article.excerpt && (
              <p className="text-gray-600 text-sm mb-2 line-clamp-2 leading-relaxed">{article.excerpt}</p>
            )}
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <Calendar size={12} className="text-alafaq-blue" />
                {formatDate(article.publishedAt || article.createdAt)}
              </span>
              <span className="flex items-center gap-1">
                <Eye size={12} className="text-alafaq-blue" />
                {article.views}
              </span>
              <span>{article.author.name}</span>
            </div>
          </div>
        </Link>
      </article>
    )
  }

  if (variant === 'compact') {
    return (
      <article className="group flex gap-3 py-2 border-b border-gray-100 last:border-0">
        <Link href={`/article/${article.slug}`} className="block flex-shrink-0">
          <div className="relative w-20 h-16 overflow-hidden rounded-sm bg-gray-200">
            <Image
              src={article.featuredImage || '/images/alafaq/placeholder.jpg'}
              alt={article.title}
              loading="eager"
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="80px"
            />
          </div>
        </Link>
        <div className="flex-1 min-w-0">
          <span className="text-[10px] font-semibold text-alafaq-blue">{article.category.name}</span>
          <Link href={`/article/${article.slug}`}>
            <h4 className="text-xs font-semibold text-alafaq-dark line-clamp-2 group-hover:text-alafaq-blue transition-colors leading-snug">
              {article.title}
            </h4>
          </Link>
          <p className="text-[10px] text-gray-400 mt-0.5">
            {formatDate(article.publishedAt || article.createdAt)}
          </p>
        </div>
      </article>
    )
  }

  return (
    <article className="group bg-white rounded-sm overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 border border-gray-200">
      <Link href={`/article/${article.slug}`} className="block">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-200">
          <Image
            src={article.featuredImage || '/images/alafaq/placeholder.jpg'}
            alt={article.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        </div>
        <div className="p-3">
          <div className="flex items-center gap-2 mb-1.5">
            <span
              className="text-[10px] font-semibold px-1.5 py-0.5 rounded-sm"
              style={{
                backgroundColor: article.category.color,
                color: '#ffffff',
              }}
            >
              {article.category.name}
            </span>
          </div>
          <h3 className="text-sm font-bold text-alafaq-dark mb-1 line-clamp-2 group-hover:text-alafaq-blue transition-colors leading-snug">
            {article.title}
          </h3>
          <div className="flex items-center gap-2 text-[10px] text-gray-500">
            <span className="flex items-center gap-1">
              <Calendar size={10} className="text-alafaq-blue" />
              {formatDate(article.publishedAt || article.createdAt)}
            </span>
            <span className="flex items-center gap-1">
              <Eye size={10} className="text-alafaq-blue" />
              {article.views}
            </span>
          </div>
        </div>
      </Link>
    </article>
  )
}
