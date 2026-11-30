import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Package,
  ShoppingCart,
  DollarSign,
  AlertTriangle,
  Trash2,
  CheckCircle2,
  RefreshCw,
  CreditCard,
  Users,
  Shield,
  ShieldAlert,
  Search,
  Filter,
  ArrowUpDown,
  Edit,
  Save,
  Check,
  Ban
} from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function AdminPanel({ isOpen, onClose, onProductMutated }) {
  if (!isOpen) return null;

  const { formatPrice } = useCart();
  const [activeTab, setActiveTab] = useState('overview'); // overview, products, orders, payments, users
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  // Filters & Search
  const [orderFilter, setOrderFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [userSearch, setUserSearch] = useState('');
  const [productSearch, setProductSearch] = useState('');

  // Editing Product State
  const [editingProduct, setEditingProduct] = useState(null);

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
      const [resStats, resOrders, resProducts, resPayments, resUsers] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/orders'),
        fetch('/api/products'),
        fetch('/api/admin/payments'),
        fetch('/api/admin/users')
      ]);

      if (resStats.ok) setStats(await resStats.json());
      if (resOrders.ok) setOrders(await resOrders.json());
      if (resProducts.ok) setProducts(await resProducts.json());
      if (resPayments.ok) setPayments(await resPayments.json());
      if (resUsers.ok) setUsers(await resUsers.json());
    } catch (e) {
      console.error('Failed fetching admin data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const notify = (msg) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3500);
  };

  // ==================== PRODUCT ACTIONS ====================
  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      const colorList = newProduct.colors.split(',').map((c, i) => ({
        name: c.trim(),
        hex: i === 0 ? '#1e293b' : '#e2e8f0'
      }));
      const sizeList = newProduct.sizes.split(',').map((s) => s.trim().toUpperCase());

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
        notify('✨ Garment successfully added to MySQL database!');
        if (onProductMutated) onProductMutated();
        fetchAdminData();
        setNewProduct({
          title: '',
          category_slug: 'outerwear',
          category_name: 'Outerwear & Coats',
          price: '',
          original_price: '',
          badge: 'NEW',
          material: '',
          description: '',
          image_url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
          colors: 'Slate Charcoal, Natural Ecru',
          sizes: 'S, M, L, XL',
          stock: 25
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    try {
      const res = await fetch(`/api/products/${editingProduct.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingProduct)
      });
      if (res.ok) {
        notify(`Garment #${editingProduct.id} updated successfully`);
        setEditingProduct(null);
        if (onProductMutated) onProductMutated();
        fetchAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteProduct = async (id, title) => {
    if (!window.confirm(`Are you sure you want to remove "${title}"?`)) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        notify(`Garment "${title}" deleted from collection`);
        if (onProductMutated) onProductMutated();
        fetchAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAdjustStock = async (product, delta) => {
    const newStock = Math.max(0, (product.stock || 0) + delta);
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...product, stock: newStock })
      });
      if (res.ok) {
        setProducts((prev) =>
          prev.map((p) => (p.id === product.id ? { ...p, stock: newStock } : p))
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  // ==================== ORDER ACTIONS ====================
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
        );
        notify(`Order ${orderId} marked as ${newStatus}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // ==================== PAYMENT ACTIONS ====================
  const handleUpdatePaymentStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`/api/admin/payments/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payment_status: newStatus })
      });
      if (res.ok) {
        setPayments((prev) =>
          prev.map((p) => (p.order_id === orderId ? { ...p, payment_status: newStatus } : p))
        );
        notify(`Payment for order ${orderId} updated to "${newStatus}"`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // ==================== USER ACTIONS ====================
  const handleToggleUserRole = async (userId, currentRole) => {
    const nextRole = currentRole === 'admin' ? 'customer' : 'admin';
    try {
      const res = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: nextRole })
      });
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u))
        );
        notify(`User #${userId} role changed to ${nextRole}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleUserStatus = async (userId, currentStatus) => {
    const nextStatus = currentStatus === 'active' ? 'blocked' : 'active';
    try {
      const res = await fetch(`/api/admin/users/${userId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u))
        );
        notify(`User #${userId} status set to ${nextStatus}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Delete user "${userName}"? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { method: 'DELETE' });
      if (res.ok) {
        setUsers((prev) => prev.filter((u) => u.id !== userId));
        notify(`User account "${userName}" removed`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Filtered views
  const filteredOrders = orders.filter((o) => {
    if (orderFilter === 'all') return true;
    return o.status?.toLowerCase() === orderFilter.toLowerCase();
  });

  const filteredPayments = payments.filter((p) => {
    if (paymentFilter === 'all') return true;
    return p.payment_method?.toLowerCase() === paymentFilter.toLowerCase();
  });

  const filteredUsers = users.filter((u) => {
    if (!userSearch.trim()) return true;
    const term = userSearch.toLowerCase();
    return (
      u.name?.toLowerCase().includes(term) ||
      u.email?.toLowerCase().includes(term) ||
      u.city?.toLowerCase().includes(term)
    );
  });

  const filteredProducts = products.filter((p) => {
    if (!productSearch.trim()) return true;
    const term = productSearch.toLowerCase();
    return (
      p.title?.toLowerCase().includes(term) ||
      p.category_name?.toLowerCase().includes(term) ||
      p.material?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-5 animate-fadeIn">
      <div className="relative bg-white border border-slate-200 rounded-sm shadow-2xl max-w-6xl w-full p-5 sm:p-7 max-h-[95vh] overflow-y-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 mb-5 gap-3">
          <div className="flex items-center gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-serif text-slate-900">Fantail Atelier Command Studio</h2>
                <span className="text-[10px] bg-slate-900 text-white uppercase tracking-widest px-2 py-0.5 rounded-sm font-semibold">
                  MySQL 8 • Live
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Full-stack Enterprise Management: Garments, Orders, Payments & Users
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchAdminData}
              className="text-xs text-slate-600 hover:text-slate-900 border border-slate-200 px-3 py-1.5 rounded-sm hover:bg-slate-50 flex items-center gap-1.5 transition-colors"
              title="Sync latest database rows"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Sync DB</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-sm hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {statusMessage && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-sm flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Studio Tabs Navigation */}
        <div className="flex items-center gap-2 sm:gap-4 border-b border-slate-200 mb-6 text-xs font-medium overflow-x-auto pb-1">
          {[
            { id: 'overview', label: 'Overview', icon: DollarSign },
            { id: 'products', label: `Products (${products.length})`, icon: Package },
            { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingCart },
            { id: 'payments', label: `Payments (${payments.length})`, icon: CreditCard },
            { id: 'users', label: `Users (${users.length})`, icon: Users }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-2.5 px-2 uppercase tracking-wider transition-colors flex items-center gap-1.5 whitespace-nowrap relative ${
                  isActive
                    ? 'text-slate-900 font-semibold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-slate-900" />
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW METRICS */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {stats && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-sm">
                  <span className="text-[10px] uppercase tracking-wider text-slate-500 flex items-center gap-1 font-semibold">
                    <DollarSign className="w-3.5 h-3.5 text-slate-800" /> Gross Revenue
                  </span>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{formatPrice(stats.totalRevenue)}</p>
                  <p className="text-[10px] text-slate-400 mt-1">Processed across all gateways</p>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-4 rounded-sm">
                  <span className="text-[10px] uppercase tracking-wider text-slate-500 flex items-center gap-1 font-semibold">
                    <ShoppingCart className="w-3.5 h-3.5 text-slate-800" /> Lifetime Orders
                  </span>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalOrders}</p>
                  <p className="text-[10px] text-slate-400 mt-1">Active fulfillment cycle</p>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-4 rounded-sm">
                  <span className="text-[10px] uppercase tracking-wider text-slate-500 flex items-center gap-1 font-semibold">
                    <Package className="w-3.5 h-3.5 text-slate-800" /> Garments in Catalog
                  </span>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalProducts}</p>
                  <p className="text-[10px] text-slate-400 mt-1">Across 6 design categories</p>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-4 rounded-sm">
                  <span className="text-[10px] uppercase tracking-wider text-slate-500 flex items-center gap-1 font-semibold">
                    <Users className="w-3.5 h-3.5 text-slate-800" /> Registered Accounts
                  </span>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{stats.totalUsers || users.length}</p>
                  <p className="text-[10px] text-slate-400 mt-1">Customers & Atelier staff</p>
                </div>
              </div>
            )}

            {/* Quick overview of latest orders and payments */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              <div className="border border-slate-200 rounded-sm p-4 bg-white">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                    Recent Customer Orders
                  </h3>
                  <button onClick={() => setActiveTab('orders')} className="text-xs text-slate-600 underline">
                    View All
                  </button>
                </div>
                <div className="space-y-2 text-xs">
                  {orders.slice(0, 4).map((o) => (
                    <div key={o.id} className="flex justify-between items-center p-2 bg-slate-50 rounded-sm">
                      <div>
                        <span className="font-mono font-medium text-slate-900">{o.id}</span>
                        <p className="text-[10px] text-slate-500">{o.customer_name} • {o.city}</p>
                      </div>
                      <div className="text-right">
                        <span className="font-semibold text-slate-900">{formatPrice(o.total_amount)}</span>
                        <p className="text-[10px] font-medium text-slate-600">{o.status}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-slate-200 rounded-sm p-4 bg-white">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                    Payment Gateway Breakdown
                  </h3>
                  <button onClick={() => setActiveTab('payments')} className="text-xs text-slate-600 underline">
                    Manage
                  </button>
                </div>
                <div className="space-y-2 text-xs">
                  {['bkash', 'nagad', 'card', 'cod', 'bank'].map((gw) => {
                    const count = payments.filter((p) => p.payment_method?.toLowerCase() === gw).length;
                    const totalForGw = payments
                      .filter((p) => p.payment_method?.toLowerCase() === gw)
                      .reduce((sum, p) => sum + Number(p.total_amount || 0), 0);
                    return (
                      <div key={gw} className="flex justify-between items-center p-2 bg-slate-50 rounded-sm">
                        <span className="uppercase font-semibold text-slate-800">{gw}</span>
                        <span className="text-slate-500 text-[11px]">{count} orders</span>
                        <span className="font-medium text-slate-900">{formatPrice(totalForGw)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCT MANAGEMENT */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            {/* Top Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Filter garments by name, fabric, category..."
                  className="w-full text-xs pl-9 pr-3 py-2 border border-slate-200 rounded-sm focus:outline-none bg-slate-50"
                />
              </div>

              <button
                onClick={() => setEditingProduct({ isNew: true, ...newProduct })}
                className="bg-slate-900 hover:bg-black text-white text-xs uppercase tracking-wider font-semibold px-4 py-2 rounded-sm flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Garment</span>
              </button>
            </div>

            {/* Products Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-sm">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px]">
                    <th className="p-3">Garment</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Stock Level</th>
                    <th className="p-3">Badge</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={(p.images && p.images[0]) || 'https://via.placeholder.com/80'}
                            alt={p.title}
                            className="w-10 h-12 object-cover rounded-sm border border-slate-200 shrink-0"
                          />
                          <div>
                            <p className="font-semibold text-slate-900 line-clamp-1">{p.title}</p>
                            <p className="text-[10px] text-slate-500 italic line-clamp-1">{p.material}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3 text-slate-600">{p.category_name}</td>
                      <td className="p-3 font-semibold text-slate-900">{formatPrice(p.price)}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleAdjustStock(p, -1)}
                            className="w-5 h-5 rounded-xs border border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-100"
                          >
                            -
                          </button>
                          <span
                            className={`font-semibold ${
                              p.stock < 10 ? 'text-amber-600' : 'text-slate-800'
                            }`}
                          >
                            {p.stock}
                          </span>
                          <button
                            onClick={() => handleAdjustStock(p, 1)}
                            className="w-5 h-5 rounded-xs border border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-100"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="p-3">
                        {p.badge && (
                          <span className="text-[9px] uppercase font-semibold px-2 py-0.5 rounded-sm bg-slate-100 text-slate-700 border border-slate-200">
                            {p.badge}
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setEditingProduct(p)}
                            className="p-1.5 text-slate-600 hover:text-slate-900 border border-slate-200 rounded-sm hover:bg-slate-100"
                            title="Edit Garment"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id, p.title)}
                            className="p-1.5 text-rose-500 hover:text-rose-700 border border-rose-200 rounded-sm hover:bg-rose-50"
                            title="Delete Garment"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Modal for Add / Edit Product */}
            {editingProduct && (
              <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 animate-fadeIn">
                <div className="bg-white border border-slate-200 rounded-sm shadow-2xl max-w-xl w-full p-6 max-h-[90vh] overflow-y-auto">
                  <div className="flex justify-between items-center pb-3 border-b border-slate-200 mb-4">
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-900">
                      {editingProduct.isNew ? 'Create New Garment' : `Edit Garment #${editingProduct.id}`}
                    </h3>
                    <button onClick={() => setEditingProduct(null)} className="text-slate-400 hover:text-slate-700">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <form onSubmit={editingProduct.isNew ? handleCreateProduct : handleUpdateProduct} className="space-y-3 text-xs">
                    <div>
                      <label className="block text-slate-700 font-medium mb-1">Title *</label>
                      <input
                        type="text"
                        value={editingProduct.title || ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, title: e.target.value })}
                        required
                        className="w-full px-3 py-2 border border-slate-200 rounded-sm focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-700 font-medium mb-1">Category</label>
                        <select
                          value={editingProduct.category_slug}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              category_slug: e.target.value,
                              category_name: categoryMap[e.target.value]
                            })
                          }
                          className="w-full px-3 py-2 border border-slate-200 rounded-sm bg-white focus:outline-none"
                        >
                          <option value="outerwear">Outerwear & Coats</option>
                          <option value="shirts">Shirts & Linen</option>
                          <option value="knitwear">Knitwear & Sweaters</option>
                          <option value="trousers">Trousers & Bottoms</option>
                          <option value="essentials">Tees & Essentials</option>
                          <option value="accessories">Accessories & Bags</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-700 font-medium mb-1">Price ($) *</label>
                        <input
                          type="number"
                          step="0.01"
                          value={editingProduct.price || ''}
                          onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })}
                          required
                          className="w-full px-3 py-2 border border-slate-200 rounded-sm focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-700 font-medium mb-1">Stock</label>
                        <input
                          type="number"
                          value={editingProduct.stock || 0}
                          onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                          className="w-full px-3 py-2 border border-slate-200 rounded-sm focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-700 font-medium mb-1">Badge Tag</label>
                        <input
                          type="text"
                          value={editingProduct.badge || ''}
                          onChange={(e) => setEditingProduct({ ...editingProduct, badge: e.target.value })}
                          placeholder="NEW / LIMITED / STUDIO"
                          className="w-full px-3 py-2 border border-slate-200 rounded-sm focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-700 font-medium mb-1">Material Composition</label>
                      <input
                        type="text"
                        value={editingProduct.material || ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, material: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-200 rounded-sm focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 font-medium mb-1">Image URL</label>
                      <input
                        type="url"
                        value={
                          Array.isArray(editingProduct.images)
                            ? editingProduct.images[0]
                            : editingProduct.image_url || ''
                        }
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            images: [e.target.value],
                            image_url: e.target.value
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-200 rounded-sm focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 font-medium mb-1">Description</label>
                      <textarea
                        rows="2"
                        value={editingProduct.description || ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-200 rounded-sm focus:outline-none"
                      />
                    </div>

                    <div className="pt-2 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingProduct(null)}
                        className="px-4 py-2 border border-slate-200 rounded-sm text-slate-600 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-slate-900 hover:bg-black text-white font-semibold rounded-sm transition-colors"
                      >
                        {editingProduct.isNew ? 'Create Garment' : 'Save Changes'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: ORDER MANAGEMENT */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {/* Filter toolbar */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium uppercase text-[10px]">Filter Status:</span>
              {['all', 'processing', 'shipped', 'delivered', 'cancelled'].map((st) => (
                <button
                  key={st}
                  onClick={() => setOrderFilter(st)}
                  className={`px-3 py-1 rounded-sm uppercase tracking-wider text-[10px] font-semibold transition-all border ${
                    orderFilter === st
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-sm">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px]">
                    <th className="p-3">Order ID</th>
                    <th className="p-3">Customer</th>
                    <th className="p-3">Garments Ordered</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Payment</th>
                    <th className="p-3">Fulfillment Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-50/50">
                      <td className="p-3 font-mono font-bold text-slate-900">{ord.id}</td>
                      <td className="p-3">
                        <p className="font-semibold text-slate-900">{ord.customer_name}</p>
                        <p className="text-[10px] text-slate-500">{ord.customer_email} • {ord.customer_phone}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{ord.shipping_address}, {ord.city}</p>
                      </td>
                      <td className="p-3">
                        <div className="space-y-1">
                          {ord.items &&
                            ord.items.map((it, idx) => (
                              <div key={idx} className="line-clamp-1 text-slate-700">
                                <span className="font-semibold">{it.quantity}x</span> {it.title} ({it.selectedColor}, {it.selectedSize})
                              </div>
                            ))}
                        </div>
                      </td>
                      <td className="p-3 font-semibold text-slate-900">{formatPrice(ord.total_amount)}</td>
                      <td className="p-3">
                        <span className="uppercase text-[10px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-sm border border-slate-200">
                          {ord.payment_method}
                        </span>
                      </td>
                      <td className="p-3">
                        <select
                          value={ord.status}
                          onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                          className="px-2.5 py-1 text-xs font-semibold bg-white border border-slate-200 rounded-sm focus:outline-none"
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
            </div>
          </div>
        )}

        {/* TAB 4: PAYMENT MANAGEMENT */}
        {activeTab === 'payments' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium uppercase text-[10px]">Gateway:</span>
              {['all', 'bkash', 'nagad', 'card', 'cod', 'bank'].map((gw) => (
                <button
                  key={gw}
                  onClick={() => setPaymentFilter(gw)}
                  className={`px-3 py-1 rounded-sm uppercase tracking-wider text-[10px] font-semibold transition-all border ${
                    paymentFilter === gw
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {gw}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-sm">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px]">
                    <th className="p-3">Order Ref</th>
                    <th className="p-3">Customer</th>
                    <th className="p-3">Gateway</th>
                    <th className="p-3">Transaction ID</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Payment Status</th>
                    <th className="p-3 text-right">Verification Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPayments.map((pm) => (
                    <tr key={pm.order_id} className="hover:bg-slate-50/50">
                      <td className="p-3 font-mono font-bold text-slate-900">{pm.order_id}</td>
                      <td className="p-3">
                        <span className="font-medium text-slate-900">{pm.customer_name}</span>
                        <p className="text-[10px] text-slate-400">{pm.customer_email}</p>
                      </td>
                      <td className="p-3 font-semibold uppercase text-slate-800">{pm.payment_method}</td>
                      <td className="p-3 font-mono text-[11px] text-slate-700">{pm.transaction_id || 'N/A'}</td>
                      <td className="p-3 font-bold text-slate-900">{formatPrice(pm.total_amount)}</td>
                      <td className="p-3">
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-sm uppercase ${
                            pm.payment_status?.toLowerCase().includes('paid')
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : pm.payment_status?.toLowerCase().includes('refund')
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {pm.payment_status || 'Pending'}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleUpdatePaymentStatus(pm.order_id, 'Paid (Verified)')}
                            className="text-[10px] uppercase font-semibold px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-sm"
                            title="Mark Verified"
                          >
                            Verify
                          </button>
                          <button
                            onClick={() => handleUpdatePaymentStatus(pm.order_id, 'Refunded')}
                            className="text-[10px] uppercase font-semibold px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-sm"
                            title="Issue Refund"
                          >
                            Refund
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: USER MANAGEMENT */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search user by name, email, or city..."
                  className="w-full text-xs pl-9 pr-3 py-2 border border-slate-200 rounded-sm focus:outline-none bg-slate-50"
                />
              </div>
              <span className="text-xs text-slate-500 font-medium">
                {filteredUsers.length} Registered Accounts
              </span>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-sm">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px]">
                    <th className="p-3">User</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Location & Contact</th>
                    <th className="p-3">Total Orders</th>
                    <th className="p-3">Total Spent</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/50">
                      <td className="p-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-serif font-bold text-slate-800">
                            {u.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{u.name}</p>
                            <p className="text-[10px] text-slate-500">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <span
                          className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-sm border ${
                            u.role === 'admin'
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="p-3">
                        <p className="text-slate-800">{u.city || 'Dhaka'}</p>
                        <p className="text-[10px] text-slate-400">{u.phone || 'No phone'}</p>
                      </td>
                      <td className="p-3 font-semibold text-slate-800">{u.order_count || 0}</td>
                      <td className="p-3 font-bold text-slate-900">{formatPrice(u.total_spent || 0)}</td>
                      <td className="p-3">
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-sm uppercase ${
                            u.status === 'active'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleToggleUserRole(u.id, u.role)}
                            className="text-[10px] uppercase font-medium px-2 py-1 border border-slate-200 rounded-sm hover:bg-slate-100"
                            title="Toggle Admin / Customer"
                          >
                            {u.role === 'admin' ? 'Demote' : 'Make Admin'}
                          </button>
                          <button
                            onClick={() => handleToggleUserStatus(u.id, u.status)}
                            className={`text-[10px] uppercase font-medium px-2 py-1 rounded-sm border ${
                              u.status === 'active'
                                ? 'border-amber-200 text-amber-700 hover:bg-amber-50'
                                : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                            }`}
                            title="Block or Activate"
                          >
                            {u.status === 'active' ? 'Suspend' : 'Activate'}
                          </button>
                          <button
                            onClick={() => handleDeleteUser(u.id, u.name)}
                            className="p-1 text-slate-400 hover:text-rose-600"
                            title="Delete user"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
