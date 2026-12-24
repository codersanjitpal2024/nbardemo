import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X, ArrowRight } from 'lucide-react';
import { api } from '../../lib/api';
import { filterDemoProducts } from '../../data/demoCatalog';
import type { Product } from '../../types';
import { formatINR, getEffectivePrice } from '../../lib/utils';
import { GarmentStudioPlate } from '../ui/GarmentStudioPlate';

export const SearchOverlay: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get<{ products: Product[] }>(
          `/products?search=${encodeURIComponent(query)}&limit=6`
        );
        if (res.products && res.products.length > 0) {
          setResults(res.products);
        } else {
          setResults(filterDemoProducts({ search: query, limit: 6 }).products);
        }
      } catch {
        setResults(filterDemoProducts({ search: query, limit: 6 }).products);
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query, open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[110]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#2C2621]/45 backdrop-blur-md"
          />
          <motion.div
            initial={{ y: -40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -40, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative bg-[#FAF6F0] border-b border-[#2C2621]/10 shadow-2xl px-6 py-8 md:px-12"
          >
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center gap-4 border-b border-[#2C2621]/20 pb-4">
                <Search className="w-5 h-5 text-[#B0915D]" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search rompers, dresses, shirts, pastel blue, baby..."
                  className="flex-1 bg-transparent text-lg md:text-2xl font-editorial placeholder:text-[#9D9285] focus:outline-none"
                />
                <button onClick={onClose} className="p-2 rounded-full hover:bg-[#2C2621]/6 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-6">
                {loading ? (
                  <p className="text-xs uppercase tracking-[0.2em] text-[#6C6258]">Searching collection…</p>
                ) : results.length === 0 ? (
                  <p className="text-sm text-[#6C6258]">No garments matched “{query}”.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {results.map((product) => (
                      <Link
                        key={product._id}
                        to={`/product/${product.slug}`}
                        onClick={onClose}
                        className="group flex items-center gap-3 p-2.5 rounded-2xl hover:bg-[#F4EEE5] transition-colors"
                      >
                        <div className="w-14 h-16 rounded-xl overflow-hidden shrink-0">
                          <GarmentStudioPlate
                            garmentType={product.garmentType3D}
                            colorHex={product.colors[0]?.hex || '#F3ECE0'}
                            pattern={product.fabricPattern}
                            imageUrl={product.images[0]}
                            showHanger={false}
                            className="w-full h-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-[#2C2621] truncate">{product.name}</p>
                          <p className="text-[11px] text-[#6C6258] mt-0.5">{formatINR(getEffectivePrice(product))}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                <div className="mt-6 pt-4 border-t border-[#2C2621]/8 flex justify-end">
                  <Link
                    to={query ? `/shop?search=${encodeURIComponent(query)}` : '/shop'}
                    onClick={onClose}
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#2C2621] hover:text-[#B0915D]"
                  >
                    Explore all garments <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
