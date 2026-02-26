import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

type Brand = {
  id: number
  name: string
  category: 'COTTON' | 'LINEN'
}

type Product = {
  id: number
  name: string
  description: string
  stockMeters: number
  basePricePerMeter: number
  brand: { name: string; id: number }
  images?: { id: number; imageUrl: string; displayOrder: number }[]
}

type OrderItem = {
  id: number
  meters: number
  unitPrice: number
  lineTotal: number
  product: Product
  variant: { label: string } | null
}

type Order = {
  id: number
  totalAmount: number
  status: 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'
  createdAt: string
  user: { name: string; email: string }
  items: OrderItem[]
}

export default function Admin() {
  const { user } = useAuth()
  const nav = useNavigate()
  const [products, setProducts] = useState<Product[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'stock' | 'orders' | 'add'>('orders')
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)

  useEffect(() => {
    if (!user || user.role !== 'ADMIN') {
      nav('/')
      return
    }
    loadData()
  }, [user])

  const loadData = async () => {
    try {
      const [prodsRes, ordersRes, brandsRes] = await Promise.all([
        api.get<Product[]>('/products'),
        api.get<Order[]>('/admin/orders'),
        api.get<Brand[]>('/admin/brands'),
      ])
      setProducts(prodsRes.data)
      setOrders(ordersRes.data)
      setBrands(brandsRes.data)
    } catch (e: any) {
      console.error('Failed to load data:', e)
    } finally {
      setLoading(false)
    }
  }

  const updateStock = async (id: number, stockMeters: number) => {
    try {
      await api.patch(`/admin/products/${id}/stock`, { stockMeters })
      setProducts(products.map(p => p.id === id ? { ...p, stockMeters } : p))
      alert('Stock updated successfully')
    } catch (e: any) {
      alert('Failed to update stock')
    }
  }

  const deleteProduct = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return
    try {
      await api.delete(`/admin/products/${id}`)
      setProducts(products.filter(p => p.id !== id))
      alert('Product deleted successfully')
    } catch (e: any) {
      alert('Failed to delete product')
    }
  }

  const updateProductDetails = async (productId: number, updatedData: Partial<Product>) => {
    try {
      await api.patch(`/admin/products/${productId}`, updatedData)
      setProducts(products.map(p => p.id === productId ? { ...p, ...updatedData } : p))
      setEditingProduct(null)
      alert('Product updated successfully')
    } catch (e: any) {
      alert('Failed to update product')
    }
  }

  const updateOrderStatus = async (orderId: number, newStatus: string) => {
    try {
      await api.patch(`/admin/orders/${orderId}`, { status: newStatus })
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus as any } : o))
      alert('Order status updated successfully')
    } catch (e: any) {
      alert('Failed to update order status')
    }
  }

  if (!user || user.role !== 'ADMIN') return null
  if (loading) return <div className="text-center py-12">Loading…</div>

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-yellow-300 to-yellow-400" style={{ fontFamily: "'Playfair Display', serif" }}>Admin Panel</h1>
      
      <div className="flex gap-4 mb-6 border-b-2 border-yellow-500">
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-3 px-4 font-medium transition-all duration-300 ${activeTab === 'orders' ? 'border-b-2 border-yellow-400 text-yellow-300' : 'text-slate-300 hover:text-yellow-300'}`}
        >
          Orders
        </button>
        <button
          onClick={() => setActiveTab('stock')}
          className={`pb-3 px-4 font-medium transition-all duration-300 ${activeTab === 'stock' ? 'border-b-2 border-yellow-400 text-yellow-300' : 'text-slate-300 hover:text-yellow-300'}`}
        >
          Stock Management
        </button>
        <button
          onClick={() => setActiveTab('add')}
          className={`pb-3 px-4 font-medium transition-all duration-300 ${activeTab === 'add' ? 'border-b-2 border-yellow-400 text-yellow-300' : 'text-slate-300 hover:text-yellow-300'}`}
        >
          Add Product
        </button>
      </div>

      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <p className="text-slate-400">No orders yet</p>
          ) : (
            orders.map((order) => (
              <OrderDetailCard 
                key={order.id} 
                order={order} 
                onStatusUpdate={(status) => updateOrderStatus(order.id, status)}
              />
            ))
          )}
        </div>
      )}

      {activeTab === 'stock' && (
        <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-lg border border-yellow-500 overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-700 border-b border-yellow-500">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-bold text-yellow-300">Product</th>
                <th className="px-4 py-3 text-left text-sm font-bold text-yellow-300">Brand</th>
                <th className="px-4 py-3 text-left text-sm font-bold text-yellow-300">Current Stock (m)</th>
                <th className="px-4 py-3 text-left text-sm font-bold text-yellow-300">Update Stock</th>
                <th className="px-4 py-3 text-left text-sm font-bold text-yellow-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-t border-slate-600 hover:bg-slate-700 transition-colors">
                  <td className="px-4 py-3 text-slate-100">{product.name}</td>
                  <td className="px-4 py-3 text-sm text-slate-300">{product.brand.name}</td>
                  <td className="px-4 py-3 font-medium text-yellow-300">{Number(product.stockMeters).toFixed(2)}m</td>
                  <td className="px-4 py-3">
                    <StockEditor product={product} onUpdate={(stock) => updateStock(product.id, stock)} />
                  </td>
                  <td className="px-4 py-3 space-x-2">
                    <button
                      onClick={() => setEditingProduct(product)}
                      className="text-yellow-400 hover:text-yellow-300 underline text-sm font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteProduct(product.id)}
                      className="text-red-500 hover:text-red-400 underline text-sm font-medium"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'add' && (
        <AddProductForm brands={brands} onSuccess={() => { loadData(); setActiveTab('stock'); }} />
      )}

      {editingProduct && (
        <EditProductModal
          product={editingProduct}
          onClose={() => setEditingProduct(null)}
          onSave={(updatedData) => updateProductDetails(editingProduct.id, updatedData)}
        />
      )}
    </div>
  )
}

function AddProductForm({ brands, onSuccess }: { brands: Brand[]; onSuccess: () => void }) {
  const [formData, setFormData] = useState({
    name: '',
    brandId: '',
    category: 'COTTON' as 'COTTON' | 'LINEN',
    productType: 'FABRIC' as 'FABRIC' | 'SHIRT' | 'PANT',
    description: '',
    basePricePerMeter: '',
    stockMeters: '',
    imageUrl: '',
  })
  const [imageFiles, setImageFiles] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      const newFiles = Array.from(files)
      const invalidFiles = newFiles.filter(file => file.size > 150 * 1024 * 1024)
      if (invalidFiles.length > 0) {
        alert('Some images exceed 150MB limit')
        return
      }
      setImageFiles(prev => [...prev, ...newFiles])
      
      // Create previews for new files
      const newPreviews: string[] = []
      newFiles.forEach(file => {
        const reader = new FileReader()
        reader.onloadend = () => {
          newPreviews.push(reader.result as string)
          if (newPreviews.length === newFiles.length) {
            setImagePreviews(prev => [...prev, ...newPreviews])
          }
        }
        reader.readAsDataURL(file)
      })
    }
  }

  const removeImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index))
    setImagePreviews(prev => prev.filter((_, i) => i !== index))
  }

  const handleUpload = async (): Promise<string[] | null> => {
    if (imageFiles.length === 0) {
      alert('Please select at least one image')
      return null
    }
    setUploading(true)
    try {
      const formDataUpload = new FormData()
      imageFiles.forEach(file => {
        formDataUpload.append('images', file)
      })
      
      const token = localStorage.getItem('auth')
      const authData = token ? JSON.parse(token) : null
      
      const response = await fetch('http://localhost:4000/admin/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authData?.token}`,
        },
        body: formDataUpload,
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Upload failed')
      }
      
      const data = await response.json()
      return data.images.map((img: any) => img.imageUrl)
    } catch (e: any) {
      alert(e?.message || 'Failed to upload images')
      return null
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.brandId) {
      alert('Please select a brand')
      return
    }
    if (imageFiles.length === 0) {
      alert('Please select at least one image')
      return
    }
    setLoading(true)
    try {
      const uploadedImageUrls = await handleUpload()
      if (!uploadedImageUrls || uploadedImageUrls.length === 0) {
        setLoading(false)
        return
      }
      
      await api.post('/admin/products', {
        ...formData,
        brandId: Number(formData.brandId),
        basePricePerMeter: Number(formData.basePricePerMeter),
        stockMeters: Number(formData.stockMeters),
        imageUrls: uploadedImageUrls,
        productType: formData.productType,
      })
      alert('Product added successfully!')
      setFormData({
        name: '',
        brandId: '',
        category: 'COTTON',
        productType: 'FABRIC',
        description: '',
        basePricePerMeter: '',
        stockMeters: '',
        imageUrl: '',
      })
      setImageFiles([])
      setImagePreviews([])
      onSuccess()
    } catch (e: any) {
      alert(e?.response?.data?.message || 'Failed to add product')
    } finally {
      setLoading(false)
    }
  }

  const filteredBrands = brands.filter(b => b.category === formData.category)

  return (
    <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-lg border border-slate-700 p-6 max-w-2xl">
      <h2 className="text-xl font-semibold mb-6">Add New Product</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Product Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full border border-slate-600 rounded-md px-3 py-2 bg-slate-800 text-slate-100"
              />
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Product Type *</label>
            <select
              required
              value={formData.productType}
              onChange={(e) => setFormData({ ...formData, productType: e.target.value as 'FABRIC' | 'SHIRT' | 'PANT' })}
              className="w-full border border-slate-600 rounded-md px-3 py-2 bg-slate-800 text-slate-100"
            >
              <option value="FABRIC">Fabric</option>
              <option value="SHIRT">Shirt</option>
              <option value="PANT">Pant</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Category *</label>
            <select
              required
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value as 'COTTON' | 'LINEN', brandId: '' })}
              className="w-full border border-slate-600 rounded-md px-3 py-2 bg-slate-800 text-slate-100"
            >
              <option value="COTTON">Cotton</option>
              <option value="LINEN">Linen</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Brand *</label>
                <select
                  required
                  value={formData.brandId}
                  onChange={(e) => setFormData({ ...formData, brandId: e.target.value })}
                  className="w-full border border-slate-600 rounded-md px-3 py-2 bg-slate-800 text-slate-100"
                >
              <option value="">Select Brand</option>
              {filteredBrands.map(brand => (
                <option key={brand.id} value={brand.id}>{brand.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Description *</label>
          <textarea
            required
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={3}
            className="w-full border border-slate-600 rounded-md px-3 py-2 bg-slate-800 text-slate-100"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Base Price per Meter (₹) *</label>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={formData.basePricePerMeter}
              onChange={(e) => setFormData({ ...formData, basePricePerMeter: e.target.value })}
              className="w-full border border-slate-600 rounded-md px-3 py-2 bg-slate-800 text-slate-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Stock Meters *</label>
            <input
              type="number"
              step="0.1"
              min="0"
              required
              value={formData.stockMeters}
              onChange={(e) => setFormData({ ...formData, stockMeters: e.target.value })}
              className="w-full border border-slate-600 rounded-md px-3 py-2 bg-slate-800 text-slate-100"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Product Images * (Multiple allowed)</label>
          <input
            type="file"
            accept="image/*"
            multiple
            required={imageFiles.length === 0}
            onChange={handleImageChange}
            className="w-full border border-slate-600 rounded-md px-3 py-2 bg-slate-800 text-slate-100"
          />
          {imagePreviews.length > 0 && (
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
              {imagePreviews.map((preview, index) => (
                <div key={index} className="relative group">
                  <img
                    src={preview}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-32 object-cover rounded-md border border-slate-700"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                    title="Remove image"
                  >
                    ×
                  </button>
                  <div className="absolute bottom-1 left-1 bg-black/50 text-white text-xs px-2 py-1 rounded">
                    {(imageFiles[index]?.size / (1024 * 1024)).toFixed(2)} MB
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="text-xs text-slate-300 mt-1">
            Maximum file size: 150MB per image. Supported formats: JPG, PNG, GIF, WebP. You can select multiple images.
          </p>
          {imageFiles.length > 0 && (
            <p className="text-sm text-slate-300 mt-2">
              {imageFiles.length} image{imageFiles.length > 1 ? 's' : ''} selected
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={loading || uploading}
          className="w-full bg-yellow-600 text-slate-900 rounded-md py-3 font-medium hover:bg-yellow-500 transition disabled:opacity-50"
        >
          {uploading ? 'Uploading image...' : loading ? 'Adding...' : 'Add Product'}
        </button>
      </form>
    </div>
  )
}

function StockEditor({ product, onUpdate }: { product: Product; onUpdate: (stock: number) => void }) {
  const [value, setValue] = useState(Number(product.stockMeters).toFixed(2))

  return (
    <div className="flex gap-2">
      <input
        type="number"
        step="0.1"
        min="0"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="w-24 border border-slate-600 rounded px-2 py-1 text-sm bg-slate-800 text-slate-100"
      />
      <button
        onClick={() => onUpdate(Number(value))}
        className="px-3 py-1 bg-yellow-600 text-slate-900 rounded text-sm hover:bg-yellow-500"
      >
        Update
      </button>
    </div>
  )
}

function OrderDetailCard({ order, onStatusUpdate }: { order: Order; onStatusUpdate: (status: string) => void }) {
  const [expandedItems, setExpandedItems] = useState(false)
  const statuses: Array<'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'> = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED']
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800'
      case 'CONFIRMED': return 'bg-blue-100 text-blue-800'
      case 'SHIPPED': return 'bg-purple-100 text-purple-800'
      case 'DELIVERED': return 'bg-green-100 text-green-800'
      case 'CANCELLED': return 'bg-red-100 text-red-800'
      default: return 'bg-slate-700 text-yellow-300'
    }
  }

  return (
    <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-lg border border-slate-700 p-6 shadow-sm hover:shadow-md transition">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-lg font-bold">Order #{order.id}</h3>
            <span className={`text-xs px-3 py-1 rounded-full font-medium ${getStatusColor(order.status)}`}>
              {order.status}
            </span>
          </div>
          <div className="text-sm text-slate-300 grid grid-cols-2 gap-2">
            <div>👤 <span className="font-medium">{order.user.name}</span></div>
            <div>📧 {order.user.email}</div>
            <div>📅 {new Date(order.createdAt).toLocaleDateString()}</div>
            <div>⏰ {new Date(order.createdAt).toLocaleTimeString()}</div>
          </div>
        </div>
          <div className="text-right">
          <div className="text-3xl font-bold text-yellow-300">₹{Number(order.totalAmount).toFixed(2)}</div>
          <p className="text-xs text-slate-300 mt-1">Total Amount</p>
        </div>
      </div>

  <div className="border-t border-slate-700 pt-4 mb-4">
        <div className="flex justify-between items-center mb-3">
          <h4 className="text-sm font-semibold">Update Status</h4>
          <span className="text-xs text-slate-300">Current: {order.status}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {statuses.map((status) => (
            <button
              key={status}
              onClick={() => onStatusUpdate(status)}
              disabled={status === order.status}
              className={`px-3 py-2 text-xs font-medium rounded-md transition ${
                status === order.status
                  ? `${getStatusColor(status)} cursor-not-allowed opacity-70`
                  : `border border-slate-600 hover:border-yellow-500 hover:bg-slate-700`
              }`}
            >
              → {status}
            </button>
          ))}
        </div>
      </div>

        <div className="border-t border-slate-700 pt-4">
        <button
          onClick={() => setExpandedItems(!expandedItems)}
          className="flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-slate-100 mb-2"
        >
          <span>{expandedItems ? '▼' : '▶'}</span>
          {order.items.length} Item{order.items.length !== 1 ? 's' : ''} in Order
        </button>
        
        {expandedItems && (
          <div className="bg-slate-800 rounded-md p-3 space-y-2">
            {order.items.map((item, index) => (
              <div key={item.id} className="flex justify-between items-start text-sm pb-2 border-b border-slate-700 last:border-0 last:pb-0">
                <div className="flex-1">
                  <div className="font-medium text-yellow-100">{index + 1}. {item.product.name}</div>
                  <div className="text-xs text-slate-300">
                    {item.variant && <span>Variant: {item.variant.label} • </span>}
                    Quantity: {Number(item.meters).toFixed(2)}m @ ₹{Number(item.unitPrice).toFixed(2)}/m
                  </div>
                </div>
                <div className="text-right font-medium text-yellow-300">
                  ₹{Number(item.lineTotal).toFixed(2)}
                </div>
              </div>
            ))}
            <div className="border-t border-slate-700 mt-2 pt-2 flex justify-between font-bold">
              <span>Subtotal:</span>
              <span>₹{Number(order.totalAmount).toFixed(2)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function EditProductModal({ product, onClose, onSave }: { product: Product; onClose: () => void; onSave: (updatedData: any) => void }) {
  const [formData, setFormData] = useState({
    name: product.name,
    description: product.description || '',
    basePricePerMeter: product.basePricePerMeter.toString(),
    stockMeters: product.stockMeters.toString(),
  })
  const [imagesToDelete, setImagesToDelete] = useState<number[]>([])
  const [newImageFiles, setNewImageFiles] = useState<File[]>([])
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleNewImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      const newFiles = Array.from(files)
      const invalidFiles = newFiles.filter(file => file.size > 150 * 1024 * 1024)
      if (invalidFiles.length > 0) {
        alert('Some images exceed 150MB limit')
        return
      }
      setNewImageFiles(prev => [...prev, ...newFiles])
      
      const newPreviews: string[] = []
      newFiles.forEach(file => {
        const reader = new FileReader()
        reader.onloadend = () => {
          newPreviews.push(reader.result as string)
          if (newPreviews.length === newFiles.length) {
            setNewImagePreviews(prev => [...prev, ...newPreviews])
          }
        }
        reader.readAsDataURL(file)
      })
    }
  }

  const removeNewImage = (index: number) => {
    setNewImageFiles(prev => prev.filter((_, i) => i !== index))
    setNewImagePreviews(prev => prev.filter((_, i) => i !== index))
  }

  const toggleImageDelete = (imageId: number) => {
    setImagesToDelete(prev =>
      prev.includes(imageId) ? prev.filter(id => id !== imageId) : [...prev, imageId]
    )
  }

  const handleUploadNewImages = async (): Promise<string[] | null> => {
    if (newImageFiles.length === 0) return null
    setUploading(true)
    try {
      const formDataUpload = new FormData()
      newImageFiles.forEach(file => {
        formDataUpload.append('images', file)
      })
      
      const token = localStorage.getItem('auth')
      const authData = token ? JSON.parse(token) : null
      
      const response = await fetch('http://localhost:4000/admin/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authData?.token}`,
        },
        body: formDataUpload,
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Upload failed')
      }
      
      const data = await response.json()
      return data.images.map((img: any) => img.imageUrl)
    } catch (e: any) {
      alert(e?.message || 'Failed to upload images')
      return null
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const updates: any = {
        name: formData.name,
        description: formData.description,
        basePricePerMeter: Number(formData.basePricePerMeter),
        stockMeters: Number(formData.stockMeters),
      }

      if (imagesToDelete.length > 0) {
        updates.imagesToDelete = imagesToDelete
      }

      if (newImageFiles.length > 0) {
        const uploadedImageUrls = await handleUploadNewImages()
        if (uploadedImageUrls && uploadedImageUrls.length > 0) {
          updates.newImageUrls = uploadedImageUrls
        }
      }

      onSave(updates)
    } catch (e: any) {
      alert('Failed to update product')
    } finally {
      setLoading(false)
    }
  }

  const remainingImages = (product.images || []).filter(img => !imagesToDelete.includes(img.id))

  return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-slate-800 border-b border-slate-700 p-6 flex justify-between items-center">
          <h2 className="text-xl font-bold">Edit Product</h2>
          <button
            onClick={onClose}
            className="text-slate-300 hover:text-slate-100 text-2xl"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Product Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full border border-slate-600 rounded-md px-3 py-2 bg-slate-800 text-slate-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full border border-slate-600 rounded-md px-3 py-2 bg-slate-800 text-slate-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Price per Meter (₹)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={formData.basePricePerMeter}
                onChange={(e) => setFormData({ ...formData, basePricePerMeter: e.target.value })}
                className="w-full border border-slate-600 rounded-md px-3 py-2 bg-slate-800 text-slate-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Stock Meters</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  required
                  value={formData.stockMeters}
                  onChange={(e) => setFormData({ ...formData, stockMeters: e.target.value })}
                  className="w-full border border-slate-600 rounded-md px-3 py-2 bg-slate-800 text-slate-100"
                />
            </div>
          </div>

          <div className="border-t border-slate-700 pt-4">
            <h3 className="text-sm font-semibold mb-3">Current Images ({remainingImages.length})</h3>
            {remainingImages.length === 0 ? (
              <p className="text-sm text-slate-300 mb-4">No images (at least one will be required)</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
                {remainingImages.map((img) => (
                  <div key={img.id} className="relative group">
                    <img
                      src={img.imageUrl.startsWith('http') ? img.imageUrl : `http://localhost:4000${img.imageUrl}`}
                      alt="Product"
                      className={`w-full h-32 object-cover rounded-md border border-slate-700 ${imagesToDelete.includes(img.id) ? 'opacity-50' : ''}`}
                    />
                    <button
                      type="button"
                      onClick={() => toggleImageDelete(img.id)}
                      className={`absolute top-1 right-1 rounded-full w-6 h-6 flex items-center justify-center text-white font-bold transition ${
                        imagesToDelete.includes(img.id)
                          ? 'bg-green-500'
                          : 'bg-red-500 opacity-0 group-hover:opacity-100'
                      }`}
                      title={imagesToDelete.includes(img.id) ? 'Click to keep' : 'Click to delete'}
                    >
                      {imagesToDelete.includes(img.id) ? '✓' : '×'}
                    </button>
                    <div className="absolute bottom-1 left-1 bg-slate-700/70 text-white text-xs px-2 py-1 rounded">
                      #{img.displayOrder}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-700 pt-4">
            <label className="block text-sm font-semibold mb-3">Add New Images</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleNewImageChange}
              className="w-full border border-slate-600 rounded-md px-3 py-2 mb-3 bg-slate-800 text-slate-100"
            />
            {newImagePreviews.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {newImagePreviews.map((preview, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={preview}
                      alt={`New Preview ${index + 1}`}
                      className="w-full h-32 object-cover rounded-md border border-slate-700"
                    />
                    <button
                      type="button"
                      onClick={() => removeNewImage(index)}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                      title="Remove image"
                    >
                      ×
                    </button>
                    <div className="absolute bottom-1 left-1 bg-slate-700/70 text-white text-xs px-2 py-1 rounded">
                      {(newImageFiles[index]?.size / (1024 * 1024)).toFixed(2)} MB
                    </div>
                  </div>
                ))}
              </div>
            )}
            {newImageFiles.length > 0 && (
              <p className="text-sm text-slate-300 mt-2">
                {newImageFiles.length} new image{newImageFiles.length > 1 ? 's' : ''} to upload
              </p>
            )}
          </div>

          <div className="flex gap-2 pt-4 border-t border-slate-700">
            <button
              type="submit"
              disabled={loading || uploading}
              className="flex-1 bg-yellow-600 text-slate-900 rounded-md py-2 font-medium hover:bg-yellow-500 transition disabled:opacity-50"
            >
              {uploading ? 'Uploading images...' : loading ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-slate-600 rounded-md py-2 font-medium hover:bg-slate-700 transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
