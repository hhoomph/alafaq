export default function FlipbookSkeleton({ label = 'جاري تحميل العدد...', overlay = false }: {
  label?: string
  overlay?: boolean
}) {
  return (
    <div
      role="status"
      dir="rtl"
      className={`flex flex-col items-center justify-center gap-4 overflow-hidden bg-linear-to-b from-slate-50 to-slate-200 text-brand-primary ${
        overlay ? 'absolute inset-0 z-20' : 'mx-auto h-[min(90dvh,960px)] min-h-80 w-full max-w-6xl rounded-xl'
      }`}
    >
      <div aria-hidden="true" className="relative h-24 max-h-[45%] w-18 -rotate-3 rounded-sm border border-slate-200 bg-white shadow-lg ring-4 ring-white/60">
        <div className="absolute inset-x-2 top-[12%] h-[12%] rounded-xs bg-brand-primary" />
        <div className="absolute inset-x-2 top-[31%] h-[32%] bg-sky-100" />
        <div className="absolute inset-x-2 bottom-[14%] h-[14%] border-y-4 border-slate-200" />
        <div className="absolute end-0 top-0 size-5 bg-linear-to-tr from-white from-50% to-sky-300 to-50% shadow-sm" />
      </div>
      <span className="text-sm font-semibold">{label}</span>
      <div aria-hidden="true" className="h-1 w-32 rounded-full bg-sky-200">
        <div className="h-full rounded-full bg-brand-primary motion-safe:animate-pulse" />
      </div>
    </div>
  )
}
