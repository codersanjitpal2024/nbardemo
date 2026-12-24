import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { formatINR, getEffectivePrice } from '../lib/utils';
import { setPageSEO } from '../lib/seo';
import { GarmentStudioPlate } from '../components/ui/GarmentStudioPlate';

export const CartPage: React.FC = () => {
  const { items, subtotal, updateQuantity, removeItem } = useCart();
  const { settings } = useSiteSettings();

  useEffect(() => {
    setPageSEO('Shopping Bag | NBAR APPARELS');
  }, []);

  const tax = Math.round((subtotal * settings.commerce.taxPercent) / 100);
  const shipping = subtotal >= settings.commerce.freeShippingThreshold || subtotal === 0 ? 0 : settings.commerce.flatShippingFee;
  const total = subtotal + tax + shipping;

  return (
    <main className="pt-28 pb-24 min-h-screen bg-[#FAF6F0]">
      <div className="max-w-[1280px] mx-auto px-6 md:px-12">
        <h1 className="font-editorial text-5xl font-light text-[#2C2621] mb-10">Your Shopping Bag</h1>

        {items.length === 0 ? (
          <div className="py-24 text-center rounded-[2rem] bg-[#F4EEE5]">
            <ShoppingBag className="w-10 h-10 text-[#B0915D] mx-auto mb-4" />
            <p className="font-editorial text-3xl text-[#2C2621] mb-2">Your bag is currently empty</p>
            <p className="text-sm text-[#6C6258] mb-8">Discover our pastel collections for ages 0–10.</p>
            <Link to="/shop" className="rounded-full bg-[#2C2621] text-[#FAF6F0] px-8 py-3.5 text-xs uppercase tracking-[0.18em]">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-8 space-y-6">
              {items.map((item) => {
                const colorObj = item.product.colors.find((c) => c.name === item.color);
                const unitPrice = getEffectivePrice(item.product);
                return (
                  <div
                    key={`${item.productId}-${item.size}-${item.color}`}
                    className="flex gap-5 p-5 rounded-3xl bg-white border border-[#2C2621]/8"
                  >
                    <Link to={`/product/${item.product.slug}`} className="w-24 h-28 rounded-2xl overflow-hidden shrink-0">
                      <GarmentStudioPlate
                        garmentType={item.product.garmentType3D}
                        colorHex={colorObj?.hex || item.product.colors[0]?.hex || '#F3ECE0'}
                        pattern={item.product.fabricPattern}
                        imageUrl={item.product.images[0]}
                        showHanger={false}
                        className="w-full h-full"
                      />
                    </Link>
                    <div className="flex-1 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <Link to={`/product/${item.product.slug}`} className="font-editorial text-2xl text-[#2C2621] hover:text-[#B0915D]">
                            {item.product.name}
                          </Link>
                          <p className="text-xs text-[#6C6258] mt-1">
                            Size: {item.size} · Colour: {item.color}
                          </p>
                        </div>
                        <button
                          onClick={() => removeItem(item.productId, item.size, item.color)}
                          className="text-[#8A7E70] hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between mt-4">
                        <div className="inline-flex items-center rounded-full border border-[#2C2621]/15">
                          <button onClick={() => updateQuantity(item.productId, item.size, item.color, item.quantity - 1)} className="p-2 cursor-pointer">
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-4 text-xs font-medium">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.productId, item.size, item.color, item.quantity + 1)} className="p-2 cursor-pointer">
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-base font-semibold text-[#2C2621]">{formatINR(unitPrice * item.quantity)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-4">
              <div className="rounded-3xl bg-[#F4EEE5] p-7 space-y-5 sticky top-28 border border-[#2C2621]/8">
                <h2 className="font-editorial text-3xl text-[#2C2621]">Order Summary</h2>
                <div className="space-y-3 text-sm border-b border-[#2C2621]/10 pb-5">
                  <div className="flex justify-between"><span className="text-[#6C6258]">Subtotal</span><span>{formatINR(subtotal)}</span></div>
                  <div className="flex justify-between"><span className="text-[#6C6258]">Estimated GST ({settings.commerce.taxPercent}%)</span><span>{formatINR(tax)}</span></div>
                  <div className="flex justify-between"><span className="text-[#6C6258]">Shipping</span><span>{shipping === 0 ? 'Complimentary' : formatINR(shipping)}</span></div>
                </div>
                <div className="flex justify-between items-baseline">
                  <span className="text-sm font-medium text-[#2C2621]">Total Payable</span>
                  <span className="font-editorial text-3xl font-medium text-[#2C2621]">{formatINR(total)}</span>
                </div>
                <Link
                  to="/checkout"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#2C2621] text-[#FAF6F0] py-4 text-xs uppercase tracking-[0.18em] hover:bg-[#3F362F] transition-colors"
                >
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </Link>
                <p className="text-[11px] text-[#6C6258] text-center">Promo code <code className="bg-white px-1.5 py-0.5 rounded">WELCOME10</code> (10% off orders above ₹1,000)</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
