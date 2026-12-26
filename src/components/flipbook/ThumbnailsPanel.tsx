'use client'

import Image from 'next/image'
import { FlipbookPage as FlipbookPageType } from '@/types/flipbook'

interface ThumbnailsPanelProps {
  pages: FlipbookPageType[]
  currentPage: number
  onPageClick: (pageNumber: number) => void
}

export default function ThumbnailsPanel({
  pages,
  currentPage,
  onPageClick,
}: ThumbnailsPanelProps) {
  return (
    <div className="flex gap-2 overflow-x-auto px-4 py-2 bg-gray-50 border-t scrollbar-hide">
      {pages.map((page) => (
        <button
          key={page.pageNumber}
          onClick={() => onPageClick(page.pageNumber)}
          className={`w-20 h-28 flex-shrink-0 border-2 rounded overflow-hidden transition-all ${
            page.pageNumber === currentPage
              ? 'border-primary scale-105'
              : 'border-gray-300 hover:border-gray-500'
          }`}
        >
          <Image
            src={page.thumbnailUrl || page.imageUrl}
            alt={`thumb ${page.pageNumber}`}
            fill
            className="object-cover"
            sizes="80px"
          />
          <span className="absolute bottom-1 right-1 bg-black/50 text-white text-[10px] font-bold px-1">
            {page.pageNumber}
          </span>
        </button>
      ))}
    </div>
  )
}
