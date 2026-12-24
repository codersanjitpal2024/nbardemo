import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { formatINR, getEffectivePrice } from '../../lib/utils';
import { GarmentStudioPlate } from '../ui/GarmentStudioPlate';

export const CartDrawer: React.FC = () => {
  const { items, subtotal, isOpen, setIsOpen, updateQuantity, removeItem } = useCart();
  const { settings } = useSiteSettings();
  const freeThreshold = settings.commerce.freeShippingThreshold;
  const remaining = Math.max(0, freeThreshold - subtotal);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 bg-[#2C2621]/40 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 right-0 w-full max-w-md bg-[#FAF6F0] shadow-2xl flex flex-col"
          >
            <div className="px-6 py-5 border-b border-[#2C2621]/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-[#B0915D]" />
                <h2 className="font-editorial text-2xl text-[#2C2621]">Your Shopping Bag</h2>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-full hover:bg-[#2C2621]/6 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {items.length > 0 && (
              <div className="px-6 py-3 bg-[#F4EEE5] text-xs text-[#5A5047]">
                {remaining > 0 ? (
                  <p>
                    Add <span className="font-semibold text-[#2C2621]">{formatINR(remaining)}</span> more for
                    complimentary shipping.
                  </p>
                ) : (
                  <p className="text-[#3C6E58] font-medium">You qualify for complimentary shipping.</p>
                )}
                <div className="mt-2 h-1 w-full bg-[#2C2621]/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#B0915D] transition-all duration-500"
                    style={{ width: `${Math.min(100, (subtotal / freeThreshold) * 100)}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-[#F4EEE5] flex items-center justify-center mb-4">
                    <ShoppingBag className="w-6 h-6 text-[#B0915D]" />
                  </div>
                  <p className="font-editorial text-2xl text-[#2C2621] mb-2">Your bag is waiting</p>
                  <p className="text-sm text-[#6C6258] max-w-xs mb-6">
                    Explore soft pastel essentials and heirloom-inspired outfits for ages 0–10.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setIsOpen(false)}
                    className="rounded-full bg-[#2C2621] text-[#FAF6F0] px-7 py-3 text-xs uppercase tracking-[0.16em]"
                  >
                    Browse Collection
                  </Link>
                </div>
              ) : (
                items.map((item) => {
                  const colorObj = item.product.colors.find((c) => c.name === item.color);
                  const unitPrice = getEffectivePrice(item.product);
                  return (
                    <div
                      key={`${item.productId}-${item.size}-${item.color}`}
                      className="flex gap-4 pb-5 border-b border-[#2C2621]/8"
                    >
                      <Link
                        to={`/product/${item.product.slug}`}
                        onClick={() => setIsOpen(false)}
                        className="w-20 h-24 rounded-2xl overflow-hidden shrink-0 border border-[#2C2621]/8"
                      >
                        <GarmentStudioPlate
                          garmentType={item.product.garmentType3D}
                          colorHex={colorObj?.hex || item.product.colors[0]?.hex || '#F3ECE0'}
                          pattern={item.product.fabricPattern}
                          imageUrl={item.product.images[0]}
                          showHanger={false}
                          className="w-full h-full"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/product/${item.product.slug}`}
                            onClick={() => setIsOpen(false)}
                            className="font-medium text-sm text-[#2C2621] leading-snug hover:text-[#B0915D] transition-colors truncate"
                          >
                            {item.product.name}
                          </Link>
                          <button
                            onClick={() => removeItem(item.productId, item.size, item.color)}
                            className="text-[#6C6258] hover:text-red-700 p-0.5 cursor-pointer"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-[#6C6258] mt-1">
                          Size: {item.size} · Colour: {item.color}
                        </p>
                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-[#2C2621]/15 bg-white">
                            <button
                              onClick={() =>
                                updateQuantity(item.productId, item.size, item.color, item.quantity - 1)
                              }
                              className="p-1.5 hover:bg-[#F4EEE5] rounded-l-full cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-3 text-xs font-medium">{item.quantity}</span>
                            <button
                              onClick={() =>
                                updateQuantity(item.productId, item.size, item.color, item.quantity + 1)
                              }
                              className="p-1.5 hover:bg-[#F4EEE5] rounded-r-full cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold text-[#2C2621]">
                            {formatINR(unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-[#2C2621]/10 bg-[#FAF6F0] space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#6C6258]">Subtotal</span>
                  <span className="font-editorial text-2xl font-medium text-[#2C2621]">
                    {formatINR(subtotal)}
                  </span>
                </div>
                <p className="text-[11px] text-[#6C6258]">
                  Taxes, promo codes & shipping calculated securely at checkout.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/cart"
                    onClick={() => setIsOpen(false)}
                    className="text-center rounded-full border border-[#2C2621]/25 py-3 text-xs uppercase tracking-[0.14em] text-[#2C2621] hover:bg-[#2C2621]/5 transition-colors"
                  >
                    View Bag
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={() => setIsOpen(false)}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2C2621] py-3 text-xs uppercase tracking-[0.14em] text-[#FAF6F0] hover:bg-[#3F362F] transition-colors"
                  >
                    Checkout <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
