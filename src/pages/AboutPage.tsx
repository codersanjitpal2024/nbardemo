import React, { useEffect } from 'react';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { AboutSection } from '../components/home/AboutSection';
import { WholesaleSection } from '../components/home/WholesaleSection';
import { setPageSEO } from '../lib/seo';

export const AboutPage: React.FC = () => {
  const { settings } = useSiteSettings();
  useEffect(() => {
    setPageSEO('About Us | NBAR APPARELS');
  }, []);

  return (
    <main className="pt-24 bg-[#FAF6F0]">
      <AboutSection />
      <section className="py-16 bg-[#F4EEE5] border-t border-[#2C2621]/8">
        <div className="max-w-4xl mx-auto px-6 md:px-12 text-center space-y-4">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#B0915D]">Our Brand Tagline</p>
          <p className="font-editorial text-4xl sm:text-5xl font-light text-[#2C2621]">{settings.tagline}</p>
          <p className="text-xs text-[#6C6258] max-w-xl mx-auto pt-2 leading-relaxed">
            {settings.manufacturingNote}
          </p>
        </div>
      </section>
      <WholesaleSection compact />
    </main>
  );
};
