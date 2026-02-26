import { useState } from 'react'
import type { FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'
import { Link, useNavigate } from 'react-router-dom'

export default function Login() {
  const { login, register } = useAuth()
  const nav = useNavigate()
  const [isRegister, setIsRegister] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      if (isRegister) {
        await register(name, email, password)
      } else {
        await login(email, password)
      }
      nav('/products')
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-900">
      <div className="grid md:grid-cols-2 gap-12 items-center w-full max-w-5xl">
        {/* Left Side - Branding */}
        <div className="hidden md:flex flex-col justify-center animate-slide-in-left">
          <div className="space-y-6">
            <div>
              <h1 className="text-5xl md:text-6xl font-bold text-yellow-300 mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
                Dheen
              </h1>
              <p className="text-2xl text-yellow-400" style={{ fontFamily: "'Playfair Display', serif" }}>
                Textiles
              </p>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-slate-200">
                <div className="w-12 h-12 rounded-full bg-yellow-400/20 flex items-center justify-center text-xl">🧵</div>
                <span className="text-lg">Premium Fabrics</span>
              </div>
              <div className="flex items-center gap-3 text-slate-200">
                <div className="w-12 h-12 rounded-full bg-yellow-400/20 flex items-center justify-center text-xl">✨</div>
                <span className="text-lg">Quality Assured</span>
              </div>
              <div className="flex items-center gap-3 text-slate-200">
                <div className="w-12 h-12 rounded-full bg-yellow-400/20 flex items-center justify-center text-xl">🚀</div>
                <span className="text-lg">Fast Delivery</span>
              </div>
            </div>
            <p className="text-slate-300 text-lg leading-relaxed">
              Explore our exclusive collection of Giza Cotton, Soktas, European Linen, and premium textiles for your wardrobe.
            </p>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="animate-slide-in-right">
          <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl shadow-2xl p-8 md:p-10 border border-yellow-500">
            <style>{`
              @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
              }
              @keyframes slideInUp {
                from {
                  opacity: 0;
                  transform: translateY(20px);
                }
                to {
                  opacity: 1;
                  transform: translateY(0);
                }
              }
              .form-field {
                animation: slideInUp 0.6s ease-out backwards;
              }
              .form-field:nth-child(1) { animation-delay: 0.1s; }
              .form-field:nth-child(2) { animation-delay: 0.2s; }
              .form-field:nth-child(3) { animation-delay: 0.3s; }
              .form-field:nth-child(4) { animation-delay: 0.4s; }
              .form-button { animation: slideInUp 0.6s ease-out 0.5s backwards; }
              .form-toggle { animation: slideInUp 0.6s ease-out 0.6s backwards; }
              .form-note { animation: slideInUp 0.6s ease-out 0.7s backwards; }
              .input-focus:focus {
                transform: translateY(-2px);
                box-shadow: 0 10px 25px rgba(234, 179, 8, 0.15);
              }
            `}</style>

            <div className="text-center mb-8 animate-slide-in-down">
              <h2 className="text-3xl font-bold text-yellow-300" style={{ fontFamily: "'Playfair Display', serif" }}>
                {isRegister ? 'Join Us' : 'Welcome Back'}
              </h2>
              <p className="text-slate-400 mt-2">
                {isRegister 
                  ? 'Create your account to start shopping' 
                  : 'Sign in to access your account'}
              </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-5">
              {isRegister && (
                <div className="form-field">
                  <label className="label-text text-yellow-300 font-semibold">Full Name</label>
                  <input 
                    type="text"
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    required 
                    className="input-field input-focus w-full border-2 border-yellow-500 rounded-lg px-4 py-3 text-slate-50 placeholder-slate-400 transition-all duration-300 focus:border-yellow-400 bg-slate-700"
                    placeholder="John Doe"
                  />
                </div>
              )}

              <div className="form-field">
                <label className="label-text text-yellow-300 font-semibold">Email Address</label>
                <input 
                  type="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  required 
                  className="input-field input-focus w-full border-2 border-yellow-500 rounded-lg px-4 py-3 text-slate-50 placeholder-slate-400 transition-all duration-300 focus:border-yellow-400 bg-slate-700"
                  placeholder="you@example.com"
                />
              </div>

              <div className="form-field">
                <label className="label-text text-yellow-300 font-semibold">Password</label>
                <input 
                  type="password" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  required 
                  className="input-field input-focus w-full border-2 border-yellow-500 rounded-lg px-4 py-3 text-slate-50 placeholder-slate-400 transition-all duration-300 focus:border-yellow-400 bg-slate-700"
                  placeholder="••••••••"
                />
              </div>

              {error && (
                <div className="form-field bg-red-900 border-2 border-red-600 rounded-lg p-4 text-red-200 font-medium">
                  {error}
                </div>
              )}

              <button 
                disabled={loading} 
                className="form-button w-full rounded-lg bg-gradient-to-r from-yellow-500 to-yellow-600 text-slate-900 px-6 py-3 font-bold text-lg hover:shadow-xl hover:shadow-yellow-500/50 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="inline-block w-5 h-5 border-3 border-slate-900 border-t-transparent rounded-full animate-spin"></span>
                    {isRegister ? 'Creating account...' : 'Signing in...'}
                  </span>
                ) : (
                  isRegister ? 'Create Account' : 'Sign In'
                )}
              </button>
            </form>

                        <div className="form-toggle text-center text-slate-400 mt-8 py-6 border-t border-yellow-500">
              {isRegister ? (
                <span>
                  Already have an account?{' '}
                  <button 
                    onClick={() => { setIsRegister(false); setError(null); }} 
                    className="font-bold text-yellow-400 hover:text-yellow-300 underline transition-colors"
                  >
                    Sign in
                  </button>
                </span>
              ) : (
                <span>
                  New here?{' '}
                  <button 
                    onClick={() => { setIsRegister(true); setError(null); }} 
                    className="font-bold text-yellow-400 hover:text-yellow-300 underline transition-colors"
                  >
                    Create account
                  </button>
                </span>
              )}
            </div>

            <div className="form-note text-sm text-slate-300 mt-6 space-y-2 bg-slate-900 rounded-lg p-4 border border-yellow-500">
              <p><strong>Demo Credentials:</strong></p>
              <p className="font-mono text-xs">Admin: admin@dheen.local / admin123</p>
              <p className="text-xs">New registrations are created as customers.</p>
            </div>

            <div className="text-center mt-6">
              <Link to="/" className="text-slate-300 hover:text-yellow-300 font-semibold transition-colors">
                ← Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}






