import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { DEMO_PRODUCTS } from '../data/demoCatalog';
import type { Product } from '../types';
import { setPageSEO } from '../lib/seo';
import { IntroScene } from '../components/three/IntroScene';
import { ShowroomCanvas } from '../components/three/ShowroomCanvas';
import { ManufacturingScene } from '../components/three/ManufacturingScene';
import { FeaturedCollectionSection } from '../components/home/FeaturedCollectionSection';
import { AgeCollectionsSection } from '../components/home/AgeCollectionsSection';
import { ProductRailSection } from '../components/home/ProductRailSection';
import { InteractiveShowcaseSection } from '../components/home/InteractiveShowcaseSection';
import { AboutSection } from '../components/home/AboutSection';
import { WholesaleSection } from '../components/home/WholesaleSection';
import { NewsletterSection } from '../components/home/NewsletterSection';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';

export const HomePage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>(DEMO_PRODUCTS);
  const [replayKey, setReplayKey] = useState(0);
  const [forceIntro, setForceIntro] = useState(false);

  useEffect(() => {
    setPageSEO(
      'NBAR APPARELS — Little Styles. Big Smiles. | Luxury Children’s Fashion (0–10 Years)',
      'Explore the interactive 3D fashion showroom of NBAR APPARELS. Refined baby and children’s clothing manufactured for ages 0–10 years.'
    );
    api
      .get<{ products: Product[] }>('/products?limit=24')
      .then((res) => setProducts(res.products && res.products.length > 0 ? res.products : DEMO_PRODUCTS))
      .catch(() => setProducts(DEMO_PRODUCTS));
  }, []);

  const newArrivals = products.filter((p) => p.isNewArrival);
  const bestSellers = products.filter((p) => p.isBestSeller);

  return (
    <main>
      {/* 1. Cinematic 3D Introduction */}
      <IntroScene
        key={replayKey}
        forceShow={forceIntro}
        onComplete={() => setForceIntro(false)}
      />

      {/* 2. Immersive 3D Fashion Showroom (Scroll-controlled hero centerpiece) */}
      <ErrorBoundary>
        <ShowroomCanvas
          products={products}
          onReplayIntro={() => {
            setForceIntro(true);
            setReplayKey((k) => k + 1);
          }}
        />
      </ErrorBoundary>

      {/* 3. Featured Collection */}
      <FeaturedCollectionSection products={products} />

      {/* 4. Age-Based Shopping Categories (0–2, 2–4, 4–6, 6–8, 8–10) */}
      <AgeCollectionsSection />

      {/* 5. New Arrivals */}
      <ProductRailSection
        eyebrow="Fresh Off The Rail"
        title="New Arrivals"
        products={newArrivals.length ? newArrivals : products}
        ctaLink="/shop?sort=newest"
        bgClass="bg-[#FCF9F5]"
      />

      {/* 6. Best-Selling Products */}
      <ProductRailSection
        eyebrow="Family Favourites"
        title="Best-Selling Styles"
        products={bestSellers.length ? bestSellers : products}
        ctaLink="/shop?bestSeller=true"
        bgClass="bg-[#F3E8E2]"
      />

      {/* 7. Interactive Featured Garment 3D Showcase */}
      <ErrorBoundary>
        <InteractiveShowcaseSection products={products} />
      </ErrorBoundary>

      {/* 8. Cinematic 6-Stage Manufacturing Journey */}
      <ErrorBoundary>
        <ManufacturingScene />
      </ErrorBoundary>

      {/* 9. About NBAR APPARELS */}
      <AboutSection />

      {/* 10. Wholesale & Bulk Order Section */}
      <WholesaleSection />

      {/* 11. Brand Newsletter Subscription */}
      <NewsletterSection />
    </main>
  );
};
