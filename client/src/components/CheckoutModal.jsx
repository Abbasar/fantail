import React, { useState } from 'react';
import { X, CheckCircle2, ShieldCheck, CreditCard, Banknote, Smartphone, ArrowRight, Loader2, Copy } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CheckoutModal({ isOpen, onClose, onOrderPlaced }) {
  if (!isOpen) return null;

  const { cart, subtotal, discount, shippingFee, total, clearCart, formatPrice } = useCart();

  const [step, setStep] = useState(1); // 1: Shipping, 2: Payment, 3: Completed
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [orderResult, setOrderResult] = useState(null);
  const [copied, setCopied] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    shipping_address: '',
    city: 'Dhaka',
    postal_code: '',
    payment_method: 'cod', // cod, card, bkash
    notes: ''
  });

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleNextToPayment = (e) => {
    e.preventDefault();
    if (!formData.customer_name || !formData.customer_email || !formData.customer_phone || !formData.shipping_address) {
      setError('Please fill in all required shipping fields.');
      return;
    }
    setError(null);
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    setError(null);

    try {
      const payload = {
        ...formData,
        subtotal,
        discount,
        shipping_fee: shippingFee,
        total_amount: total,
        items: cart
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to place order');
      }

      setOrderResult(data);
      clearCart();
      setStep(3);
      if (onOrderPlaced) onOrderPlaced(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = () => {
    if (orderResult?.orderId) {
      navigator.clipboard.writeText(orderResult.orderId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="relative bg-white border border-slate-200 rounded-sm shadow-xl max-w-2xl w-full p-6 sm:p-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
          <div>
            <h2 className="text-lg font-serif text-slate-900">
              {step === 3 ? 'Order Confirmed' : 'Checkout & Order Placement'}
            </h2>
            <p className="text-xs text-slate-500 uppercase tracking-wider">
              {step === 1 && 'Step 1 of 2: Shipping Destination'}
              {step === 2 && 'Step 2 of 2: Payment Verification'}
              {step === 3 && 'Order Tracking Reference'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-sm hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-sm">
            {error}
          </div>
        )}

        {/* STEP 1: Shipping Address Form */}
        {step === 1 && (
          <form onSubmit={handleNextToPayment} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  name="customer_name"
                  value={formData.customer_name}
                  onChange={handleChange}
                  placeholder="e.g. Arafat Hossain"
                  required
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  name="customer_email"
                  value={formData.customer_email}
                  onChange={handleChange}
                  placeholder="arafat@example.com"
                  required
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Contact Phone *</label>
                <input
                  type="tel"
                  name="customer_phone"
                  value={formData.customer_phone}
                  onChange={handleChange}
                  placeholder="+880 1700 000000"
                  required
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">City / Region *</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Dhaka / Chittagong / International"
                  required
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Complete Delivery Address *</label>
              <textarea
                name="shipping_address"
                rows="2"
                value={formData.shipping_address}
                onChange={handleChange}
                placeholder="House / Road / Apartment / Block details..."
                required
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Postal Code (Optional)</label>
                <input
                  type="text"
                  name="postal_code"
                  value={formData.postal_code}
                  onChange={handleChange}
                  placeholder="1212"
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Order Notes (Optional)</label>
                <input
                  type="text"
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Gate code, gift packaging note..."
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400"
                />
              </div>
            </div>

            {/* Quick mini-summary */}
            <div className="bg-slate-50 p-3 rounded-sm border border-slate-200 text-xs flex justify-between items-center mt-4">
              <span className="text-slate-600">Total payable ({cart.length} unique items)</span>
              <span className="font-semibold text-slate-900 text-sm">{formatPrice(total)}</span>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                className="bg-slate-900 hover:bg-black text-white text-xs uppercase tracking-widest font-semibold px-6 py-3 rounded-sm shadow-sm flex items-center gap-2 transition-colors"
              >
                <span>Continue to Payment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: Payment Method */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-medium text-slate-700 uppercase tracking-wider mb-3">
                Select Preferred Payment Mode
              </label>

              <div className="space-y-2.5">
                {[
                  {
                    id: 'cod',
                    label: 'Cash on Delivery (COD)',
                    desc: 'Pay cash or card when your garment arrives at your doorstep.',
                    icon: Banknote
                  },
                  {
                    id: 'bkash',
                    label: 'Mobile Banking (bKash / Nagad)',
                    desc: 'Instant checkout via simulated mobile wallet gateway.',
                    icon: Smartphone
                  },
                  {
                    id: 'card',
                    label: 'Debit / Credit Card',
                    desc: 'Visa, Mastercard, Amex with 256-bit encryption.',
                    icon: CreditCard
                  }
                ].map((pm) => {
                  const Icon = pm.icon;
                  return (
                    <label
                      key={pm.id}
                      className={`flex items-start gap-3 p-3.5 border rounded-sm cursor-pointer transition-all ${
                        formData.payment_method === pm.id
                          ? 'border-slate-900 bg-slate-50/70 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment_method"
                        value={pm.id}
                        checked={formData.payment_method === pm.id}
                        onChange={handleChange}
                        className="mt-1 text-slate-900 focus:ring-slate-900"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4 text-slate-700" />
                          <span className="text-xs font-semibold text-slate-900">{pm.label}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{pm.desc}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Recipient summary */}
            <div className="bg-slate-50 p-3 rounded-sm border border-slate-200 text-xs space-y-1">
              <div className="flex justify-between text-slate-600">
                <span>Shipping to:</span>
                <span className="font-medium text-slate-900">{formData.customer_name}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Address:</span>
                <span className="font-medium text-slate-900 truncate max-w-xs">{formData.shipping_address}, {formData.city}</span>
              </div>
              <div className="flex justify-between text-slate-900 font-semibold pt-1 border-t border-slate-200">
                <span>Total Due:</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-xs text-slate-500 hover:text-slate-800 uppercase tracking-wider"
              >
                Back to Address
              </button>

              <button
                type="button"
                onClick={handlePlaceOrder}
                disabled={loading}
                className="bg-slate-900 hover:bg-black text-white text-xs uppercase tracking-widest font-semibold px-6 py-3 rounded-sm shadow-sm flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing in MySQL...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Authorize & Place Order</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Order Completed Confirmation */}
        {step === 3 && orderResult && (
          <div className="text-center py-4 space-y-5 animate-fadeIn">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-xl font-serif text-slate-900 mb-1">Thank You for Your Order</h3>
              <p className="text-xs text-slate-600 max-w-sm mx-auto">
                Your bespoke order has been committed to our MySQL database. A confirmation has been registered for <strong>{formData.customer_email}</strong>.
              </p>
            </div>

            {/* Order Tracking Code Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-sm p-4 max-w-md mx-auto">
              <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-1 font-semibold">
                Order Tracking Reference
              </p>
              <div className="flex items-center justify-center gap-2 font-mono text-base font-bold text-slate-900">
                <span>{orderResult.orderId}</span>
                <button
                  onClick={handleCopyCode}
                  className="p-1 hover:bg-slate-200 rounded-sm text-slate-500"
                  title="Copy code"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              {copied && <span className="text-[10px] text-emerald-600">Copied to clipboard!</span>}
              <p className="text-[11px] text-slate-500 mt-2">
                Estimated Delivery: 2-4 business days. Status: <strong>Processing</strong>
              </p>
            </div>

            <div className="pt-3">
              <button
                onClick={onClose}
                className="bg-slate-900 hover:bg-black text-white text-xs uppercase tracking-widest font-semibold px-8 py-3 rounded-sm transition-colors"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
