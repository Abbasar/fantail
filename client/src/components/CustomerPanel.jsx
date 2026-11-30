import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Package,
  Heart,
  MapPin,
  Phone,
  Mail,
  ShieldCheck,
  LogOut,
  Clock,
  CheckCircle2,
  ExternalLink,
  ShoppingBag,
  RefreshCw,
  Edit2,
  Check
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function CustomerPanel({ isOpen, onClose, onOpenTracking }) {
  if (!isOpen) return null;

  const { user, token, logout, updateProfile } = useAuth();
  const { formatPrice, addToCart } = useCart();
  const { wishlist, removeFromWishlist } = useWishlist();

  const [activeTab, setActiveTab] = useState('orders'); // orders, profile, wishlist
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Profile Edit State
  const [editMode, setEditMode] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || 'Dhaka',
    postal_code: user?.postal_code || ''
  });
  const [savedNotice, setSavedNotice] = useState(false);

  const fetchCustomerOrders = async () => {
    setLoadingOrders(true);
    try {
      if (token && token.length > 20) {
        const res = await fetch('/api/customer/orders', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setOrders(data);
          setLoadingOrders(false);
          return;
        }
      }
    } catch (e) {
      console.warn('API error, using local orders:', e);
    }

    // Fallback to local storage orders
    try {
      const local = JSON.parse(localStorage.getItem('fantail_orders') || '[]');
      const filtered = user?.email
        ? local.filter(o => o.customer_email?.toLowerCase() === user.email.toLowerCase())
        : local;
      setOrders(filtered);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    fetchCustomerOrders();
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await updateProfile(profileForm);
    setEditMode(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="relative bg-white border border-slate-200 rounded-sm shadow-2xl max-w-3xl w-full p-6 sm:p-8 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-200 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-800 font-serif text-lg font-bold">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-serif text-slate-900">{user?.name}</h2>
                <span className="text-[10px] uppercase tracking-wider font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-sm border border-slate-200">
                  {user?.role === 'admin' ? 'Atelier Admin' : 'Customer Account'}
                </span>
              </div>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                logout();
                onClose();
              }}
              className="text-xs text-slate-500 hover:text-rose-600 px-2.5 py-1.5 border border-slate-200 hover:border-rose-200 rounded-sm transition-colors flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-sm hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {savedNotice && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Profile details updated successfully!</span>
          </div>
        )}

        {/* Tab Switcher */}
        <div className="flex gap-6 border-b border-slate-200 mb-6 text-xs font-medium">
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 uppercase tracking-wider flex items-center gap-1.5 transition-colors relative ${
              activeTab === 'orders' ? 'text-slate-900 font-semibold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>My Orders ({orders.length})</span>
            {activeTab === 'orders' && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-slate-900" />}
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`pb-3 uppercase tracking-wider flex items-center gap-1.5 transition-colors relative ${
              activeTab === 'profile' ? 'text-slate-900 font-semibold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Shipping & Profile</span>
            {activeTab === 'profile' && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-slate-900" />}
          </button>

          <button
            onClick={() => setActiveTab('wishlist')}
            className={`pb-3 uppercase tracking-wider flex items-center gap-1.5 transition-colors relative ${
              activeTab === 'wishlist' ? 'text-slate-900 font-semibold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Heart className="w-4 h-4" />
            <span>Saved Capsule ({wishlist.length})</span>
            {activeTab === 'wishlist' && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-slate-900" />}
          </button>

          {activeTab === 'orders' && (
            <button
              onClick={fetchCustomerOrders}
              className="ml-auto pb-3 text-slate-400 hover:text-slate-700 flex items-center gap-1 text-[11px]"
              title="Refresh"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingOrders ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>
          )}
        </div>

        {/* TAB 1: My Orders */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="text-center py-12 bg-slate-50 border border-slate-200 rounded-sm p-6 space-y-3">
                <Package className="w-8 h-8 text-slate-400 mx-auto" />
                <h4 className="text-sm font-medium text-slate-800">No past garment orders yet</h4>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  When you acquire garments from our collection, your full tracking and receipt records will appear here.
                </p>
                <button
                  onClick={onClose}
                  className="bg-slate-900 hover:bg-black text-white text-xs uppercase tracking-widest px-5 py-2 rounded-sm transition-colors"
                >
                  Explore Collection
                </button>
              </div>
            ) : (
              orders.map((ord) => (
                <div key={ord.id} className="border border-slate-200 rounded-sm p-4 bg-white hover:border-slate-300 transition-all space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-900">{ord.id}</span>
                        <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-sm bg-slate-100 text-slate-700 border border-slate-200">
                          {ord.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Placed on {new Date(ord.created_at).toLocaleDateString()} • {ord.payment_method?.toUpperCase()}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-xs text-slate-400 block">Total</span>
                        <span className="text-sm font-bold text-slate-900">{formatPrice(ord.total_amount)}</span>
                      </div>
                      <button
                        onClick={() => {
                          onClose();
                          if (onOpenTracking) onOpenTracking(ord.id);
                        }}
                        className="text-xs text-slate-800 hover:text-black font-semibold border border-slate-200 px-3 py-1.5 rounded-sm hover:bg-slate-50 flex items-center gap-1"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Track</span>
                      </button>
                    </div>
                  </div>

                  {/* Order items */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {ord.items && ord.items.map((it, idx) => (
                      <div key={idx} className="flex items-center gap-2.5 p-2 bg-slate-50/60 rounded-sm">
                        {it.image && (
                          <img src={it.image} alt={it.title} className="w-9 h-11 object-cover rounded-sm border border-slate-200 shrink-0" />
                        )}
                        <div className="flex-1 truncate">
                          <p className="font-medium text-slate-900 truncate">{it.title}</p>
                          <p className="text-[10px] text-slate-500">{it.selectedColor} • Size {it.selectedSize} × {it.quantity}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Payment reference */}
                  <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1">
                    <span>Transaction Ref: <code className="text-slate-600 font-mono">{ord.transaction_id || 'VERIFIED'}</code></span>
                    <span>Status: <strong className="text-slate-700">{ord.payment_status || 'Paid'}</strong></span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: Shipping & Profile */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            {!editMode ? (
              <div className="bg-slate-50 border border-slate-200 rounded-sm p-5 space-y-4">
                <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                    Saved Details
                  </h3>
                  <button
                    onClick={() => setEditMode(true)}
                    className="text-xs text-slate-700 hover:text-slate-900 font-medium flex items-center gap-1"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit Profile</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Full Name</span>
                    <span className="font-medium text-slate-900">{user?.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Email</span>
                    <span className="font-medium text-slate-900">{user?.email}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Phone</span>
                    <span className="font-medium text-slate-900">{user?.phone || 'Not added'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">City</span>
                    <span className="font-medium text-slate-900">{user?.city || 'Dhaka'}</span>
                  </div>
                </div>

                <div>
                  <span className="text-slate-400 block text-[10px] uppercase mb-1">Default Delivery Address</span>
                  <p className="text-xs font-medium text-slate-900 bg-white p-3 rounded-sm border border-slate-200">
                    {user?.address || 'No address saved yet. Click edit to set your default shipping destination.'}
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      required
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Phone Number</label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">City</label>
                    <input
                      type="text"
                      value={profileForm.city}
                      onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Postal Code</label>
                    <input
                      type="text"
                      value={profileForm.postal_code}
                      onChange={(e) => setProfileForm({ ...profileForm, postal_code: e.target.value })}
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Delivery Address</label>
                  <textarea
                    rows="2"
                    value={profileForm.address}
                    onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditMode(false)}
                    className="px-4 py-2 border border-slate-200 rounded-sm text-xs text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-slate-900 hover:bg-black text-white text-xs font-semibold rounded-sm transition-colors"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 3: Saved Capsule (Wishlist) */}
        {activeTab === 'wishlist' && (
          <div className="space-y-4">
            {wishlist.length === 0 ? (
              <div className="text-center py-12 bg-slate-50 border border-slate-200 rounded-sm p-6 space-y-2">
                <Heart className="w-8 h-8 text-slate-400 mx-auto" />
                <h4 className="text-sm font-medium text-slate-800">Your wishlist is empty</h4>
                <p className="text-xs text-slate-500">Save items by clicking the heart icon on any garment card.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {wishlist.map((it) => (
                  <div key={it.id} className="flex gap-3 p-3 border border-slate-200 rounded-sm bg-white items-center">
                    <img src={it.images && it.images[0]} alt={it.title} className="w-16 h-20 object-cover rounded-sm border border-slate-200 shrink-0" />
                    <div className="flex-1 truncate">
                      <h4 className="text-xs font-medium text-slate-900 truncate">{it.title}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">{formatPrice(it.price)}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          onClick={() => {
                            addToCart(it);
                            removeFromWishlist(it.id);
                          }}
                          className="text-[10px] uppercase font-semibold bg-slate-900 hover:bg-black text-white px-2.5 py-1 rounded-sm"
                        >
                          Move to Bag
                        </button>
                        <button
                          onClick={() => removeFromWishlist(it.id)}
                          className="text-[10px] text-slate-400 hover:text-rose-600 underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
