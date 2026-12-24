import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import type { Product } from '../../types';
import { formatINR, getDiscountPercent, getEffectivePrice } from '../../lib/utils';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../ui/Toast';
import { GarmentStudioPlate } from '../ui/GarmentStudioPlate';

export const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const [colorIdx, setColorIdx] = useState(0);
  const { has, toggle } = useWishlist();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const activeColor = product.colors[colorIdx] || product.colors[0] || { name: 'Cream', hex: '#F3ECE0' };
  const effectivePrice = getEffectivePrice(product);
  const discountPct = getDiscountPercent(product);
  const wishlisted = has(product._id);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const defaultSize = product.sizes[0] || 'Standard';
    addItem(product, defaultSize, activeColor.name, 1);
    showToast(`Added ${product.name} (${defaultSize}) to your bag`);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggle(product._id);
    showToast(wishlisted ? 'Removed from wishlist' : 'Saved to your wishlist');
  };

  return (
    <article className="group flex flex-col">
      <Link
        to={`/product/${product.slug}`}
        className="relative block rounded-[1.75rem] overflow-hidden border border-[#2C2621]/8 bg-[#F4EEE5] shadow-[0_8px_28px_-20px_rgba(44,38,33,0.3)] transition-all duration-500 hover:shadow-[0_18px_42px_-20px_rgba(44,38,33,0.36)]"
      >
        <GarmentStudioPlate
          garmentType={product.garmentType3D}
          colorHex={activeColor.hex}
          pattern={product.fabricPattern}
          imageUrl={product.images[0]}
          alt={product.name}
          className="aspect-[4/5]"
        />

        {/* Badges */}
        <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
          {discountPct > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-[#2C2621] text-[#FAF6F0] text-[9.5px] uppercase tracking-[0.14em]">
              -{discountPct}%
            </span>
          )}
          {product.isNewArrival && (
            <span className="px-2.5 py-1 rounded-full bg-[#FAF6F0]/90 text-[#2C2621] text-[9.5px] uppercase tracking-[0.14em] border border-[#2C2621]/10">
              New
            </span>
          )}
          {product.stock <= 0 && (
            <span className="px-2.5 py-1 rounded-full bg-[#F2C8B6] text-[#2C2621] text-[9.5px] uppercase tracking-[0.14em]">
              Sold Out
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          onClick={handleWishlist}
          aria-label="Toggle wishlist"
          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-[#FAF6F0]/88 backdrop-blur-sm border border-[#2C2621]/10 flex items-center justify-center text-[#2C2621] hover:scale-105 transition-transform cursor-pointer"
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-[#C97B63] text-[#C97B63]' : ''}`} strokeWidth={1.6} />
        </button>

        {/* Quick add bar */}
        {product.stock > 0 && (
          <div className="absolute inset-x-3.5 bottom-3.5 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
            <button
              onClick={handleQuickAdd}
              className="w-full py-2.5 rounded-full bg-[#2C2621]/92 backdrop-blur-md text-[#FAF6F0] text-[10px] uppercase tracking-[0.18em] flex items-center justify-center gap-2 hover:bg-[#2C2621] cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" /> Quick Add
            </button>
          </div>
        )}
      </Link>

      <div className="pt-4 px-1 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[10px] uppercase tracking-[0.18em] text-[#8A7E70]">
            {product.category} · Ages {product.ageGroups[0] || '0–10'}
          </span>
          {product.colors.length > 0 && (
            <div className="flex items-center gap-1.5">
              {product.colors.slice(0, 4).map((c, idx) => (
                <button
                  key={c.name}
                  title={c.name}
                  onClick={() => setColorIdx(idx)}
                  className={`w-3.5 h-3.5 rounded-full border transition-transform cursor-pointer ${
                    idx === colorIdx ? 'ring-1 ring-[#2C2621] ring-offset-1 ring-offset-[#FAF6F0] scale-110' : 'border-[#2C2621]/20'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          )}
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="font-editorial text-xl text-[#2C2621] leading-snug hover:text-[#B0915D] transition-colors"
        >
          {product.name}
        </Link>

        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-sm font-semibold text-[#2C2621]">{formatINR(effectivePrice)}</span>
          {discountPct > 0 && (
            <span className="text-xs text-[#8E8275] line-through">{formatINR(product.price)}</span>
          )}
        </div>
      </div>
    </article>
  );
};
