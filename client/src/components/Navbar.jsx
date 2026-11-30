import React, { useState, useRef, useEffect } from 'react';
import {
  ShoppingBag,
  Heart,
  Search,
  X,
  Sliders,
  Menu,
  ShieldCheck,
  ChevronDown,
  Layers,
  Sparkles,
  User,
  ArrowRight
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar({
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onOpenAdmin,
  onOpenTracking
}) {
  const { totalItems, setIsCartOpen, currency, setCurrency, exchangeRates } = useCart();
  const { wishlist, setIsWishlistOpen } = useWishlist();
  const { user, isAuthenticated, isAdmin, logout, openLogin, setIsCustomerPanelOpen } = useAuth();

  // Dropdown states
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Refs for outside click closing
  const collectionsRef = useRef(null);
  const currencyRef = useRef(null);
  const accountRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (collectionsRef.current && !collectionsRef.current.contains(event.target)) {
        setCollectionsOpen(false);
      }
      if (currencyRef.current && !currencyRef.current.contains(event.target)) {
        setCurrencyOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setAccountOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        // keep search open if there is active text
        if (!searchQuery) setSearchOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [searchQuery]);

  const categories = [
    { label: 'All Garments', value: 'all', desc: 'Browse the full tailored wardrobe' },
    { label: 'Outerwear & Coats', value: 'outerwear', desc: 'Double-faced virgin wool & trench coats' },
    { label: 'Shirts & Linen', value: 'shirts', desc: 'Normandy flax & poplin tunics' },
    { label: 'Knitwear & Sweaters', value: 'knitwear', desc: 'Extrafine Merino & brushed alpaca' },
    { label: 'Trousers & Bottoms', value: 'trousers', desc: 'Pleated wide-leg & relaxed cuts' },
    { label: 'Tees & Essentials', value: 'essentials', desc: '280 GSM heavy organic cotton' },
    { label: 'Accessories & Bags', value: 'accessories', desc: 'Tuscan leather & minimalist goods' }
  ];

  const currentCategoryName =
    categories.find((c) => c.value === activeCategory)?.label || 'Collections';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      {/* 1. Sleek Announcement Top Bar */}
      <div className="bg-[#111315] text-slate-300 text-[11px] py-2 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="uppercase tracking-[0.16em] text-[10px] text-slate-300 font-medium">
              Complimentary Global Delivery Over $150 • Free Returns
            </span>
          </div>

          <div className="flex items-center space-x-5">
            {/* Track Order Direct Link */}
            <button
              onClick={onOpenTracking}
              className="hidden sm:flex items-center gap-1.5 uppercase text-[10px] tracking-wider text-slate-400 hover:text-white transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-slate-300" />
              <span>Track Order</span>
            </button>

            {/* Currency Dropdown */}
            <div className="relative" ref={currencyRef}>
              <button
                type="button"
                onClick={() => setCurrencyOpen(!currencyOpen)}
                className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-300 hover:text-white transition-colors py-0.5 px-1.5 rounded-sm bg-slate-800/80 hover:bg-slate-800 border border-slate-700"
              >
                <span className="font-semibold text-white">{currency}</span>
                <span className="text-slate-400">({exchangeRates[currency]?.symbol})</span>
                <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${currencyOpen ? 'rotate-180' : ''}`} />
              </button>

              {currencyOpen && (
                <div className="absolute right-0 mt-1.5 w-36 bg-white border border-slate-200 rounded-sm shadow-lg py-1 z-50 animate-fadeIn">
                  <div className="px-3 py-1 text-[9px] uppercase tracking-widest text-slate-400 font-semibold border-b border-slate-100">
                    Select Currency
                  </div>
                  {['USD', 'BDT', 'EUR'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        setCurrency(c);
                        setCurrencyOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 transition-colors ${
                        currency === c ? 'text-slate-900 font-semibold bg-slate-50' : 'text-slate-600'
                      }`}
                    >
                      <span>{c} ({exchangeRates[c]?.symbol})</span>
                      {currency === c && <span className="text-emerald-600 text-[10px]">✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Navigation Bar */}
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

          {/* Left / Brand Area */}
          <div className="flex items-center space-x-8 lg:space-x-12">
            {/* Brand Logo */}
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

            {/* Desktop Navigation Links with Clean Dropdowns */}
            <nav className="hidden md:flex items-center space-x-6">
              {/* Collections Dropdown Trigger */}
              <div className="relative" ref={collectionsRef}>
                <button
                  type="button"
                  onClick={() => setCollectionsOpen(!collectionsOpen)}
                  onMouseEnter={() => setCollectionsOpen(true)}
                  className={`flex items-center gap-1.5 text-xs uppercase tracking-[0.15em] font-medium py-2 transition-colors ${
                    collectionsOpen || activeCategory !== 'all'
                      ? 'text-slate-900 font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 text-slate-500" />
                  <span>{activeCategory === 'all' ? 'Collections' : currentCategoryName}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      collectionsOpen ? 'rotate-180 text-slate-900' : 'text-slate-400'
                    }`}
                  />
                </button>

                {/* Collections Mega Dropdown Card */}
                {collectionsOpen && (
                  <div
                    onMouseLeave={() => setCollectionsOpen(false)}
                    className="absolute top-full left-0 mt-2 w-[480px] bg-white border border-slate-200 rounded-sm shadow-xl p-5 z-50 animate-fadeIn"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                      <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">
                        Curated Collections
                      </span>
                      <button
                        onClick={() => {
                          onSelectCategory('all');
                          setCollectionsOpen(false);
                        }}
                        className="text-[11px] text-slate-800 hover:text-black font-semibold flex items-center gap-1 uppercase tracking-wider"
                      >
                        <span>View All Garments</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {categories.map((cat) => (
                        <button
                          key={cat.value}
                          onClick={() => {
                            onSelectCategory(cat.value);
                            setCollectionsOpen(false);
                          }}
                          className={`text-left p-2.5 rounded-sm border transition-all ${
                            activeCategory === cat.value
                              ? 'border-slate-900 bg-slate-50 shadow-xs'
                              : 'border-transparent hover:border-slate-200 hover:bg-slate-50/70'
                          }`}
                        >
                          <div className="text-xs font-medium text-slate-900">{cat.label}</div>
                          <div className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">{cat.desc}</div>
                        </button>
                      ))}
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 bg-slate-50 p-2.5 rounded-sm flex items-center justify-between text-xs text-slate-600">
                      <span className="flex items-center gap-1.5 font-medium text-slate-800">
                        <Sparkles className="w-3.5 h-3.5 text-slate-700" />
                        <span>Autumn / Winter 2026</span>
                      </span>
                      <span className="text-[11px] text-slate-500">Zero Synthetic Blends</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Direct Links */}
              <button
                onClick={() => {
                  onSelectCategory('all');
                  document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="text-xs uppercase tracking-[0.15em] font-medium text-slate-600 hover:text-slate-900 transition-colors py-2"
              >
                New Arrivals
              </button>

              <button
                onClick={() => {
                  document.querySelector('footer')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="text-xs uppercase tracking-[0.15em] font-medium text-slate-600 hover:text-slate-900 transition-colors py-2"
              >
                Atelier Notes
              </button>
            </nav>
          </div>

          {/* Right Action Icons & Dropdown */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Inline / Expandable Search */}
            <div className="relative" ref={searchRef}>
              {searchOpen ? (
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-sm px-2.5 py-1.5 w-48 sm:w-64 animate-fadeIn">
                  <Search className="w-3.5 h-3.5 text-slate-400 mr-2 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search garments..."
                    autoFocus
                    className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
                  />
                  <button
                    onClick={() => {
                      onSearchChange('');
                      setSearchOpen(false);
                    }}
                    className="text-slate-400 hover:text-slate-700 ml-1"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setSearchOpen(true)}
                  className="p-2 text-slate-700 hover:text-slate-900 rounded-sm hover:bg-slate-100 transition-colors"
                  title="Search collection"
                >
                  <Search className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              )}
            </div>

            {/* Wishlist Button */}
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

            {/* Shopping Bag Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-1.5 p-2 text-slate-700 hover:text-slate-900 rounded-sm hover:bg-slate-100 transition-colors relative"
              title="Shopping Bag"
            >
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
              {totalItems > 0 && (
                <span className="bg-slate-900 text-white text-[10px] px-1.5 py-0.5 rounded-sm font-semibold tracking-tight">
                  {totalItems}
                </span>
              )}
            </button>

            {/* Account & Atelier Dropdown */}
            <div className="relative" ref={accountRef}>
              {!isAuthenticated ? (
                <button
                  type="button"
                  onClick={openLogin}
                  className="px-3 py-1.5 rounded-sm border border-slate-200 text-slate-800 hover:border-slate-900 hover:bg-slate-50 transition-colors flex items-center gap-1.5 text-xs font-semibold"
                >
                  <User className="w-3.5 h-3.5 text-slate-700" />
                  <span>Sign In</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setAccountOpen(!accountOpen)}
                  className={`py-1 px-2.5 rounded-sm border transition-colors flex items-center gap-2 ${
                    accountOpen
                      ? 'border-slate-900 bg-slate-50 text-slate-900'
                      : 'border-slate-200 text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                  title="My Account"
                >
                  <div className="w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center text-[10px] font-bold">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-xs font-medium max-w-[80px] sm:max-w-[110px] truncate">
                    {user?.name?.split(' ')[0]}
                  </span>
                  <span className="text-[9px] uppercase font-bold bg-slate-100 text-slate-600 px-1 py-0.2 rounded-xs border border-slate-200">
                    {user?.role}
                  </span>
                  <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${accountOpen ? 'rotate-180' : ''}`} />
                </button>
              )}

              {accountOpen && isAuthenticated && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-sm shadow-xl py-1.5 z-50 animate-fadeIn">
                  <div className="px-3.5 py-2.5 border-b border-slate-100">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {user?.name}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">
                      {user?.email}
                    </p>
                    <span className="inline-block mt-1 text-[9px] uppercase tracking-wider font-bold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded-xs border border-slate-200">
                      {user?.role === 'admin' ? 'Atelier Administrator' : 'Verified Customer'}
                    </span>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={() => {
                        setIsCustomerPanelOpen(true);
                        setAccountOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 transition-colors font-medium"
                    >
                      <User className="w-4 h-4 text-slate-600" />
                      <span>My Profile & Orders</span>
                    </button>

                    {isAdmin && (
                      <button
                        onClick={() => {
                          onOpenAdmin();
                          setAccountOpen(false);
                        }}
                        className="w-full text-left px-3.5 py-2 text-xs text-slate-900 hover:bg-slate-50 flex items-center gap-2.5 transition-colors font-semibold"
                      >
                        <Sliders className="w-4 h-4 text-slate-900" />
                        <div className="flex-1 flex items-center justify-between">
                          <span>Studio Command Portal</span>
                          <span className="text-[9px] bg-slate-900 text-white px-1.5 py-0.2 rounded-xs">Admin</span>
                        </div>
                      </button>
                    )}

                    <button
                      onClick={() => {
                        onOpenTracking();
                        setAccountOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4 text-slate-500" />
                      <span>Track Active Order</span>
                    </button>

                    <button
                      onClick={() => {
                        setIsWishlistOpen(true);
                        setAccountOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 transition-colors"
                    >
                      <Heart className="w-4 h-4 text-slate-500" />
                      <span>Saved Capsule ({wishlist.length})</span>
                    </button>
                  </div>

                  <div className="pt-1 border-t border-slate-100 px-2 py-1">
                    <button
                      onClick={() => {
                        logout();
                        setAccountOpen(false);
                      }}
                      className="w-full text-left px-2 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-xs flex items-center gap-2 transition-colors font-medium"
                    >
                      <span>Sign Out from Session</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3">
          <p className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold px-2">
            Collections Dropdown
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
