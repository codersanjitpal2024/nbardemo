import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Product } from '../types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function getEffectivePrice(product: Pick<Product, 'price' | 'discountPrice'>): number {
  if (product.discountPrice && product.discountPrice < product.price) {
    return product.discountPrice;
  }
  return product.price;
}

export function getDiscountPercent(product: Pick<Product, 'price' | 'discountPrice'>): number {
  if (!product.discountPrice || product.discountPrice >= product.price) return 0;
  return Math.round(((product.price - product.discountPrice) / product.price) * 100);
}

export const AGE_GROUPS = [
  {
    id: '0-2' as const,
    label: 'Baby',
    range: '0–2 Years',
    subtitle: 'Soft silhouettes for earliest chapters',
    tint: '#F3ECE0',
    accent: '#C9B199',
    garmentType: 'romper' as const,
    garmentHex: '#F4EDE1',
    pattern: 'waffle' as const,
  },
  {
    id: '2-4' as const,
    label: 'Toddler',
    range: '2–4 Years',
    subtitle: 'Playful ease in warm pastel weaves',
    tint: '#F6E5DD',
    accent: '#D9A794',
    garmentType: 'dress' as const,
    garmentHex: '#F1C6B3',
    pattern: 'floral' as const,
  },
  {
    id: '4-6' as const,
    label: 'Kids',
    range: '4–6 Years',
    subtitle: 'Tailored comfort built for curiosity',
    tint: '#E4EEF5',
    accent: '#8EB2CC',
    garmentType: 'shirt' as const,
    garmentHex: '#B2CBE0',
    pattern: 'stripe' as const,
  },
  {
    id: '6-8' as const,
    label: 'Kids',
    range: '6–8 Years',
    subtitle: 'Refined colourways for growing style',
    tint: '#E3EFE9',
    accent: '#8AB09E',
    garmentType: 'dress' as const,
    garmentHex: '#C2D9CE',
    pattern: 'linen' as const,
  },
  {
    id: '8-10' as const,
    label: 'Kids',
    range: '8–10 Years',
    subtitle: 'Modern proportions for junior wardrobes',
    tint: '#ECE7F3',
    accent: '#A996C2',
    garmentType: 'shirt' as const,
    garmentHex: '#CFC2DF',
    pattern: 'linen' as const,
  },
];

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function isLowPowerDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSmall = window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency || 4;
  return reducedMotion || (isSmall && cores <= 4);
}
