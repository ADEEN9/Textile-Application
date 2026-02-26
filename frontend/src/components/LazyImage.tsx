import { useState } from 'react'
import { getImageUrl } from '../lib/imageUrl'

export default function LazyImage({ src, alt, className }: { src: string; alt?: string; className?: string }) {
  const [loaded, setLoaded] = useState(false)

  return (
    <div className={`w-full h-full bg-slate-800 relative overflow-hidden ${className ?? ''}`}>
      {!loaded && (
        <div className="absolute inset-0 bg-gradient-to-r from-slate-700 via-slate-800 to-slate-700 animate-pulse" />
      )}
      <img
        src={getImageUrl(src)}
        alt={alt || ''}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        className={`w-full h-full object-cover transition-transform duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  )
}
