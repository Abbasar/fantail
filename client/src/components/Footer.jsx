import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck, Sliders, Globe } from 'lucide-react';

export default function Footer({ onOpenAdmin, onOpenTracking, onSelectCategory }) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      if (res.ok) {
        setSubscribed(true);
        setEmail('');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-white border-t border-slate-200 pt-16 pb-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-200">
          {/* Brand & Manifesto */}
          <div className="md:col-span-5 space-y-4">
            <div>
              <span className="text-2xl font-serif tracking-tight text-slate-900">FANTAIL</span>
              <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500 font-medium">
                Atelier • Modern Minimalist Apparel
              </p>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed max-w-sm">
              We design timeless garments rooted in Scandinavian restraint and architectural volume. Built with 100% GOTS organic cotton, Normandy flax linen, and extrafine virgin wool.
            </p>
            <div className="flex items-center gap-4 text-xs text-slate-500 pt-2">
              <span className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" /> Copenhagen & Dhaka
              </span>
              <span>•</span>
              <span>Zero Overproduction</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs uppercase tracking-widest font-semibold text-slate-900">
              Wardrobe
            </h4>
            <ul className="space-y-2 text-xs text-slate-600">
              {['outerwear', 'shirts', 'knitwear', 'trousers', 'essentials'].map((cat) => (
                <li key={cat}>
                  <button
                    onClick={() => onSelectCategory(cat)}
                    className="hover:text-slate-900 capitalize transition-colors"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Client Concierge */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs uppercase tracking-widest font-semibold text-slate-900">
              Concierge
            </h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>
                <button onClick={onOpenTracking} className="hover:text-slate-900 transition-colors flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Order Tracking</span>
                </button>
              </li>
              <li>
                <button onClick={onOpenAdmin} className="hover:text-slate-900 transition-colors flex items-center gap-1">
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Studio Portal</span>
                </button>
              </li>
              <li><span className="hover:text-slate-900 cursor-pointer">Garment Care Guide</span></li>
              <li><span className="hover:text-slate-900 cursor-pointer">Complimentary Returns</span></li>
            </ul>
          </div>

          {/* Newsletter Box */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs uppercase tracking-widest font-semibold text-slate-900">
              The Atelier Journal
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Receive limited capsule notices, private seasonal drops, and fabric essays.
            </p>

            {subscribed ? (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-sm text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>You have been subscribed to the private register.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                    className="w-full text-xs px-3 py-2.5 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400 bg-slate-50/50"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="absolute right-1 top-1 bottom-1 px-3 bg-slate-900 hover:bg-black text-white text-xs rounded-sm transition-colors flex items-center"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-[10px] text-slate-400">
                  Unsubscribe anytime. We respect your digital peace.
                </p>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Credits */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} FANTAIL Atelier Inc. All rights reserved.</p>
          <div className="flex items-center space-x-6 text-[11px]">
            <span>Privacy Manifesto</span>
            <span>Terms of Service</span>
            <span>Sustainable Sourcing</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
