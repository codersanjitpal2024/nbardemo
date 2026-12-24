import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Product } from '../../types';
import { ProductCard } from '../shop/ProductCard';
import { RevealText } from '../ui/RevealText';

export const FeaturedCollectionSection: React.FC<{ products: Product[] }> = ({ products }) => {
  const featured = products.filter((p) => p.isFeatured).slice(0, 4);
  if (featured.length === 0) return null;

  return (
    <section className="py-24 md:py-32 bg-[#FCF9F5] editorial-grain">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <RevealText className="max-w-xl">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#9C7343] font-medium mb-3">
              Curated Highlights
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl font-light text-[#231C16] leading-[1.06]">
              The Featured Collection
            </h2>
          </RevealText>
          <Link
            to="/shop?featured=true"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#2C2621] hover:text-[#B0915D] border-b border-[#2C2621]/25 pb-1 self-start md:self-auto"
          >
            View All Featured <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
          {featured.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
};
