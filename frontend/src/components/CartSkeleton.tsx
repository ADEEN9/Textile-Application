export default function CartSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
  <div key={i} className="p-4 border border-slate-700 rounded-lg flex gap-4 animate-pulse bg-gradient-to-br from-slate-900 to-slate-800">
          <div className="w-20 h-20 bg-slate-700 rounded-lg flex-shrink-0" />
          <div className="flex-1 space-y-3">
            <div className="h-4 bg-slate-700 rounded w-2/3" />
            <div className="h-3 bg-slate-700 rounded w-1/2" />
            <div className="h-3 bg-slate-700 rounded w-1/3" />
          </div>
          <div className="w-20 space-y-2">
            <div className="h-4 bg-slate-700 rounded" />
            <div className="h-8 bg-slate-600 rounded" />
          </div>
        </div>
      ))}
  <div className="p-4 border border-slate-700 rounded-lg space-y-3 animate-pulse bg-gradient-to-br from-slate-900 to-slate-800">
        <div className="h-4 bg-slate-700 rounded w-1/2" />
        <div className="h-4 bg-slate-700 rounded w-1/3" />
        <div className="h-10 bg-slate-600 rounded w-full mt-4" />
      </div>
    </div>
  )
}
