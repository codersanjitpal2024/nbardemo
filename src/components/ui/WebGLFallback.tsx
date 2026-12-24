import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { GarmentStudioPlate } from './GarmentStudioPlate';

export const WebGLFallback: React.FC<{ title?: string; subtitle?: string }> = ({
  title = 'Interactive 3D Showroom',
  subtitle = 'Your device is displaying our optimized high-craft editorial gallery view so shopping stays silky smooth.',
}) => {
  const showcaseItems = [
    { type: 'romper' as const, color: '#F3ECE0', pattern: 'waffle' as const, name: 'Baby 0–2', img: '/images/dummy-romper-cream.png' },
    { type: 'dress' as const, color: '#C2D9CE', pattern: 'linen' as const, name: 'Meadow Dress', img: '/images/dummy-dress-mint.png' },
    { type: 'shirt' as const, color: '#B2CBE0', pattern: 'stripe' as const, name: 'Poplin Shirt', img: '/images/dummy-shirt-blue.png' },
    { type: 'dress' as const, color: '#F1C6B3', pattern: 'floral' as const, name: 'Pinafore', img: '/images/dummy-dress-peach.png' },
  ];

  return (
    <div className="relative w-full min-h-[540px] bg-[#E4ECE7] flex flex-col items-center justify-center px-6 py-16 text-center overflow-hidden border-y border-[#231C16]/10">
      <div className="max-w-5xl w-full">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#8C6239] font-medium mb-3">NBAR APPARELS</p>
        <h2 className="font-editorial text-4xl md:text-6xl font-light text-[#231C16] mb-4">{title}</h2>
        <p className="text-sm text-[#4F5A53] max-w-xl mx-auto mb-10">{subtitle}</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {showcaseItems.map((item) => (
            <div key={item.name} className="rounded-3xl overflow-hidden border border-[#231C16]/10 bg-white shadow-sm">
              <GarmentStudioPlate
                garmentType={item.type}
                colorHex={item.color}
                pattern={item.pattern}
                imageUrl={item.img}
                alt={item.name}
                className="aspect-[3/4]"
              />
              <div className="py-2.5 bg-white text-xs uppercase tracking-[0.14em] text-[#231C16]">
                {item.name}
              </div>
            </div>
          ))}
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 rounded-full bg-[#2C2621] text-[#FAF6F0] px-7 py-3.5 text-xs uppercase tracking-[0.16em] hover:bg-[#3F362F] transition-colors"
        >
          Shop Collection <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
