"use client"

import dynamic from "next/dynamic"
import FlipbookSkeleton from "./FlipbookSkeleton"
import type { FlipbookIssue } from "@/types/flipbook"
import { LanguageProvider } from "@/lib/i18n/language-context"

const FlipbookViewer = dynamic(() => import("./FlipbookViewer"), {
  ssr: false,
  loading: () => <FlipbookSkeleton />,
})

interface FlipbookSectionProps {
  issue?: FlipbookIssue | null
}

export default function FlipbookSection({ issue }: FlipbookSectionProps) {
  // The public magazine is Arabic-only. A pinned LanguageProvider scopes the
  // flipbook away from the admin language preference stored in localStorage
  // ('admin-language'), so Persian admin strings can never leak into the
  // public flipbook UI.
  return (
    <LanguageProvider pinned="ar">
      <FlipbookViewer initialIssue={issue ?? null} />
    </LanguageProvider>
  )
}
