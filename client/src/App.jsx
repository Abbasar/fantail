import React, { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import ProductQuickView from './components/ProductQuickView';
import CartDrawer from './components/CartDrawer';
import WishlistDrawer from './components/WishlistDrawer';
import CheckoutModal from './components/CheckoutModal';
import OrderTrackingModal from './components/OrderTrackingModal';
import AdminModal from './components/AdminModal';
import AuthModal from './components/AuthModal';
import CustomerPanel from './components/CustomerPanel';
import LookbookSection from './components/LookbookSection';
import Footer from './components/Footer';
import { SAMPLE_PRODUCTS, SAMPLE_CATEGORIES } from './data/sampleProducts';
import { Sparkles, SlidersHorizontal, ArrowUpDown, RefreshCw, Feather, ShieldCheck, Truck, RotateCcw } from 'lucide-react';

function MainApp() {
  const { isCustomerPanelOpen, setIsCustomerPanelOpen } = useAuth();
  const [products, setProducts] = useState(SAMPLE_PRODUCTS);
  const [categories, setCategories] = useState(SAMPLE_CATEGORIES);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Filters & Sorting
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured'); // featured, price-asc, price-desc, rating, newest

  // Modals
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [trackedOrderId, setTrackedOrderId] = useState('');

  // Fetch Products with instant fallback
  const fetchProducts = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (activeCategory && activeCategory !== 'all') {
        params.append('category', activeCategory);
      }
      if (searchQuery.trim()) {
        params.append('search', searchQuery.trim());
      }
      if (sortBy) {
        params.append('sort', sortBy);
      }

      const res = await fetch(`/api/products?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          setProducts(data);
          setLoading(false);
          return;
        }
      }
    } catch (err) {
      console.warn('Backend query notice, using local synchronized catalogue:', err.message);
    }

    // Client-side filtering & sorting fallback
    let filtered = [...SAMPLE_PRODUCTS];
    if (activeCategory && activeCategory !== 'all') {
      filtered = filtered.filter(p => p.category_slug === activeCategory);
    }
    if (searchQuery.trim()) {
      const term = searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        p.title.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        (p.material && p.material.toLowerCase().includes(term))
      );
    }
    if (sortBy === 'price-asc') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    }
    setProducts(filtered);
    setLoading(false);
  }, [activeCategory, searchQuery, sortBy]);

  // Fetch Categories
  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  const handleOrderPlaced = (orderResult) => {
    setTrackedOrderId(orderResult.orderId);
    fetchProducts(); // refresh stock numbers
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6]">
      {/* Navbar */}
      <Navbar
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenTracking={() => setIsTrackingOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Editorial Hero Banner */}
        <section className="pt-8 sm:pt-12 pb-10 sm:pb-16 border-b border-slate-200">
          <div className="relative bg-white border border-slate-200 rounded-sm p-8 sm:p-14 lg:p-16 shadow-sm overflow-hidden">
            {/* Background Aesthetic Subtle Gradient */}
            <div className="absolute top-0 right-0 w-1/2 h-full opacity-10 bg-radial-gradient from-slate-900 to-transparent pointer-events-none" />

            <div className="max-w-2xl relative z-10 space-y-4">
              <div className="inline-flex items-center gap-2 border border-slate-200 bg-slate-50 px-2.5 py-1 rounded-sm text-[10px] uppercase tracking-[0.2em] font-medium text-slate-700">
                <Sparkles className="w-3 h-3 text-slate-900" />
                <span>Atelier Release 2026 • Capsule 01</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif text-slate-900 font-normal tracking-tight leading-[1.15]">
                Modern form. <br />
                <span className="italic">Effortless drape.</span>
              </h1>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-lg font-light">
                Sculptural silhouettes tailored with tactile materials: 100% GOTS certified heavyweight organic cotton, French flax linen, and double-faced Italian wool.
              </p>

              <div className="pt-3 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => {
                    setActiveCategory('all');
                    document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="bg-slate-900 hover:bg-black text-white text-xs uppercase tracking-widest font-semibold px-6 py-3.5 rounded-sm shadow-sm transition-colors"
                >
                  Shop Full Collection
                </button>
                <button
                  onClick={() => setActiveCategory('outerwear')}
                  className="border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs uppercase tracking-widest font-semibold px-6 py-3.5 rounded-sm transition-colors"
                >
                  Explore Outerwear
                </button>
              </div>
            </div>

            {/* Editorial Floating Badge */}
            <div className="hidden lg:block absolute bottom-12 right-12 text-right">
              <p className="text-[10px] uppercase tracking-[0.25em] text-slate-400 font-semibold">
                Crafted in Limited Batches
              </p>
              <p className="text-xs text-slate-600 italic font-serif">
                Zero Plastic Synthetic Blends
              </p>
            </div>
          </div>
        </section>

        {/* Value Pillars Row */}
        <section className="py-8 border-b border-slate-200">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-sm">
              <Feather className="w-4 h-4 text-slate-700 shrink-0" />
              <div>
                <p className="font-semibold text-slate-900">100% Organic Fibres</p>
                <p className="text-[10px] text-slate-500">GOTS certified cotton & linen</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-sm">
              <Truck className="w-4 h-4 text-slate-700 shrink-0" />
              <div>
                <p className="font-semibold text-slate-900">Complimentary Courier</p>
                <p className="text-[10px] text-slate-500">Free shipping on orders over $150</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-sm">
              <RotateCcw className="w-4 h-4 text-slate-700 shrink-0" />
              <div>
                <p className="font-semibold text-slate-900">30-Day Atelier Return</p>
                <p className="text-[10px] text-slate-500">Zero hassle doorstep pickup</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-sm">
              <ShieldCheck className="w-4 h-4 text-slate-700 shrink-0" />
              <div>
                <p className="font-semibold text-slate-900">Ethically Tailored</p>
                <p className="text-[10px] text-slate-500">Fair-wage artisan workshops</p>
              </div>
            </div>
          </div>
        </section>

        {/* Catalog Section */}
        <section id="catalog-section" className="pt-10 pb-16">
          {/* Filter Chips & Sort Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
              <button
                onClick={() => setActiveCategory('all')}
                className={`text-xs uppercase tracking-wider px-3.5 py-1.5 rounded-sm border whitespace-nowrap transition-all ${
                  activeCategory === 'all'
                    ? 'border-slate-900 bg-slate-900 text-white font-medium shadow-xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                All Garments
              </button>
              {categories.map((c) => (
                <button
                  key={c.slug}
                  onClick={() => setActiveCategory(c.slug)}
                  className={`text-xs uppercase tracking-wider px-3.5 py-1.5 rounded-sm border whitespace-nowrap transition-all ${
                    activeCategory === c.slug
                      ? 'border-slate-900 bg-slate-900 text-white font-medium shadow-xs'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>

            {/* Sorting & Counter */}
            <div className="flex items-center justify-between md:justify-end gap-3 text-xs">
              <span className="text-slate-500 font-medium">
                {products.length} {products.length === 1 ? 'Garment' : 'Garments'}
              </span>

              <div className="flex items-center gap-2 border border-slate-200 bg-white px-2.5 py-1.5 rounded-sm">
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                <label className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                  Sort:
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="text-xs text-slate-800 bg-transparent focus:outline-none cursor-pointer font-medium"
                >
                  <option value="featured">Featured Curations</option>
                  <option value="newest">Newest Arrivals</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>
          </div>

          {/* Active Search/Filter Notification */}
          {(searchQuery || activeCategory !== 'all') && (
            <div className="mb-6 flex items-center gap-2 text-xs text-slate-600 bg-slate-100/70 border border-slate-200 px-3 py-2 rounded-sm">
              <span>Filtering by:</span>
              {activeCategory !== 'all' && (
                <span className="font-semibold text-slate-900">
                  Category "{activeCategory}"
                </span>
              )}
              {searchQuery && (
                <span className="font-semibold text-slate-900">
                  Search "{searchQuery}"
                </span>
              )}
              <button
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
                className="ml-auto underline hover:text-slate-900"
              >
                Clear all filters
              </button>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6 py-12">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="bg-white border border-slate-200 rounded-sm p-4 animate-pulse space-y-3">
                  <div className="aspect-[3/4] bg-slate-200 rounded-sm" />
                  <div className="h-4 bg-slate-200 rounded-sm w-3/4" />
                  <div className="h-3 bg-slate-100 rounded-sm w-1/2" />
                  <div className="h-4 bg-slate-200 rounded-sm w-1/4 mt-2" />
                </div>
              ))}
            </div>
          )}

          {/* Empty State */}
          {!loading && products.length === 0 && (
            <div className="text-center py-20 bg-white border border-slate-200 rounded-sm p-8 max-w-lg mx-auto">
              <h3 className="text-lg font-serif text-slate-900 mb-1">No garments match your selection</h3>
              <p className="text-xs text-slate-500 mb-4">
                Try resetting your search query or selecting another clothing collection.
              </p>
              <button
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
                className="bg-slate-900 hover:bg-black text-white text-xs uppercase tracking-widest px-6 py-2.5 rounded-sm transition-colors"
              >
                Reset Catalog
              </button>
            </div>
          )}

          {/* Products Grid adhering strictly to user UI spec:
              "Modern Minimalist Flat Design with rounded-sm borders ,Card-based UI with border-slate-200 and subtle shadows" */}
          {!loading && products.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={(p) => setQuickViewProduct(p)}
                />
              ))}
            </div>
          )}
        </section>

        {/* Editorial Lookbook Section */}
        <LookbookSection onSelectCategory={setActiveCategory} />
      </main>

      {/* Footer */}
      <Footer
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenTracking={() => setIsTrackingOpen(true)}
        onSelectCategory={setActiveCategory}
      />

      {/* Interactive Drawers & Modals */}
      <CartDrawer onProceedToCheckout={() => setIsCheckoutOpen(true)} />
      <WishlistDrawer />

      {quickViewProduct && (
        <ProductQuickView
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderPlaced={handleOrderPlaced}
      />

      <OrderTrackingModal
        isOpen={isTrackingOpen}
        onClose={() => setIsTrackingOpen(false)}
        initialOrderId={trackedOrderId}
      />

      <AdminModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        onProductMutated={fetchProducts}
      />

      <CustomerPanel
        isOpen={isCustomerPanelOpen}
        onClose={() => setIsCustomerPanelOpen(false)}
        onOpenTracking={(ordId) => {
          setTrackedOrderId(ordId);
          setIsTrackingOpen(true);
        }}
      />

      <AuthModal />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <MainApp />
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}
