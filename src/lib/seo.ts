import type { Product } from '../types';
import { getEffectivePrice } from './utils';

export function setPageSEO(title: string, description?: string) {
  document.title = title;
  if (description) {
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', description);
  }
}

export function setProductStructuredData(product: Product | null) {
  const existing = document.getElementById('nbar-product-jsonld');
  if (existing) existing.remove();
  if (!product) return;

  const script = document.createElement('script');
  script.id = 'nbar-product-jsonld';
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku,
    description: product.description,
    brand: {
      '@type': 'Brand',
      name: 'NBAR APPARELS',
    },
    category: product.category,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: getEffectivePrice(product),
      availability:
        product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: window.location.href,
    },
  });
  document.head.appendChild(script);
}
