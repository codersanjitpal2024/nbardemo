import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { setPageSEO } from '../lib/seo';

export const PolicyPage: React.FC = () => {
  const { type } = useParams();
  const { settings } = useSiteSettings();

  const map: Record<string, { title: string; content: string }> = {
    shipping: { title: 'Shipping Policy', content: settings.policies.shippingPolicy },
    returns: { title: 'Returns & Refund Policy', content: settings.policies.returnRefundPolicy },
    privacy: { title: 'Privacy Policy', content: settings.policies.privacyPolicy },
    terms: { title: 'Terms & Conditions', content: settings.policies.termsConditions },
  };
  const policy = map[type || 'shipping'] || map.shipping;

  useEffect(() => {
    setPageSEO(`${policy.title} | NBAR APPARELS`);
  }, [policy.title]);

  return (
    <main className="pt-32 pb-24 min-h-screen bg-[#FAF6F0] px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <p className="text-[11px] uppercase tracking-[0.26em] text-[#B0915D]">Editable Business Policy</p>
        <h1 className="font-editorial text-5xl font-light text-[#2C2621]">{policy.title}</h1>
        <div className="rounded-3xl bg-white p-8 border border-[#2C2621]/10 text-sm text-[#4D473F] leading-relaxed whitespace-pre-wrap">
          {policy.content}
        </div>
      </div>
    </main>
  );
};
