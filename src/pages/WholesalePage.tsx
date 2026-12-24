import React, { useEffect } from 'react';
import { WholesaleSection } from '../components/home/WholesaleSection';
import { setPageSEO } from '../lib/seo';

export const WholesalePage: React.FC = () => {
  useEffect(() => {
    setPageSEO('Wholesale & Bulk Orders | NBAR APPARELS');
  }, []);

  return (
    <main className="pt-20 min-h-screen bg-[#E6EFEA]">
      <WholesaleSection />
    </main>
  );
};
