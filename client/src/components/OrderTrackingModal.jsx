import React, { useState } from 'react';
import { X, Search, PackageCheck, Truck, CheckCircle2, Clock, AlertCircle, Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function OrderTrackingModal({ isOpen, onClose, initialOrderId = '' }) {
  if (!isOpen) return null;

  const { formatPrice } = useCart();
  const [orderId, setOrderId] = useState(initialOrderId);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleTrack = async (e) => {
    e?.preventDefault();
    if (!orderId.trim()) return;

    setLoading(true);
    setError(null);
    setOrder(null);

    try {
      try {
        const res = await fetch(`/api/orders/${orderId.trim()}`);
        if (res.ok) {
          const data = await res.json();
          setOrder(data);
          return;
        }
      } catch (e) {
        console.warn('API lookup, checking local registry:', e);
      }

      // Check local storage registry
      try {
        const local = JSON.parse(localStorage.getItem('fantail_orders') || '[]');
        const found = local.find(o => o.id?.toUpperCase() === orderId.trim().toUpperCase());
        if (found) {
          setOrder(found);
          return;
        }
      } catch (e) {
        console.error(e);
      }

      setError('Order not found. Please verify your tracking ID (e.g. FNT-123456).');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { label: 'Order Received', desc: 'Verified in Atelier', icon: Clock },
    { label: 'Processing', desc: 'Hand-tailored & inspected', icon: PackageCheck },
    { label: 'Shipped', desc: 'In transit with courier', icon: Truck },
    { label: 'Delivered', desc: 'Successfully handed over', icon: CheckCircle2 }
  ];

  const getStepIndex = (status) => {
    switch (status?.toLowerCase()) {
      case 'processing': return 1;
      case 'shipped': return 2;
      case 'delivered': return 3;
      default: return 0;
    }
  };

  const currentStep = getStepIndex(order?.status);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="relative bg-white border border-slate-200 rounded-sm shadow-xl max-w-xl w-full p-6 sm:p-8">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
          <div>
            <h2 className="text-lg font-serif text-slate-900">Track Garment Delivery</h2>
            <p className="text-xs text-slate-500 uppercase tracking-wider">Live Atelier Logistics</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-sm hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Input bar */}
        <form onSubmit={handleTrack} className="flex gap-2 mb-6">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value.toUpperCase())}
              placeholder="Enter Order Reference (e.g. FNT-123456)"
              className="w-full pl-9 pr-3 py-2.5 text-xs font-mono uppercase border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400 bg-slate-50/50"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-slate-900 hover:bg-black text-white text-xs uppercase tracking-widest font-semibold px-5 py-2.5 rounded-sm transition-colors disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Track'}
          </button>
        </form>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-sm flex items-center gap-2 mb-4">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {order && (
          <div className="space-y-6 animate-fadeIn">
            {/* Status Timeline */}
            <div className="bg-slate-50 border border-slate-200 rounded-sm p-4">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-800">
                  Status: <span className="text-slate-900 underline underline-offset-4">{order.status}</span>
                </span>
                <span className="text-[11px] text-slate-500">
                  Placed on: {new Date(order.created_at).toLocaleDateString()}
                </span>
              </div>

              {/* Progress Steps */}
              <div className="grid grid-cols-4 gap-2 pt-2">
                {steps.map((st, idx) => {
                  const Icon = st.icon;
                  const isDone = idx <= currentStep;
                  return (
                    <div key={st.label} className="flex flex-col items-center text-center">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors mb-1.5 ${
                          isDone
                            ? 'bg-slate-900 border-slate-900 text-white'
                            : 'bg-white border-slate-200 text-slate-400'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className={`text-[10px] font-semibold uppercase tracking-tight ${isDone ? 'text-slate-900' : 'text-slate-400'}`}>
                        {st.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recipient & Summary */}
            <div className="border border-slate-200 rounded-sm p-4 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Recipient:</span>
                <span className="font-medium text-slate-900">{order.customer_name} ({order.customer_phone})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Address:</span>
                <span className="font-medium text-slate-900 text-right">{order.shipping_address}, {order.city}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment:</span>
                <span className="font-medium text-slate-900 uppercase">{order.payment_method}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-100 font-semibold text-slate-900">
                <span>Total Amount:</span>
                <span>{formatPrice(order.total_amount)}</span>
              </div>
            </div>

            {/* Items */}
            {order.items && order.items.length > 0 && (
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold mb-2">
                  Garments in this package:
                </p>
                <div className="space-y-2">
                  {order.items.map((it, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-2 bg-slate-50/70 border border-slate-200 rounded-sm text-xs">
                      {it.image && (
                        <img src={it.image} alt={it.title} className="w-10 h-12 object-cover rounded-sm border border-slate-200" />
                      )}
                      <div className="flex-1">
                        <p className="font-medium text-slate-900">{it.title}</p>
                        <p className="text-[10px] text-slate-500">{it.selectedColor} • Size {it.selectedSize} × {it.quantity}</p>
                      </div>
                      <span className="font-semibold text-slate-900">{formatPrice(it.price * it.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
