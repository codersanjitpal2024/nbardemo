import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { SiteSettings } from '../types';

const DEFAULT_SETTINGS: SiteSettings = {
  brandName: 'NBAR APPARELS',
  tagline: 'LITTLE STYLES. BIG SMILES.',
  aboutHeadline: 'Thoughtfully manufactured children’s clothing for ages 0–10.',
  aboutBody:
    'NBAR APPARELS designs and manufactures baby and children’s clothing for retail families and wholesale partners. [Editable placeholder — update with verified company story, founding details, and manufacturing philosophy from the Admin Dashboard.]',
  manufacturingNote:
    'Factory specifications, certifications, production capacity, and lead-time details remain editable until verified company information is provided in Admin → Site Settings.',
  wholesaleHeadline: "LET'S GROW TOGETHER.",
  wholesaleSubheadline:
    "Discover children's fashion manufacturing and wholesale opportunities with NBAR APPARELS.",
  wholesaleMoqNote: 'Minimum order quantities are configurable per category and shared upon enquiry.',
  wholesalePricingNote: 'Wholesale pricing tiers are shared after reviewing your enquiry.',
  contactEmail: 'hello@nbarapparels.com',
  contactPhone: '+91 00000 00000 (Update in Admin Settings)',
  contactAddress: 'Factory & Showroom Address — Update in Admin → Site Settings, India',
  businessHours: 'Mon – Sat, 9:30 AM – 6:30 PM IST',
  socialLinks: {
    instagram: '',
    facebook: '',
    pinterest: '',
    linkedin: '',
    whatsapp: '',
  },
  commerce: {
    currency: 'INR',
    taxPercent: 5,
    flatShippingFee: 99,
    freeShippingThreshold: 1999,
    enableCOD: true,
    enableRazorpay: true,
  },
  policies: {
    shippingPolicy:
      'Configure dispatch timelines, serviceable PIN codes, and courier partners in Admin → Site Settings.',
    returnRefundPolicy:
      'Configure return window, exchange rules, and refund processing timelines in Admin → Site Settings.',
    privacyPolicy:
      'Configure your verified privacy policy detailing customer data handling, cookies, and payment security in Admin → Site Settings.',
    termsConditions:
      'Configure terms of sale, wholesale agreements, and intellectual property notices in Admin → Site Settings.',
  },
};

interface SiteSettingsContextValue {
  settings: SiteSettings;
  refreshSettings: () => Promise<void>;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  refreshSettings: async () => {},
});

export const SiteSettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  const refreshSettings = async () => {
    try {
      const res = await api.get<{ settings: SiteSettings }>('/settings');
      if (res.settings) setSettings({ ...DEFAULT_SETTINGS, ...res.settings });
    } catch {
      // use defaults until server responds
    }
  };

  useEffect(() => {
    refreshSettings();
  }, []);

  return (
    <SiteSettingsContext.Provider value={{ settings, refreshSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
};

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
