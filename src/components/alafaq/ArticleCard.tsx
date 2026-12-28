import Link from "next/link";
import SafeImage from "@/components/alafaq/SafeImage";
import { Article } from "@/types/alafaq";

export function ArticleCard({ article, variant = "default" }: { article: Article; variant?: "default" | "compact" | "featured" }) {
  const publishedDate = article.publishedAt ? new Date(article.publishedAt) : null
  const publishedLabel =
    publishedDate && !Number.isNaN(publishedDate.getTime())
      ? publishedDate.toLocaleDateString("ar-KW", { day: "numeric", month: "short", timeZone: "UTC" })
      : null
  const publishedIso =
    publishedDate && !Number.isNaN(publishedDate.getTime())
      ? publishedDate.toISOString().slice(0, 10)
      : undefined

  if (variant === "featured") {
    return (
      <Link href={`/article/${article.slug}`} className="group relative block h-full cursor-pointer overflow-hidden rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-white">
        <div className="relative h-full min-h-[200px] overflow-hidden bg-gray-100">
          <SafeImage
            src={article.featuredImage || "/images/placeholder.jpg"}
            alt={article.title}
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute bottom-0 right-0 left-0 p-4">
            <span className="inline-block px-2 py-0.5 text-xs text-white rounded-full mb-1" style={{ background: article.category.gradient }}>
              {article.category.name}
            </span>
            <h3 className="text-white text-sm font-bold leading-tight line-clamp-2">{article.title}</h3>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === "compact") {
    return (
      <Link href={`/article/${article.slug}`} className="group flex cursor-pointer gap-3 rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-white">
        <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
          <SafeImage
            src={article.featuredImage || "/images/placeholder.jpg"}
            alt={article.title}
            className="object-cover"
          />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="line-clamp-3 text-xs font-medium leading-snug text-gray-800 transition-colors group-hover:text-brand-primary">{article.title}</h4>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/article/${article.slug}`} className="group flex h-full flex-col overflow-hidden rounded-xl border border-brand-border/70 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-primary/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-white">
      <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
        <SafeImage
          src={article.featuredImage || "/images/placeholder.jpg"}
          alt={article.title}
          className="object-cover transition-transform duration-500 group-hover:scale-[1.05]"
        />
        <span className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/25 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden="true" />
        {article.isPremium && (
          <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-amber-950 shadow-sm">
            حصرية
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-3.5">
        <span className="mb-1.5 inline-flex w-fit items-center rounded-md px-2 py-0.5 text-[10px] font-bold text-white shadow-sm" style={{ background: article.category.gradient }}>
          {article.category.name}
        </span>
        <h3 className="line-clamp-2 text-sm font-bold leading-snug text-brand-text transition-colors group-hover:text-brand-primary sm:text-[15px]">
          {article.title}
        </h3>
        <p className="mt-1.5 hidden text-xs leading-relaxed text-gray-500 line-clamp-2 sm:block">
          {article.summary}
        </p>
        <div className="mt-auto flex items-center gap-2 pt-2.5 text-[11px] text-gray-400">
          {article.author?.name && (
            <span className="min-w-0 truncate font-medium text-gray-500">{article.author.name}</span>
          )}
          {publishedLabel && (
            <time dateTime={publishedIso} className="shrink-0">
              {publishedLabel}
            </time>
          )}
        </div>
      </div>
    </Link>
  );
}

export function ArticleGrid({ articles, variant }: { articles: Article[]; variant?: "default" | "compact" }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
      {articles.map((article) => (
        <ArticleCard key={article.id} article={article} variant={variant} />
      ))}
    </div>
  );
}




