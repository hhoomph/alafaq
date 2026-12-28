"use client"

import dynamic from "next/dynamic"
import type { FlipbookIssue } from "@/types/flipbook"

const FlipbookViewer = dynamic(() => import("./FlipbookViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex flex-col items-center justify-center h-96 text-gray-500">
      ...
    </div>
  ),
})

interface FlipbookSectionProps {
  issue?: FlipbookIssue | null
}

export default function FlipbookSection({ issue }: FlipbookSectionProps) {
  return <FlipbookViewer initialIssue={issue ?? null} />
}
