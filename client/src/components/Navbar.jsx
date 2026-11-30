import React, { useState } from 'react';
import { ShoppingBag, Heart, Search, X, Sliders, Menu, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function Navbar({
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onOpenAdmin,
  onOpenTracking
}) {
  const { totalItems, setIsCartOpen, currency, setCurrency } = useCart();
  const { wishlist, setIsWishlistOpen } = useWishlist();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const categories = [
    { label: 'All Garments', value: 'all' },
    { label: 'Outerwear', value: 'outerwear' },
    { label: 'Shirts & Linen', value: 'shirts' },
    { label: 'Knitwear', value: 'knitwear' },
    { label: 'Trousers', value: 'trousers' },
    { label: 'Essentials', value: 'essentials' },
    { label: 'Accessories', value: 'accessories' }
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      {/* Top micro banner */}
      <div className="bg-slate-900 text-slate-200 text-[11px] tracking-wider py-1.5 px-4 font-normal">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span className="uppercase text-[10px] tracking-widest text-slate-300">
              Complimentary Global Delivery Over $150 • Free Returns
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={onOpenTracking}
              className="hover:text-white transition-colors uppercase text-[10px] tracking-wider text-slate-300 flex items-center gap-1"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Track Order</span>
            </button>

            {/* Currency switch */}
            <div className="flex items-center space-x-1.5 border-l border-slate-700 pl-3">
              {['USD', 'BDT', 'EUR'].map((c) => (
                <button
                  key={c}
                  onClick={() => setCurrency(c)}
                  className={`text-[10px] px-1 py-0.5 rounded-sm transition-colors ${
                    currency === c ? 'text-white font-semibold underline underline-offset-2' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Mobile hamburger */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-700 hover:text-slate-900"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Brand Logo */}
          <div className="flex items-baseline space-x-2">
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                onSelectCategory('all');
              }}
              className="group flex flex-col"
            >
              <span className="text-2xl sm:text-3xl font-serif tracking-tight text-slate-900 font-normal">
                FANTAIL
              </span>
              <span className="text-[9px] uppercase tracking-[0.25em] text-slate-500 font-medium -mt-1 group-hover:text-slate-900 transition-colors">
                Atelier • Studio
              </span>
            </a>
          </div>

          {/* Desktop Categories Navigation */}
          <nav className="hidden md:flex items-center space-x-6 lg:space-x-8">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => onSelectCategory(cat.value)}
                className={`text-xs uppercase tracking-[0.14em] font-medium transition-colors py-2 relative ${
                  activeCategory === cat.value
                    ? 'text-slate-900'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {cat.label}
                {activeCategory === cat.value && (
                  <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-slate-900"></span>
                )}
              </button>
            ))}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            {/* Search Trigger */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 text-slate-700 hover:text-slate-900 rounded-sm hover:bg-slate-100 transition-colors relative"
              title="Search collection"
            >
              <Search className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Wishlist Trigger */}
            <button
              onClick={() => setIsWishlistOpen(true)}
              className="p-2 text-slate-700 hover:text-slate-900 rounded-sm hover:bg-slate-100 transition-colors relative"
              title="Saved items"
            >
              <Heart className="w-4 h-4 sm:w-5 sm:h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 bg-slate-900 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-medium">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Bag Trigger */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-2 p-2 text-slate-700 hover:text-slate-900 rounded-sm hover:bg-slate-100 transition-colors relative"
              title="Shopping Bag"
            >
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
              {totalItems > 0 && (
                <span className="bg-slate-900 text-white text-[10px] px-1.5 py-0.5 rounded-sm font-medium tracking-tight">
                  {totalItems}
                </span>
              )}
            </button>

            {/* Admin Management Toggle */}
            <button
              onClick={onOpenAdmin}
              className="hidden sm:flex items-center gap-1.5 text-[11px] tracking-wider uppercase border border-slate-200 px-2.5 py-1.5 rounded-sm text-slate-600 hover:text-slate-900 hover:border-slate-400 hover:bg-slate-50 transition-colors"
              title="Inventory & Orders Studio"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Studio DB</span>
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="py-3 px-1 border-t border-slate-100 animate-fadeIn">
            <div className="relative max-w-xl mx-auto flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search cashmere coats, linen shirts, organic tees..."
                autoFocus
                className="w-full bg-slate-50 border border-slate-200 rounded-sm pl-9 pr-10 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3">
          <p className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold px-2">
            Collections
          </p>
          <div className="grid grid-cols-2 gap-2">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => {
                  onSelectCategory(cat.value);
                  setMobileMenuOpen(false);
                }}
                className={`text-left text-xs uppercase tracking-wider py-2 px-2.5 rounded-sm border ${
                  activeCategory === cat.value
                    ? 'border-slate-900 bg-slate-900 text-white font-medium'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            <button
              onClick={() => {
                onOpenAdmin();
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-1.5 text-xs text-slate-600 uppercase tracking-wider py-2"
            >
              <Sliders className="w-4 h-4" />
              <span>Studio Management</span>
            </button>
            <button
              onClick={() => {
                onOpenTracking();
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-1.5 text-xs text-slate-600 uppercase tracking-wider py-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Track Orders</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
