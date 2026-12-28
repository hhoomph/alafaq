interface FlipbookSkeletonProps {
  label?: string
}

export default function FlipbookSkeleton({ label = 'جاري تحميل العدد...' }: FlipbookSkeletonProps) {
  return (
    <div
      className="overflow-hidden rounded-2xl border border-brand-border/70 bg-white shadow-[0_20px_60px_-28px_rgba(0,92,156,0.45)]"
      dir="rtl"
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className="relative border-b border-brand-border/60 px-4 py-4 sm:px-6 sm:py-5">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-[#00A3DA] via-brand-primary to-[#013459]" />
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5">
            <div className="h-5 w-40 animate-pulse rounded-full bg-brand-bg-light" />
            <div className="h-7 w-48 animate-pulse rounded-lg bg-brand-bg-light" />
            <div className="h-4 w-44 animate-pulse rounded bg-brand-bg-light/80" />
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="h-11 w-44 animate-pulse rounded-xl bg-brand-bg-light" />
            <div className="h-11 w-28 animate-pulse rounded-xl bg-brand-bg-light" />
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-[#071624] via-[#0b2237] to-[#081a2b] px-3 py-5 sm:px-6 sm:py-7">
        <div className="mx-auto flex w-full items-center justify-center">
          <div className="aspect-[1/1.414] w-full max-w-[360px] animate-pulse rounded-xl bg-white/95 p-8 shadow-2xl">
            <div className="flex h-full flex-col items-center justify-center gap-4">
              <div className="h-11 w-11 rounded-full border-2 border-brand-primary/25 border-t-brand-primary animate-spin" />
              <span className="text-sm font-semibold text-gray-400">{label}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-[#081a2b] px-4 py-3 sm:px-6">
        <div className="flex gap-2">
          <div className="h-11 w-11 animate-pulse rounded-xl bg-white/10" />
          <div className="h-11 w-11 animate-pulse rounded-xl bg-white/10" />
        </div>
        <div className="h-11 w-32 animate-pulse rounded-xl bg-white/10" />
        <div className="h-11 w-11 animate-pulse rounded-xl bg-white/10" />
      </div>
    </div>
  )
}
