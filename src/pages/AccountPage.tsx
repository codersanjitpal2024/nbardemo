import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LogOut, Package, Heart, MapPin, User as UserIcon, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../components/ui/Toast';
import { api } from '../lib/api';
import { DEMO_PRODUCTS } from '../data/demoCatalog';
import { formatDate, formatINR } from '../lib/utils';
import { setPageSEO } from '../lib/seo';
import type { Order, Product } from '../types';
import { ProductCard } from '../components/shop/ProductCard';

export const AccountPage: React.FC = () => {
  const { user, login, register, logout, refreshUser, isAdmin } = useAuth();
  const { ids: wishlistIds } = useWishlist();
  const { showToast } = useToast();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'orders';

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [authLoading, setAuthLoading] = useState(false);

  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [trackCode, setTrackCode] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [addrForm, setAddrForm] = useState({ label: 'Home', fullName: '', phone: '', addressLine: '', city: '', state: '', pinCode: '' });

  useEffect(() => {
    setPageSEO('My Account | NBAR APPARELS');
  }, []);

  useEffect(() => {
    if (user) {
      api.get<{ orders: Order[] }>('/orders/my-orders').then((r) => setOrders(r.orders)).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    if (tab === 'wishlist' && wishlistIds.length > 0) {
      api
        .get<{ products: Product[] }>('/products?limit=60')
        .then((res) => {
          const pool = res.products && res.products.length > 0 ? res.products : DEMO_PRODUCTS;
          setWishlistProducts(pool.filter((p) => wishlistIds.includes(p._id)));
        })
        .catch(() => setWishlistProducts(DEMO_PRODUCTS.filter((p) => wishlistIds.includes(p._id))));
    } else if (wishlistIds.length === 0) {
      setWishlistProducts([]);
    }
  }, [tab, wishlistIds]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    try {
      if (authMode === 'login') {
        await login(authForm.email, authForm.password);
        showToast('Welcome back to NBAR APPARELS.');
      } else {
        await register(authForm);
        showToast('Account created successfully.');
      }
    } catch (err: any) {
      showToast(err.message || 'Authentication failed.', 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.get<{ order: Order }>(`/orders/track/${trackCode.trim()}`);
      setTrackedOrder(res.order);
    } catch (err: any) {
      setTrackedOrder(null);
      showToast(err.message || 'Order not found.', 'error');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/auth/addresses', { ...addrForm, isDefault: true });
      await refreshUser();
      setAddrForm({ label: 'Home', fullName: '', phone: '', addressLine: '', city: '', state: '', pinCode: '' });
      showToast('Address saved to your profile.');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteAddress = async (id: string) => {
    await api.delete(`/auth/addresses/${id}`);
    await refreshUser();
    showToast('Address removed.');
  };

  return (
    <main className="pt-28 pb-24 min-h-screen bg-[#FAF6F0]">
      <div className="max-w-[1280px] mx-auto px-6 md:px-12">
        {!user ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            {/* Sign In / Register Card */}
            <div className="rounded-[2.25rem] bg-white p-8 sm:p-10 border border-[#2C2621]/10 shadow-lg">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#B0915D] mb-2">Customer Account</p>
              <h1 className="font-editorial text-4xl font-light text-[#2C2621] mb-6">
                {authMode === 'login' ? 'Sign In' : 'Create Account'}
              </h1>
              <form onSubmit={handleAuth} className="space-y-4">
                {authMode === 'register' && (
                  <>
                    <input required placeholder="Full Name" value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 px-4 py-3 text-sm focus:outline-none focus:border-[#2C2621]" />
                    <input placeholder="Mobile Number" value={authForm.phone} onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 px-4 py-3 text-sm focus:outline-none focus:border-[#2C2621]" />
                  </>
                )}
                <input required type="email" placeholder="Email Address" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 px-4 py-3 text-sm focus:outline-none focus:border-[#2C2621]" />
                <input required type="password" placeholder="Password" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 px-4 py-3 text-sm focus:outline-none focus:border-[#2C2621]" />
                <button disabled={authLoading} className="w-full rounded-full bg-[#2C2621] text-[#FAF6F0] py-3.5 text-xs uppercase tracking-[0.18em] cursor-pointer disabled:opacity-60">
                  {authLoading ? 'Please wait…' : authMode === 'login' ? 'Sign In' : 'Register'}
                </button>
              </form>
              <button
                onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                className="mt-5 text-xs text-[#6C6258] underline underline-offset-4 cursor-pointer"
              >
                {authMode === 'login' ? 'New here? Create a customer account' : 'Already registered? Sign in'}
              </button>
            </div>

            {/* Guest Order Tracking */}
            <div className="rounded-[2.25rem] bg-[#F4EEE5] p-8 sm:p-10 border border-[#2C2621]/8 space-y-5">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#B0915D]">Quick Lookup</p>
              <h2 className="font-editorial text-4xl font-light text-[#2C2621]">Track Your Order</h2>
              <form onSubmit={handleTrack} className="flex gap-2">
                <input value={trackCode} onChange={(e) => setTrackCode(e.target.value)} placeholder="NBAR-2026-XXXXXX" className="flex-1 rounded-full border border-[#2C2621]/15 bg-white px-5 py-3 text-sm focus:outline-none" />
                <button className="rounded-full bg-[#2C2621] text-[#FAF6F0] px-6 py-3 text-xs uppercase tracking-[0.14em] inline-flex items-center gap-1.5 cursor-pointer">
                  <Search className="w-3.5 h-3.5" /> Track
                </button>
              </form>
              {trackedOrder && (
                <div className="rounded-2xl bg-white p-5 space-y-2 text-sm">
                  <div className="flex justify-between font-medium"><span>{trackedOrder.orderNumber}</span><span className="capitalize text-[#B0915D]">{trackedOrder.orderStatus}</span></div>
                  <p className="text-xs text-[#6C6258]">Placed {formatDate(trackedOrder.createdAt)} · {formatINR(trackedOrder.pricing.total)}</p>
                  {trackedOrder.trackingNumber && <p className="text-xs">Tracking #: <span className="font-semibold">{trackedOrder.trackingNumber}</span></p>}
                </div>
              )}

              {tab === 'wishlist' && wishlistProducts.length > 0 && (
                <div className="pt-6 border-t border-[#2C2621]/10">
                  <h3 className="font-editorial text-2xl mb-4">Your Saved Wishlist</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {wishlistProducts.map((p) => (
                      <ProductCard key={p._id} product={p} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[#2C2621]/10">
              <div>
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#B0915D]">Welcome Back</p>
                <h1 className="font-editorial text-5xl font-light text-[#2C2621]">{user.name}</h1>
                <p className="text-sm text-[#6C6258]">{user.email}</p>
              </div>
              <div className="flex items-center gap-3">
                {isAdmin && (
                  <Link to="/admin" className="inline-flex items-center gap-2 rounded-full bg-[#2C2621] text-[#FAF6F0] px-5 py-2.5 text-xs uppercase tracking-[0.14em]">
                    <ShieldCheck className="w-4 h-4" /> Open Admin Dashboard
                  </Link>
                )}
                <button onClick={logout} className="inline-flex items-center gap-2 rounded-full border border-[#2C2621]/20 px-5 py-2.5 text-xs uppercase tracking-[0.14em] hover:bg-[#F4EEE5] cursor-pointer">
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'orders', label: 'Orders', icon: Package },
                { id: 'wishlist', label: 'Wishlist', icon: Heart },
                { id: 'addresses', label: 'Addresses', icon: MapPin },
                { id: 'profile', label: 'Profile', icon: UserIcon },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setParams({ tab: t.id })}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.14em] border cursor-pointer ${
                    tab === t.id ? 'bg-[#2C2621] text-[#FAF6F0] border-[#2C2621]' : 'bg-white border-[#2C2621]/15'
                  }`}
                >
                  <t.icon className="w-3.5 h-3.5" /> {t.label}
                </button>
              ))}
            </div>

            {tab === 'orders' && (
              <div className="space-y-4">
                {orders.length === 0 ? (
                  <p className="py-12 text-center bg-[#F4EEE5] rounded-3xl text-sm text-[#6C6258]">No orders placed yet.</p>
                ) : (
                  orders.map((order) => (
                    <div key={order._id} className="rounded-3xl bg-white p-6 border border-[#2C2621]/8 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-semibold text-sm text-[#2C2621]">{order.orderNumber}</span>
                          <span className="text-xs text-[#6C6258] ml-3">{formatDate(order.createdAt)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="px-3 py-1 rounded-full bg-[#F4EEE5] uppercase tracking-[0.12em]">{order.orderStatus}</span>
                          <span className="font-semibold">{formatINR(order.pricing.total)}</span>
                        </div>
                      </div>
                      <p className="text-xs text-[#6C6258]">
                        {order.items.map((i) => `${i.name} (${i.size}) ×${i.quantity}`).join(' · ')}
                      </p>
                      {order.trackingNumber && <p className="text-xs text-[#3C6E58]">Tracking: {order.trackingNumber}</p>}
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'wishlist' && (
              wishlistProducts.length === 0 ? (
                <p className="py-12 text-center bg-[#F4EEE5] rounded-3xl text-sm text-[#6C6258]">No items saved in your wishlist.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {wishlistProducts.map((p) => <ProductCard key={p._id} product={p} />)}
                </div>
              )
            )}

            {tab === 'addresses' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-4">
                  {user.addresses.length === 0 ? (
                    <p className="text-sm text-[#6C6258]">No saved addresses yet.</p>
                  ) : (
                    user.addresses.map((a) => (
                      <div key={a._id} className="p-5 rounded-2xl bg-white border border-[#2C2621]/10 flex justify-between">
                        <div className="text-sm">
                          <p className="font-semibold text-[#2C2621]">{a.label} — {a.fullName}</p>
                          <p className="text-[#6C6258] mt-1">{a.addressLine}, {a.city}, {a.state} - {a.pinCode}</p>
                          <p className="text-[#6C6258]">{a.phone}</p>
                        </div>
                        <button onClick={() => handleDeleteAddress(a._id!)} className="text-[#8A7E70] hover:text-red-700 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))
                  )}
                </div>
                <form onSubmit={handleAddAddress} className="p-6 rounded-3xl bg-[#F4EEE5] space-y-3">
                  <h3 className="font-editorial text-2xl">Add New Address</h3>
                  <input required placeholder="Full Name" value={addrForm.fullName} onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })} className="w-full rounded-xl bg-white border border-[#2C2621]/15 px-4 py-2.5 text-sm" />
                  <input required placeholder="Phone" value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })} className="w-full rounded-xl bg-white border border-[#2C2621]/15 px-4 py-2.5 text-sm" />
                  <input required placeholder="Address Line" value={addrForm.addressLine} onChange={(e) => setAddrForm({ ...addrForm, addressLine: e.target.value })} className="w-full rounded-xl bg-white border border-[#2C2621]/15 px-4 py-2.5 text-sm" />
                  <div className="grid grid-cols-3 gap-2">
                    <input required placeholder="City" value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} className="rounded-xl bg-white border border-[#2C2621]/15 px-3 py-2.5 text-sm" />
                    <input required placeholder="State" value={addrForm.state} onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })} className="rounded-xl bg-white border border-[#2C2621]/15 px-3 py-2.5 text-sm" />
                    <input required placeholder="PIN" maxLength={6} value={addrForm.pinCode} onChange={(e) => setAddrForm({ ...addrForm, pinCode: e.target.value })} className="rounded-xl bg-white border border-[#2C2621]/15 px-3 py-2.5 text-sm" />
                  </div>
                  <button className="rounded-full bg-[#2C2621] text-[#FAF6F0] px-6 py-2.5 text-xs uppercase tracking-[0.14em] cursor-pointer">Save Address</button>
                </form>
              </div>
            )}

            {tab === 'profile' && (
              <div className="max-w-md p-6 rounded-3xl bg-white border border-[#2C2621]/10 space-y-2 text-sm">
                <p><span className="text-[#6C6258]">Name:</span> {user.name}</p>
                <p><span className="text-[#6C6258]">Email:</span> {user.email}</p>
                <p><span className="text-[#6C6258]">Role:</span> <span className="capitalize">{user.role}</span></p>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
};
