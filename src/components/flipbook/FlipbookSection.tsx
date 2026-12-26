'use client'

import dynamic from 'next/dynamic'

const FlipbookViewer = dynamic(() => import('./FlipbookViewer'), {
  ssr: false,
  loading: () => (
    <div className="flex flex-col items-center justify-center h-96 text-gray-500">
      ...
    </div>
  ),
})

export default function FlipbookSection() {
  return <FlipbookViewer />
}
