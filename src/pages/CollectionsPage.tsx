import React, { useEffect } from 'react';
import { setPageSEO } from '../lib/seo';
import { AgeCollectionsSection } from '../components/home/AgeCollectionsSection';
import { WholesaleSection } from '../components/home/WholesaleSection';

export const CollectionsPage: React.FC = () => {
  useEffect(() => {
    setPageSEO('Collections (0–10 Years) | NBAR APPARELS');
  }, []);

  return (
    <main className="pt-20 bg-[#E4ECE7]">
      <AgeCollectionsSection />
      <WholesaleSection compact />
    </main>
  );
};
