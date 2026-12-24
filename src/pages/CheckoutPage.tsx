import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, CreditCard, Truck, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useToast } from '../components/ui/Toast';
import { api } from '../lib/api';
import { formatINR } from '../lib/utils';
import { setPageSEO } from '../lib/seo';
import type { Order, OrderPricing } from '../types';

declare global {
  interface Window {
    Razorpay: any;
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const CheckoutPage: React.FC = () => {
  const { items, clearCart } = useCart();
  const { user } = useAuth();
  const { settings } = useSiteSettings();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [pricing, setPricing] = useState<OrderPricing>({
    subtotal: 0,
    discount: 0,
    tax: 0,
    shipping: 0,
    total: 0,
  });
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>(
    settings.commerce.enableCOD ? 'cod' : 'razorpay'
  );
  const [razorpayConfigured, setRazorpayConfigured] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
    city: '',
    state: '',
    pinCode: '',
    notes: '',
  });

  useEffect(() => {
    setPageSEO('Checkout | NBAR APPARELS');
    api.get<{ razorpayConfigured: boolean }>('/payments/config')
      .then((res) => setRazorpayConfigured(res.razorpayConfigured))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user?.addresses?.[0]) {
      const a = user.addresses.find((x) => x.isDefault) || user.addresses[0];
      setForm((prev) => ({
        ...prev,
        name: prev.name || a.fullName,
        phone: prev.phone || a.phone,
        address: prev.address || a.addressLine,
        city: prev.city || a.city,
        state: prev.state || a.state,
        pinCode: prev.pinCode || a.pinCode,
      }));
    }
  }, [user]);

  useEffect(() => {
    api
      .post<{ pricing: OrderPricing }>('/cart/quote', {
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        couponCode: appliedCoupon,
      })
      .then((res) => setPricing(res.pricing))
      .catch(() => {});
  }, [items, appliedCoupon]);

  if (items.length === 0) {
    return (
      <main className="pt-36 pb-24 text-center px-6 bg-[#FAF6F0] min-h-screen">
        <h1 className="font-editorial text-4xl text-[#2C2621] mb-4">Your bag is empty</h1>
        <Link to="/shop" className="rounded-full bg-[#2C2621] text-[#FAF6F0] px-7 py-3 text-xs uppercase tracking-[0.16em]">
          Shop Collection
        </Link>
      </main>
    );
  }

  const handleApplyCoupon = () => {
    setAppliedCoupon(couponCode.trim().toUpperCase());
    showToast('Coupon checked against order total.');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      // 1. Create verified server order
      const orderRes = await api.post<{ order: Order }>('/orders', {
        customer: {
          name: form.name,
          email: form.email,
          phone: form.phone,
          address: form.address,
          city: form.city,
          state: form.state,
          pinCode: form.pinCode,
        },
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          size: i.size,
          color: i.color,
        })),
        paymentMethod,
        couponCode: appliedCoupon || undefined,
        notes: form.notes,
      });

      const createdOrder = orderRes.order;

      if (paymentMethod === 'cod') {
        clearCart();
        showToast('Order placed successfully with Cash on Delivery.');
        navigate(`/order-confirmation/${createdOrder.orderNumber}`, { state: { order: createdOrder } });
        return;
      }

      // 2. Razorpay online payment + HMAC-SHA256 server verification
      const rzpInit = await api.post<{
        configured: boolean;
        keyId: string;
        razorpayOrderId: string;
        amount: number;
        currency: string;
      }>('/payments/razorpay/create-order', { orderId: createdOrder._id });

      const loaded = await loadRazorpayScript();
      if (!loaded) {
        throw new Error('Could not load Razorpay checkout script. Please retry.');
      }

      const rzp = new window.Razorpay({
        key: rzpInit.keyId,
        amount: rzpInit.amount,
        currency: rzpInit.currency,
        name: 'NBAR APPARELS',
        description: `Order ${createdOrder.orderNumber}`,
        order_id: rzpInit.razorpayOrderId,
        prefill: {
          name: form.name,
          email: form.email,
          contact: form.phone,
        },
        theme: { color: '#2C2621' },
        handler: async (response: any) => {
          try {
            const verify = await api.post<{ verified: boolean; order: Order }>('/payments/razorpay/verify', {
              orderId: createdOrder._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            if (verify.verified) {
              clearCart();
              showToast('Payment verified! Thank you for shopping with NBAR APPARELS.');
              navigate(`/order-confirmation/${createdOrder.orderNumber}`, { state: { order: verify.order } });
            }
          } catch (vErr: any) {
            showToast(vErr.message || 'Payment verification failed.', 'error');
          }
        },
      });
      rzp.open();
    } catch (err: any) {
      showToast(err.message || 'Checkout failed. Please review your details.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="pt-28 pb-24 bg-[#FAF6F0] min-h-screen">
      <div className="max-w-[1280px] mx-auto px-6 md:px-12">
        <div className="mb-10">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#B0915D] mb-2">Secure Checkout</p>
          <h1 className="font-editorial text-5xl font-light text-[#2C2621]">Complete Your Order</h1>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-8">
            <section className="rounded-3xl bg-white p-7 border border-[#2C2621]/8 space-y-5">
              <h2 className="font-editorial text-3xl text-[#2C2621]">Shipping Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1.5 sm:col-span-2">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">Full Name *</span>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 px-4 py-3 text-sm focus:outline-none focus:border-[#2C2621]" />
                </label>
                <label className="space-y-1.5">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">Mobile Number *</span>
                  <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98XXXXXXXX" className="w-full rounded-xl border border-[#2C2621]/15 px-4 py-3 text-sm focus:outline-none focus:border-[#2C2621]" />
                </label>
                <label className="space-y-1.5">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">Email Address *</span>
                  <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 px-4 py-3 text-sm focus:outline-none focus:border-[#2C2621]" />
                </label>
                <label className="space-y-1.5 sm:col-span-2">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">Shipping Address *</span>
                  <input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="House/flat no., street, landmark" className="w-full rounded-xl border border-[#2C2621]/15 px-4 py-3 text-sm focus:outline-none focus:border-[#2C2621]" />
                </label>
                <label className="space-y-1.5">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">City *</span>
                  <input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 px-4 py-3 text-sm focus:outline-none focus:border-[#2C2621]" />
                </label>
                <label className="space-y-1.5">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">State *</span>
                  <input required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 px-4 py-3 text-sm focus:outline-none focus:border-[#2C2621]" />
                </label>
                <label className="space-y-1.5">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">PIN Code (6 Digits) *</span>
                  <input required pattern="\d{6}" maxLength={6} value={form.pinCode} onChange={(e) => setForm({ ...form, pinCode: e.target.value.replace(/\D/g, '') })} placeholder="400001" className="w-full rounded-xl border border-[#2C2621]/15 px-4 py-3 text-sm focus:outline-none focus:border-[#2C2621]" />
                </label>
                <label className="space-y-1.5">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">Order Notes (Optional)</span>
                  <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Gift wrap note or delivery instruction" className="w-full rounded-xl border border-[#2C2621]/15 px-4 py-3 text-sm focus:outline-none focus:border-[#2C2621]" />
                </label>
              </div>
            </section>

            {/* Payment Method */}
            <section className="rounded-3xl bg-white p-7 border border-[#2C2621]/8 space-y-4">
              <h2 className="font-editorial text-3xl text-[#2C2621]">Payment Method</h2>
              {settings.commerce.enableRazorpay && (
                <label className={`flex items-start gap-4 p-4 rounded-2xl border cursor-pointer transition-colors ${paymentMethod === 'razorpay' ? 'border-[#2C2621] bg-[#FAF6F0]' : 'border-[#2C2621]/15'}`}>
                  <input type="radio" checked={paymentMethod === 'razorpay'} onChange={() => setPaymentMethod('razorpay')} className="mt-1" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 font-medium text-sm text-[#2C2621]">
                      <CreditCard className="w-4 h-4 text-[#B0915D]" /> Razorpay Online Payment (UPI, Cards, NetBanking)
                    </div>
                    <p className="text-xs text-[#6C6258] mt-1">
                      {razorpayConfigured
                        ? 'Encrypted online payment with server-side HMAC-SHA256 verification.'
                        : 'Configure RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in server/.env to enable live online payments.'}
                    </p>
                  </div>
                </label>
              )}

              {settings.commerce.enableCOD && (
                <label className={`flex items-start gap-4 p-4 rounded-2xl border cursor-pointer transition-colors ${paymentMethod === 'cod' ? 'border-[#2C2621] bg-[#FAF6F0]' : 'border-[#2C2621]/15'}`}>
                  <input type="radio" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="mt-1" />
                  <div>
                    <div className="flex items-center gap-2 font-medium text-sm text-[#2C2621]">
                      <Truck className="w-4 h-4 text-[#B0915D]" /> Cash on Delivery
                    </div>
                    <p className="text-xs text-[#6C6258] mt-1">Pay when your NBAR APPARELS parcel arrives at your doorstep.</p>
                  </div>
                </label>
              )}
            </section>
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-[#F4EEE5] p-7 border border-[#2C2621]/8 sticky top-28 space-y-6">
              <h2 className="font-editorial text-3xl text-[#2C2621]">Order Summary</h2>
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {items.map((i) => (
                  <div key={`${i.productId}-${i.size}-${i.color}`} className="flex items-center justify-between text-sm">
                    <div className="min-w-0 pr-3">
                      <p className="truncate font-medium text-[#2C2621]">{i.product.name} × {i.quantity}</p>
                      <p className="text-xs text-[#6C6258]">{i.size} · {i.color}</p>
                    </div>
                    <span className="font-medium shrink-0">{formatINR((i.product.discountPrice || i.product.price) * i.quantity)}</span>
                  </div>
                ))}
              </div>

              {/* Coupon */}
              <div className="flex gap-2 pt-3 border-t border-[#2C2621]/10">
                <input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Promo code (try WELCOME10)"
                  className="flex-1 rounded-full border border-[#2C2621]/15 bg-white px-4 py-2.5 text-xs focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="rounded-full border border-[#2C2621] px-4 py-2.5 text-[10px] uppercase tracking-[0.14em] hover:bg-[#2C2621] hover:text-[#FAF6F0] cursor-pointer"
                >
                  Apply
                </button>
              </div>

              <div className="space-y-2.5 text-sm border-t border-[#2C2621]/10 pt-4">
                <div className="flex justify-between"><span className="text-[#6C6258]">Subtotal</span><span>{formatINR(pricing.subtotal)}</span></div>
                {pricing.discount > 0 && (
                  <div className="flex justify-between text-[#3C6E58]"><span>Discount ({pricing.couponCode})</span><span>-{formatINR(pricing.discount)}</span></div>
                )}
                <div className="flex justify-between"><span className="text-[#6C6258]">Tax ({pricing.taxPercent ?? settings.commerce.taxPercent}%)</span><span>{formatINR(pricing.tax)}</span></div>
                <div className="flex justify-between"><span className="text-[#6C6258]">Shipping</span><span>{pricing.shipping === 0 ? 'Complimentary' : formatINR(pricing.shipping)}</span></div>
              </div>

              <div className="flex justify-between items-baseline border-t border-[#2C2621]/15 pt-4">
                <span className="font-medium text-[#2C2621]">Final Payable</span>
                <span className="font-editorial text-3xl font-medium text-[#2C2621]">{formatINR(pricing.total)}</span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#2C2621] text-[#FAF6F0] py-4 text-xs uppercase tracking-[0.18em] hover:bg-[#3F362F] transition-colors cursor-pointer disabled:opacity-60"
              >
                <Lock className="w-3.5 h-3.5" />
                {submitting
                  ? 'Processing Order…'
                  : paymentMethod === 'cod'
                  ? 'Place Order (COD)'
                  : 'Proceed to Razorpay Payment'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
};
