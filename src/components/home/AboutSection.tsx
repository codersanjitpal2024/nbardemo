import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { RevealText } from '../ui/RevealText';

export const AboutSection: React.FC = () => {
  const { settings } = useSiteSettings();

  const pillars = [
    { title: 'Designed for Ages 0–10', text: 'Size-graded collections supporting baby, toddler, and junior wardrobes.' },
    { title: 'Direct Manufacturer', text: 'Built to serve both direct retail families and wholesale business partners.' },
    { title: 'Modern Pastel Identity', text: 'Restrained, timeless colour palettes shaped for modern international retail.' },
  ];

  return (
    <section className="py-24 md:py-32 bg-[#FAF6F0]">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <RevealText className="lg:col-span-5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#B0915D] mb-4">
              About {settings.brandName}
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl font-light text-[#2C2621] leading-[1.08]">
              {settings.aboutHeadline}
            </h2>
          </RevealText>

          <RevealText delay={0.12} className="lg:col-span-7 space-y-8">
            <p className="text-base md:text-lg text-[#5A5047] leading-relaxed">
              {settings.aboutBody}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#2C2621]/10">
              {pillars.map((item) => (
                <div key={item.title} className="space-y-2">
                  <h3 className="font-editorial text-2xl text-[#2C2621]">{item.title}</h3>
                  <p className="text-xs text-[#6C6258] leading-relaxed">{item.text}</p>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#2C2621] hover:text-[#B0915D] border-b border-[#2C2621]/25 pb-1"
              >
                Read Our Story <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </RevealText>
        </div>
      </div>
    </section>
  );
};
