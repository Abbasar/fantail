import React, { useState, useEffect } from 'react';
import { X, Heart, Star, Check, ShieldCheck, Truck, RotateCcw, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function ProductQuickView({ product, onClose }) {
  if (!product) return null;

  const { addToCart, formatPrice } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState(
    product.colors && product.colors[0] ? product.colors[0].name : 'Default'
  );
  const [selectedSize, setSelectedSize] = useState(
    product.sizes && product.sizes[0] ? product.sizes[0] : 'M'
  );
  const [quantity, setQuantity] = useState(1);
  const [addedNotice, setAddedNotice] = useState(false);
  const [activeTab, setActiveTab] = useState('details'); // details, fabric, reviews

  const isFavorite = isInWishlist(product.id);
  const images = product.images && product.images.length > 0 ? product.images : [];

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleAddToCart = () => {
    addToCart(product, selectedColor, selectedSize, quantity);
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div
        className="relative bg-white border border-slate-200 rounded-sm shadow-xl max-w-4xl w-full max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-white/90 hover:bg-white text-slate-500 hover:text-slate-900 border border-slate-200 rounded-sm transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left Column: Image Gallery */}
          <div className="p-4 sm:p-6 bg-slate-50/60 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-200">
            {/* Main Featured Photo */}
            <div className="relative aspect-[3/4] bg-slate-100 rounded-sm overflow-hidden border border-slate-200 mb-4">
              <img
                src={images[activeImageIndex] || images[0]}
                alt={product.title}
                className="w-full h-full object-cover object-center"
              />
              {product.badge && (
                <span className="absolute top-3 left-3 bg-white/95 text-slate-900 text-[10px] font-semibold tracking-widest uppercase px-2.5 py-1 rounded-sm border border-slate-200 shadow-xs">
                  {product.badge}
                </span>
              )}
            </div>

            {/* Thumbnail selector */}
            {images.length > 1 && (
              <div className="flex gap-2">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-16 h-20 rounded-sm overflow-hidden border transition-all ${
                      activeImageIndex === idx
                        ? 'border-slate-900 ring-1 ring-slate-900'
                        : 'border-slate-200 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Details & Actions */}
          <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div>
              {/* Category & Rating */}
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] uppercase tracking-widest text-slate-500 font-medium">
                  {product.category_name}
                </span>
                <div className="flex items-center gap-1 text-xs text-slate-700">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span className="font-medium">{product.rating || '4.9'}</span>
                  <span className="text-slate-400">({product.reviews_count || 18} reviews)</span>
                </div>
              </div>

              {/* Title */}
              <h2 className="text-xl sm:text-2xl font-serif text-slate-900 mb-2">
                {product.title}
              </h2>

              {/* Price */}
              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-xl font-semibold text-slate-900">
                  {formatPrice(product.price)}
                </span>
                {product.original_price && (
                  <span className="text-sm text-slate-400 line-through">
                    {formatPrice(product.original_price)}
                  </span>
                )}
                {product.original_price && (
                  <span className="text-xs text-rose-700 font-medium bg-rose-50 px-1.5 py-0.5 rounded-sm border border-rose-200">
                    Save {formatPrice(product.original_price - product.price)}
                  </span>
                )}
              </div>

              {/* Color Selection */}
              {product.colors && product.colors.length > 0 && (
                <div className="mb-5">
                  <label className="block text-xs font-medium text-slate-800 uppercase tracking-wider mb-2">
                    Colour: <span className="text-slate-500 font-normal">{selectedColor}</span>
                  </label>
                  <div className="flex items-center gap-2">
                    {product.colors.map((c) => (
                      <button
                        key={c.name}
                        onClick={() => setSelectedColor(c.name)}
                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-sm border text-xs transition-all ${
                          selectedColor === c.name
                            ? 'border-slate-900 bg-slate-50 text-slate-900 font-medium shadow-xs'
                            : 'border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-slate-300"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span>{c.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Selection */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="mb-5">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-medium text-slate-800 uppercase tracking-wider">
                      Select Size
                    </label>
                    <span className="text-[11px] text-slate-500 underline cursor-pointer hover:text-slate-900">
                      Size Guide
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {product.sizes.map((s) => (
                      <button
                        key={s}
                        onClick={() => setSelectedSize(s)}
                        className={`py-2 text-xs font-medium uppercase tracking-wider rounded-sm border transition-all ${
                          selectedSize === s
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity & CTA */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-3">
                  {/* Quantity selector */}
                  <div className="flex items-center border border-slate-200 rounded-sm">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3 py-2.5 text-slate-600 hover:bg-slate-100 text-sm font-medium"
                    >
                      -
                    </button>
                    <span className="px-3 text-xs font-semibold text-slate-900">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-3 py-2.5 text-slate-600 hover:bg-slate-100 text-sm font-medium"
                    >
                      +
                    </button>
                  </div>

                  {/* Add to Cart button */}
                  <button
                    onClick={handleAddToCart}
                    disabled={product.stock <= 0}
                    className="flex-1 bg-slate-900 hover:bg-black text-white text-xs font-medium uppercase tracking-widest py-3 px-6 rounded-sm shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {addedNotice ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span>Item Added To Bag</span>
                      </>
                    ) : product.stock <= 0 ? (
                      <span>Currently Sold Out</span>
                    ) : (
                      <span>Add To Bag • {formatPrice(product.price * quantity)}</span>
                    )}
                  </button>

                  {/* Wishlist toggle button */}
                  <button
                    onClick={() => toggleWishlist(product)}
                    className={`p-3 rounded-sm border transition-colors ${
                      isFavorite
                        ? 'border-rose-200 bg-rose-50 text-rose-600'
                        : 'border-slate-200 text-slate-600 hover:border-slate-400 hover:text-slate-900'
                    }`}
                    title={isFavorite ? 'Saved to Wishlist' : 'Save to Wishlist'}
                  >
                    <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Secondary Tabs */}
              <div className="mt-6 pt-4 border-t border-slate-200">
                <div className="flex gap-4 border-b border-slate-200 mb-3 text-xs font-medium">
                  {['details', 'fabric', 'delivery'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`pb-2 uppercase tracking-wider capitalize transition-colors relative ${
                        activeTab === tab
                          ? 'text-slate-900 font-semibold'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {tab === 'details' ? 'Description' : tab === 'fabric' ? 'Material & Care' : 'Delivery & Returns'}
                      {activeTab === tab && (
                        <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-slate-900" />
                      )}
                    </button>
                  ))}
                </div>

                <div className="text-xs text-slate-600 leading-relaxed min-h-[70px]">
                  {activeTab === 'details' && (
                    <p>{product.description || 'Tailored to perfection with minimalist lines and deliberate seams.'}</p>
                  )}
                  {activeTab === 'fabric' && (
                    <div className="space-y-1">
                      <p className="font-medium text-slate-800">{product.material || '100% Sustainable Organic Textile'}</p>
                      <p>• Machine wash cold delicate cycle or dry clean.</p>
                      <p>• Do not tumble dry. Reshape while damp and dry flat.</p>
                    </div>
                  )}
                  {activeTab === 'delivery' && (
                    <div className="space-y-1">
                      <p className="flex items-center gap-1.5 text-slate-800 font-medium">
                        <Truck className="w-3.5 h-3.5" />
                        <span>Dispatches in 24 hours. Express shipping available.</span>
                      </p>
                      <p className="flex items-center gap-1.5 text-slate-600">
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Hassle-free 30-day exchange and return policy.</span>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom trust row */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-slate-700" />
                <span>Atelier Verified Garment</span>
              </span>
              <span className="flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-slate-700" />
                <span>Zero Microplastics</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
