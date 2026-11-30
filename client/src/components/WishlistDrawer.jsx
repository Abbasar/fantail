import React from 'react';
import { X, Heart, Trash2, ShoppingBag } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';

export default function WishlistDrawer() {
  const { wishlist, isWishlistOpen, setIsWishlistOpen, removeFromWishlist } = useWishlist();
  const { addToCart, formatPrice } = useCart();

  if (!isWishlistOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fadeIn">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
        onClick={() => setIsWishlistOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white border-l border-slate-200 shadow-2xl flex flex-col justify-between">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-slate-900 fill-slate-900" />
              <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-900">
                Saved Wishlist ({wishlist.length})
              </h2>
            </div>
            <button
              onClick={() => setIsWishlistOpen(false)}
              className="p-1.5 text-slate-500 hover:text-slate-900 rounded-sm hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Items */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 divide-y divide-slate-100">
            {wishlist.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="w-16 h-16 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                  <Heart className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-base font-serif text-slate-900 mb-1">No saved garments yet</h3>
                  <p className="text-xs text-slate-500 max-w-xs">
                    Click the heart icon on any garment card to bookmark your personal capsule.
                  </p>
                </div>
                <button
                  onClick={() => setIsWishlistOpen(false)}
                  className="bg-slate-900 hover:bg-black text-white text-xs uppercase tracking-widest px-6 py-2.5 rounded-sm transition-colors"
                >
                  Explore Collection
                </button>
              </div>
            ) : (
              wishlist.map((item) => (
                <div key={item.id} className="py-4 flex gap-3.5 items-center">
                  <div className="w-20 h-24 bg-slate-100 rounded-sm overflow-hidden border border-slate-200 shrink-0">
                    <img
                      src={item.images && item.images[0]}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <h4 className="text-xs font-medium text-slate-900 line-clamp-1 pr-2">
                          {item.title}
                        </h4>
                        <button
                          onClick={() => removeFromWishlist(item.id)}
                          className="text-slate-400 hover:text-rose-600 transition-colors p-0.5"
                          title="Remove from saved"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{item.category_name}</p>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xs font-semibold text-slate-900">
                        {formatPrice(item.price)}
                      </span>

                      <button
                        onClick={() => {
                          addToCart(item);
                          removeFromWishlist(item.id);
                        }}
                        className="bg-slate-900 hover:bg-black text-white text-[10px] font-medium uppercase tracking-wider py-1.5 px-3 rounded-sm flex items-center gap-1 transition-colors"
                      >
                        <ShoppingBag className="w-3 h-3" />
                        <span>Move to Bag</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
