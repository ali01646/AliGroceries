import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  PackageCheck,
  ShoppingBag,
  Tag,
  Users,
  UserCog,
  Plus,
  Trash2,
  DollarSign,
  AlertTriangle,
  Search,
  Eye,
  Printer,
  Edit3,
  X,
  Check,
  Shield,
  TrendingUp,
  UserPlus,
  Ban,
  CheckCircle2,
  MessageSquare,
  Settings,
  Star,
  Upload,
  ImagePlus,
} from 'lucide-react';
import { api } from '../api';
import { formatPrice } from '../i18n';
import { printOrderReceipt } from '../utils/printReceipt';

const PERMISSION_META = [
  { id: 'view_analytics', en: 'View Analytics & Revenue', bn: 'আয় ও অ্যানালিটিক্স দেখা' },
  { id: 'manage_orders', en: 'Manage Orders & Status', bn: 'অর্ডার ও স্ট্যাটাস পরিচালনা' },
  { id: 'manage_products', en: 'Manage Products & Stock', bn: 'পণ্য ও স্টক পরিচালনা' },
  { id: 'manage_promos', en: 'Manage Promo Codes', bn: 'প্রোমো কোড পরিচালনা' },
  { id: 'manage_customers', en: 'View Customers', bn: 'কাস্টমার তালিকা দেখা' },
  { id: 'manage_reviews', en: 'Moderate Reviews', bn: 'রিভিউ মডারেট করা' },
  { id: 'manage_settings', en: 'Store & Delivery Settings', bn: 'স্টোর ও ডেলিভারি সেটিংস' },
  { id: 'manage_staff', en: 'Manage Staff & Access', bn: 'কর্মচারী ও অ্যাক্সেস পরিচালনা' },
];

const UNIT_PRESETS = [
  { group: 'weight', en: '250 g', bn: '২৫০ গ্রাম' },
  { group: 'weight', en: '500 g', bn: '৫০০ গ্রাম' },
  { group: 'weight', en: '1 kg', bn: '১ কেজি' },
  { group: 'weight', en: '2 kg', bn: '২ কেজি' },
  { group: 'weight', en: '5 kg', bn: '৫ কেজি' },
  { group: 'volume', en: '250 ml', bn: '২৫০ মিলি' },
  { group: 'volume', en: '500 ml', bn: '৫০০ মিলি' },
  { group: 'volume', en: '1 Liter', bn: '১ লিটার' },
  { group: 'volume', en: '5 Liter', bn: '৫ লিটার' },
  { group: 'count', en: '1 pc', bn: '১ পিস' },
  { group: 'count', en: '6 pcs', bn: '৬ পিস' },
  { group: 'count', en: '12 pcs', bn: '১২ পিস' },
  { group: 'count', en: '1 bundle', bn: '১ আঁটি' },
  { group: 'count', en: '1 pack', bn: '১ প্যাকেট' },
];

const BADGE_PRESETS = [
  { en: 'Fresh', bn: 'তাজা' },
  { en: 'Organic', bn: 'অর্গানিক' },
  { en: 'Bestseller', bn: 'সেরা বিক্রিত' },
  { en: 'Popular', bn: 'জনপ্রিয়' },
];

const EMPTY_PRODUCT_FORM = {
  category_id: 'produce',
  subcategory_id: '',
  name_en: '',
  name_bn: '',
  desc_en: '',
  desc_bn: '',
  unit_en: '1 kg',
  unit_bn: '১ কেজি',
  price: '',
  original_price: '',
  stock: '40',
  emoji: '🥬',
  images: [],
  badge_en: '',
  badge_bn: '',
  is_featured: false,
};

