import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useNavigate, Link } from 'react-router-dom'
import { getImageUrl } from '../lib/imageUrl'
import WishlistSkeleton from '../components/WishlistSkeleton'

type Variant = { id: number; label: string; multiplier: number } | null
type Product = {
  id: number
  name: string
  imageUrl: string
  basePricePerMeter: number
  brand: { id: number; name: string; category: 'COTTON' | 'LINEN' }
}
type WishlistItem = {
  id: number
  productId: number
  variantId: number | null
  product: Product
  variant: Variant
}

export default function Wishlist() {
  const [items, setItems] = useState<WishlistItem[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const nav = useNavigate()

  useEffect(() => {
    if (!user) {
      nav('/login', { replace: true })
      return
    }
    loadWishlist()
  }, [user, nav])

  const loadWishlist = async () => {
    try {
      const { data } = await api.get<WishlistItem[]>('/wishlist')
      setItems(data)
    } catch (e: any) {
      console.error('Failed to load wishlist:', e)
    } finally {
      setLoading(false)
    }
  }

  const removeItem = async (id: number) => {
    try {
      await api.delete(`/wishlist/${id}`)
      setItems(items.filter(i => i.id !== id))
    } catch (e: any) {
      alert('Failed to remove item')
    }
  }

  const addToCart = async (productId: number, variantId: number | null, meters = 1) => {
    try {
      await api.post('/cart', { productId, variantId, meters })
      alert('Added to cart!')
    } catch (e: any) {
      alert('Failed to add to cart')
    }
  }

  if (!user) return null
  if (loading) return <WishlistSkeleton />

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .wishlist-header { animation: slideInUp 0.6s ease-out; }
        .empty-wishlist { animation: slideInUp 0.6s ease-out; }
        .wishlist-items { animation: slideInUp 0.6s ease-out 0.1s backwards; }
        .wishlist-item { animation: slideInUp 0.6s ease-out backwards; }
        .wishlist-item:nth-child(1) { animation-delay: 0.2s; }
        .wishlist-item:nth-child(2) { animation-delay: 0.25s; }
        .wishlist-item:nth-child(3) { animation-delay: 0.3s; }
        .wishlist-item:nth-child(4) { animation-delay: 0.35s; }
        .wishlist-item:nth-child(5) { animation-delay: 0.4s; }
        .wishlist-item:nth-child(6) { animation-delay: 0.45s; }
        .wishlist-item:nth-child(n+7) { animation-delay: 0.5s; }
      `}</style>

  <h1 className="text-4xl font-bold mb-8 wishlist-header bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-yellow-500" style={{ fontFamily: "'Playfair Display', serif" }}>❤️ My Wishlist</h1>

      {items.length === 0 ? (
        <div className="text-center py-20 empty-wishlist">
          <div className="text-6xl mb-4">💭</div>
          <p className="text-slate-300 mb-6 text-lg">Your wishlist is empty</p>
          <Link to="/products" className="inline-block bg-gradient-to-r from-yellow-500 to-yellow-600 text-slate-900 px-8 py-3 rounded-lg font-bold hover:shadow-lg hover:shadow-yellow-500/30 hover:scale-105 transition-all duration-300">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="wishlist-items grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {items.map((item) => (
            <div key={item.id} className="wishlist-item bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl border border-slate-700 overflow-hidden hover:shadow-xl hover:border-yellow-500 hover:-translate-y-2 transition-all duration-300">
              <div className="aspect-[4/3] bg-slate-800 overflow-hidden" style={{ backgroundImage: `url(${getImageUrl(item.product.imageUrl)})`, backgroundSize: 'cover' }} />
              <div className="p-6">
                <div className="text-xs uppercase tracking-widest font-bold text-yellow-300">{item.product.brand.name}</div>
                <h3 className="mt-2 font-bold text-lg text-yellow-100" style={{ fontFamily: "'Playfair Display', serif" }}>{item.product.name}</h3>
                {item.variant && <p className="text-sm text-slate-300 mt-2 font-medium">{item.variant.label}</p>}
                <div className="mt-4 pt-4 border-t border-slate-700">
                  <p className="text-sm font-bold text-yellow-300 mb-3">₹{Number(item.product.basePricePerMeter).toFixed(2)}/m</p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => addToCart(item.productId, item.variantId)}
                      className="flex-1 bg-gradient-to-r from-yellow-500 to-yellow-600 text-slate-900 rounded-lg py-2.5 text-sm font-bold hover:shadow-lg hover:shadow-yellow-500/30 active:scale-95 transition-all duration-200"
                    >
                      🛒 Add to Cart
                    </button>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="px-4 py-2.5 border-2 border-yellow-400 text-yellow-300 rounded-lg text-sm font-bold hover:bg-slate-700 active:scale-95 transition-all duration-200"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

