import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useNavigate, Link } from 'react-router-dom'

type OrderItem = {
  id: number
  meters: number
  unitPrice: number
  lineTotal: number
  product: { id: number; name: string; brand: { name: string } }
  variant: { label: string } | null
}

type Order = {
  id: number
  totalAmount: number
  status: string
  createdAt: string
  items: OrderItem[]
}

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const nav = useNavigate()

  useEffect(() => {
    if (!user) {
      nav('/login', { replace: true })
      return
    }
    loadOrders()
  }, [user, nav])

  const loadOrders = async () => {
    try {
      const { data } = await api.get<Order[]>('/orders')
      setOrders(data)
    } catch (e: any) {
      console.error('Failed to load orders:', e)
    } finally {
      setLoading(false)
    }
  }

  if (!user) return null
  if (loading) return <div className="text-center py-12">Loading orders…</div>

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .orders-header { animation: slideInUp 0.6s ease-out; }
        .empty-orders { animation: slideInUp 0.6s ease-out; }
        .orders-list { animation: slideInUp 0.6s ease-out 0.1s backwards; }
        .order-card { animation: slideInUp 0.6s ease-out backwards; }
        .order-card:nth-child(1) { animation-delay: 0.2s; }
        .order-card:nth-child(2) { animation-delay: 0.25s; }
        .order-card:nth-child(3) { animation-delay: 0.3s; }
        .order-card:nth-child(n+4) { animation-delay: 0.35s; }
      `}</style>

  <h1 className="text-4xl font-bold mb-8 orders-header bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-yellow-500" style={{ fontFamily: "'Playfair Display', serif" }}>📦 My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-20 empty-orders">
          <div className="text-6xl mb-4">📭</div>
          <p className="text-slate-300 mb-6 text-lg">You haven't placed any orders yet</p>
          <Link to="/products" className="inline-block bg-gradient-to-r from-yellow-500 to-yellow-600 text-slate-900 px-8 py-3 rounded-lg font-bold hover:shadow-lg hover:shadow-yellow-500/30 hover:scale-105 transition-all duration-300">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="orders-list space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="order-card bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl border-2 border-slate-700 hover:shadow-lg hover:border-yellow-500 hover:-translate-y-1 transition-all duration-300">
              <div className="p-8">
                <div className="flex justify-between items-start mb-6 pb-6 border-b-2 border-slate-700">
                  <div>
                    <div className="text-sm font-bold text-yellow-300 uppercase tracking-wide">Order ID</div>
                    <div className="font-bold text-2xl text-yellow-100 mt-1">#{order.id}</div>
                    <div className="text-sm text-slate-300 mt-2 font-medium">{new Date(order.createdAt).toLocaleString()}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-slate-300">Total Amount</div>
                    <div className="font-bold text-3xl mt-1 text-yellow-300" style={{ fontFamily: "'Playfair Display', serif" }}>₹{Number(order.totalAmount).toFixed(2)}</div>
                    <div className={`text-sm font-bold px-4 py-2 rounded-full inline-block mt-3 ${
                      order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                      order.status === 'CONFIRMED' ? 'bg-blue-100 text-blue-800' :
                      order.status === 'SHIPPED' ? 'bg-purple-100 text-purple-800' :
                      order.status === 'DELIVERED' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {order.status === 'PENDING' ? '⏳' : order.status === 'CONFIRMED' ? '✓' : order.status === 'SHIPPED' ? '📦' : order.status === 'DELIVERED' ? '✓✓' : '✕'} {order.status}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-sm font-bold text-yellow-100 mb-4 uppercase tracking-wide">Order Items</div>
                  <div className="space-y-3">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex justify-between items-center p-3 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors border border-slate-700">
                        <div>
                          <div className="font-semibold text-yellow-100">{item.product.name}</div>
                          <div className="text-xs text-slate-300 font-medium">
                            {item.product.brand.name} {item.variant && `• ${item.variant.label}`}
                          </div>
                          <div className="text-sm text-slate-300 font-medium mt-1">{item.meters}m @ ₹{Number(item.unitPrice).toFixed(2)}/m</div>
                        </div>
                        <div className="text-lg font-bold text-yellow-300">₹{Number(item.lineTotal).toFixed(2)}</div>
                      </div>
                    ))}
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






