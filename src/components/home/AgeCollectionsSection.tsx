import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { AGE_GROUPS } from '../../lib/utils';
import { DUMMY_COLLECTION_IMAGES } from '../../lib/dummyImages';
import { GarmentStudioPlate } from '../ui/GarmentStudioPlate';
import { RevealText } from '../ui/RevealText';

export const AgeCollectionsSection: React.FC = () => {
  return (
    <section className="py-24 md:py-32 bg-[#E4ECE7] border-y border-[#231C16]/8">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <RevealText className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#8C6239] font-medium mb-3">
            Shop By Chapter
          </p>
          <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl font-light text-[#231C16] leading-tight">
            Crafted for every stage from 0 to 10 years.
          </h2>
          <p className="text-sm text-[#4F5A53] mt-4">
            Explore silhouettes proportioned gently for babyhood, toddler curiosity, and growing junior confidence.
          </p>
        </RevealText>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {AGE_GROUPS.map((group, idx) => (
            <motion.div
              key={group.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -8 }}
              className="group"
            >
              <Link
                to={`/shop?age=${group.id}`}
                className="block rounded-[2rem] overflow-hidden border border-[#231C16]/10 bg-white shadow-[0_12px_32px_-22px_rgba(35,28,22,0.35)] transition-shadow duration-500 hover:shadow-[0_22px_44px_-20px_rgba(35,28,22,0.4)]"
              >
                <div className="relative overflow-hidden">
                  <GarmentStudioPlate
                    garmentType={group.garmentType}
                    colorHex={group.garmentHex}
                    pattern={group.pattern}
                    imageUrl={DUMMY_COLLECTION_IMAGES[group.id]}
                    alt={`${group.label} ${group.range} collection`}
                    backdropColor={group.tint}
                    className="aspect-[3/4]"
                  />
                  <div className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-[#FAF6F0]/90 flex items-center justify-center text-[#2C2621] group-hover:bg-[#2C2621] group-hover:text-[#FAF6F0] transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>
                <div className="p-5">
                  <p className="text-[10px] uppercase tracking-[0.22em]" style={{ color: group.accent }}>
                    {group.label}
                  </p>
                  <h3 className="font-editorial text-2xl text-[#2C2621] mt-0.5">{group.range}</h3>
                  <p className="text-xs text-[#6C6258] mt-1.5 leading-relaxed">{group.subtitle}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
