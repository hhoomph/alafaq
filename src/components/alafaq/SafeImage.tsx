'use client'

import { useState } from 'react'
import { ImageOff } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SafeImageProps {
  src: string
  alt: string
  className?: string
}

/**
 * Plain <img> wrapper for content managed in the admin panel, where image URLs
 * can point at arbitrary hosts or local upload endpoints that next/image's
 * optimizer does not know about. Falls back gracefully when loading fails.
 */
export default function SafeImage({ src, alt, className }: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const failed = failedSrc === src

  if (!src || failed) {
    return (
      <div
        className={cn(
          'flex h-full w-full items-center justify-center bg-gray-100 text-gray-400',
          className
        )}
      >
        <ImageOff className="h-8 w-8" aria-hidden="true" />
        <span className="sr-only">{alt}</span>
      </div>
    )
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={cn('h-full w-full object-cover', className)}
      onError={() => setFailedSrc(src)}
    />
  )
}
