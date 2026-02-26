export default function WishlistSkeleton() {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
      {Array.from({ length: 6 }).map((_, i) => (
  <div key={i} className="rounded-lg border border-slate-700 overflow-hidden space-y-4 p-4 bg-gradient-to-br from-slate-900 to-slate-800">
          <div className="aspect-[4/3] bg-slate-800 rounded-lg" />
          <div className="space-y-3">
            <div className="h-4 bg-slate-700 rounded w-1/2" />
            <div className="h-4 bg-slate-700 rounded w-2/3" />
            <div className="h-3 bg-slate-700 rounded w-1/3" />
          </div>
          <div className="flex gap-2 pt-2">
            <div className="h-10 bg-slate-600 rounded flex-1" />
            <div className="h-10 bg-slate-700 rounded flex-1" />
          </div>
        </div>
      ))}
    </div>
  )
}
