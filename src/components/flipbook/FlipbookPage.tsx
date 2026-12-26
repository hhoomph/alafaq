'use client'

import Image from 'next/image'
import { FlipbookPage as FlipbookPageType } from '@/types/flipbook'

interface FlipbookPageProps {
  page: FlipbookPageType
  width: number
  height: number
}

export default function FlipbookPage({ page, width, height }: FlipbookPageProps) {
  return (
    <div
      className="relative w-full h-full overflow-hidden bg-white"
      style={{ width, height }}
    >
      <Image
        src={page.imageUrl}
        alt={`صفحه ${page.pageNumber}`}
        fill
        sizes="(max-width: 768px) 100vw, 50vw"
        className="object-contain"
      />
      <div className="absolute bottom-2 right-2 bg-black/30 text-white text-xs font-bold px-2 py-1 rounded">
        {page.pageNumber}
      </div>
    </div>
  )
}
