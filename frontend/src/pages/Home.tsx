import { Link } from 'react-router-dom'
import { Hero3D } from '../components/Hero3D'
import Fabric3DShowcase from '../components/Fabric3DShowcase'

export default function Home() {
  return (
    <div className="animate-fade-in">
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .home-content { animation: slideInUp 0.8s ease-out 0.3s backwards; }
      `}</style>

  {/* Hero 3D Section */}
  <Hero3D />

      {/* 3D Fabric Showcase Section */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center bg-clip-text text-transparent bg-gradient-to-r from-yellow-300 to-yellow-400" style={{ fontFamily: "'Playfair Display', serif" }}>
          Explore Our Fabric Collections
        </h2>
        <div className="grid md:grid-cols-2 gap-8">
          <Fabric3DShowcase fabricType="cotton" title="Premium Cotton" />
          <Fabric3DShowcase fabricType="linen" title="European Linen" />
          <Fabric3DShowcase fabricType="silk" title="Silk Blend" />
          <Fabric3DShowcase fabricType="wool" title="Pure Wool" />
        </div>
      </div>
      <div className="home-content max-w-4xl mx-auto px-4 py-16">
        <section className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-yellow-300 to-yellow-400" style={{ fontFamily: "'Playfair Display', serif" }}>
              Premium Shirting & Linen Fabrics
            </h1>
            <p className="text-lg text-slate-300 mb-6">
              Explore Giza Cotton, Soktas, European Linen, and more. Price auto-updates based on meters purchased.
            </p>
            <div className="flex gap-3 flex-wrap">
              <Link 
                to="/products" 
                className="rounded-md bg-gradient-to-r from-yellow-500 to-yellow-600 text-slate-900 px-6 py-3 font-medium hover:shadow-lg hover:shadow-yellow-500/50 transition-all duration-300"
              >
                Shop Now
              </Link>
              <Link 
                to="/login" 
                className="rounded-md border-2 border-yellow-500 text-yellow-400 px-6 py-3 font-medium hover:bg-slate-700 transition-all duration-300"
              >
                Sign In
              </Link>
            </div>
          </div>
          <div className="aspect-video rounded-xl bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900 flex items-center justify-center shadow-lg border border-yellow-500">
            <div className="text-center">
              <div className="text-6xl mb-4">✨</div>
              <div className="text-lg font-semibold text-yellow-300">Premium Quality Textiles</div>
              <div className="text-sm text-slate-400 mt-2">Handpicked for excellence</div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="mt-20 py-12 border-t-2 border-yellow-500">
          <h2 className="text-3xl font-bold mb-10 text-center bg-clip-text text-transparent bg-gradient-to-r from-yellow-300 to-yellow-400" style={{ fontFamily: "'Playfair Display', serif" }}>
            Why Choose Dheen Textiles?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6 rounded-lg bg-gradient-to-br from-slate-800 to-slate-700 border border-yellow-500">
              <div className="text-4xl mb-4">🌍</div>
              <h3 className="text-xl font-semibold mb-2 text-yellow-300">Global Quality</h3>
              <p className="text-slate-300">Premium fabrics sourced from the finest mills worldwide</p>
            </div>
            <div className="text-center p-6 rounded-lg bg-gradient-to-br from-slate-800 to-slate-700 border border-yellow-500">
              <div className="text-4xl mb-4">💰</div>
              <h3 className="text-xl font-semibold mb-2 text-yellow-300">Fair Pricing</h3>
              <p className="text-slate-300">Transparent pricing with automatic calculation per meter</p>
            </div>
            <div className="text-center p-6 rounded-lg bg-gradient-to-br from-slate-800 to-slate-700 border border-yellow-500">
              <div className="text-4xl mb-4">🚚</div>
              <h3 className="text-xl font-semibold mb-2 text-yellow-300">Fast Delivery</h3>
              <p className="text-slate-300">Quick processing and reliable shipping to your doorstep</p>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="mt-20 py-12 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-xl text-white text-center border border-yellow-500">
          <h2 className="text-3xl font-bold mb-4 text-yellow-300">Ready to Explore?</h2>
          <p className="text-lg mb-6 text-slate-300">Browse our collection of premium fabrics and find your perfect match</p>
          <Link 
            to="/products" 
            className="inline-block rounded-md bg-gradient-to-r from-yellow-500 to-yellow-600 text-slate-900 px-8 py-3 font-medium hover:shadow-lg hover:shadow-yellow-500/50 transition-all duration-300 border border-yellow-400"
          >
            Start Shopping
          </Link>
        </section>
      </div>
    </div>
  )
}
