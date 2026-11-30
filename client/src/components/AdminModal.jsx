import React, { useState, useEffect } from 'react';
import { X, Plus, Package, ShoppingCart, DollarSign, AlertTriangle, Trash2, CheckCircle2, RefreshCw } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function AdminModal({ isOpen, onClose, onProductMutated }) {
  if (!isOpen) return null;

  const { formatPrice } = useCart();
  const [activeTab, setActiveTab] = useState('orders'); // orders, add-product, stats
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  // New Product Form State
  const [newProduct, setNewProduct] = useState({
    title: '',
    category_slug: 'outerwear',
    category_name: 'Outerwear & Coats',
    price: '',
    original_price: '',
    badge: 'NEW',
    material: '100% Organic Italian Linen',
    description: '',
    image_url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
    colors: 'Slate Charcoal, Natural Ecru',
    sizes: 'S, M, L, XL',
    stock: 25
  });

  const categoryMap = {
    outerwear: 'Outerwear & Coats',
    shirts: 'Shirts & Linen',
    knitwear: 'Knitwear & Sweaters',
    trousers: 'Trousers & Bottoms',
    essentials: 'Tees & Essentials',
    accessories: 'Accessories & Bags'
  };

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [resStats, resOrders] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/orders')
      ]);
      const dataStats = await resStats.json();
      const dataOrders = await resOrders.json();
      setStats(dataStats);
      setOrders(dataOrders);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
        setStatusMessage(`Order ${orderId} updated to ${newStatus}`);
        setTimeout(() => setStatusMessage(null), 3000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      const colorList = newProduct.colors.split(',').map((c, i) => ({
        name: c.trim(),
        hex: i === 0 ? '#1e293b' : '#e2e8f0'
      }));
      const sizeList = newProduct.sizes.split(',').map(s => s.trim().toUpperCase());

      const payload = {
        title: newProduct.title,
        category_slug: newProduct.category_slug,
        category_name: categoryMap[newProduct.category_slug] || 'Essentials',
        price: Number(newProduct.price),
        original_price: newProduct.original_price ? Number(newProduct.original_price) : null,
        badge: newProduct.badge || null,
        material: newProduct.material,
        description: newProduct.description,
        images: [newProduct.image_url],
        colors: colorList,
        sizes: sizeList,
        stock: Number(newProduct.stock)
      };

      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setStatusMessage('✨ Garment successfully added to MySQL Database!');
        setTimeout(() => setStatusMessage(null), 3000);
        if (onProductMutated) onProductMutated();
        setActiveTab('orders');
        fetchAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="relative bg-white border border-slate-200 rounded-sm shadow-2xl max-w-4xl w-full p-6 sm:p-8 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-serif text-slate-900">Fantail Atelier Studio Dashboard</h2>
            <span className="text-[10px] bg-slate-900 text-white uppercase tracking-widest px-2 py-0.5 rounded-sm">
              Live MySQL
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-sm hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {statusMessage && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Metrics Grid */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-sm">
              <span className="text-[10px] uppercase tracking-wider text-slate-500 flex items-center gap-1 font-semibold">
                <DollarSign className="w-3.5 h-3.5" /> Total Revenue
              </span>
              <p className="text-lg font-semibold text-slate-900 mt-1">{formatPrice(stats.totalRevenue)}</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-sm">
              <span className="text-[10px] uppercase tracking-wider text-slate-500 flex items-center gap-1 font-semibold">
                <ShoppingCart className="w-3.5 h-3.5" /> Total Orders
              </span>
              <p className="text-lg font-semibold text-slate-900 mt-1">{stats.totalOrders}</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-sm">
              <span className="text-[10px] uppercase tracking-wider text-slate-500 flex items-center gap-1 font-semibold">
                <Package className="w-3.5 h-3.5" /> Products in DB
              </span>
              <p className="text-lg font-semibold text-slate-900 mt-1">{stats.totalProducts}</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-sm">
              <span className="text-[10px] uppercase tracking-wider text-slate-500 flex items-center gap-1 font-semibold">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> Low Stock
              </span>
              <p className="text-lg font-semibold text-amber-700 mt-1">{stats.lowStock}</p>
            </div>
          </div>
        )}

        {/* Tab switcher */}
        <div className="flex gap-4 border-b border-slate-200 mb-6 text-xs font-medium">
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-2 uppercase tracking-wider transition-colors relative ${
              activeTab === 'orders' ? 'text-slate-900 font-semibold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Manage Customer Orders ({orders.length})
            {activeTab === 'orders' && <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-slate-900" />}
          </button>
          <button
            onClick={() => setActiveTab('add-product')}
            className={`pb-2 uppercase tracking-wider transition-colors relative flex items-center gap-1.5 ${
              activeTab === 'add-product' ? 'text-slate-900 font-semibold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add New Garment</span>
            {activeTab === 'add-product' && <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-slate-900" />}
          </button>
          <button
            onClick={fetchAdminData}
            className="ml-auto pb-2 text-slate-500 hover:text-slate-900 flex items-center gap-1"
            title="Refresh database records"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>
        </div>

        {/* Tab 1: Orders Table */}
        {activeTab === 'orders' && (
          <div className="overflow-x-auto">
            {orders.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-8">No customer orders recorded yet.</p>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px]">
                    <th className="p-2.5">Order ID</th>
                    <th className="p-2.5">Customer</th>
                    <th className="p-2.5">Items</th>
                    <th className="p-2.5">Total</th>
                    <th className="p-2.5">Payment</th>
                    <th className="p-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-50/50">
                      <td className="p-2.5 font-mono font-medium text-slate-900">{ord.id}</td>
                      <td className="p-2.5">
                        <div className="font-medium text-slate-900">{ord.customer_name}</div>
                        <div className="text-[10px] text-slate-500">{ord.city} • {ord.customer_phone}</div>
                      </td>
                      <td className="p-2.5">
                        <div className="text-slate-700">
                          {ord.items && ord.items.map((it, idx) => (
                            <div key={idx} className="line-clamp-1">
                              {it.quantity}x {it.title} ({it.selectedSize})
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="p-2.5 font-semibold text-slate-900">{formatPrice(ord.total_amount)}</td>
                      <td className="p-2.5 uppercase text-[10px] font-medium text-slate-600">{ord.payment_method}</td>
                      <td className="p-2.5">
                        <select
                          value={ord.status}
                          onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                          className="text-[11px] font-medium px-2 py-1 bg-white border border-slate-200 rounded-sm focus:outline-none"
                        >
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Tab 2: Add Product Form */}
        {activeTab === 'add-product' && (
          <form onSubmit={handleCreateProduct} className="space-y-4 max-w-2xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Garment Title *</label>
                <input
                  type="text"
                  value={newProduct.title}
                  onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
                  placeholder="e.g. Japanese Poplin Studio Tunic"
                  required
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Category *</label>
                <select
                  value={newProduct.category_slug}
                  onChange={(e) => setNewProduct({ ...newProduct, category_slug: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400 bg-white"
                >
                  <option value="outerwear">Outerwear & Coats</option>
                  <option value="shirts">Shirts & Linen</option>
                  <option value="knitwear">Knitwear & Sweaters</option>
                  <option value="trousers">Trousers & Bottoms</option>
                  <option value="essentials">Tees & Essentials</option>
                  <option value="accessories">Accessories & Bags</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Price ($) *</label>
                <input
                  type="number"
                  step="0.01"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                  placeholder="95.00"
                  required
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Original Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newProduct.original_price}
                  onChange={(e) => setNewProduct({ ...newProduct, original_price: e.target.value })}
                  placeholder="120.00 (optional)"
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Badge Tag</label>
                <input
                  type="text"
                  value={newProduct.badge}
                  onChange={(e) => setNewProduct({ ...newProduct, badge: e.target.value })}
                  placeholder="NEW / LIMITED / ATELIER"
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Material Composition</label>
              <input
                type="text"
                value={newProduct.material}
                onChange={(e) => setNewProduct({ ...newProduct, material: e.target.value })}
                placeholder="e.g. 100% GOTS Organic Cotton, 280 GSM"
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Image URL</label>
              <input
                type="url"
                value={newProduct.image_url}
                onChange={(e) => setNewProduct({ ...newProduct, image_url: e.target.value })}
                placeholder="https://images.unsplash.com/photo-..."
                required
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Colors (comma separated)</label>
                <input
                  type="text"
                  value={newProduct.colors}
                  onChange={(e) => setNewProduct({ ...newProduct, colors: e.target.value })}
                  placeholder="Black, Slate, Ecru"
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Sizes (comma separated)</label>
                <input
                  type="text"
                  value={newProduct.sizes}
                  onChange={(e) => setNewProduct({ ...newProduct, sizes: e.target.value })}
                  placeholder="XS, S, M, L, XL"
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Initial Stock</label>
                <input
                  type="number"
                  value={newProduct.stock}
                  onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Garment Description</label>
              <textarea
                rows="3"
                value={newProduct.description}
                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                placeholder="Architectural cuts, relaxed drape, hand-stitched detailing..."
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-sm focus:outline-none focus:border-slate-400"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="bg-slate-900 hover:bg-black text-white text-xs uppercase tracking-widest font-semibold px-6 py-3 rounded-sm shadow-sm transition-colors flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Save Garment to Database</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
