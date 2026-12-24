import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { Product } from '../../types';
import { GarmentShowcaseCanvas } from '../three/GarmentShowcaseCanvas';
import { formatINR, getEffectivePrice } from '../../lib/utils';
import { RevealText } from '../ui/RevealText';

export const InteractiveShowcaseSection: React.FC<{ products: Product[] }> = ({ products }) => {
  const candidates = products.filter((p) => p.isFeatured || p.showroomFeatured).slice(0, 3);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const activeProduct = candidates[selectedIdx] || products[0];
  const [activeColorIdx, setActiveColorIdx] = useState(0);

  useEffect(() => {
    setActiveColorIdx(0);
  }, [selectedIdx]);

  if (!activeProduct) return null;
  const activeColor = activeProduct.colors[activeColorIdx] || activeProduct.colors[0] || {
    name: 'Warm Cream',
    hex: '#F3ECE0',
  };

  return (
    <section className="py-24 md:py-32 bg-[#ECE6DD] border-y border-[#231C16]/8">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* Interactive 3D Garment Stage */}
          <div className="lg:col-span-7">
            <GarmentShowcaseCanvas
              garmentType={activeProduct.garmentType3D}
              colorHex={activeColor.hex}
              pattern={activeProduct.fabricPattern}
              modelUrl={activeProduct.modelUrl}
              modelScale={activeProduct.modelScale}
              modelOffsetY={activeProduct.modelOffsetY}
              className="h-[440px] sm:h-[540px]"
            />
          </div>

          {/* Editorial Product Controls */}
          <div className="lg:col-span-5 space-y-7">
            <RevealText>
              <p className="text-[11px] uppercase tracking-[0.28em] text-[#B0915D] flex items-center gap-2 mb-3">
                <Sparkles className="w-3.5 h-3.5" /> Interactive 3D Garment Showcase
              </p>
              <h2 className="font-editorial text-4xl md:text-5xl font-light text-[#2C2621] leading-tight">
                {activeProduct.name}
              </h2>
              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-2xl font-medium text-[#2C2621]">
                  {formatINR(getEffectivePrice(activeProduct))}
                </span>
                {activeProduct.discountPrice && activeProduct.discountPrice < activeProduct.price && (
                  <span className="text-sm text-[#8E8275] line-through">
                    {formatINR(activeProduct.price)}
                  </span>
                )}
              </div>
              <p className="text-sm text-[#5A5047] leading-relaxed mt-4">
                {activeProduct.description}
              </p>
            </RevealText>

            {/* Colour Swatches */}
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#6C6258] mb-3">
                Colourway: <span className="text-[#2C2621] font-medium">{activeColor.name}</span>
              </p>
              <div className="flex items-center gap-3">
                {activeProduct.colors.map((c, idx) => (
                  <button
                    key={c.name}
                    onClick={() => setActiveColorIdx(idx)}
                    title={c.name}
                    className={`w-9 h-9 rounded-full border transition-all cursor-pointer ${
                      idx === activeColorIdx
                        ? 'ring-2 ring-[#2C2621] ring-offset-2 ring-offset-[#FAF6F0] scale-105'
                        : 'border-[#2C2621]/20 hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>

            {/* Sizes */}
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#6C6258] mb-2.5">
                Available Sizes
              </p>
              <div className="flex flex-wrap gap-2">
                {activeProduct.sizes.map((size) => (
                  <span
                    key={size}
                    className="px-3.5 py-1.5 rounded-full border border-[#2C2621]/15 bg-[#F4EEE5] text-xs text-[#2C2621]"
                  >
                    {size}
                  </span>
                ))}
              </div>
            </div>

            {/* Switch Hero Garment */}
            {candidates.length > 1 && (
              <div className="pt-2 border-t border-[#2C2621]/10">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#6C6258] mb-3">
                  Preview Another Silhouette
                </p>
                <div className="flex flex-wrap gap-2">
                  {candidates.map((p, idx) => (
                    <button
                      key={p._id}
                      onClick={() => setSelectedIdx(idx)}
                      className={`px-4 py-2 rounded-full text-xs transition-colors cursor-pointer ${
                        idx === selectedIdx
                          ? 'bg-[#2C2621] text-[#FAF6F0]'
                          : 'border border-[#2C2621]/15 text-[#5A5047] hover:border-[#2C2621]'
                      }`}
                    >
                      {p.category}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to={`/product/${activeProduct.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#2C2621] text-[#FAF6F0] px-8 py-4 text-xs uppercase tracking-[0.18em] hover:bg-[#3F362F] transition-colors"
              >
                View Product <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <p className="text-[10px] text-[#8A7E70] max-w-[180px] leading-snug">
                Interactive procedural 3D preview (real GLB assets supported via Admin).
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
