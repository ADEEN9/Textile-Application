import { useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { calculateShirtMeters, calculatePantMeters, cmToFeetInches } from '../lib/heightCalculator'
import QuickViewModal from '../components/QuickViewModal'
import ProductSkeleton from '../components/ProductSkeleton'
import Canvas3DOnly from '../components/Canvas3DOnly'
import Fabric3DFilter from '../components/Fabric3DFilter'

type Variant = { id: number; label: string; multiplier: number }
type Brand = { id: number; name: string; category: 'COTTON' | 'LINEN' }
type ProductImage = {
  id: number
  imageUrl: string
  displayOrder: number
}
type Product = {
  id: number
  name: string
  description: string
  imageUrl: string
  category: 'COTTON' | 'LINEN'
  productType: 'FABRIC' | 'SHIRT' | 'PANT'
  basePricePerMeter: number
  stockMeters: number
  brand: Brand
  variants: Variant[]
  images?: ProductImage[]
}

export default function Products() {
  const [items, setItems] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'all' | 'shirt' | 'pant'>('all')
  const [selectedFabricCategory, setSelectedFabricCategory] = useState<'COTTON' | 'LINEN' | null>(null)
  const { user } = useAuth()
  const nav = useNavigate()

  useEffect(() => {
    let mounted = true
    api.get<Product[]>('/products')
      .then((res) => { if (mounted) setItems(res.data) })
      .catch((e) => setError(e?.response?.data?.message || 'Failed to load products'))
      .finally(() => setLoading(false))
    return () => { mounted = false }
  }, [])

  const filteredProducts = useMemo(() => {
    let filtered = items
    
    if (activeTab === 'all') {
      filtered = items
    } else if (activeTab === 'shirt' || activeTab === 'pant') {
      filtered = items.filter(p => p.productType === 'FABRIC')
    }

    if (selectedFabricCategory) {
      filtered = filtered.filter(p => p.brand.category === selectedFabricCategory)
    }

    return filtered
  }, [items, activeTab, selectedFabricCategory])

  if (loading) return (
    <div className="products-grid grid sm:grid-cols-2 lg:grid-cols-3 gap-8 p-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="product-grid-item"><ProductSkeleton /></div>
      ))}
    </div>
  )
  if (error) return <div className="text-center py-12"><div className="text-red-600">{error}</div></div>

  return (
    <div className="animate-fade-in">
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideInDown { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }
        .products-header { animation: slideInDown 0.6s ease-out; }
        .tab-container { animation: slideInUp 0.6s ease-out 0.1s backwards; }
        .products-grid { animation: fadeIn 0.6s ease-out 0.2s backwards; }
        .product-grid-item { animation: slideInUp 0.6s ease-out backwards; }
        .product-grid-item:nth-child(1) { animation-delay: 0.3s; }
        .product-grid-item:nth-child(2) { animation-delay: 0.35s; }
        .product-grid-item:nth-child(3) { animation-delay: 0.4s; }
        .product-grid-item:nth-child(4) { animation-delay: 0.45s; }
        .product-grid-item:nth-child(5) { animation-delay: 0.5s; }
        .product-grid-item:nth-child(6) { animation-delay: 0.55s; }
        .product-grid-item:nth-child(n+7) { animation-delay: 0.6s; }
        .empty-state { animation: slideInUp 0.6s ease-out; }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-6 products-header bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-yellow-500" style={{ fontFamily: "'Playfair Display', serif" }}>Shop Our Collection</h1>
        
        <div className="flex gap-4 mb-6 border-b-2 border-yellow-500 tab-container overflow-x-auto">
        <button
          onClick={() => setActiveTab('all')}
          className={`pb-3 px-4 font-bold text-lg transition-all duration-300 ${activeTab === 'all' ? 'border-b-4 border-yellow-400 text-yellow-300' : 'text-slate-300 hover:text-yellow-300'}`}
        >
          All Products
        </button>
        <button
          onClick={() => setActiveTab('shirt')}
          className={`pb-3 px-4 font-bold text-lg transition-all duration-300 ${activeTab === 'shirt' ? 'border-b-4 border-yellow-400 text-yellow-300' : 'text-slate-300 hover:text-yellow-300'}`}
        >
          Shirts
        </button>
        <button
          onClick={() => setActiveTab('pant')}
          className={`pb-3 px-4 font-bold text-lg transition-all duration-300 ${activeTab === 'pant' ? 'border-b-4 border-yellow-400 text-yellow-300' : 'text-slate-300 hover:text-yellow-300'}`}
        >
          Pants
        </button>
      </div>

      {/* 3D Fabric Filter */}
      <div className="mb-8 p-6 bg-gradient-to-r from-slate-800 to-slate-700 rounded-lg border border-yellow-500">
        <h3 className="text-lg font-bold mb-4 text-yellow-300">Filter by Fabric Type</h3>
        <div className="grid grid-cols-2 gap-4">
          <Fabric3DFilter
            fabricType="COTTON"
            isSelected={selectedFabricCategory === 'COTTON'}
            onClick={() => setSelectedFabricCategory(selectedFabricCategory === 'COTTON' ? null : 'COTTON')}
          />
          <Fabric3DFilter
            fabricType="LINEN"
            isSelected={selectedFabricCategory === 'LINEN'}
            onClick={() => setSelectedFabricCategory(selectedFabricCategory === 'LINEN' ? null : 'LINEN')}
          />
        </div>
        {selectedFabricCategory && (
          <button
            onClick={() => setSelectedFabricCategory(null)}
            className="mt-3 text-sm text-yellow-300 hover:text-yellow-200 underline"
          >
            Clear Fabric Filter
          </button>
        )}
      </div>

      {filteredProducts.length === 0 ? (
        <div className="text-center py-16 empty-state">
          <div className="text-6xl mb-4">🔍</div>
            <p className="text-slate-400 text-lg">No products found in this category</p>
            <p className="text-slate-400 mt-2">Try browsing another category or check back soon!</p>
        </div>
      ) : (
        <div className="products-grid grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((p) => (
            <div key={p.id} className="product-grid-item">
              <ProductCard 
                product={p} 
                onRequireAuth={() => nav('/login')} 
                isAuthed={!!user}
                forcedClothingType={activeTab === 'shirt' ? 'shirt' : activeTab === 'pant' ? 'pant' : null}
              />
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  )
}

function ProductCard({ 
  product, 
  onRequireAuth, 
  isAuthed, 
  forcedClothingType 
}: { 
  product: Product; 
  onRequireAuth: () => void; 
  isAuthed: boolean;
  forcedClothingType?: 'shirt' | 'pant' | null;
}) {
  const [meters, setMeters] = useState(1)
  const [variantId, setVariantId] = useState<number | undefined>(undefined)
  const [quickOpen, setQuickOpen] = useState(false)
  const [heightCm, setHeightCm] = useState(170)
  const [heightUnit, setHeightUnit] = useState<'cm' | 'ft'>('cm')
  const [heightFeet, setHeightFeet] = useState(5)
  const [heightInches, setHeightInches] = useState(7)
  
  // Use forced clothing type from tab
  const effectiveClothingType = forcedClothingType
  
  const selectedVariant = useMemo(() => product.variants.find(v => v.id === variantId), [variantId, product])
  
  // Determine if we should show height calculator
  // For FABRIC products: show if forced clothing type (from tab) or selected clothing type
  // For SHIRT/PANT products: always show
  const showHeightCalculator = product.productType === 'SHIRT' || 
                                product.productType === 'PANT' || 
                                (product.productType === 'FABRIC' && effectiveClothingType !== null)
  
  // Get clothing type: product type, forced type from tab, or selected type for fabrics
  const clothingType = product.productType === 'SHIRT' ? 'SHIRT' : 
                       product.productType === 'PANT' ? 'PANT' :
                       effectiveClothingType === 'shirt' ? 'SHIRT' :
                       effectiveClothingType === 'pant' ? 'PANT' : null
  
  // Calculate meters based on height for shirts and pants
  const calculatedMeters = useMemo(() => {
    if (!clothingType) return meters
    
    let actualHeightCm = heightCm
    if (heightUnit === 'ft') {
      actualHeightCm = (heightFeet * 12 + heightInches) * 2.54
    }
    
    if (clothingType === 'SHIRT') {
      return calculateShirtMeters(actualHeightCm)
    } else if (clothingType === 'PANT') {
      return calculatePantMeters(actualHeightCm)
    }
    return meters
  }, [clothingType, heightCm, heightUnit, heightFeet, heightInches, meters])
  
  useEffect(() => {
    if (showHeightCalculator && calculatedMeters > 0) {
      setMeters(calculatedMeters)
    }
  }, [calculatedMeters, showHeightCalculator])
  
  const price = useMemo(() => {
    const mult = selectedVariant ? Number(selectedVariant.multiplier) : 1
    const finalMeters = showHeightCalculator && calculatedMeters > 0 ? calculatedMeters : meters
    return Number(product.basePricePerMeter) * Number(finalMeters) * mult
  }, [product.basePricePerMeter, meters, calculatedMeters, selectedVariant, showHeightCalculator])

  const addTo = async (type: 'cart' | 'wishlist') => {
    if (!isAuthed) return onRequireAuth()
    
    // For fabric products in "All Products" view, require clothing type selection
    if (product.productType === 'FABRIC' && !forcedClothingType && effectiveClothingType === null) {
      alert('Please select a clothing type: Use the "Shirts" or "Pants" tab above to choose what you want to make.')
      return
    }
    
    try {
      const finalMeters = showHeightCalculator && calculatedMeters > 0 ? calculatedMeters : meters
      const payload: any = { productId: product.id, meters: finalMeters }
      if (variantId) payload.variantId = variantId
      if (type === 'cart') await api.post('/cart', payload)
      else await api.post('/wishlist', { productId: product.id, variantId })
      alert(type === 'cart' ? 'Added to cart!' : 'Added to wishlist!')
    } catch (e: any) {
      alert(e?.response?.data?.message || 'Failed to add item')
    }
  }

  return (
    <>
  <div className="rounded-xl border border-yellow-500 overflow-hidden bg-gradient-to-br from-slate-800 to-slate-700 flex flex-col h-full hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 ease-out group hover:border-yellow-400">
      <style>{`
        .image-container {
          position: relative;
          overflow: hidden;
        }
        .product-image-wrapper img {
          transition: transform 0.5s cubic-bezier(0.23, 1, 0.32, 1);
        }
        .image-container:hover .product-image-wrapper img {
          transform: scale(1.12) rotate(1deg);
        }
        .image-nav-btn {
          opacity: 0;
          transition: opacity 0.3s ease-out;
        }
        .image-container:hover .image-nav-btn {
          opacity: 1;
        }
        .indicator-dot {
          transition: all 0.3s ease-out;
        }
        .indicator-dot.active {
          transform: scale(1.3);
        }
        .product-price {
          font-family: 'Playfair Display', serif;
          font-size: 1.75rem;
          animation: slideInUp 0.6s ease-out 0.2s backwards;
          color: #fcd34d;
        }
        .btn-add {
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .btn-add:hover {
          transform: translateY(-3px);
        }
        .btn-add:active {
          transform: translateY(0);
        }
      `}</style>

      <div className="aspect-[4/3] bg-gradient-to-br from-slate-700 to-slate-800 relative group/img overflow-hidden cursor-pointer" onClick={() => setQuickOpen(true)}>
        <Canvas3DOnly />
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="text-xs uppercase tracking-widest font-bold text-yellow-300">{product.brand.name} · {product.category}</div>
        <h3 className="mt-3 text-xl font-bold text-yellow-300" style={{ fontFamily: "'Playfair Display', serif" }}>{product.name}</h3>
        <p className="text-sm text-slate-300 mt-2 line-clamp-2 flex-shrink-0">{product.description}</p>

        {product.productType === 'FABRIC' && forcedClothingType && (
          <div className="mt-3 p-3 bg-slate-700 rounded-lg border-2 border-yellow-500 animate-slide-in-up">
            <div className="text-xs font-bold text-yellow-300">
              👕 Making: <strong>{forcedClothingType === 'shirt' ? 'Shirt' : 'Pant'}</strong>
            </div>
            <div className="text-xs text-slate-300 mt-1">Enter height to calculate required fabric</div>
          </div>
        )}

        {showHeightCalculator && clothingType ? (
          <div className="mt-3 space-y-3 p-4 bg-gradient-to-br from-slate-700 to-slate-800 rounded-lg border border-yellow-500">
            <div className="text-xs font-bold text-yellow-300">
              📏 Height Calculator {product.productType === 'FABRIC' && effectiveClothingType && `- ${effectiveClothingType === 'shirt' ? 'Shirt' : 'Pant'}`}
            </div>
            <div className="flex gap-2 items-center">
              <button
                onClick={() => setHeightUnit('cm')}
                  className={`px-3 py-1 text-xs font-bold rounded transition-all ${heightUnit === 'cm' ? 'bg-yellow-500 text-slate-900 shadow-md' : 'bg-slate-700 border-2 border-yellow-500 text-yellow-300 hover:border-yellow-400'}`}
              >
                CM
              </button>
              <button
                onClick={() => setHeightUnit('ft')}
                  className={`px-3 py-1 text-xs font-bold rounded transition-all ${heightUnit === 'ft' ? 'bg-yellow-500 text-slate-900 shadow-md' : 'bg-slate-700 border-2 border-yellow-500 text-yellow-300 hover:border-yellow-400'}`}
              >
                FT
              </button>
            </div>
            {heightUnit === 'cm' ? (
              <div>
                <label className="block text-xs text-yellow-300 font-semibold mb-2">Height (cm)</label>
                <input
                  type="number"
                  min={100}
                  max={250}
                  value={heightCm}
                  onChange={(e) => setHeightCm(Math.max(100, Math.min(250, Number(e.target.value))))}
                  className="w-full border-2 border-yellow-500 rounded-lg px-3 py-2 text-sm font-medium focus:border-yellow-400 focus:outline-none transition-colors bg-slate-700 text-slate-100"
                />
                <div className="text-xs text-slate-300 mt-1 font-medium">
                  ≈ {cmToFeetInches(heightCm).feet}'{cmToFeetInches(heightCm).inches}"
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-yellow-300 font-semibold mb-1">Feet</label>
                  <input
                    type="number"
                    min={3}
                    max={8}
                    value={heightFeet}
                    onChange={(e) => setHeightFeet(Math.max(3, Math.min(8, Number(e.target.value))))}
                    className="w-full border-2 border-yellow-500 rounded-lg px-2 py-1 text-sm font-medium focus:border-yellow-400 focus:outline-none transition-colors bg-slate-700 text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-yellow-300 font-semibold mb-1">Inches</label>
                  <input
                    type="number"
                    min={0}
                    max={11}
                    value={heightInches}
                    onChange={(e) => setHeightInches(Math.max(0, Math.min(11, Number(e.target.value))))}
                    className="w-full border-2 border-yellow-500 rounded-lg px-2 py-1 text-sm font-medium focus:border-yellow-400 focus:outline-none transition-colors bg-slate-700 text-slate-100"
                  />
                </div>
                <div className="col-span-2 text-xs text-slate-300 font-medium">
                  ≈ {Math.round((heightFeet * 12 + heightInches) * 2.54)} cm
                </div>
              </div>
            )}
            <div className="pt-3 border-t border-yellow-500">
              <div className="flex justify-between items-center">
                <span className="text-xs text-yellow-300 font-semibold">Required Meters:</span>
                <span className="text-lg font-bold text-yellow-300">{calculatedMeters}m</span>
              </div>
            </div>
            {product.variants.length > 0 && (
              <div className="pt-3 border-t border-yellow-500">
                <label className="block text-xs text-yellow-300 font-semibold mb-2">Fabric Variant</label>
                <select value={variantId ?? ''} onChange={(e) => setVariantId(e.target.value ? Number(e.target.value) : undefined)} className="w-full border-2 border-yellow-500 rounded-lg px-3 py-2 text-sm font-medium focus:border-yellow-400 focus:outline-none transition-colors text-slate-100 bg-slate-700">
                  <option value="">Default</option>
                  {product.variants.map(v => (
                    <option key={v.id} value={v.id}>{v.label}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-3 space-y-3">
            <div className="grid grid-cols-2 gap-2 items-end">
              <div>
                <label className="block text-xs text-yellow-300 font-semibold mb-2">Meters</label>
                <input type="number" min={0.1} step={0.1} value={meters} onChange={(e) => setMeters(Math.max(0.1, Number(e.target.value)))} className="w-full border-2 border-yellow-500 rounded-lg px-3 py-2 text-sm font-medium focus:border-yellow-400 focus:outline-none transition-colors text-slate-100 bg-slate-800" />
              </div>
              <div>
                <label className="block text-xs text-yellow-300 font-semibold mb-2">Variant</label>
                <select value={variantId ?? ''} onChange={(e) => setVariantId(e.target.value ? Number(e.target.value) : undefined)} className="w-full border-2 border-yellow-500 rounded-lg px-3 py-2 text-sm font-medium focus:border-yellow-400 focus:outline-none transition-colors text-slate-100 bg-slate-800">
                  <option value="">Default</option>
                  {product.variants.map(v => (
                    <option key={v.id} value={v.id}>{v.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

  <div className="mt-4 product-price text-yellow-300">₹{price.toFixed(2)}</div>
  <div className="mt-1 text-xs text-slate-300 font-medium">📦 Stock: {Number(product.stockMeters).toFixed(2)}m</div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button 
            onClick={() => addTo('cart')} 
            className="btn-add rounded-lg bg-gradient-to-r from-yellow-500 to-yellow-600 text-slate-900 px-3 py-3 text-sm font-bold hover:shadow-lg hover:shadow-yellow-500/30 active:scale-95 transition-all duration-200"
          >
            🛒 Add to Cart
          </button>
          <button 
            onClick={() => addTo('wishlist')} 
            className="btn-add rounded-lg border-2 border-yellow-400 px-3 py-3 text-sm font-bold text-yellow-300 hover:bg-slate-700 hover:border-yellow-500 active:scale-95 transition-all duration-200"
          >
            ❤️ Wishlist
          </button>
        </div>
      </div>
    </div>
    <QuickViewModal
      product={product}
      open={quickOpen}
      onClose={() => setQuickOpen(false)}
      onAdd={async (m?: number) => { if (m) setMeters(m); await addTo('cart'); setQuickOpen(false) }}
    />
    </>
  )}





