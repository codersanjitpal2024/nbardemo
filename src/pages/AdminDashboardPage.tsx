import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Building2,
  FolderTree,
  Image as ImageIcon,
  Mail,
  Settings,
  Plus,
  Pencil,
  Trash2,
  Upload,
  X,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useToast } from '../components/ui/Toast';
import { api } from '../lib/api';
import { formatDate, formatINR } from '../lib/utils';
import { setPageSEO } from '../lib/seo';
import type { Banner, Category, Order, Product, SiteSettings, WholesaleEnquiry } from '../types';

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'orders'
  | 'customers'
  | 'wholesale'
  | 'banners'
  | 'newsletter'
  | 'settings';

const EMPTY_PRODUCT = {
  name: '',
  sku: '',
  shortDescription: '',
  description: '',
  fabricInfo: 'Editable fabric composition',
  category: 'Dresses',
  ageGroups: ['2-4', '4-6'] as string[],
  price: 1299,
  discountPrice: '',
  sizes: '2-3Y, 3-4Y, 4-5Y, 5-6Y',
  colorsText: 'Soft Peach:#F1C6B3, Warm Ivory:#F5EFE4',
  images: [] as string[],
  stock: 25,
  garmentType3D: 'dress',
  fabricPattern: 'linen',
  modelUrl: '',
  isFeatured: false,
  isNewArrival: true,
  isBestSeller: false,
  showroomFeatured: false,
};

