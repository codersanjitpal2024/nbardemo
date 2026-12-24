import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { api } from '../lib/api';
import { DEMO_CATEGORIES, filterDemoProducts } from '../data/demoCatalog';
import type { Category, Product } from '../types';
import { AGE_GROUPS } from '../lib/utils';
import { setPageSEO } from '../lib/seo';
import { ProductCard } from '../components/shop/ProductCard';

export const ShopPage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const initialDemo = filterDemoProducts({
    search: params.get('search') || '',
    age: params.get('age') || 'all',
    category: params.get('category') || 'all',
    sort: params.get('sort') || 'newest',
    maxPrice: params.get('maxPrice') || '',
    featured: params.get('featured') || '',
    bestSeller: params.get('bestSeller') || '',
    page: Number(params.get('page') || 1),
    limit: 12,
  });
  const [products, setProducts] = useState<Product[]>(initialDemo.products);
  const [categories, setCategories] = useState<Category[]>(DEMO_CATEGORIES);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(initialDemo.pagination);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const search = params.get('search') || '';
  const age = params.get('age') || 'all';
  const category = params.get('category') || 'all';
  const sort = params.get('sort') || 'newest';
  const maxPrice = params.get('maxPrice') || '';
  const page = Number(params.get('page') || 1);
  const featured = params.get('featured') || '';
  const bestSeller = params.get('bestSeller') || '';

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  useEffect(() => {
    setPageSEO('Shop Collection | NBAR APPARELS', 'Browse refined baby and children’s clothing for ages 0–10 years.');
    api
      .get<{ categories: Category[] }>('/categories')
      .then((r) => setCategories(r.categories && r.categories.length > 0 ? r.categories : DEMO_CATEGORIES))
      .catch(() => setCategories(DEMO_CATEGORIES));
  }, []);

  useEffect(() => {
    // Always display instant filtered demo results first so the page is never blank
    const demoFallback = filterDemoProducts({ search, age, category, sort, maxPrice, featured, bestSeller, page, limit: 12 });
    setProducts(demoFallback.products);
    setPagination(demoFallback.pagination);
    setLoading(false);

    const qs = new URLSearchParams();
    if (search) qs.set('search', search);
    if (age !== 'all') qs.set('age', age);
    if (category !== 'all') qs.set('category', category);
    if (sort) qs.set('sort', sort);
    if (maxPrice) qs.set('maxPrice', maxPrice);
    if (featured) qs.set('featured', featured);
    if (bestSeller) qs.set('bestSeller', bestSeller);
    qs.set('page', String(page));
    qs.set('limit', '12');

    let cancelled = false;
    api
      .get<{ products: Product[]; pagination: { total: number; page: number; pages: number } }>(
        `/products?${qs.toString()}`
      )
      .then((res) => {
        if (!cancelled && Array.isArray(res.products) && res.products.length > 0) {
          setProducts(res.products);
          setPagination(res.pagination);
        }
      })
      .catch(() => {
        // Keep demo catalog visible seamlessly when backend is offline
      });

    return () => {
      cancelled = true;
    };
  }, [search, age, category, sort, maxPrice, page, featured, bestSeller]);

  const clearAll = () => setParams(new URLSearchParams());

  return (
    <main className="pt-20 pb-24 min-h-screen bg-[#FCF9F5]">
      {/* Rich Pastel Header Band */}
      <div className="bg-[#E4ECE7] border-b border-[#231C16]/10 mb-10">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#8C6239] font-medium mb-2">
              NBAR APPARELS Store
            </p>
            <h1 className="font-editorial text-5xl md:text-6xl font-light text-[#231C16]">
              {age !== 'all' ? `Ages ${age} Years` : category !== 'all' ? category : 'All Garments'}
            </h1>
            <p className="text-sm text-[#4F5A53] mt-2">{pagination.total} styles available</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6C6258] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => updateParam('search', e.target.value)}
                placeholder="Search garments…"
                className="pl-10 pr-4 py-2.5 rounded-full border border-[#231C16]/15 bg-white text-sm w-56 focus:outline-none focus:border-[#231C16]"
              />
            </div>

            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="px-4 py-2.5 rounded-full border border-[#231C16]/15 bg-white text-xs uppercase tracking-[0.12em] focus:outline-none"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name: A–Z</option>
            </select>

            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#231C16]/20 text-xs uppercase tracking-[0.14em]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-6 md:px-12">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Sidebar Filters */}
          <aside className={`lg:col-span-3 space-y-8 ${filtersOpen ? 'block' : 'hidden lg:block'}`}>
            <div className="flex items-center justify-between lg:hidden">
              <span className="font-editorial text-2xl">Filters</span>
              <button onClick={() => setFiltersOpen(false)}><X className="w-5 h-5" /></button>
            </div>

            {/* Age Group */}
            <div>
              <h3 className="text-[11px] uppercase tracking-[0.22em] text-[#2C2621] font-semibold mb-3">
                Age Group
              </h3>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => updateParam('age', 'all')}
                  className={`px-3.5 py-2 rounded-full text-xs border cursor-pointer transition-colors ${
                    age === 'all' ? 'bg-[#2C2621] text-[#FAF6F0] border-[#2C2621]' : 'bg-white border-[#2C2621]/15 hover:border-[#2C2621]'
                  }`}
                >
                  All Ages
                </button>
                {AGE_GROUPS.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => updateParam('age', g.id)}
                    className={`px-3.5 py-2 rounded-full text-xs border cursor-pointer transition-colors ${
                      age === g.id ? 'bg-[#2C2621] text-[#FAF6F0] border-[#2C2621]' : 'bg-white border-[#2C2621]/15 hover:border-[#2C2621]'
                    }`}
                  >
                    {g.id} Yrs
                  </button>
                ))}
              </div>
            </div>

            {/* Category */}
            <div>
              <h3 className="text-[11px] uppercase tracking-[0.22em] text-[#2C2621] font-semibold mb-3">
                Category
              </h3>
              <ul className="space-y-1.5 text-sm">
                <li>
                  <button
                    onClick={() => updateParam('category', 'all')}
                    className={`w-full text-left py-1.5 px-3 rounded-xl cursor-pointer transition-colors ${
                      category === 'all' ? 'bg-[#F4EEE5] font-medium text-[#2C2621]' : 'text-[#5A5047] hover:bg-[#F4EEE5]/60'
                    }`}
                  >
                    All Categories
                  </button>
                </li>
                {categories.map((cat) => (
                  <li key={cat._id}>
                    <button
                      onClick={() => updateParam('category', cat.name)}
                      className={`w-full text-left py-1.5 px-3 rounded-xl cursor-pointer transition-colors ${
                        category.toLowerCase() === cat.name.toLowerCase()
                          ? 'bg-[#F4EEE5] font-medium text-[#2C2621]'
                          : 'text-[#5A5047] hover:bg-[#F4EEE5]/60'
                      }`}
                    >
                      {cat.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Price Ceiling */}
            <div>
              <h3 className="text-[11px] uppercase tracking-[0.22em] text-[#2C2621] font-semibold mb-3">
                Maximum Price
              </h3>
              <div className="flex flex-wrap gap-2">
                {['', '1000', '1500', '2000', '2500'].map((val) => (
                  <button
                    key={val}
                    onClick={() => updateParam('maxPrice', val)}
                    className={`px-3.5 py-1.5 rounded-full text-xs border cursor-pointer ${
                      maxPrice === val ? 'bg-[#2C2621] text-[#FAF6F0] border-[#2C2621]' : 'bg-white border-[#2C2621]/15'
                    }`}
                  >
                    {val ? `Under ₹${val}` : 'Any'}
                  </button>
                ))}
              </div>
            </div>

            {(search || age !== 'all' || category !== 'all' || maxPrice || featured || bestSeller) && (
              <button
                onClick={clearAll}
                className="text-xs uppercase tracking-[0.16em] text-[#B0915D] underline underline-offset-4 cursor-pointer"
              >
                Reset All Filters
              </button>
            )}
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="aspect-[4/5] rounded-[1.75rem] bg-[#EFE9DF] animate-pulse" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="py-20 text-center bg-[#F4EEE5] rounded-3xl">
                <p className="font-editorial text-3xl text-[#2C2621] mb-2">No garments found</p>
                <p className="text-sm text-[#6C6258] mb-6">Try broadening your search or clearing filters.</p>
                <button
                  onClick={clearAll}
                  className="rounded-full bg-[#2C2621] text-[#FAF6F0] px-7 py-3 text-xs uppercase tracking-[0.16em] cursor-pointer"
                >
                  View Full Collection
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-7">
                  {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>

                {pagination.pages > 1 && (
                  <div className="mt-14 flex items-center justify-center gap-2">
                    {Array.from({ length: pagination.pages }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => updateParam('page', String(i + 1))}
                        className={`w-10 h-10 rounded-full text-xs cursor-pointer transition-colors ${
                          pagination.page === i + 1
                            ? 'bg-[#2C2621] text-[#FAF6F0]'
                            : 'border border-[#2C2621]/15 hover:bg-[#F4EEE5]'
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};
