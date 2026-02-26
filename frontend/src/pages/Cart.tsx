import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useNavigate, Link } from 'react-router-dom'
import { getImageUrl } from '../lib/imageUrl'
import CartSkeleton from '../components/CartSkeleton'

type Variant = { id: number; label: string; multiplier: number } | null
type Product = {
  id: number
  name: string
  imageUrl: string
  basePricePerMeter: number
  brand: { id: number; name: string; category: 'COTTON' | 'LINEN' }
}
type CartItem = {
  id: number
  productId: number
  variantId: number | null
  meters: number
  product: Product
  variant: Variant
}

export default function Cart() {
  const [items, setItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const nav = useNavigate()

  useEffect(() => {
    if (!user) {
      nav('/login', { replace: true })
      return
    }
    loadCart()
  }, [user, nav])

  const loadCart = async () => {
    try {
      const { data } = await api.get<CartItem[]>('/cart')
      setItems(data)
    } catch (e: any) {
      console.error('Failed to load cart:', e)
    } finally {
      setLoading(false)
    }
  }

  const removeItem = async (id: number) => {
    try {
      await api.delete(`/cart/${id}`)
      setItems(items.filter(i => i.id !== id))
    } catch (e: any) {
      alert('Failed to remove item')
    }
  }

  const updateMeters = async (id: number, meters: number) => {
    if (meters <= 0) return
    try {
      await api.patch(`/cart/${id}`, { meters })
      loadCart()
    } catch (e: any) {
      alert('Failed to update cart item')
    }
  }

  const checkout = async () => {
    if (items.length === 0) return
    try {
      await api.post('/orders')
      alert('Order placed successfully!')
      nav('/orders')
      loadCart()
    } catch (e: any) {
      alert(e?.response?.data?.message || 'Failed to place order')
    }
  }

  const calculateTotal = () => {
    return items.reduce((sum, item) => {
      const mult = item.variant ? Number(item.variant.multiplier) : 1
      return sum + Number(item.product.basePricePerMeter) * Number(item.meters) * mult
    }, 0)
  }

  if (!user) return null
  if (loading) return <CartSkeleton />

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .cart-header { animation: slideInUp 0.6s ease-out; }
        .empty-cart { animation: slideInUp 0.6s ease-out; }
        .cart-items { animation: slideInUp 0.6s ease-out 0.1s backwards; }
        .cart-item { animation: slideInUp 0.6s ease-out backwards; }
        .cart-item:nth-child(1) { animation-delay: 0.2s; }
        .cart-item:nth-child(2) { animation-delay: 0.25s; }
        .cart-item:nth-child(3) { animation-delay: 0.3s; }
        .cart-item:nth-child(4) { animation-delay: 0.35s; }
        .cart-item:nth-child(n+5) { animation-delay: 0.4s; }
        .checkout-section { animation: slideInUp 0.6s ease-out 0.5s backwards; }
      `}</style>

      <h1 className="text-4xl font-bold mb-8 cart-header bg-clip-text text-transparent bg-gradient-to-r from-yellow-300 to-yellow-400" style={{ fontFamily: "'Playfair Display', serif" }}>🛒 Shopping Cart</h1>
      
      {items.length === 0 ? (
        <div className="text-center py-20 empty-cart">
          <div className="text-6xl mb-4">🛍️</div>
          <p className="text-slate-400 mb-6 text-lg">Your cart is empty</p>
          <Link to="/products" className="inline-block bg-gradient-to-r from-yellow-500 to-yellow-600 text-slate-900 px-8 py-3 rounded-lg font-bold hover:shadow-lg hover:shadow-yellow-500/50 hover:scale-105 transition-all duration-300">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-4 mb-8 cart-items">
            {items.map((item) => {
              const mult = item.variant ? Number(item.variant.multiplier) : 1
              const price = Number(item.product.basePricePerMeter) * Number(item.meters) * mult
              return (
                <div key={item.id} className="cart-item bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl border border-yellow-500 p-6 flex gap-6 hover:shadow-lg hover:-translate-y-1 hover:border-yellow-400 transition-all duration-300">
                  <div className="w-24 h-24 bg-slate-700 rounded-lg flex-shrink-0 overflow-hidden" style={{ backgroundImage: `url(${getImageUrl(item.product.imageUrl)})`, backgroundSize: 'cover' }} />
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-lg text-yellow-300" style={{ fontFamily: "'Playfair Display', serif" }}>{item.product.name}</h3>
                        <p className="text-sm text-slate-300 font-medium">{item.product.brand.name}</p>
                        {item.variant && <p className="text-xs text-slate-400 mt-1">{item.variant.label}</p>}
                      </div>
                      <button 
                        onClick={() => removeItem(item.id)} 
                        className="text-yellow-400 hover:text-yellow-300 font-bold hover:scale-110 transition-all duration-200"
                      >
                        ✕ Remove
                      </button>
                    </div>
                    <div className="mt-4 flex items-center gap-6 flex-wrap">
                      <div className="flex items-center gap-3">
                        <label className="text-sm font-semibold text-yellow-300">Meters:</label>
                        <input
                          type="number"
                          min="0.1"
                          step="0.1"
                          value={item.meters}
                          onChange={(e) => updateMeters(item.id, Number(e.target.value))}
                          className="w-24 border-2 border-yellow-500 rounded-lg px-3 py-2 font-semibold focus:border-yellow-400 focus:outline-none transition-colors text-slate-100 bg-slate-700"
                        />
                      </div>
                      <div className="text-2xl font-bold text-yellow-300">₹{price.toFixed(2)}</div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="checkout-section bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl border-2 border-yellow-500 p-8 shadow-lg">
                        <div className="flex justify-between items-center mb-6 pb-6 border-b-2 border-yellow-500">
              <span className="text-2xl font-bold text-yellow-300">Order Total</span>
              <span className="text-4xl font-bold text-yellow-300" style={{ fontFamily: "'Playfair Display', serif" }}>₹{calculateTotal().toFixed(2)}</span>
            </div>
            <button 
              onClick={checkout}
              className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-slate-900 rounded-lg py-4 font-bold text-lg hover:shadow-xl hover:shadow-yellow-500/50 hover:scale-105 active:scale-95 transition-all duration-300"
            >
              Place Order
            </button>
            <p className="text-center text-slate-400 text-sm mt-4">
              Secure checkout powered by our trusted payment system
            </p>
          </div>
        </>
      )}
    </div>
  )
}

