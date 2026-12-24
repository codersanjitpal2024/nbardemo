import React from 'react';
import { Link } from 'react-router-dom';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { Instagram, Facebook, Linkedin, Mail, MapPin, Phone } from 'lucide-react';

export const Footer: React.FC = () => {
  const { settings } = useSiteSettings();

  return (
    <footer className="bg-[#2C2621] text-[#FAF6F0] pt-20 pb-10">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-16 border-b border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <div>
              <h2 className="font-editorial text-3xl tracking-[0.14em] text-[#FAF6F0]">
                {settings.brandName}
              </h2>
              <p className="text-[10px] uppercase tracking-[0.32em] text-[#E6CE9E] mt-1">
                {settings.tagline}
              </p>
            </div>
            <p className="text-sm text-[#FAF6F0]/70 leading-relaxed max-w-sm">
              Refined baby and children’s clothing manufacturing and retail for ages 0–10 years.
              Designed for retail families, boutiques, and wholesale partners.
            </p>
            <div className="flex items-center gap-3 pt-2">
              {settings.socialLinks.instagram ? (
                <a href={settings.socialLinks.instagram} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors">
                  <Instagram className="w-4 h-4" />
                </a>
              ) : (
                <span title="Configure Instagram link in Admin Settings" className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white/45">
                  <Instagram className="w-4 h-4" />
                </span>
              )}
              {settings.socialLinks.facebook ? (
                <a href={settings.socialLinks.facebook} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors">
                  <Facebook className="w-4 h-4" />
                </a>
              ) : (
                <span title="Configure Facebook link in Admin Settings" className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white/45">
                  <Facebook className="w-4 h-4" />
                </span>
              )}
              {settings.socialLinks.linkedin ? (
                <a href={settings.socialLinks.linkedin} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors">
                  <Linkedin className="w-4 h-4" />
                </a>
              ) : (
                <span title="Configure LinkedIn link in Admin Settings" className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white/45">
                  <Linkedin className="w-4 h-4" />
                </span>
              )}
            </div>
          </div>

          {/* Shop Links */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] uppercase tracking-[0.22em] text-[#E6CE9E]">Collections</h3>
            <ul className="space-y-2.5 text-sm text-[#FAF6F0]/75">
              <li><Link to="/shop?age=0-2" className="hover:text-[#FAF6F0] transition-colors">Baby (0–2 Years)</Link></li>
              <li><Link to="/shop?age=2-4" className="hover:text-[#FAF6F0] transition-colors">Toddler (2–4 Years)</Link></li>
              <li><Link to="/shop?age=4-6" className="hover:text-[#FAF6F0] transition-colors">Kids (4–6 Years)</Link></li>
              <li><Link to="/shop?age=6-8" className="hover:text-[#FAF6F0] transition-colors">Kids (6–8 Years)</Link></li>
              <li><Link to="/shop?age=8-10" className="hover:text-[#FAF6F0] transition-colors">Kids (8–10 Years)</Link></li>
            </ul>
          </div>

          {/* Brand & Wholesale */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] uppercase tracking-[0.22em] text-[#E6CE9E]">Company</h3>
            <ul className="space-y-2.5 text-sm text-[#FAF6F0]/75">
              <li><Link to="/about" className="hover:text-[#FAF6F0] transition-colors">About Us</Link></li>
              <li><Link to="/manufacturing" className="hover:text-[#FAF6F0] transition-colors">Our Manufacturing</Link></li>
              <li><Link to="/wholesale" className="hover:text-[#FAF6F0] transition-colors">Wholesale & Bulk</Link></li>
              <li><Link to="/contact" className="hover:text-[#FAF6F0] transition-colors">Contact Us</Link></li>
              <li><Link to="/account" className="hover:text-[#FAF6F0] transition-colors">Track Order</Link></li>
            </ul>
          </div>

          {/* Policies */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] uppercase tracking-[0.22em] text-[#E6CE9E]">Policies</h3>
            <ul className="space-y-2.5 text-sm text-[#FAF6F0]/75">
              <li><Link to="/policies/shipping" className="hover:text-[#FAF6F0] transition-colors">Shipping Policy</Link></li>
              <li><Link to="/policies/returns" className="hover:text-[#FAF6F0] transition-colors">Returns & Refunds</Link></li>
              <li><Link to="/policies/privacy" className="hover:text-[#FAF6F0] transition-colors">Privacy Policy</Link></li>
              <li><Link to="/policies/terms" className="hover:text-[#FAF6F0] transition-colors">Terms & Conditions</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] uppercase tracking-[0.22em] text-[#E6CE9E]">Reach Us</h3>
            <ul className="space-y-3 text-sm text-[#FAF6F0]/75">
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 mt-0.5 text-[#E6CE9E] shrink-0" />
                <span className="break-all">{settings.contactEmail}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 mt-0.5 text-[#E6CE9E] shrink-0" />
                <span>{settings.contactPhone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 mt-0.5 text-[#E6CE9E] shrink-0" />
                <span>{settings.contactAddress}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FAF6F0]/55">
          <p>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
          <p>Currency: INR (₹) • Placeholder 3D & studio renders replaceable in Admin Dashboard</p>
        </div>
      </div>
    </footer>
  );
};
