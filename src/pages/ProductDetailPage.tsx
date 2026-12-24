import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Heart, Minus, Plus, ShoppingBag, Rotate3d, Image as ImageIcon, ShieldCheck, ArrowLeft } from 'lucide-react';
import { api } from '../lib/api';
import { DEMO_PRODUCTS } from '../data/demoCatalog';
import type { Product } from '../types';
import { formatINR, getDiscountPercent, getEffectivePrice } from '../lib/utils';
import { setPageSEO, setProductStructuredData } from '../lib/seo';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../components/ui/Toast';
import { GarmentStudioPlate } from '../components/ui/GarmentStudioPlate';
import { getDummyGalleryImages } from '../lib/dummyImages';
import { GarmentShowcaseCanvas } from '../components/three/GarmentShowcaseCanvas';
import { ProductCard } from '../components/shop/ProductCard';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { has, toggle } = useWishlist();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [viewMode, setViewMode] = useState<'gallery' | '3d'>('3d');
  const [galleryIdx, setGalleryIdx] = useState(0);

  useEffect(() => {
    setLoading(true);
    const applyProduct = (prod: Product, rel: Product[]) => {
      setProduct(prod);
      setRelated(rel);
      setSelectedSize(prod.sizes[0] || 'Standard');
      setSelectedColorIdx(0);
      setGalleryIdx(0);
      setViewMode(prod.images.length > 0 ? 'gallery' : '3d');
      setPageSEO(`${prod.name} | NBAR APPARELS`, prod.shortDescription || prod.description);
      setProductStructuredData(prod);
    };

    api
      .get<{ product: Product; related: Product[] }>(`/products/${slug}`)
      .then((res) => {
        if (res.product) applyProduct(res.product, res.related || []);
        else {
          const demo = DEMO_PRODUCTS.find((p) => p.slug === slug || p._id === slug) || null;
          if (demo) {
            const rel = DEMO_PRODUCTS.filter((p) => p._id !== demo._id && p.category === demo.category).slice(0, 4);
            applyProduct(demo, rel.length ? rel : DEMO_PRODUCTS.filter((p) => p._id !== demo._id).slice(0, 4));
          } else setProduct(null);
        }
      })
      .catch(() => {
        const demo = DEMO_PRODUCTS.find((p) => p.slug === slug || p._id === slug) || null;
        if (demo) {
          const rel = DEMO_PRODUCTS.filter((p) => p._id !== demo._id).slice(0, 4);
          applyProduct(demo, rel);
        } else setProduct(null);
      })
      .finally(() => setLoading(false));

    return () => setProductStructuredData(null);
  }, [slug]);

  if (loading) {
    return (
      <main className="pt-32 pb-24 max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="h-[520px] rounded-[2rem] bg-[#EFE9DF] animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 w-1/3 bg-[#EFE9DF] rounded animate-pulse" />
            <div className="h-14 w-3/4 bg-[#EFE9DF] rounded animate-pulse" />
            <div className="h-24 w-full bg-[#EFE9DF] rounded animate-pulse" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="pt-36 pb-24 text-center px-6">
        <h1 className="font-editorial text-4xl text-[#2C2621] mb-4">Garment not found</h1>
        <Link to="/shop" className="rounded-full bg-[#2C2621] text-[#FAF6F0] px-7 py-3 text-xs uppercase tracking-[0.16em]">
          Return to Shop
        </Link>
      </main>
    );
  }

  const activeColor = product.colors[selectedColorIdx] || product.colors[0] || { name: 'Default', hex: '#F3ECE0' };
  const displayImages =
    product.images && product.images.length > 0
      ? product.images
      : getDummyGalleryImages(product.garmentType3D, product.fabricPattern, activeColor.hex);
  const usingDummyImages = !product.images || product.images.length === 0;
  const effectivePrice = getEffectivePrice(product);
  const discountPct = getDiscountPercent(product);
  const wishlisted = has(product._id);

  const handleAddToCart = () => {
    addItem(product, selectedSize, activeColor.name, qty);
    showToast(`Added ${product.name} (${selectedSize}) to your bag`);
  };

  const handleBuyNow = () => {
    addItem(product, selectedSize, activeColor.name, qty);
    navigate('/checkout');
  };

  return (
    <main className="pt-28 pb-24 bg-[#FAF6F0]">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#6C6258] hover:text-[#2C2621] mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Collection
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Media Gallery / Live 3D View */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <button
                onClick={() => setViewMode('3d')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs uppercase tracking-[0.14em] border transition-colors cursor-pointer ${
                  viewMode === '3d' ? 'bg-[#2C2621] text-[#FAF6F0] border-[#2C2621]' : 'bg-white border-[#2C2621]/15'
                }`}
              >
                <Rotate3d className="w-3.5 h-3.5" /> Interactive 3D Preview
              </button>
              <button
                onClick={() => setViewMode('gallery')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs uppercase tracking-[0.14em] border transition-colors cursor-pointer ${
                  viewMode === 'gallery' ? 'bg-[#2C2621] text-[#FAF6F0] border-[#2C2621]' : 'bg-white border-[#2C2621]/15'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" /> Studio View
              </button>
            </div>

            {viewMode === '3d' ? (
              <ErrorBoundary>
                <GarmentShowcaseCanvas
                  garmentType={product.garmentType3D}
                  colorHex={activeColor.hex}
                  pattern={product.fabricPattern}
                  modelUrl={product.modelUrl}
                  modelScale={product.modelScale}
                  modelOffsetY={product.modelOffsetY}
                  className="h-[460px] sm:h-[580px]"
                />
              </ErrorBoundary>
            ) : (
              <div className="rounded-[2rem] overflow-hidden border border-[#2C2621]/10 bg-[#F4EEE5]">
                <GarmentStudioPlate
                  garmentType={product.garmentType3D}
                  colorHex={activeColor.hex}
                  pattern={product.fabricPattern}
                  imageUrl={displayImages[galleryIdx] || displayImages[0]}
                  alt={product.name}
                  className="aspect-[4/5] max-h-[580px] w-full"
                />
              </div>
            )}

            {/* Gallery thumbnails (real DB images or dummy fallback images) */}
            {displayImages.length > 0 && (
              <div className="flex gap-3">
                {displayImages.map((img, i) => (
                  <button
                    key={`${img}-${i}`}
                    onClick={() => {
                      setViewMode('gallery');
                      setGalleryIdx(i);
                    }}
                    className={`w-20 h-24 rounded-2xl overflow-hidden border-2 cursor-pointer bg-[#F4EEE5] ${
                      viewMode === 'gallery' && galleryIdx === i ? 'border-[#2C2621]' : 'border-transparent'
                    }`}
                  >
                    <img src={img} alt={`${product.name} view ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {usingDummyImages && (
              <p className="text-[11px] text-[#8A7E70] italic">
                Note: Showing dummy fallback images because no product photo is stored in the database yet. Upload real NBAR APPARELS product photos in the Admin Dashboard to replace them automatically.
              </p>
            )}
          </div>

          {/* Product Details & Purchase */}
          <div className="lg:col-span-5 space-y-7">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#B0915D]">
                {product.category} · Ages {product.ageGroups.join(', ')} Years · SKU {product.sku}
              </p>
              <h1 className="font-editorial text-4xl md:text-5xl font-light text-[#2C2621] mt-2 leading-tight">
                {product.name}
              </h1>
              <div className="mt-4 flex items-baseline gap-3">
                <span className="text-3xl font-medium text-[#2C2621]">{formatINR(effectivePrice)}</span>
                {discountPct > 0 && (
                  <>
                    <span className="text-base text-[#8E8275] line-through">{formatINR(product.price)}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F2C8B6] text-[#2C2621] text-[10px] uppercase tracking-[0.14em]">
                      Save {discountPct}%
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs text-[#6C6258] mt-1">Inclusive of applicable info displayed at checkout · INR (₹)</p>
            </div>

            <p className="text-sm text-[#5A5047] leading-relaxed">{product.description}</p>

            {/* Colour Selector */}
            {product.colors.length > 0 && (
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#6C6258] mb-2.5">
                  Colour: <span className="text-[#2C2621] font-medium">{activeColor.name}</span>
                </p>
                <div className="flex items-center gap-3">
                  {product.colors.map((c, idx) => (
                    <button
                      key={c.name}
                      onClick={() => setSelectedColorIdx(idx)}
                      title={c.name}
                      className={`w-9 h-9 rounded-full border transition-transform cursor-pointer ${
                        idx === selectedColorIdx
                          ? 'ring-2 ring-[#2C2621] ring-offset-2 ring-offset-[#FAF6F0] scale-105'
                          : 'border-[#2C2621]/20'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Size Selector */}
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#6C6258] mb-2.5">Select Size</p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2.5 rounded-full text-xs border transition-colors cursor-pointer ${
                      selectedSize === size
                        ? 'bg-[#2C2621] text-[#FAF6F0] border-[#2C2621]'
                        : 'bg-white text-[#2C2621] border-[#2C2621]/15 hover:border-[#2C2621]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity & Stock */}
            <div className="flex items-center gap-6">
              <div className="inline-flex items-center rounded-full border border-[#2C2621]/20 bg-white">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-3 hover:bg-[#F4EEE5] rounded-l-full cursor-pointer">
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-5 text-sm font-medium">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(product.stock || 50, q + 1))}
                  className="p-3 hover:bg-[#F4EEE5] rounded-r-full cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <span className={`text-xs font-medium ${product.stock > 8 ? 'text-[#3C6E58]' : product.stock > 0 ? 'text-[#B4693E]' : 'text-red-700'}`}>
                {product.stock > 8
                  ? `In stock (${product.stock} available)`
                  : product.stock > 0
                  ? `Only ${product.stock} left in stock`
                  : 'Currently out of stock'}
              </span>
            </div>

            {/* Actions */}
            <div className="space-y-3 pt-2">
              <div className="flex gap-3">
                <button
                  disabled={product.stock <= 0}
                  onClick={handleAddToCart}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#2C2621] text-[#FAF6F0] py-4 text-xs uppercase tracking-[0.18em] hover:bg-[#3F362F] transition-colors cursor-pointer disabled:opacity-50"
                >
                  <ShoppingBag className="w-4 h-4" /> Add to Bag
                </button>
                <button
                  onClick={() => {
                    toggle(product._id);
                    showToast(wishlisted ? 'Removed from wishlist' : 'Saved to wishlist');
                  }}
                  aria-label="Save to wishlist"
                  className="w-14 h-14 rounded-full border border-[#2C2621]/20 bg-white flex items-center justify-center hover:border-[#2C2621] cursor-pointer"
                >
                  <Heart className={`w-5 h-5 ${wishlisted ? 'fill-[#C97B63] text-[#C97B63]' : 'text-[#2C2621]'}`} />
                </button>
              </div>
              <button
                disabled={product.stock <= 0}
                onClick={handleBuyNow}
                className="w-full rounded-full border border-[#2C2621] py-3.5 text-xs uppercase tracking-[0.18em] text-[#2C2621] hover:bg-[#2C2621] hover:text-[#FAF6F0] transition-colors cursor-pointer disabled:opacity-50"
              >
                Buy Now
              </button>
            </div>

            {/* Fabric & Care Details */}
            <div className="pt-6 border-t border-[#2C2621]/10 space-y-4 text-sm text-[#5A5047]">
              <div>
                <h3 className="text-[11px] uppercase tracking-[0.22em] text-[#2C2621] font-semibold mb-1">
                  Fabric Information
                </h3>
                <p className="leading-relaxed">{product.fabricInfo}</p>
              </div>
              <div>
                <h3 className="text-[11px] uppercase tracking-[0.22em] text-[#2C2621] font-semibold mb-1">
                  Care Instructions
                </h3>
                <p className="leading-relaxed">{product.careInstructions}</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#6C6258] pt-2">
                <ShieldCheck className="w-4 h-4 text-[#B0915D]" />
                Secure Razorpay online checkout & configurable Cash on Delivery.
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-24 pt-16 border-t border-[#2C2621]/10">
            <h2 className="font-editorial text-4xl font-light text-[#2C2621] mb-10">You May Also Love</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
              {related.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
};