export default function AdminDashboard({ user, lang, t, categories, products, onRefreshProducts }) {
  const isBn = lang === 'bn';
  const isAdmin = user?.role === 'admin';
  const perms = useMemo(
    () => (isAdmin ? PERMISSION_META.map((p) => p.id) : user?.permissions || []),
    [isAdmin, user]
  );
  const hasPerm = (p) => isAdmin || perms.includes(p);

  const navTabs = useMemo(
    () =>
      [
        { id: 'overview', perm: 'view_analytics', label: t.adminOverview, icon: LayoutDashboard },
        { id: 'orders', perm: 'manage_orders', label: t.adminOrders, icon: PackageCheck },
        { id: 'products', perm: 'manage_products', label: t.adminProducts, icon: ShoppingBag },
        { id: 'promos', perm: 'manage_promos', label: t.adminPromos, icon: Tag },
        { id: 'customers', perm: 'manage_customers', label: isBn ? 'কাস্টমার' : 'Customers', icon: Users },
        { id: 'reviews', perm: 'manage_reviews', label: isBn ? 'রিভিউ' : 'Reviews', icon: MessageSquare },
        { id: 'settings', perm: 'manage_settings', label: isBn ? 'স্টোর সেটিংস' : 'Settings', icon: Settings },
        { id: 'staff', perm: 'manage_staff', label: isBn ? 'কর্মচারী ও অ্যাক্সেস' : 'Staff & Access', icon: UserCog },
      ].filter((item) => hasPerm(item.perm)),
    [isAdmin, perms, t, isBn]
  );

  const [tab, setTab] = useState(() => navTabs[0]?.id || 'orders');
  useEffect(() => {
    if (navTabs.length > 0 && !navTabs.some((n) => n.id === tab)) {
      setTab(navTabs[0].id);
    }
  }, [navTabs, tab]);

  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [promos, setPromos] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [reviewsList, setReviewsList] = useState([]);
  const [settingsForm, setSettingsForm] = useState({ delivery_fee: '40', free_delivery_min: '1000' });
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Orders filters & detail modal
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Products filters & add/edit modal
  const [productSearch, setProductSearch] = useState('');
  const [productCatFilter, setProductCatFilter] = useState('all');
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT_FORM);
  const [newImageUrl, setNewImageUrl] = useState('');

  // Promo form
  const [promoForm, setPromoForm] = useState({ code: '', type: 'percent', value: '10', min_order: '300' });

  // Staff form
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    permissions: ['manage_orders'],
  });
  const [editingStaffId, setEditingStaffId] = useState(null);

  async function loadAdminData() {
    setErrorMsg('');
    try {
      const jobs = [];
      if (hasPerm('view_analytics')) jobs.push(api.admin.getStats().then((d) => setStats(d.stats)));
      if (hasPerm('manage_orders')) jobs.push(api.admin.getOrders().then((d) => setOrders(d.orders || [])));
      if (hasPerm('manage_promos')) jobs.push(api.admin.getPromos().then((d) => setPromos(d.promos || [])));
      if (hasPerm('manage_customers')) jobs.push(api.admin.getCustomers().then((d) => setCustomers(d.customers || [])));
      if (hasPerm('manage_reviews')) jobs.push(api.admin.getReviews().then((d) => setReviewsList(d.reviews || [])));
      if (hasPerm('manage_settings')) {
        jobs.push(
          api.admin.getSettings().then((d) => {
            if (d.settings) {
              setSettingsForm({
                delivery_fee: String(d.settings.delivery_fee ?? 40),
                free_delivery_min: String(d.settings.free_delivery_min ?? 1000),
              });
            }
          })
        );
      }
      if (hasPerm('manage_staff')) jobs.push(api.admin.getStaff().then((d) => setStaffList(d.staff || [])));
      await Promise.all(jobs);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load dashboard data');
    }
  }

  useEffect(() => {
    loadAdminData();
  }, [user?.id, user?.role]);

  async function handleStatusChange(orderId, status) {
    try {
      const data = await api.admin.updateOrderStatus(orderId, status);
      if (selectedOrder?.id === orderId && data.order) {
        setSelectedOrder((prev) => ({ ...prev, status: data.order.status }));
      }
      loadAdminData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  function openAddProduct() {
    setEditingProductId(null);
    setForm(EMPTY_PRODUCT_FORM);
    setNewImageUrl('');
    setProductModalOpen(true);
  }

  function openEditProduct(p) {
    setEditingProductId(p.id);
    const imgArr =
      Array.isArray(p.images) && p.images.length > 0
        ? p.images
        : p.image_url
          ? [p.image_url]
          : [];
    setForm({
      category_id: p.category_id || 'produce',
      subcategory_id: p.subcategory_id || '',
      name_en: p.name_en || '',
      name_bn: p.name_bn || '',
      desc_en: p.desc_en || '',
      desc_bn: p.desc_bn || '',
      unit_en: p.unit_en || '1 kg',
      unit_bn: p.unit_bn || '১ কেজি',
      price: String(p.price ?? ''),
      original_price: p.original_price ? String(p.original_price) : '',
      stock: String(p.stock ?? 0),
      emoji: p.emoji || '🛒',
      images: imgArr,
      badge_en: p.badge_en || '',
      badge_bn: p.badge_bn || '',
      is_featured: Boolean(p.is_featured),
    });
    setNewImageUrl('');
    setProductModalOpen(true);
  }

  function handleAddImageUrl() {
    const urls = newImageUrl
      .split(/[\n,]+/)
      .map((u) => u.trim())
      .filter(Boolean);
    if (urls.length === 0) return;
    setForm((prev) => ({
      ...prev,
      images: [...new Set([...(prev.images || []), ...urls])],
    }));
    setNewImageUrl('');
  }

  function handleImageFilesSelected(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    Promise.all(
      files.map(
        (file) =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
            reader.onerror = () => resolve('');
            reader.readAsDataURL(file);
          })
      )
    ).then((results) => {
      const valid = results.filter(Boolean);
      if (valid.length > 0) {
        setForm((prev) => ({
          ...prev,
          images: [...new Set([...(prev.images || []), ...valid])],
        }));
      }
    });
    e.target.value = '';
  }

  async function handleSaveProduct(e) {
    e.preventDefault();
    const imageList = Array.isArray(form.images) ? form.images : [];
    const payload = {
      ...form,
      price: Number(form.price),
      original_price: form.original_price ? Number(form.original_price) : null,
      stock: Number(form.stock || 0),
      image_url: imageList[0] || '',
      images: imageList,
    };
    try {
      if (editingProductId) {
        await api.admin.updateProduct(editingProductId, payload);
      } else {
        await api.admin.createProduct(payload);
      }
      setProductModalOpen(false);
      onRefreshProducts();
      loadAdminData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  async function handleDeleteProduct(id) {
    try {
      await api.admin.deleteProduct(id);
      onRefreshProducts();
      loadAdminData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  async function handleRestock(product) {
    try {
      await api.admin.updateProduct(product.id, { stock: (product.stock || 0) + 10 });
      onRefreshProducts();
      loadAdminData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  async function handleCreatePromo(e) {
    e.preventDefault();
    try {
      await api.admin.createPromo(promoForm);
      setPromoForm({ code: '', type: 'percent', value: '10', min_order: '300' });
      loadAdminData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  async function handleTogglePromo(code) {
    try {
      await api.admin.togglePromo(code);
      loadAdminData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  async function handleCreateStaff(e) {
    e.preventDefault();
    try {
      await api.admin.createStaff(staffForm);
      setStaffForm({ name: '', email: '', phone: '', password: '', permissions: ['manage_orders'] });
      setShowAddStaff(false);
      loadAdminData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  async function handleToggleStaffPerm(member, permId) {
    const current = member.permissions || [];
    const next = current.includes(permId) ? current.filter((p) => p !== permId) : [...current, permId];
    try {
      await api.admin.updateStaff(member.id, { permissions: next });
      loadAdminData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  async function handleToggleStaffActive(member) {
    try {
      await api.admin.updateStaff(member.id, { is_active: !member.is_active });
      loadAdminData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  async function handleRemoveStaff(member) {
    try {
      await api.admin.deleteStaff(member.id);
      loadAdminData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  async function handleDeleteReview(id) {
    try {
      await api.admin.deleteReview(id);
      onRefreshProducts();
      loadAdminData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    setSettingsSaved(false);
    try {
      await api.admin.updateSettings({
        delivery_fee: Number(settingsForm.delivery_fee),
        free_delivery_min: Number(settingsForm.free_delivery_min),
      });
      setSettingsSaved(true);
      onRefreshProducts();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  const activeCategorySubcategories =
    categories.find((c) => c.id === form.category_id)?.subcategories || [];

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
      if (orderSearch.trim()) {
        const q = orderSearch.trim().toLowerCase();
        return (
          o.order_code?.toLowerCase().includes(q) ||
          o.customer_name?.toLowerCase().includes(q) ||
          o.customer_phone?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, orderStatusFilter, orderSearch]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (productCatFilter !== 'all' && p.category_id !== productCatFilter) return false;
      if (productSearch.trim()) {
        const q = productSearch.trim().toLowerCase();
        return p.name_en?.toLowerCase().includes(q) || p.name_bn?.toLowerCase().includes(q);
      }
      return true;
    });
  }, [products, productCatFilter, productSearch]);

  const statusBadgeClass = (status) => {
    if (status === 'delivered') return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';
    if (status === 'cancelled') return 'bg-zinc-500/15 text-zinc-500 dark:text-zinc-400 border-zinc-500/30';
    if (status === 'out_for_delivery') return 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30';
    if (status === 'processing') return 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30';
    return 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Modern Sidebar */}
        <aside className="lg:w-64 shrink-0">
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#13131a] p-4 space-y-4 lg:sticky lg:top-24">
            <div className="flex items-center gap-3 pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-rose-600 text-white flex items-center justify-center shadow-md shadow-red-600/25">
                <Shield className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-extrabold text-sm text-zinc-900 dark:text-white truncate">
                  {t.adminPanel}
                </div>
                <div className="text-[11px] font-semibold text-red-600 dark:text-red-400 truncate">
                  {user?.name} ({user?.role === 'admin' ? 'Admin' : 'Staff'})
                </div>
              </div>
            </div>

            <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
              {navTabs.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setTab(item.id)}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
                      active
                        ? 'bg-red-600 text-white shadow-md shadow-red-600/25'
                        : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0 space-y-6">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-bold flex items-center justify-between">
              <span>{errorMsg}</span>
              <button onClick={() => setErrorMsg('')} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* OVERVIEW TAB */}
          {tab === 'overview' && stats && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  { label: t.totalRevenue, value: formatPrice(stats.totalRevenue, lang), icon: DollarSign, color: 'text-emerald-500 bg-emerald-500/10' },
                  { label: t.totalOrders, value: stats.totalOrders, icon: PackageCheck, color: 'text-blue-500 bg-blue-500/10' },
                  { label: t.totalProducts, value: stats.totalProducts, icon: ShoppingBag, color: 'text-red-500 bg-red-500/10' },
                  { label: t.lowStock, value: stats.lowStock, icon: AlertTriangle, color: 'text-amber-500 bg-amber-500/10' },
                ].map((s, idx) => {
                  const Icon = s.icon;
                  return (
                    <div
                      key={idx}
                      className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#13131a] flex items-center justify-between"
                    >
                      <div>
                        <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">{s.label}</div>
                        <div className="text-2xl font-extrabold text-zinc-900 dark:text-white mt-1">{s.value}</div>
                      </div>
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${s.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* 7-Day Revenue Chart */}
                <div className="xl:col-span-7 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#13131a] space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-extrabold text-sm text-zinc-900 dark:text-white">
                      <TrendingUp className="w-4 h-4 text-red-500" />
                      <span>{isBn ? 'সাম্প্রতিক বিক্রয়ের চিত্র' : 'Recent Sales Overview'}</span>
                    </div>
                    <span className="text-[11px] font-semibold text-zinc-500">
                      {isBn ? 'সর্বশেষ ৭ দিন' : 'Last 7 Active Days'}
                    </span>
                  </div>

                  {stats.dailyRevenue?.length > 0 ? (
                    <div className="h-44 flex items-end gap-3 pt-4">
                      {(() => {
                        const maxRev = Math.max(...stats.dailyRevenue.map((d) => Number(d.revenue) || 0), 1);
                        return stats.dailyRevenue.map((d) => {
                          const pct = Math.max(10, Math.round(((Number(d.revenue) || 0) / maxRev) * 100));
                          return (
                            <div key={d.day} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                              <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400">
                                {formatPrice(d.revenue, lang)}
                              </span>
                              <div className="w-full max-w-[40px] bg-zinc-100 dark:bg-zinc-900 rounded-xl h-28 flex items-end overflow-hidden p-1">
                                <div
                                  style={{ height: `${pct}%` }}
                                  className="w-full rounded-lg bg-gradient-to-t from-red-600 to-rose-500 transition-all duration-500"
                                />
                              </div>
                              <span className="text-[10px] font-semibold text-zinc-500">
                                {d.day.slice(5)}
                              </span>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  ) : (
                    <div className="py-12 text-center text-xs text-zinc-500">
                      {isBn ? 'এখনো কোনো বিক্রয় ডেটা নেই' : 'No sales data yet'}
                    </div>
                  )}
                </div>

                {/* Order Status Breakdown */}
                <div className="xl:col-span-5 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#13131a] space-y-4">
                  <div className="font-extrabold text-sm text-zinc-900 dark:text-white">
                    {isBn ? 'অর্ডার স্ট্যাটাস বিশ্লেষণ' : 'Order Status Breakdown'}
                  </div>
                  <div className="space-y-2.5">
                    {[
                      { key: 'pending', label: t.statusPending },
                      { key: 'processing', label: t.statusProcessing },
                      { key: 'out_for_delivery', label: t.statusOutForDelivery },
                      { key: 'delivered', label: t.statusDelivered },
                      { key: 'cancelled', label: t.statusCancelled },
                    ].map((st) => {
                      const count = stats.statusBreakdown?.[st.key] || 0;
                      const pct = stats.totalOrders > 0 ? Math.round((count / stats.totalOrders) * 100) : 0;
                      return (
                        <div key={st.key} className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="text-zinc-700 dark:text-zinc-300">{st.label}</span>
                            <span className="text-zinc-500">{count} ({pct}%)</span>
                          </div>
                          <div className="h-2 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
                            <div
                              style={{ width: `${pct}%` }}
                              className="h-full rounded-full bg-red-600 transition-all"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Low Stock Alerts */}
              {stats.lowStockProducts?.length > 0 && (
                <div className="p-5 rounded-2xl border border-amber-500/30 bg-amber-500/5 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-amber-600 dark:text-amber-400">
                    <AlertTriangle className="w-4 h-4" />
                    <span>{isBn ? 'কম স্টক সতর্কতা (১৫ বা তার কম)' : 'Low Stock Alerts (15 or fewer)'}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {stats.lowStockProducts.map((lp) => (
                      <div
                        key={lp.id}
                        className="p-3 rounded-xl bg-white dark:bg-[#13131a] border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                            {isBn ? lp.name_bn : lp.name_en}
                          </div>
                          <div className="text-[11px] font-bold text-red-600 dark:text-red-400">
                            Stock: {lp.stock}
                          </div>
                        </div>
                        {hasPerm('manage_products') && (
                          <button
                            onClick={() => handleRestock(lp)}
                            className="px-2 py-1 rounded-lg text-[11px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25 cursor-pointer shrink-0"
                          >
                            +10
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ORDERS TAB */}
          {tab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder={isBn ? 'অর্ডার কোড, নাম বা ফোন খুঁজুন...' : 'Search order code, name, phone...'}
                    className="w-full pl-10 pr-4 py-2 rounded-xl text-xs bg-white dark:bg-[#13131a] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                  />
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {[
                    { id: 'all', label: isBn ? 'সব' : 'All' },
                    { id: 'pending', label: t.statusPending },
                    { id: 'processing', label: t.statusProcessing },
                    { id: 'out_for_delivery', label: t.statusOutForDelivery },
                    { id: 'delivered', label: t.statusDelivered },
                    { id: 'cancelled', label: t.statusCancelled },
                  ].map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setOrderStatusFilter(s.id)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap cursor-pointer ${
                        orderStatusFilter === s.id
                          ? 'bg-red-600 text-white'
                          : 'bg-white dark:bg-[#13131a] border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#13131a] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-zinc-50 dark:bg-zinc-900/70 text-xs uppercase text-zinc-500 dark:text-zinc-400">
                      <tr>
                        <th className="px-4 py-3">Order</th>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Slot & Payment</th>
                        <th className="px-4 py-3">Total</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                      {filteredOrders.map((o) => (
                        <tr key={o.id} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40">
                          <td className="px-4 py-3">
                            <div className="font-bold text-red-600 dark:text-red-400">{o.order_code}</div>
                            <div className="text-[11px] text-zinc-500">{o.items?.length || 0} items</div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-zinc-900 dark:text-white">{o.customer_name}</div>
                            <div className="text-xs text-zinc-500">{o.customer_phone}</div>
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <div className="font-semibold text-zinc-800 dark:text-zinc-200">{o.delivery_slot}</div>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="text-[11px] text-zinc-500 uppercase">{o.payment_method}</span>
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                                  o.payment_status === 'paid'
                                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                    : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'
                                }`}
                              >
                                {o.payment_status === 'paid' ? 'Paid' : 'Unpaid'}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 font-bold text-zinc-900 dark:text-white">
                            {formatPrice(o.total, lang)}
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={o.status}
                              onChange={(e) => handleStatusChange(o.id, e.target.value)}
                              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${statusBadgeClass(o.status)}`}
                            >
                              <option value="pending">{t.statusPending}</option>
                              <option value="processing">{t.statusProcessing}</option>
                              <option value="out_for_delivery">{t.statusOutForDelivery}</option>
                              <option value="delivered">{t.statusDelivered}</option>
                              <option value="cancelled">{t.statusCancelled}</option>
                            </select>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => setSelectedOrder(o)}
                                title="View Details"
                                className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:border-red-500 border border-zinc-200 dark:border-zinc-800 cursor-pointer"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => printOrderReceipt(o, lang)}
                                title={t.printReceipt}
                                className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:border-red-500 border border-zinc-200 dark:border-zinc-800 cursor-pointer"
                              >
                                <Printer className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS TAB */}
          {tab === 'products' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-1 items-center gap-2">
                  <div className="relative flex-1 max-w-xs">
                    <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder={isBn ? 'পণ্য খুঁজুন...' : 'Search products...'}
                      className="w-full pl-10 pr-3 py-2 rounded-xl text-xs bg-white dark:bg-[#13131a] border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                    />
                  </div>
                  <select
                    value={productCatFilter}
                    onChange={(e) => setProductCatFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl text-xs font-bold bg-white dark:bg-[#13131a] border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200"
                  >
                    <option value="all">{t.allCategories}</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {isBn ? c.name_bn : c.name_en}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={openAddProduct}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer shadow-md shadow-red-600/20"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t.addProduct}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredProducts.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#13131a] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {p.image_url ? (
                        <img src={p.image_url} alt="" className="w-11 h-11 rounded-xl object-cover shrink-0 border border-zinc-200 dark:border-zinc-800" />
                      ) : (
                        <span className="text-2xl shrink-0">{p.emoji}</span>
                      )}
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-zinc-900 dark:text-white truncate">
                          {isBn ? p.name_bn : p.name_en}
                        </div>
                        <div className="text-xs text-zinc-500">
                          {formatPrice(p.price, lang)} • Stock:{' '}
                          <span className={p.stock <= 15 ? 'text-red-500 font-bold' : ''}>{p.stock}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => handleRestock(p)}
                        title="Add +10 Stock"
                        className="px-2 py-1 rounded-lg text-[11px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 cursor-pointer"
                      >
                        +10
                      </button>
                      <button
                        onClick={() => openEditProduct(p)}
                        title="Edit Product"
                        className="p-2 rounded-xl text-zinc-500 hover:text-blue-500 hover:bg-blue-500/10 cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(p.id)}
                        title={t.delete}
                        className="p-2 rounded-xl text-zinc-400 hover:text-red-500 hover:bg-red-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PROMOS TAB */}
          {tab === 'promos' && (
            <div className="space-y-4">
              <form
                onSubmit={handleCreatePromo}
                className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#13131a] grid grid-cols-1 sm:grid-cols-5 gap-3"
              >
                <input
                  required
                  placeholder="Code (e.g. SUPER20)"
                  value={promoForm.code}
                  onChange={(e) => setPromoForm({ ...promoForm, code: e.target.value })}
                  className="px-3 py-2 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white uppercase"
                />
                <select
                  value={promoForm.type}
                  onChange={(e) => setPromoForm({ ...promoForm, type: e.target.value })}
                  className="px-3 py-2 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                >
                  <option value="percent">Percent (%)</option>
                  <option value="fixed">Fixed (৳)</option>
                </select>
                <input
                  required
                  type="number"
                  placeholder="Value"
                  value={promoForm.value}
                  onChange={(e) => setPromoForm({ ...promoForm, value: e.target.value })}
                  className="px-3 py-2 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                />
                <input
                  type="number"
                  placeholder="Min Order (৳)"
                  value={promoForm.min_order}
                  onChange={(e) => setPromoForm({ ...promoForm, min_order: e.target.value })}
                  className="px-3 py-2 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-bold cursor-pointer"
                >
                  Save Promo
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {promos.map((pr) => (
                  <div
                    key={pr.code}
                    className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#13131a] flex items-center justify-between"
                  >
                    <div>
                      <div className="font-extrabold text-base text-red-600 dark:text-red-400">{pr.code}</div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400">
                        {pr.type === 'percent' ? `${pr.value}% off` : `৳${pr.value} off`} • Min ৳{pr.min_order}
                      </div>
                    </div>
                    <button
                      onClick={() => handleTogglePromo(pr.code)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                        pr.active
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'
                      }`}
                    >
                      {pr.active ? 'Active' : 'Paused'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CUSTOMERS TAB */}
          {tab === 'customers' && (
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#13131a] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-zinc-50 dark:bg-zinc-900/70 text-xs uppercase text-zinc-500 dark:text-zinc-400">
                    <tr>
                      <th className="px-4 py-3">{isBn ? 'কাস্টমার' : 'Customer'}</th>
                      <th className="px-4 py-3">{isBn ? 'ফোন' : 'Phone'}</th>
                      <th className="px-4 py-3">{isBn ? 'মোট অর্ডার' : 'Orders'}</th>
                      <th className="px-4 py-3">{isBn ? 'মোট খরচ' : 'Total Spent'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {customers.map((c) => (
                      <tr key={c.id}>
                        <td className="px-4 py-3">
                          <div className="font-bold text-zinc-900 dark:text-white">{c.name}</div>
                          <div className="text-xs text-zinc-500">{c.email}</div>
                        </td>
                        <td className="px-4 py-3 text-xs text-zinc-600 dark:text-zinc-300">{c.phone || '—'}</td>
                        <td className="px-4 py-3 font-bold text-zinc-900 dark:text-white">{c.order_count}</td>
                        <td className="px-4 py-3 font-extrabold text-red-600 dark:text-red-400">
                          {formatPrice(c.total_spent, lang)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* REVIEWS MODERATION TAB */}
          {tab === 'reviews' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-zinc-900 dark:text-white">
                  {isBn ? 'কাস্টমার রিভিউ পরিচালনা' : 'Customer Reviews Moderation'}
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {isBn
                    ? 'সব পণ্যের রিভিউ দেখুন এবং প্রয়োজনে স্প্যাম রিভিউ মুছে দিন।'
                    : 'Review all customer feedback and remove inappropriate or spam reviews.'}
                </p>
              </div>

              {reviewsList.length === 0 ? (
                <div className="p-10 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#13131a] text-center text-xs text-zinc-500">
                  {t.noReviewsYet}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {reviewsList.map((rv) => (
                    <div
                      key={rv.id}
                      className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#13131a] flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="text-xs font-extrabold text-red-600 dark:text-red-400 truncate">
                          {isBn ? rv.product_name_bn : rv.product_name_en}
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-bold text-zinc-900 dark:text-white">{rv.reviewer_name}</span>
                          <span className="inline-flex items-center gap-0.5 text-amber-500 font-bold">
                            <Star className="w-3 h-3 fill-amber-400" />
                            {rv.rating}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-600 dark:text-zinc-300">{rv.comment}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteReview(rv.id)}
                        title={t.delete}
                        className="p-2 rounded-xl text-zinc-400 hover:text-red-500 hover:bg-red-500/10 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* STORE SETTINGS TAB */}
          {tab === 'settings' && (
            <div className="max-w-xl space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-zinc-900 dark:text-white">
                  {isBn ? 'স্টোর ও ডেলিভারি সেটিংস' : 'Store & Delivery Settings'}
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {isBn
                    ? 'ডেলিভারি চার্জ এবং ফ্রি ডেলিভারির সর্বনিম্ন অর্ডার লিমিট পরিবর্তন করুন।'
                    : 'Configure standard delivery fee and minimum order amount for free delivery.'}
                </p>
              </div>

              <form
                onSubmit={handleSaveSettings}
                className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#13131a] space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    {isBn ? 'স্ট্যান্ডার্ড ডেলিভারি ফি (৳)' : 'Standard Delivery Fee (৳)'}
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={settingsForm.delivery_fee}
                    onChange={(e) => {
                      setSettingsSaved(false);
                      setSettingsForm({ ...settingsForm, delivery_fee: e.target.value });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    {isBn ? 'ফ্রি ডেলিভারির সর্বনিম্ন অর্ডার (৳)' : 'Free Delivery Minimum Order (৳)'}
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={settingsForm.free_delivery_min}
                    onChange={(e) => {
                      setSettingsSaved(false);
                      setSettingsForm({ ...settingsForm, free_delivery_min: e.target.value });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                  />
                </div>

                {settingsSaved && (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                    {isBn ? 'সেটিংস সফলভাবে সংরক্ষিত হয়েছে!' : 'Settings saved successfully!'}
                  </div>
                )}

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-bold cursor-pointer"
                >
                  {isBn ? 'সেটিংস সংরক্ষণ করুন' : 'Save Settings'}
                </button>
              </form>
            </div>
          )}

          {/* STAFF & ACCESS TAB */}
          {tab === 'staff' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-zinc-900 dark:text-white">
                    {isBn ? 'কর্মচারী ও অ্যাক্সেস নিয়ন্ত্রণ' : 'Employee & Role Access Control'}
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {isBn
                      ? 'কর্মচারী নিয়োগ দিন, নির্দিষ্ট কাজের অনুমতি দিন অথবা অ্যাক্সেস রিমুভ করুন।'
                      : 'Add employees, assign granular permissions, or suspend/remove access anytime.'}
                  </p>
                </div>
                <button
                  onClick={() => setShowAddStaff(!showAddStaff)}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer shadow-md shadow-red-600/20"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{isBn ? 'নতুন কর্মচারী যোগ' : 'Add Employee'}</span>
                </button>
              </div>

              {showAddStaff && (
                <form
                  onSubmit={handleCreateStaff}
                  className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#13131a] space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <input
                      required
                      placeholder={isBn ? 'কর্মচারীর নাম' : 'Employee Name'}
                      value={staffForm.name}
                      onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                      className="px-3 py-2 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                    />
                    <input
                      required
                      type="email"
                      placeholder={isBn ? 'ইমেইল' : 'Email'}
                      value={staffForm.email}
                      onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                      className="px-3 py-2 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                    />
                    <input
                      placeholder={isBn ? 'ফোন নম্বর' : 'Phone'}
                      value={staffForm.phone}
                      onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
                      className="px-3 py-2 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                    />
                    <input
                      required
                      type="password"
                      minLength={6}
                      placeholder={isBn ? 'পাসওয়ার্ড (৬+ অক্ষর)' : 'Password (6+ chars)'}
                      value={staffForm.password}
                      onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
                      className="px-3 py-2 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <div className="text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-2">
                      {isBn ? 'কোন কোন কাজের অ্যাক্সেস পাবে:' : 'Assign Permissions:'}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {PERMISSION_META.map((pm) => {
                        const checked = staffForm.permissions.includes(pm.id);
                        return (
                          <label
                            key={pm.id}
                            className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                              checked
                                ? 'border-red-500/50 bg-red-600/10 text-red-600 dark:text-red-400'
                                : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setStaffForm((prev) => ({
                                  ...prev,
                                  permissions: checked
                                    ? prev.permissions.filter((x) => x !== pm.id)
                                    : [...prev.permissions, pm.id],
                                }))
                              }
                              className="accent-red-600"
                            />
                            <span>{isBn ? pm.bn : pm.en}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddStaff(false)}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 cursor-pointer"
                    >
                      {t.cancel}
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white cursor-pointer"
                    >
                      {isBn ? 'কর্মচারী তৈরি করুন' : 'Create Employee'}
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {staffList.map((member) => {
                  const isEditingThis = editingStaffId === member.id;
                  return (
                    <div
                      key={member.id}
                      className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#13131a] space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-sm ${
                              member.role === 'admin'
                                ? 'bg-red-600 text-white'
                                : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                            }`}
                          >
                            {member.name?.slice(0, 1).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-zinc-900 dark:text-white">{member.name}</span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                                  member.role === 'admin'
                                    ? 'bg-red-600/15 text-red-600 dark:text-red-400'
                                    : 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                                }`}
                              >
                                {member.role}
                              </span>
                              {!member.is_active && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-200 dark:bg-zinc-800 text-zinc-500">
                                  {isBn ? 'সাসপেন্ডেড' : 'Suspended'}
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-zinc-500">{member.email} {member.phone ? `• ${member.phone}` : ''}</div>
                          </div>
                        </div>

                        {member.role !== 'admin' && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setEditingStaffId(isEditingThis ? null : member.id)}
                              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 hover:border-red-500 cursor-pointer"
                            >
                              {isEditingThis ? (isBn ? 'সম্পন্ন' : 'Done') : (isBn ? 'অ্যাক্সেস এডিট' : 'Edit Access')}
                            </button>
                            <button
                              onClick={() => handleToggleStaffActive(member)}
                              title={member.is_active ? 'Suspend' : 'Activate'}
                              className={`p-2 rounded-xl cursor-pointer ${
                                member.is_active
                                  ? 'text-amber-500 hover:bg-amber-500/10'
                                  : 'text-emerald-500 hover:bg-emerald-500/10'
                              }`}
                            >
                              {member.is_active ? <Ban className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                            </button>
                            <button
                              onClick={() => handleRemoveStaff(member)}
                              title={isBn ? 'কর্মচারী রিমুভ করুন' : 'Remove Employee'}
                              className="p-2 rounded-xl text-zinc-400 hover:text-red-500 hover:bg-red-500/10 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Permission Pills / Editor */}
                      <div className="flex flex-wrap gap-1.5">
                        {PERMISSION_META.map((pm) => {
                          const enabled = member.role === 'admin' || member.permissions?.includes(pm.id);
                          if (!isEditingThis && !enabled) return null;
                          return (
                            <button
                              key={pm.id}
                              type="button"
                              disabled={!isEditingThis || member.role === 'admin'}
                              onClick={() => handleToggleStaffPerm(member, pm.id)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                                enabled
                                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                                  : 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-400'
                              } ${isEditingThis && member.role !== 'admin' ? 'cursor-pointer hover:border-red-500' : ''}`}
                            >
                              {enabled && <Check className="w-3 h-3" />}
                              <span>{isBn ? pm.bn : pm.en}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/65 backdrop-blur-sm" onClick={() => setSelectedOrder(null)} />
          <div className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-[#13131a] border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-red-600 dark:text-red-400">{selectedOrder.order_code}</div>
                <h3 className="font-extrabold text-lg text-zinc-900 dark:text-white">{selectedOrder.customer_name}</h3>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800">
                <div><span className="text-zinc-500 block">Phone</span><strong className="text-zinc-900 dark:text-white">{selectedOrder.customer_phone}</strong></div>
                <div><span className="text-zinc-500 block">Zone</span><strong className="text-zinc-900 dark:text-white">{selectedOrder.delivery_zone || '—'}</strong></div>
                <div><span className="text-zinc-500 block">Slot</span><strong className="text-zinc-900 dark:text-white">{selectedOrder.delivery_slot}</strong></div>
                <div>
                  <span className="text-zinc-500 block">Payment</span>
                  <strong className="uppercase text-zinc-900 dark:text-white">
                    {selectedOrder.payment_method} ({selectedOrder.payment_status === 'paid' ? 'Paid' : 'Unpaid'})
                  </strong>
                  {selectedOrder.transaction_id && (
                    <span className="block font-mono text-[10px] text-emerald-600 dark:text-emerald-400 mt-0.5">
                      {selectedOrder.transaction_id}
                    </span>
                  )}
                </div>
                <div className="col-span-2"><span className="text-zinc-500 block">Address</span><strong className="text-zinc-900 dark:text-white">{selectedOrder.delivery_address}</strong></div>
                {selectedOrder.notes && (
                  <div className="col-span-2"><span className="text-zinc-500 block">Notes</span><strong className="text-zinc-900 dark:text-white">{selectedOrder.notes}</strong></div>
                )}
              </div>

              <div className="space-y-2">
                <div className="font-extrabold text-zinc-900 dark:text-white">Items</div>
                {(selectedOrder.items || []).map((it) => (
                  <div key={it.id} className="flex justify-between py-1.5 border-b border-zinc-200/70 dark:border-zinc-800">
                    <span className="text-zinc-700 dark:text-zinc-300">
                      {isBn ? it.name_bn : it.name_en} × {it.quantity}
                    </span>
                    <span className="font-bold text-zinc-900 dark:text-white">
                      {formatPrice(it.unit_price * it.quantity, lang)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2">
                <select
                  value={selectedOrder.status}
                  onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value)}
                  className={`px-3 py-2 rounded-xl font-bold border ${statusBadgeClass(selectedOrder.status)}`}
                >
                  <option value="pending">{t.statusPending}</option>
                  <option value="processing">{t.statusProcessing}</option>
                  <option value="out_for_delivery">{t.statusOutForDelivery}</option>
                  <option value="delivered">{t.statusDelivered}</option>
                  <option value="cancelled">{t.statusCancelled}</option>
                </select>

                <button
                  onClick={() => printOrderReceipt(selectedOrder, lang)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>{t.printReceipt}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/65 backdrop-blur-sm" onClick={() => setProductModalOpen(false)} />
          <div className="relative w-full max-w-2xl rounded-3xl bg-white dark:bg-[#13131a] border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="font-extrabold text-lg text-zinc-900 dark:text-white">
                {editingProductId ? (isBn ? 'পণ্য এডিট করুন' : 'Edit Product') : t.addProduct}
              </h3>
              <button onClick={() => setProductModalOpen(false)} className="p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <input
                required
                placeholder="Name (EN)"
                value={form.name_en}
                onChange={(e) => setForm({ ...form, name_en: e.target.value })}
                className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
              />
              <input
                required
                placeholder="নাম (BN)"
                value={form.name_bn}
                onChange={(e) => setForm({ ...form, name_bn: e.target.value })}
                className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
              />
              <select
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value, subcategory_id: '' })}
                className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name_en}</option>
                ))}
              </select>
              <select
                value={form.subcategory_id}
                onChange={(e) => setForm({ ...form, subcategory_id: e.target.value })}
                className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
              >
                <option value="">Subcategory (Optional)</option>
                {activeCategorySubcategories.map((s) => (
                  <option key={s.id} value={s.id}>{s.name_en}</option>
                ))}
              </select>
              <input
                required
                type="number"
                placeholder="Price (৳)"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
              />
              <input
                type="number"
                placeholder="Original Price (৳, optional)"
                value={form.original_price}
                onChange={(e) => setForm({ ...form, original_price: e.target.value })}
                className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
              />
              <input
                type="number"
                placeholder="Stock"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
              />
              <input
                placeholder="Emoji (e.g. 🥬)"
                value={form.emoji}
                onChange={(e) => setForm({ ...form, emoji: e.target.value })}
                className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
              />

              {/* Grocery Unit Presets + EN/BN Unit */}
              <div className="sm:col-span-2 p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-2.5">
                <div className="text-xs font-extrabold text-zinc-700 dark:text-zinc-300">
                  {isBn ? 'পরিমাপ / ইউনিট (কেজি, লিটার, পিস, আঁটি):' : 'Measurement Unit (kg, Liter, pc, bundle):'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {UNIT_PRESETS.map((u) => {
                    const active = form.unit_en === u.en;
                    return (
                      <button
                        key={u.en}
                        type="button"
                        onClick={() => setForm({ ...form, unit_en: u.en, unit_bn: u.bn })}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                          active
                            ? 'bg-red-600 border-red-600 text-white'
                            : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-red-500/50'
                        }`}
                      >
                        {isBn ? u.bn : u.en}
                      </button>
                    );
                  })}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    placeholder="Unit (EN, e.g. 1 kg)"
                    value={form.unit_en}
                    onChange={(e) => setForm({ ...form, unit_en: e.target.value })}
                    className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                  />
                  <input
                    required
                    placeholder="ইউনিট (BN, যেমন: ১ কেজি)"
                    value={form.unit_bn}
                    onChange={(e) => setForm({ ...form, unit_bn: e.target.value })}
                    className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Descriptions */}
              <textarea
                rows={2}
                placeholder="Description (EN)"
                value={form.desc_en}
                onChange={(e) => setForm({ ...form, desc_en: e.target.value })}
                className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
              />
              <textarea
                rows={2}
                placeholder="বিস্তারিত বর্ণনা (BN)"
                value={form.desc_bn}
                onChange={(e) => setForm({ ...form, desc_bn: e.target.value })}
                className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
              />

              {/* Badges & Featured */}
              <div className="sm:col-span-2 space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-zinc-500">
                    {isBn ? 'কুইক ব্যাজ:' : 'Quick Badge:'}
                  </span>
                  {BADGE_PRESETS.map((b) => (
                    <button
                      key={b.en}
                      type="button"
                      onClick={() => setForm({ ...form, badge_en: b.en, badge_bn: b.bn })}
                      className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:border-red-500 cursor-pointer"
                    >
                      {isBn ? b.bn : b.en}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    placeholder="Badge (EN, optional)"
                    value={form.badge_en}
                    onChange={(e) => setForm({ ...form, badge_en: e.target.value })}
                    className="px-3 py-2 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                  />
                  <input
                    placeholder="ব্যাজ (BN, ঐচ্ছিক)"
                    value={form.badge_bn}
                    onChange={(e) => setForm({ ...form, badge_bn: e.target.value })}
                    className="px-3 py-2 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                  />
                  <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-700 dark:text-zinc-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.is_featured}
                      onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                      className="accent-red-600"
                    />
                    <span>{isBn ? 'ফিচার্ড পণ্য' : 'Featured Product'}</span>
                  </label>
                </div>
              </div>

              {/* Multi-Image Gallery Manager */}
              <div className="sm:col-span-2 p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-zinc-700 dark:text-zinc-300">
                    <ImagePlus className="w-4 h-4 text-red-500" />
                    <span>{isBn ? `প্রোডাক্টের ছবি (${form.images.length}টি)` : `Product Images (${form.images.length})`}</span>
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-800 hover:bg-red-600 text-white text-xs font-bold cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isBn ? 'ফাইল থেকে আপলোড' : 'Upload Files'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageFilesSelected}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    placeholder={isBn ? 'ছবির URL দিন...' : 'Paste image URL (or comma-separated URLs)...'}
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="px-3.5 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-800 hover:bg-red-600 text-white text-xs font-bold cursor-pointer"
                  >
                    {isBn ? 'যোগ করুন' : 'Add URL'}
                  </button>
                </div>

                {form.images.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {form.images.map((src, idx) => (
                      <div
                        key={`${idx}-${src.slice(0, 24)}`}
                        className="relative group w-20 h-20 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900"
                      >
                        <img src={src} alt="" className="w-full h-full object-cover" />
                        {idx === 0 ? (
                          <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-red-600 text-white text-[9px] font-extrabold">
                            Main
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => {
                                const reordered = [
                                  prev.images[idx],
                                  ...prev.images.filter((_, i) => i !== idx),
                                ];
                                return { ...prev, images: reordered };
                              })
                            }
                            className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/70 text-white text-[9px] font-bold opacity-0 group-hover:opacity-100 cursor-pointer"
                          >
                            Set Main
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              images: prev.images.filter((_, i) => i !== idx),
                            }))
                          }
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 hover:bg-red-600 text-white flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <button
                type="submit"
                className="sm:col-span-2 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold cursor-pointer"
              >
                {t.saveProduct}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