export const AdminDashboardPage: React.FC = () => {
  const { user, isAdmin, loading: authLoading, login } = useAuth();
  const { settings, refreshSettings } = useSiteSettings();
  const { showToast } = useToast();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });

  const [stats, setStats] = useState<any>({});
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [enquiries, setEnquiries] = useState<WholesaleEnquiry[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(settings);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState<any>(EMPTY_PRODUCT);
  const [uploading, setUploading] = useState(false);

  const [newCategory, setNewCategory] = useState({ name: '', description: '', ageGroup: '' });
  const [newBanner, setNewBanner] = useState({ title: '', subtitle: '', ctaLabel: 'Shop Now', ctaLink: '/shop', placement: 'editorial', accentColor: '#E9D6C8' });

  useEffect(() => {
    setPageSEO('Admin Dashboard | NBAR APPARELS');
  }, []);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  const loadAll = async () => {
    if (!isAdmin) return;
    try {
      const [dash, prods, cats, ords, custs, enqs, bans, subs] = await Promise.all([
        api.get<any>('/admin/dashboard'),
        api.get<{ products: Product[] }>('/products?limit=100&includeInactive=true'),
        api.get<{ categories: Category[] }>('/categories'),
        api.get<{ orders: Order[] }>('/orders'),
        api.get<{ customers: any[] }>('/admin/customers'),
        api.get<{ enquiries: WholesaleEnquiry[] }>('/wholesale'),
        api.get<{ banners: Banner[] }>('/banners?includeInactive=true'),
        api.get<{ subscribers: any[] }>('/newsletter'),
      ]);
      setStats(dash.stats || {});
      setProducts(prods.products || []);
      setCategories(cats.categories || []);
      setOrders(ords.orders || []);
      setCustomers(custs.customers || []);
      setEnquiries(enqs.enquiries || []);
      setBanners(bans.banners || []);
      setSubscribers(subs.subscribers || []);
    } catch (err: any) {
      showToast(err.message || 'Could not load admin data.', 'error');
    }
  };

  useEffect(() => {
    if (isAdmin) loadAll();
  }, [isAdmin]);

  if (authLoading) {
    return <main className="pt-36 text-center min-h-screen bg-[#FAF6F0]">Loading…</main>;
  }

  if (!user || !isAdmin) {
    return (
      <main className="pt-32 pb-24 min-h-screen bg-[#FAF6F0] px-6 flex items-center justify-center">
        <div className="max-w-md w-full rounded-[2rem] bg-white p-8 border border-[#2C2621]/10 shadow-xl space-y-5">
          <div className="flex items-center gap-2 text-[#B0915D]">
            <ShieldAlert className="w-5 h-5" />
            <span className="text-[11px] uppercase tracking-[0.24em]">Protected Area</span>
          </div>
          <h1 className="font-editorial text-4xl font-light text-[#2C2621]">Admin Sign In</h1>
          <p className="text-xs text-[#6C6258]">
            Sign in with your administrator credentials configured in <code>server/.env</code>.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                const u = await login(loginForm.email, loginForm.password);
                if (u.role !== 'admin') showToast('This account does not have admin privileges.', 'error');
                else showToast('Welcome to NBAR APPARELS Admin.');
              } catch (err: any) {
                showToast(err.message, 'error');
              }
            }}
            className="space-y-4"
          >
            <input required type="email" placeholder="Admin email" value={loginForm.email} onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 px-4 py-3 text-sm" />
            <input required type="password" placeholder="Password" value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 px-4 py-3 text-sm" />
            <button className="w-full rounded-full bg-[#2C2621] text-[#FAF6F0] py-3.5 text-xs uppercase tracking-[0.18em] cursor-pointer">
              Enter Dashboard
            </button>
          </form>
        </div>
      </main>
    );
  }

  const openCreateProduct = () => {
    setEditingProductId(null);
    setProductForm(EMPTY_PRODUCT);
    setProductModalOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProductId(p._id);
    setProductForm({
      name: p.name,
      sku: p.sku,
      shortDescription: p.shortDescription,
      description: p.description,
      fabricInfo: p.fabricInfo,
      category: p.category,
      ageGroups: p.ageGroups,
      price: p.price,
      discountPrice: p.discountPrice ?? '',
      sizes: p.sizes.join(', '),
      colorsText: p.colors.map((c) => `${c.name}:${c.hex}`).join(', '),
      images: p.images || [],
      stock: p.stock,
      garmentType3D: p.garmentType3D,
      fabricPattern: p.fabricPattern,
      modelUrl: p.modelUrl || '',
      isFeatured: p.isFeatured,
      isNewArrival: p.isNewArrival,
      isBestSeller: p.isBestSeller,
      showroomFeatured: Boolean(p.showroomFeatured),
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: productForm.name,
      sku: productForm.sku || undefined,
      shortDescription: productForm.shortDescription,
      description: productForm.description,
      fabricInfo: productForm.fabricInfo,
      category: productForm.category,
      ageGroups: productForm.ageGroups,
      price: Number(productForm.price),
      discountPrice: productForm.discountPrice ? Number(productForm.discountPrice) : null,
      sizes: String(productForm.sizes).split(',').map((s) => s.trim()).filter(Boolean),
      colors: String(productForm.colorsText)
        .split(',')
        .map((pair) => {
          const [name, hex] = pair.split(':').map((s) => s.trim());
          return name ? { name, hex: hex || '#F3ECE0' } : null;
        })
        .filter(Boolean),
      images: productForm.images,
      stock: Number(productForm.stock),
      garmentType3D: productForm.garmentType3D,
      fabricPattern: productForm.fabricPattern,
      modelUrl: productForm.modelUrl,
      isFeatured: productForm.isFeatured,
      isNewArrival: productForm.isNewArrival,
      isBestSeller: productForm.isBestSeller,
      showroomFeatured: productForm.showroomFeatured,
      isIllustrativeAsset: productForm.images.length === 0,
    };

    try {
      if (editingProductId) {
        await api.put(`/products/${editingProductId}`, payload);
        showToast('Product updated.');
      } else {
        await api.post('/products', payload);
        showToast('Product created.');
      }
      setProductModalOpen(false);
      await loadAll();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleUploadAsset = async (file: File, target: 'image' | 'model') => {
    setUploading(true);
    try {
      const res = await api.upload(file);
      if (target === 'image') {
        setProductForm((prev: any) => ({ ...prev, images: [...prev.images, res.url] }));
        showToast(`Image uploaded (${res.storage}).`);
      } else {
        setProductForm((prev: any) => ({ ...prev, modelUrl: res.url }));
        showToast(`3D model uploaded (${res.storage}).`);
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Delete this product permanently?')) return;
    await api.delete(`/products/${id}`);
    showToast('Product deleted.');
    loadAll();
  };

  const handleOrderStatus = async (orderId: string, orderStatus: string) => {
    await api.put(`/orders/${orderId}/status`, { orderStatus });
    showToast(`Order marked ${orderStatus}.`);
    loadAll();
  };

  const handleEnquiryStatus = async (id: string, status: string) => {
    await api.put(`/wholesale/${id}`, { status });
    showToast(`Enquiry marked ${status}.`);
    loadAll();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.put('/settings', settingsForm);
      await refreshSettings();
      showToast('Site settings & policies updated.');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const NAV: Array<{ id: AdminTab; label: string; icon: any }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'categories', label: 'Categories', icon: FolderTree },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'wholesale', label: 'Wholesale', icon: Building2 },
    { id: 'banners', label: 'Banners', icon: ImageIcon },
    { id: 'newsletter', label: 'Newsletter', icon: Mail },
    { id: 'settings', label: 'Site Settings', icon: Settings },
  ];

  return (
    <main className="pt-24 pb-20 min-h-screen bg-[#F4EEE5]">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#B0915D]">Management Console</p>
            <h1 className="font-editorial text-4xl md:text-5xl font-light text-[#2C2621]">NBAR Admin Dashboard</h1>
          </div>
          <button onClick={openCreateProduct} className="inline-flex items-center gap-2 rounded-full bg-[#2C2621] text-[#FAF6F0] px-6 py-3 text-xs uppercase tracking-[0.16em] cursor-pointer self-start">
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar Nav */}
          <aside className="lg:col-span-2 flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar pb-2">
            {NAV.map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl text-xs whitespace-nowrap transition-colors cursor-pointer ${
                  tab === item.id ? 'bg-[#2C2621] text-[#FAF6F0]' : 'bg-[#FAF6F0] text-[#5A5047] hover:bg-white'
                }`}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                {item.label}
              </button>
            ))}
          </aside>

          {/* Content Panel */}
          <div className="lg:col-span-10 bg-[#FAF6F0] rounded-[2rem] p-6 md:p-8 border border-[#2C2621]/10 shadow-sm min-h-[540px]">
            {tab === 'overview' && (
              <div className="space-y-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Revenue', val: formatINR(stats.totalRevenue || 0) },
                    { label: 'Orders', val: `${stats.totalOrders || 0} (${stats.pendingOrders || 0} open)` },
                    { label: 'Products', val: `${stats.totalProducts || 0} (${stats.lowStockProducts || 0} low)` },
                    { label: 'Wholesale Enquiries', val: `${stats.newEnquiries || 0} new` },
                  ].map((k) => (
                    <div key={k.label} className="rounded-2xl bg-white p-5 border border-[#2C2621]/8">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A7E70]">{k.label}</p>
                      <p className="font-editorial text-3xl text-[#2C2621] mt-1">{k.val}</p>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                  <div className="rounded-2xl bg-white p-5 border border-[#2C2621]/8">
                    <h3 className="font-editorial text-2xl mb-3">Recent Orders</h3>
                    {orders.slice(0, 5).map((o) => (
                      <div key={o._id} className="flex justify-between py-2 border-b border-[#2C2621]/6 last:border-0 text-xs">
                        <span>{o.orderNumber} · {o.customer.name}</span>
                        <span className="font-semibold">{formatINR(o.pricing.total)}</span>
                      </div>
                    ))}
                    {orders.length === 0 && <p className="text-xs text-[#8A7E70]">No orders yet.</p>}
                  </div>
                  <div className="rounded-2xl bg-white p-5 border border-[#2C2621]/8">
                    <h3 className="font-editorial text-2xl mb-3">Recent Wholesale Enquiries</h3>
                    {enquiries.slice(0, 5).map((e) => (
                      <div key={e._id} className="flex justify-between py-2 border-b border-[#2C2621]/6 last:border-0 text-xs">
                        <span>{e.businessName} ({e.location})</span>
                        <span className="uppercase text-[#B0915D]">{e.status}</span>
                      </div>
                    ))}
                    {enquiries.length === 0 && <p className="text-xs text-[#8A7E70]">No wholesale enquiries yet.</p>}
                  </div>
                </div>
              </div>
            )}

            {tab === 'products' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#2C2621]/10 uppercase tracking-[0.16em] text-[#8A7E70]">
                      <th className="py-3 pr-4">Product</th>
                      <th className="py-3 pr-4">Category</th>
                      <th className="py-3 pr-4">Ages</th>
                      <th className="py-3 pr-4">Price</th>
                      <th className="py-3 pr-4">Stock</th>
                      <th className="py-3 pr-4">3D Asset</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p._id} className="border-b border-[#2C2621]/6">
                        <td className="py-3.5 pr-4 font-medium text-[#2C2621]">{p.name}<br /><span className="text-[10px] text-[#8A7E70]">{p.sku}</span></td>
                        <td className="py-3.5 pr-4">{p.category}</td>
                        <td className="py-3.5 pr-4">{p.ageGroups.join(', ')}</td>
                        <td className="py-3.5 pr-4">{formatINR(p.discountPrice || p.price)}</td>
                        <td className="py-3.5 pr-4">
                          <span className={p.stock <= 8 ? 'text-[#B4693E] font-semibold' : ''}>{p.stock}</span>
                        </td>
                        <td className="py-3.5 pr-4">{p.modelUrl ? 'GLB' : `Procedural (${p.garmentType3D})`}</td>
                        <td className="py-3.5 text-right space-x-2">
                          <button onClick={() => openEditProduct(p)} className="p-1.5 rounded-lg hover:bg-[#F4EEE5] cursor-pointer"><Pencil className="w-3.5 h-3.5" /></button>
                          <button onClick={() => handleDeleteProduct(p._id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-700 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'categories' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <h2 className="font-editorial text-3xl mb-3">Categories</h2>
                  {categories.map((c) => (
                    <div key={c._id} className="p-4 rounded-2xl bg-white border border-[#2C2621]/8 flex justify-between items-center">
                      <div>
                        <p className="font-medium text-sm">{c.name}</p>
                        <p className="text-xs text-[#6C6258]">{c.description}</p>
                      </div>
                      <button
                        onClick={async () => {
                          await api.delete(`/categories/${c._id}`);
                          loadAll();
                        }}
                        className="text-red-700 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await api.post('/categories', newCategory);
                    setNewCategory({ name: '', description: '', ageGroup: '' });
                    showToast('Category added.');
                    loadAll();
                  }}
                  className="p-6 rounded-2xl bg-white border border-[#2C2621]/8 space-y-3 self-start"
                >
                  <h3 className="font-editorial text-2xl">Add Category</h3>
                  <input required placeholder="Category Name" value={newCategory.name} onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 px-4 py-2.5 text-sm" />
                  <input placeholder="Short Description" value={newCategory.description} onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 px-4 py-2.5 text-sm" />
                  <input placeholder="Age Range (e.g., 0-2)" value={newCategory.ageGroup} onChange={(e) => setNewCategory({ ...newCategory, ageGroup: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 px-4 py-2.5 text-sm" />
                  <button className="rounded-full bg-[#2C2621] text-[#FAF6F0] px-6 py-2.5 text-xs uppercase tracking-[0.14em] cursor-pointer">Save Category</button>
                </form>
              </div>
            )}

            {tab === 'orders' && (
              <div className="space-y-4">
                <h2 className="font-editorial text-3xl">Customer Orders</h2>
                {orders.length === 0 ? (
                  <p className="text-sm text-[#6C6258]">No orders placed yet.</p>
                ) : (
                  orders.map((o) => (
                    <div key={o._id} className="p-5 rounded-2xl bg-white border border-[#2C2621]/8 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                      <div className="space-y-1">
                        <p className="font-semibold text-sm text-[#2C2621]">{o.orderNumber} · {formatINR(o.pricing.total)}</p>
                        <p className="text-[#6C6258]">{o.customer.name} · {o.customer.email} · {o.customer.phone}</p>
                        <p className="text-[#6C6258]">{o.customer.city}, {o.customer.state} - {o.customer.pinCode} · {o.paymentMethod.toUpperCase()} ({o.paymentStatus})</p>
                      </div>
                      <select
                        value={o.orderStatus}
                        onChange={(e) => handleOrderStatus(o._id, e.target.value)}
                        className="rounded-full border border-[#2C2621]/20 px-4 py-2 text-xs bg-[#FAF6F0]"
                      >
                        {['pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'customers' && (
              <div className="overflow-x-auto">
                <h2 className="font-editorial text-3xl mb-4">Registered Customers</h2>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#2C2621]/10 uppercase tracking-[0.16em] text-[#8A7E70]">
                      <th className="py-3">Name</th><th className="py-3">Email</th><th className="py-3">Orders</th><th className="py-3">Total Spent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((c) => (
                      <tr key={c._id} className="border-b border-[#2C2621]/6">
                        <td className="py-3 font-medium">{c.name}</td>
                        <td className="py-3">{c.email}</td>
                        <td className="py-3">{c.orderCount}</td>
                        <td className="py-3">{formatINR(c.totalSpent)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'wholesale' && (
              <div className="space-y-4">
                <h2 className="font-editorial text-3xl">Wholesale Enquiries</h2>
                {enquiries.length === 0 ? (
                  <p className="text-sm text-[#6C6258]">No wholesale enquiries submitted yet.</p>
                ) : (
                  enquiries.map((e) => (
                    <div key={e._id} className="p-5 rounded-2xl bg-white border border-[#2C2621]/8 space-y-2 text-xs">
                      <div className="flex flex-wrap justify-between gap-2">
                        <p className="font-semibold text-sm text-[#2C2621]">{e.businessName} <span className="font-normal text-[#8A7E70]">({e.enquiryNumber})</span></p>
                        <select value={e.status} onChange={(ev) => handleEnquiryStatus(e._id, ev.target.value)} className="rounded-full border border-[#2C2621]/20 px-3 py-1.5 bg-[#FAF6F0]">
                          {['new', 'contacted', 'quoted', 'approved', 'archived'].map((st) => <option key={st} value={st}>{st}</option>)}
                        </select>
                      </div>
                      <p className="text-[#5A5047]">{e.contactPerson} · {e.phone} · {e.email} · {e.location}</p>
                      <p className="text-[#5A5047]">Qty: <strong>{e.estimatedQuantity}</strong> · Categories: {e.categories.join(', ') || 'General'}</p>
                      {e.message && <p className="italic text-[#6C6258]">“{e.message}”</p>}
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'banners' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <h2 className="font-editorial text-3xl mb-3">Homepage Banners</h2>
                  {banners.map((b) => (
                    <div key={b._id} className="p-4 rounded-2xl bg-white border border-[#2C2621]/8 flex justify-between items-start">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.2em] text-[#B0915D]">{b.placement}</p>
                        <p className="font-medium text-sm">{b.title}</p>
                        <p className="text-xs text-[#6C6258]">{b.subtitle}</p>
                      </div>
                      <button onClick={async () => { await api.delete(`/banners/${b._id}`); loadAll(); }} className="text-red-700 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await api.post('/banners', newBanner);
                    setNewBanner({ title: '', subtitle: '', ctaLabel: 'Shop Now', ctaLink: '/shop', placement: 'editorial', accentColor: '#E9D6C8' });
                    showToast('Banner added.');
                    loadAll();
                  }}
                  className="p-6 rounded-2xl bg-white border border-[#2C2621]/8 space-y-3 self-start"
                >
                  <h3 className="font-editorial text-2xl">Add Banner</h3>
                  <input required placeholder="Title" value={newBanner.title} onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 px-4 py-2.5 text-sm" />
                  <input placeholder="Subtitle" value={newBanner.subtitle} onChange={(e) => setNewBanner({ ...newBanner, subtitle: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 px-4 py-2.5 text-sm" />
                  <input placeholder="CTA Link (/shop)" value={newBanner.ctaLink} onChange={(e) => setNewBanner({ ...newBanner, ctaLink: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 px-4 py-2.5 text-sm" />
                  <button className="rounded-full bg-[#2C2621] text-[#FAF6F0] px-6 py-2.5 text-xs uppercase tracking-[0.14em] cursor-pointer">Save Banner</button>
                </form>
              </div>
            )}

            {tab === 'newsletter' && (
              <div>
                <h2 className="font-editorial text-3xl mb-4">Newsletter Subscribers ({subscribers.length})</h2>
                <div className="space-y-2">
                  {subscribers.map((s) => (
                    <div key={s._id} className="flex justify-between items-center p-3.5 rounded-xl bg-white border border-[#2C2621]/6 text-xs">
                      <span>{s.email} <span className="text-[#8A7E70] ml-2">{formatDate(s.subscribedAt)}</span></span>
                      <button onClick={async () => { await api.delete(`/newsletter/${s._id}`); loadAll(); }} className="text-red-700 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'settings' && (
              <form onSubmit={handleSaveSettings} className="space-y-6 max-w-3xl text-sm">
                <h2 className="font-editorial text-3xl">Company Info, Commerce & Policies</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="space-y-1"><span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">Brand Name</span><input value={settingsForm.brandName} onChange={(e) => setSettingsForm({ ...settingsForm, brandName: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 bg-white px-4 py-2.5" /></label>
                  <label className="space-y-1"><span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">Tagline</span><input value={settingsForm.tagline} onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 bg-white px-4 py-2.5" /></label>
                  <label className="space-y-1"><span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">Contact Email</span><input value={settingsForm.contactEmail} onChange={(e) => setSettingsForm({ ...settingsForm, contactEmail: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 bg-white px-4 py-2.5" /></label>
                  <label className="space-y-1"><span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">Contact Phone</span><input value={settingsForm.contactPhone} onChange={(e) => setSettingsForm({ ...settingsForm, contactPhone: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 bg-white px-4 py-2.5" /></label>
                </div>
                <label className="block space-y-1"><span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">About Company Story</span><textarea rows={3} value={settingsForm.aboutBody} onChange={(e) => setSettingsForm({ ...settingsForm, aboutBody: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 bg-white px-4 py-2.5" /></label>
                <div className="grid grid-cols-3 gap-4">
                  <label className="space-y-1"><span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">Tax %</span><input type="number" value={settingsForm.commerce.taxPercent} onChange={(e) => setSettingsForm({ ...settingsForm, commerce: { ...settingsForm.commerce, taxPercent: Number(e.target.value) } })} className="w-full rounded-xl border border-[#2C2621]/15 bg-white px-4 py-2.5" /></label>
                  <label className="space-y-1"><span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">Flat Shipping (₹)</span><input type="number" value={settingsForm.commerce.flatShippingFee} onChange={(e) => setSettingsForm({ ...settingsForm, commerce: { ...settingsForm.commerce, flatShippingFee: Number(e.target.value) } })} className="w-full rounded-xl border border-[#2C2621]/15 bg-white px-4 py-2.5" /></label>
                  <label className="space-y-1"><span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">Free Ship Above (₹)</span><input type="number" value={settingsForm.commerce.freeShippingThreshold} onChange={(e) => setSettingsForm({ ...settingsForm, commerce: { ...settingsForm.commerce, freeShippingThreshold: Number(e.target.value) } })} className="w-full rounded-xl border border-[#2C2621]/15 bg-white px-4 py-2.5" /></label>
                </div>
                <div className="flex gap-6 text-xs">
                  <label className="flex items-center gap-2"><input type="checkbox" checked={settingsForm.commerce.enableCOD} onChange={(e) => setSettingsForm({ ...settingsForm, commerce: { ...settingsForm.commerce, enableCOD: e.target.checked } })} /> Enable Cash on Delivery</label>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={settingsForm.commerce.enableRazorpay} onChange={(e) => setSettingsForm({ ...settingsForm, commerce: { ...settingsForm.commerce, enableRazorpay: e.target.checked } })} /> Enable Razorpay Online</label>
                </div>
                <button type="submit" className="rounded-full bg-[#2C2621] text-[#FAF6F0] px-8 py-3 text-xs uppercase tracking-[0.16em] cursor-pointer">
                  Save Settings
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Product Create/Edit Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-[120] bg-[#2C2621]/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FAF6F0] rounded-[2rem] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-7 shadow-2xl">
            <div className="flex justify-between items-center mb-5">
              <h2 className="font-editorial text-3xl text-[#2C2621]">
                {editingProductId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button onClick={() => setProductModalOpen(false)} className="p-2 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input required placeholder="Product Name *" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} className="rounded-xl border border-[#2C2621]/15 bg-white px-4 py-2.5" />
                <input placeholder="SKU (auto if empty)" value={productForm.sku} onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })} className="rounded-xl border border-[#2C2621]/15 bg-white px-4 py-2.5" />
                <input required type="number" placeholder="Price (₹)" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} className="rounded-xl border border-[#2C2621]/15 bg-white px-4 py-2.5" />
                <input type="number" placeholder="Discount Price (optional)" value={productForm.discountPrice} onChange={(e) => setProductForm({ ...productForm, discountPrice: e.target.value })} className="rounded-xl border border-[#2C2621]/15 bg-white px-4 py-2.5" />
                <input placeholder="Category" value={productForm.category} onChange={(e) => setProductForm({ ...productForm, category: e.target.value })} className="rounded-xl border border-[#2C2621]/15 bg-white px-4 py-2.5" />
                <input required type="number" placeholder="Stock Qty" value={productForm.stock} onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })} className="rounded-xl border border-[#2C2621]/15 bg-white px-4 py-2.5" />
              </div>

              <input placeholder="Short Description" value={productForm.shortDescription} onChange={(e) => setProductForm({ ...productForm, shortDescription: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 bg-white px-4 py-2.5" />
              <textarea required rows={3} placeholder="Full Description *" value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 bg-white px-4 py-2.5" />
              <input placeholder="Sizes (comma separated: 2-3Y, 3-4Y)" value={productForm.sizes} onChange={(e) => setProductForm({ ...productForm, sizes: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 bg-white px-4 py-2.5" />
              <input placeholder="Colours (Name:#HEX, Name:#HEX)" value={productForm.colorsText} onChange={(e) => setProductForm({ ...productForm, colorsText: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 bg-white px-4 py-2.5" />

              <div className="grid grid-cols-2 gap-3">
                <select value={productForm.garmentType3D} onChange={(e) => setProductForm({ ...productForm, garmentType3D: e.target.value })} className="rounded-xl border border-[#2C2621]/15 bg-white px-4 py-2.5">
                  {['romper', 'dress', 'shirt', 'tee', 'trousers', 'shorts'].map((t) => <option key={t} value={t}>3D Type: {t}</option>)}
                </select>
                <select value={productForm.fabricPattern} onChange={(e) => setProductForm({ ...productForm, fabricPattern: e.target.value })} className="rounded-xl border border-[#2C2621]/15 bg-white px-4 py-2.5">
                  {['linen', 'waffle', 'stripe', 'solid', 'floral'].map((p) => <option key={p} value={p}>Fabric: {p}</option>)}
                </select>
              </div>

              <div className="flex flex-wrap gap-3 items-center pt-1">
                <label className="inline-flex items-center gap-2 rounded-full border border-[#2C2621]/20 bg-white px-4 py-2 text-xs cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> {uploading ? 'Uploading…' : 'Upload Photo'}
                  <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && handleUploadAsset(e.target.files[0], 'image')} />
                </label>
                <label className="inline-flex items-center gap-2 rounded-full border border-[#2C2621]/20 bg-white px-4 py-2 text-xs cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Upload GLB Model
                  <input type="file" accept=".glb,.gltf" hidden onChange={(e) => e.target.files?.[0] && handleUploadAsset(e.target.files[0], 'model')} />
                </label>
                {productForm.images.length > 0 && <span className="text-xs text-[#3C6E58]">{productForm.images.length} photo(s) attached</span>}
              </div>

              <div className="flex flex-wrap gap-4 text-xs">
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={productForm.isFeatured} onChange={(e) => setProductForm({ ...productForm, isFeatured: e.target.checked })} /> Featured</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={productForm.isNewArrival} onChange={(e) => setProductForm({ ...productForm, isNewArrival: e.target.checked })} /> New Arrival</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={productForm.isBestSeller} onChange={(e) => setProductForm({ ...productForm, isBestSeller: e.target.checked })} /> Best Seller</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={productForm.showroomFeatured} onChange={(e) => setProductForm({ ...productForm, showroomFeatured: e.target.checked })} /> Pin in 3D Showroom</label>
              </div>

              <button type="submit" className="w-full rounded-full bg-[#2C2621] text-[#FAF6F0] py-3.5 text-xs uppercase tracking-[0.18em] cursor-pointer">
                {editingProductId ? 'Update Product' : 'Create Product'}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};
