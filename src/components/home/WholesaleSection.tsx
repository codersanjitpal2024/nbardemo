import React, { useState } from 'react';
import { Check, ArrowRight, Building2 } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { api } from '../../lib/api';
import { useToast } from '../ui/Toast';
import { RevealText } from '../ui/RevealText';

const CATEGORY_OPTIONS = ['Rompers (0–2)', 'Dresses', 'Shirts', 'T-Shirts', 'Trousers', 'Shorts'];

export const WholesaleSection: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { settings } = useSiteSettings();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [form, setForm] = useState({
    businessName: '',
    contactPerson: '',
    phone: '',
    email: '',
    location: '',
    categories: [] as string[],
    estimatedQuantity: '',
    message: '',
  });

  const toggleCategory = (cat: string) => {
    setForm((prev) => ({
      ...prev,
      categories: prev.categories.includes(cat)
        ? prev.categories.filter((c) => c !== cat)
        : [...prev.categories, cat],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post<{ enquiry: { enquiryNumber: string } }>('/wholesale', form);
      setSubmittedRef(res.enquiry.enquiryNumber);
      showToast('Wholesale enquiry submitted successfully.');
      setForm({
        businessName: '',
        contactPerson: '',
        phone: '',
        email: '',
        location: '',
        categories: [],
        estimatedQuantity: '',
        message: '',
      });
    } catch (err: any) {
      showToast(err.message || 'Could not submit enquiry. Please check your details.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="wholesale"
      className={`${compact ? 'py-16 md:py-24' : 'py-24 md:py-32'} bg-[#DAE6DF] border-y border-[#231C16]/10`}
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Editorial Intro */}
          <RevealText className="lg:col-span-5 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FAF6F0]/80 border border-[#2C2621]/10 px-4 py-1.5 text-[10px] uppercase tracking-[0.24em] text-[#2C2621]">
              <Building2 className="w-3.5 h-3.5 text-[#B0915D]" /> Wholesale & Bulk Orders
            </span>
            <h2 className="font-editorial text-5xl sm:text-6xl font-light text-[#2C2621] leading-[1.03]">
              {settings.wholesaleHeadline}
            </h2>
            <p className="text-base text-[#4D473F] leading-relaxed">
              {settings.wholesaleSubheadline}
            </p>
            <div className="space-y-4 pt-4 border-t border-[#2C2621]/12 text-xs text-[#5A5047]">
              <div>
                <p className="uppercase tracking-[0.2em] text-[#2C2621] font-semibold mb-1">
                  Minimum Order Quantities
                </p>
                <p className="leading-relaxed">{settings.wholesaleMoqNote}</p>
              </div>
              <div>
                <p className="uppercase tracking-[0.2em] text-[#2C2621] font-semibold mb-1">
                  Wholesale Pricing
                </p>
                <p className="leading-relaxed">{settings.wholesalePricingNote}</p>
              </div>
            </div>
          </RevealText>

          {/* Working Backend Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-[2.25rem] bg-[#FAF6F0] p-7 sm:p-10 shadow-xl border border-[#2C2621]/8">
              {submittedRef ? (
                <div className="py-12 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-[#C3DCD0] flex items-center justify-center mx-auto">
                    <Check className="w-6 h-6 text-[#2C2621]" />
                  </div>
                  <h3 className="font-editorial text-3xl text-[#2C2621]">Enquiry Received</h3>
                  <p className="text-sm text-[#6C6258] max-w-md mx-auto">
                    Reference ID: <span className="font-semibold text-[#2C2621]">{submittedRef}</span>. Our
                    wholesale team will review your requirements and reach out shortly.
                  </p>
                  <button
                    onClick={() => setSubmittedRef(null)}
                    className="rounded-full border border-[#2C2621]/25 px-6 py-2.5 text-xs uppercase tracking-[0.16em] hover:bg-[#2C2621]/5 cursor-pointer"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block space-y-1.5">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">Business Name *</span>
                      <input
                        required
                        value={form.businessName}
                        onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                        placeholder="Boutique / Distributor name"
                        className="w-full rounded-xl border border-[#2C2621]/15 bg-white px-4 py-3 text-sm focus:outline-none focus:border-[#2C2621]"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">Contact Person *</span>
                      <input
                        required
                        value={form.contactPerson}
                        onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                        placeholder="Your full name"
                        className="w-full rounded-xl border border-[#2C2621]/15 bg-white px-4 py-3 text-sm focus:outline-none focus:border-[#2C2621]"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">Mobile Number *</span>
                      <input
                        required
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+91 98XXXXXXXX"
                        className="w-full rounded-xl border border-[#2C2621]/15 bg-white px-4 py-3 text-sm focus:outline-none focus:border-[#2C2621]"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">Business Email *</span>
                      <input
                        required
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="buyer@company.com"
                        className="w-full rounded-xl border border-[#2C2621]/15 bg-white px-4 py-3 text-sm focus:outline-none focus:border-[#2C2621]"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">Business Location *</span>
                      <input
                        required
                        value={form.location}
                        onChange={(e) => setForm({ ...form, location: e.target.value })}
                        placeholder="City, State / Country"
                        className="w-full rounded-xl border border-[#2C2621]/15 bg-white px-4 py-3 text-sm focus:outline-none focus:border-[#2C2621]"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">Estimated Order Quantity *</span>
                      <input
                        required
                        value={form.estimatedQuantity}
                        onChange={(e) => setForm({ ...form, estimatedQuantity: e.target.value })}
                        placeholder="e.g., 100 units / custom volume"
                        className="w-full rounded-xl border border-[#2C2621]/15 bg-white px-4 py-3 text-sm focus:outline-none focus:border-[#2C2621]"
                      />
                    </label>
                  </div>

                  <div>
                    <span className="block text-[10px] uppercase tracking-[0.2em] text-[#6C6258] mb-2">
                      Interested Product Categories
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {CATEGORY_OPTIONS.map((cat) => {
                        const selected = form.categories.includes(cat);
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => toggleCategory(cat)}
                            className={`px-3.5 py-2 rounded-full text-xs border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#2C2621] text-[#FAF6F0] border-[#2C2621]'
                                : 'bg-white text-[#5A5047] border-[#2C2621]/15 hover:border-[#2C2621]'
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label className="block space-y-1.5">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6258]">Additional Message</span>
                    <textarea
                      rows={3}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Share preferred age ranges, delivery timeline, or private-label requirements."
                      className="w-full rounded-xl border border-[#2C2621]/15 bg-white px-4 py-3 text-sm focus:outline-none focus:border-[#2C2621] resize-none"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#2C2621] text-[#FAF6F0] px-9 py-4 text-xs uppercase tracking-[0.18em] hover:bg-[#3F362F] transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? 'Submitting…' : 'Submit Wholesale Enquiry'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
