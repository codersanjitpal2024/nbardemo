import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Product } from '../../types';
import { ProductCard } from '../shop/ProductCard';
import { RevealText } from '../ui/RevealText';

interface ProductRailSectionProps {
  eyebrow: string;
  title: string;
  products: Product[];
  ctaLink: string;
  ctaLabel?: string;
  bgClass?: string;
}

export const ProductRailSection: React.FC<ProductRailSectionProps> = ({
  eyebrow,
  title,
  products,
  ctaLink,
  ctaLabel = 'Explore All',
  bgClass = 'bg-[#FAF6F0]',
}) => {
  if (products.length === 0) return null;

  return (
    <section className={`py-20 md:py-28 ${bgClass}`}>
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <RevealText>
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#B0915D] mb-2">{eyebrow}</p>
            <h2 className="font-editorial text-4xl md:text-5xl font-light text-[#2C2621]">{title}</h2>
          </RevealText>
          <Link
            to={ctaLink}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#2C2621] hover:text-[#B0915D] border-b border-[#2C2621]/25 pb-1 self-start md:self-auto"
          >
            {ctaLabel} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
};
