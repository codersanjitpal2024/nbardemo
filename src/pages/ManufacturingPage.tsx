import React, { useEffect } from 'react';
import { ManufacturingScene } from '../components/three/ManufacturingScene';
import { WholesaleSection } from '../components/home/WholesaleSection';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { setPageSEO } from '../lib/seo';

export const ManufacturingPage: React.FC = () => {
  const { settings } = useSiteSettings();
  useEffect(() => {
    setPageSEO('Our Manufacturing | NBAR APPARELS');
  }, []);

  return (
    <main className="pt-20 bg-[#FAF6F0]">
      <ManufacturingScene />
      <section className="py-16 max-w-4xl mx-auto px-6 text-center">
        <p className="text-[11px] uppercase tracking-[0.26em] text-[#B0915D] mb-3">
          Editable Disclosure Notice
        </p>
        <p className="text-sm text-[#5A5047] leading-relaxed">{settings.manufacturingNote}</p>
      </section>
      <WholesaleSection compact />
    </main>
  );
};
