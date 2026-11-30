import React, { useState } from 'react';
import { Heart, Eye, ShoppingBag, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function ProductCard({ product, onQuickView }) {
  const { addToCart, formatPrice } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [selectedColor, setSelectedColor] = useState(
    product.colors && product.colors[0] ? product.colors[0].name : 'Default'
  );
  const [selectedSize, setSelectedSize] = useState(
    product.sizes && product.sizes[0] ? product.sizes[0] : 'M'
  );
  const [addedNotice, setAddedNotice] = useState(false);

  const isFavorite = isInWishlist(product.id);
  const primaryImage = product.images && product.images[0] ? product.images[0] : '';
  const secondaryImage = product.images && product.images[1] ? product.images[1] : primaryImage;

  const handleQuickAdd = (e) => {
    e.stopPropagation();
    addToCart(product, selectedColor, selectedSize, 1);
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 1800);
  };

  return (
    <article className="group bg-white border border-slate-200 rounded-sm shadow-sm hover:shadow-subtle-hover hover:border-slate-300 transition-all duration-300 flex flex-col justify-between overflow-hidden">
      {/* Media Container */}
      <div className="relative aspect-[3/4] bg-slate-100 overflow-hidden cursor-pointer" onClick={() => onQuickView(product)}>
        <img
          src={primaryImage}
          alt={product.title}
          loading="lazy"
          className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-700 ease-out"
        />

        {/* Top Badges & Actions */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
          {product.badge ? (
            <span className="pointer-events-auto bg-white/95 backdrop-blur-sm text-slate-800 text-[10px] font-semibold tracking-widest uppercase px-2 py-0.5 rounded-sm border border-slate-200/80 shadow-xs">
              {product.badge}
            </span>
          ) : (
            <span></span>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product);
            }}
            className={`pointer-events-auto p-1.5 rounded-sm backdrop-blur-sm border transition-all ${
              isFavorite
                ? 'bg-rose-50 border-rose-200 text-rose-600'
                : 'bg-white/90 border-slate-200/80 text-slate-600 hover:text-slate-900 hover:bg-white'
            }`}
            title={isFavorite ? 'Remove from wishlist' : 'Save to wishlist'}
          >
            <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-rose-500' : ''}`} />
          </button>
        </div>

        {/* Hover Quick Action Buttons bar */}
        <div className="absolute inset-x-2 bottom-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-auto">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            className="flex-1 bg-white/95 hover:bg-white text-slate-900 text-[11px] font-medium uppercase tracking-wider py-2 px-2.5 rounded-sm border border-slate-200 shadow-sm flex items-center justify-center gap-1.5 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Quick View</span>
          </button>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={product.stock <= 0}
            className="flex-1 bg-slate-900 hover:bg-black text-white text-[11px] font-medium uppercase tracking-wider py-2 px-2.5 rounded-sm shadow-sm flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
          >
            {addedNotice ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Added</span>
              </>
            ) : product.stock <= 0 ? (
              <span>Sold Out</span>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Content & Details */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between">
        <div>
          {/* Category & Material subtitle */}
          <div className="flex items-center justify-between text-[11px] text-slate-500 uppercase tracking-wider mb-1">
            <span>{product.category_name}</span>
            {product.stock < 10 && product.stock > 0 && (
              <span className="text-amber-600 font-medium lowercase">Only {product.stock} left</span>
            )}
          </div>

          {/* Product Title */}
          <h3
            onClick={() => onQuickView(product)}
            className="text-sm font-medium text-slate-900 hover:text-slate-600 transition-colors cursor-pointer line-clamp-1 mb-1.5"
            title={product.title}
          >
            {product.title}
          </h3>

          {/* Material note */}
          {product.material && (
            <p className="text-[11px] text-slate-500 line-clamp-1 mb-2.5 italic font-serif">
              {product.material}
            </p>
          )}
        </div>

        <div>
          {/* Color & Size Swatches Row */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            {/* Color Swatch Dots */}
            {product.colors && product.colors.length > 0 ? (
              <div className="flex items-center gap-1.5" title={`Selected: ${selectedColor}`}>
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    style={{ backgroundColor: c.hex }}
                    className={`w-3.5 h-3.5 rounded-full border transition-all ${
                      selectedColor === c.name
                        ? 'ring-1 ring-slate-900 ring-offset-1 border-slate-400 scale-110'
                        : 'border-slate-300 hover:scale-105'
                    }`}
                  />
                ))}
              </div>
            ) : <div />}

            {/* Price Display */}
            <div className="flex items-baseline gap-1.5">
              {product.original_price && (
                <span className="text-[11px] text-slate-400 line-through">
                  {formatPrice(product.original_price)}
                </span>
              )}
              <span className="text-sm font-semibold text-slate-900">
                {formatPrice(product.price)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
