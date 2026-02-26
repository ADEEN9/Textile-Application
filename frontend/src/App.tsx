import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Home from './pages/Home'
import Login from './pages/Login'
import Products from './pages/Products'
import Cart from './pages/Cart'
import Wishlist from './pages/Wishlist'
import Admin from './pages/Admin'
import Orders from './pages/Orders'
import './App.css'

function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-50">
      <header className="sticky top-0 z-10 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 shadow-lg backdrop-blur border-b border-yellow-500">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-yellow-400" style={{ fontFamily: "'Playfair Display', serif" }}>Dheen Textiles</Link>
          <nav className="flex items-center gap-6">
            <Link to="/products" className="hover:text-yellow-300 text-sm font-medium text-slate-100 transition-colors">Products</Link>
            {user && (
              <>
                <Link to="/cart" className="hover:text-yellow-300 text-sm font-medium text-slate-100 transition-colors">Cart</Link>
                <Link to="/wishlist" className="hover:text-yellow-300 text-sm font-medium text-slate-100 transition-colors">Wishlist</Link>
                <Link to="/orders" className="hover:text-yellow-300 text-sm font-medium text-slate-100 transition-colors">Orders</Link>
                {user.role === 'ADMIN' && (
                  <Link to="/admin" className="hover:text-yellow-300 text-sm font-medium text-slate-100 transition-colors">Admin</Link>
                )}
                <span className="text-sm font-medium text-yellow-300">{user.name}</span>
                <button onClick={logout} className="text-sm font-medium text-yellow-300 hover:text-yellow-200 transition-colors">Logout</button>
              </>
            )}
            {!user && (
              <Link to="/login" className="rounded-md bg-yellow-500 hover:bg-yellow-600 text-slate-900 px-4 py-2 text-sm font-semibold transition-all duration-300">Login</Link>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
      <footer className="border-t border-yellow-500 mt-12 py-8 text-center space-y-2 bg-gradient-to-r from-slate-900 to-slate-800">
        <p className="text-sm font-medium text-slate-200">© {new Date().getFullYear()} Dheen Textiles</p>
        <p className="text-xs text-slate-400">Premium Fabrics for Every Occasion • Handpicked Quality</p>
      </footer>
    </div>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/products" element={<Products />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/wishlist" element={<Wishlist />} />
      <Route path="/orders" element={<Orders />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <AppRoutes />
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  )
}
