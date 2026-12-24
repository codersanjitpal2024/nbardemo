import React, { useEffect, useState } from 'react';
import { Mail, MapPin, Phone, Clock, Send } from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { api } from '../lib/api';
import { useToast } from '../components/ui/Toast';
import { setPageSEO } from '../lib/seo';

export const ContactPage: React.FC = () => {
  const { settings } = useSiteSettings();
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setPageSEO('Contact Us | NBAR APPARELS');
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post<{ message: string }>('/contact', form);
      showToast(res.message);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err: any) {
      showToast(err.message || 'Could not send message.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="pt-28 pb-24 min-h-screen bg-[#FAF6F0]">
      <div className="max-w-[1280px] mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#B0915D]">Get In Touch</p>
          <h1 className="font-editorial text-5xl md:text-6xl font-light text-[#2C2621]">Contact {settings.brandName}</h1>
          <p className="text-sm text-[#5A5047] leading-relaxed">
            Questions about orders, sizing for ages 0–10, or retail partnerships? Send us a note and our team will respond.
          </p>
          <div className="space-y-4 pt-4 text-sm text-[#4D473F]">
            <div className="flex items-start gap-3"><Mail className="w-4 h-4 text-[#B0915D] mt-0.5" /><span>{settings.contactEmail}</span></div>
            <div className="flex items-start gap-3"><Phone className="w-4 h-4 text-[#B0915D] mt-0.5" /><span>{settings.contactPhone}</span></div>
            <div className="flex items-start gap-3"><MapPin className="w-4 h-4 text-[#B0915D] mt-0.5" /><span>{settings.contactAddress}</span></div>
            <div className="flex items-start gap-3"><Clock className="w-4 h-4 text-[#B0915D] mt-0.5" /><span>{settings.businessHours}</span></div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="rounded-[2.25rem] bg-white p-8 sm:p-10 border border-[#2C2621]/10 shadow-lg space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input required placeholder="Your Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl border border-[#2C2621]/15 px-4 py-3 text-sm" />
              <input required type="email" placeholder="Email Address *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-xl border border-[#2C2621]/15 px-4 py-3 text-sm" />
              <input placeholder="Mobile Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-xl border border-[#2C2621]/15 px-4 py-3 text-sm" />
              <input required placeholder="Subject *" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="rounded-xl border border-[#2C2621]/15 px-4 py-3 text-sm" />
            </div>
            <textarea required rows={5} placeholder="How can we help? *" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full rounded-xl border border-[#2C2621]/15 px-4 py-3 text-sm resize-none" />
            <button disabled={submitting} className="inline-flex items-center gap-2 rounded-full bg-[#2C2621] text-[#FAF6F0] px-8 py-3.5 text-xs uppercase tracking-[0.18em] cursor-pointer disabled:opacity-60">
              <Send className="w-3.5 h-3.5" /> {submitting ? 'Sending…' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
};
