import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { api } from '../../lib/api';
import { useToast } from '../ui/Toast';
import { RevealText } from '../ui/RevealText';

export const NewsletterSection: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post<{ message: string }>('/newsletter', { email });
      showToast(res.message || 'Subscribed to NBAR APPARELS.');
      setEmail('');
    } catch (err: any) {
      showToast(err.message || 'Subscription failed. Please enter a valid email.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-24 bg-[#F3E8E2] border-t border-[#231C16]/8">
      <div className="max-w-3xl mx-auto px-6 text-center">
        <RevealText>
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#B0915D] mb-3">
            Journal & Seasonal Drops
          </p>
          <h2 className="font-editorial text-4xl sm:text-5xl font-light text-[#2C2621] mb-4">
            Receive quiet notes on new arrivals.
          </h2>
          <p className="text-sm text-[#6C6258] mb-8">
            Be the first to explore fresh pastel collections and wholesale seasonal releases.
          </p>
          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 rounded-full border border-[#2C2621]/20 bg-white px-6 py-3.5 text-sm focus:outline-none focus:border-[#2C2621]"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2C2621] text-[#FAF6F0] px-7 py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-[#3F362F] transition-colors cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Joining…' : 'Subscribe'} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </RevealText>
      </div>
    </section>
  );
};
