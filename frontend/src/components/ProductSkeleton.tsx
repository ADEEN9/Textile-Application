export default function ProductSkeleton() {
  return (
  <div className="rounded-xl border border-slate-700 overflow-hidden bg-gradient-to-br from-slate-900 to-slate-800 flex flex-col h-full">
      <div className="aspect-[4/3] bg-slate-800 relative animate-pulse" />
      <div className="p-5 flex-1 flex flex-col">
        <div className="h-4 bg-slate-700 rounded w-1/3 mb-3" />
        <div className="h-6 bg-slate-700 rounded w-2/3 mb-2" />
        <div className="h-3 bg-slate-700 rounded w-full mb-6" />
        <div className="mt-auto grid grid-cols-2 gap-3">
          <div className="h-10 bg-slate-600 rounded" />
          <div className="h-10 bg-slate-600 rounded" />
        </div>
      </div>
    </div>
  )
}
