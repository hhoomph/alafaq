import Link from "next/link";
import Image from "next/image";
import { ShareIcon } from "./icons";

export interface NewsMemoryItem {
  id: string | number;
  title: string;
  date: string;
  image?: string;
  href?: string;
}

export function NewsMemoryGrid({ items }: { items: NewsMemoryItem[] }) {
  if (!items || items.length === 0) return null;
  return (
    <section className="bg-brand-bg-light py-8" aria-labelledby="news-memory-heading">
      <div className="max-w-7xl mx-auto px-4">
        <h2 id="news-memory-heading" className="text-2xl font-bold text-brand-primary mb-6">ذاكرة الأخبار</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <Link key={item.id} href={item.href || "#"} className="group block bg-white rounded-sm overflow-hidden border border-brand-border">
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image src={item.image || "/images/placeholder.jpg"} alt={item.title} fill className="object-cover grayscale transition-transform duration-300 group-hover:scale-105" sizes="(max-width: 768px) 100vw, 33vw" />
              </div>
              <div className="p-3">
                <span className="inline-block px-2 py-0.5 text-xs text-white rounded-full mb-1 bg-brand-primary">ذاكرة الأخبار</span>
                <h3 className="text-sm font-bold text-gray-900 leading-snug line-clamp-2">{item.title}</h3>
                <p className="text-xs text-gray-500 mt-1">{item.date}</p>
                <div className="mt-2"><ShareIcon size={16} /></div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

