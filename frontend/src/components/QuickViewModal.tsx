import { useState, useMemo } from 'react'
import LazyImage from './LazyImage'

type Product = any

export default function QuickViewModal({ product, open, onClose, onAdd }: { product: Product | null; open: boolean; onClose: () => void; onAdd: (meters?: number) => void }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [variantId, setVariantId] = useState<number | undefined>(undefined)
  const [meters, setMeters] = useState(1)

  const productImages = product && product.images && product.images.length > 0 
    ? product.images.map((img: any) => img.imageUrl)
    : product ? [product.imageUrl] : []

  const selectedVariant = useMemo(() => {
    if (!product || !variantId) return null
    return product.variants?.find((v: any) => v.id === variantId)
  }, [variantId, product])

  const displayPrice = useMemo(() => {
    if (!product) return 0
    const mult = selectedVariant ? Number(selectedVariant.multiplier) : 1
    return Number(product.basePricePerMeter) * meters * mult
  }, [product, selectedVariant, meters])

  if (!open || !product) return null

  const handleAdd = () => {
    onAdd(meters)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div 
        className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grid md:grid-cols-2 gap-6 p-6">
          {/* Image Gallery */}
          <div className="flex flex-col gap-4">
            <div className="aspect-[4/3] rounded-lg overflow-hidden bg-slate-800 relative">
              <LazyImage 
                src={productImages[currentImageIndex] ?? ''} 
                alt={`${product.name} view ${currentImageIndex + 1}`} 
                className="w-full h-full"
              />
              {productImages.length > 1 && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setCurrentImageIndex((prev) => (prev - 1 + productImages.length) % productImages.length)
                    }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold text-lg transition-all"
                  >
                    ‹
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setCurrentImageIndex((prev) => (prev + 1) % productImages.length)
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold text-lg transition-all"
                  >
                    ›
                  </button>
                </>
              )}
            </div>
            {productImages.length > 1 && (
              <div className="flex gap-2">
                {productImages.map((_: any, index: number) => {
                  const isActive = index === currentImageIndex
                  const thumbClass = `w-12 h-12 rounded-lg border-2 transition-all overflow-hidden ${isActive ? 'border-yellow-500' : 'border-slate-700 hover:border-yellow-400'}`
                  return (
                    <button key={index} onClick={() => setCurrentImageIndex(index)} className={thumbClass}>
                      <LazyImage src={productImages[index]} alt={`Thumbnail ${index + 1}`} className="w-full h-full" />
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="flex flex-col gap-4">
              <div>
              <div className="text-sm text-slate-300 mb-2">{product.brand?.name} · {product.category}</div>
              <h3 className="text-2xl font-bold mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>{product.name}</h3>
              <p className="text-slate-300 text-sm mb-4">{product.description}</p>
            </div>

            {/* Meters Input */}
            <div>
              <label className="block text-xs text-slate-300 font-semibold mb-2">Quantity (Meters)</label>
              <input
                type="number"
                min={0.1}
                step={0.1}
                value={meters}
                onChange={(e) => setMeters(Math.max(0.1, Number(e.target.value)))}
                className="w-full border-2 border-slate-600 rounded-lg px-3 py-2 text-sm font-medium focus:border-yellow-400 focus:outline-none transition-colors bg-slate-800 text-slate-100"
              />
            </div>

            {/* Variant Selector */}
            {product.variants && product.variants.length > 0 && (
              <div>
                <label className="block text-xs text-slate-300 font-semibold mb-2">Fabric Variant</label>
                <select
                  value={variantId ?? ''}
                  onChange={(e) => setVariantId(e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full border-2 border-slate-600 rounded-lg px-3 py-2 text-sm font-medium focus:border-yellow-400 focus:outline-none transition-colors bg-slate-800 text-slate-100"
                >
                  <option value="">Default</option>
                  {product.variants.map((v: any) => (
                    <option key={v.id} value={v.id}>{v.label}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Stock Info */}
            <div className="p-3 bg-slate-800 rounded-lg border border-slate-700">
              <div className="text-xs text-yellow-300 font-semibold">📦 Stock Available: {Number(product.stockMeters).toFixed(2)}m</div>
            </div>

            {/* Price */}
            <div className="border-t border-slate-700 pt-4">
              <div className="text-3xl font-black mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
                ₹{displayPrice.toFixed(2)}
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={handleAdd} 
                  className="flex-1 rounded-lg bg-gradient-to-r from-yellow-600 to-yellow-700 text-slate-900 px-6 py-3 font-bold hover:shadow-lg active:scale-95 transition-all duration-200"
                >
                  🛒 Add to Cart
                </button>
                <button 
                  onClick={onClose} 
                  className="flex-1 rounded-lg border-2 border-slate-600 px-6 py-3 font-bold hover:bg-slate-700 transition-all duration-200"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
