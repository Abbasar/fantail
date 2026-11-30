import React, { useState } from 'react';
import { X, Lock, Mail, User, Phone, MapPin, ArrowRight, Loader2, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal() {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    authModalMode,
    setAuthModalMode,
    login,
    register,
    quickDemoLogin
  } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    city: 'Dhaka'
  });

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (authModalMode === 'login') {
        const res = await login(formData.email, formData.password);
        if (!res.success) throw new Error('Invalid credentials');
      } else {
        const res = await register(formData);
        if (!res.success) throw new Error('Registration failed');
      }
    } catch (err) {
      setError(err.message || 'Authentication error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="relative bg-white border border-slate-200 rounded-sm shadow-2xl max-w-md w-full p-6 sm:p-8">
        {/* Close Button */}
        <button
          onClick={() => setIsAuthModalOpen(false)}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700 rounded-sm hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand Header */}
        <div className="text-center mb-6">
          <span className="text-2xl font-serif text-slate-900 tracking-tight">FANTAIL</span>
          <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500 font-medium">
            Atelier Account Portal
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 mb-6">
          <button
            type="button"
            onClick={() => {
              setAuthModalMode('login');
              setError(null);
            }}
            className={`flex-1 pb-3 text-xs uppercase tracking-wider font-semibold transition-colors relative ${
              authModalMode === 'login'
                ? 'text-slate-900'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            Sign In
            {authModalMode === 'login' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-slate-900" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setAuthModalMode('register');
              setError(null);
            }}
            className={`flex-1 pb-3 text-xs uppercase tracking-wider font-semibold transition-colors relative ${
              authModalMode === 'register'
                ? 'text-slate-900'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            Create Account
            {authModalMode === 'register' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-slate-900" />
            )}
          </button>
        </div>

        {/* Quick Demo Login Credentials Bar */}
        <div className="mb-6 p-3 bg-slate-50 border border-slate-200 rounded-sm space-y-2">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-slate-800" /> Instant Demo Access
            </span>
            <span>One-Click</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => quickDemoLogin('admin')}
              className="py-1.5 px-2 bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 rounded-sm text-[11px] font-medium transition-colors flex items-center justify-center gap-1 shadow-xs"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-slate-900" />
              <span>Demo Admin</span>
            </button>
            <button
              type="button"
              onClick={() => quickDemoLogin('customer')}
              className="py-1.5 px-2 bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 rounded-sm text-[11px] font-medium transition-colors flex items-center justify-center gap-1 shadow-xs"
            >
              <User className="w-3.5 h-3.5 text-slate-900" />
              <span>Demo Customer</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-sm">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {authModalMode === 'register' && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Tanvir Rahman"
                  className="w-full text-xs pl-9 pr-3 py-2.5 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400 bg-slate-50/50"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Email Address *</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="you@domain.com"
                className="w-full text-xs pl-9 pr-3 py-2.5 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400 bg-slate-50/50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Password *</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
                className="w-full text-xs pl-9 pr-3 py-2.5 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400 bg-slate-50/50"
              />
            </div>
          </div>

          {authModalMode === 'register' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Phone Number</label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3 pointer-events-none" />
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+880 17..."
                      className="w-full text-xs pl-8 pr-2 py-2.5 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400 bg-slate-50/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">City</label>
                  <div className="relative">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3 pointer-events-none" />
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder="Dhaka"
                      className="w-full text-xs pl-8 pr-2 py-2.5 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400 bg-slate-50/50"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Delivery Address</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Street / Apartment details"
                  className="w-full text-xs px-3 py-2.5 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400 bg-slate-50/50"
                />
              </div>
            </>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 hover:bg-black text-white text-xs uppercase tracking-widest font-semibold py-3 px-4 rounded-sm shadow-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying with MySQL...</span>
                </>
              ) : (
                <>
                  <span>{authModalMode === 'login' ? 'Sign In to Atelier' : 'Create Customer Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>

        <p className="text-[10px] text-center text-slate-400 mt-4">
          Protected by Fantail encrypted atelier sessions.
        </p>
      </div>
    </div>
  );
}
