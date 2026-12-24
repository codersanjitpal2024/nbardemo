import type { AgeGroup, FabricPattern, GarmentType3D } from '../types';

/**
 * Central fallback mapping for dummy editorial product & collection images.
 * Whenever a product or collection does not have an image URL coming from
 * the database (or if a database image fails to load), the UI displays these
 * local raster assets inside /public/images/.
 *
 * Replace any file in client/public/images/ — or upload authentic product
 * photos via Admin Dashboard → Products — to override automatically.
 */
export const DUMMY_PRODUCT_IMAGES: Record<GarmentType3D, string> = {
  romper: '/images/dummy-romper.png',
  dress: '/images/dummy-dress.png',
  shirt: '/images/dummy-shirt.png',
  tee: '/images/dummy-tee.png',
  trousers: '/images/dummy-trousers.png',
  shorts: '/images/dummy-shorts.png',
};

export const DUMMY_PATTERN_VARIANT_IMAGES: Partial<Record<string, string>> = {
  'romper-waffle': '/images/dummy-romper-cream.png',
  'romper-solid': '/images/dummy-romper-peach.png',
  'dress-linen': '/images/dummy-dress-mint.png',
  'dress-floral': '/images/dummy-dress-peach.png',
  'shirt-stripe': '/images/dummy-shirt-blue.png',
  'shirt-linen': '/images/dummy-shirt-lavender.png',
  'shirt-waffle': '/images/dummy-shirt-ivory.png',
  'tee-solid': '/images/dummy-tee-butter.png',
  'trousers-linen': '/images/dummy-trousers-beige.png',
  'shorts-linen': '/images/dummy-shorts-blue.png',
  'shorts-solid': '/images/dummy-shorts-mint.png',
};

export const DUMMY_COLLECTION_IMAGES: Record<AgeGroup, string> = {
  '0-2': '/images/collection-0-2.png',
  '2-4': '/images/collection-2-4.png',
  '4-6': '/images/collection-4-6.png',
  '6-8': '/images/collection-6-8.png',
  '8-10': '/images/collection-8-10.png',
};

export function getDummyProductImage(
  garmentType: GarmentType3D,
  pattern?: FabricPattern,
  colorHex?: string
): string {
  if (colorHex) {
    const hex = colorHex.toLowerCase();
    if (garmentType === 'dress') {
      if (hex.startsWith('#d0') || hex.startsWith('#cf') || hex.startsWith('#d6')) {
        return '/images/dummy-dress-lavender.png';
      }
      if (hex.startsWith('#f1') || hex.startsWith('#f2') || hex.startsWith('#f3')) {
        return '/images/dummy-dress-peach.png';
      }
      if (hex.startsWith('#c')) return '/images/dummy-dress-mint.png';
    }
    if (garmentType === 'romper') {
      if (hex.startsWith('#f1') || hex.startsWith('#ef') || hex.startsWith('#f2')) {
        return '/images/dummy-romper-peach.png';
      }
      return '/images/dummy-romper-cream.png';
    }
    if (garmentType === 'shirt') {
      if (hex.startsWith('#ae') || hex.startsWith('#b')) return '/images/dummy-shirt-blue.png';
      if (hex.startsWith('#ce') || hex.startsWith('#cf') || hex.startsWith('#d')) {
        return '/images/dummy-shirt-lavender.png';
      }
      return '/images/dummy-shirt-ivory.png';
    }
    if (garmentType === 'shorts') {
      if (hex.startsWith('#c')) return '/images/dummy-shorts-mint.png';
      return '/images/dummy-shorts-blue.png';
    }
  }
  const key = pattern ? `${garmentType}-${pattern}` : '';
  return DUMMY_PATTERN_VARIANT_IMAGES[key] || DUMMY_PRODUCT_IMAGES[garmentType] || DUMMY_PRODUCT_IMAGES.shirt;
}

export function getDummyGalleryImages(
  garmentType: GarmentType3D,
  pattern?: FabricPattern,
  colorHex?: string
): string[] {
  const primary = getDummyProductImage(garmentType, pattern, colorHex);
  const secondary = DUMMY_PRODUCT_IMAGES[garmentType] || primary;
  return primary === secondary ? [primary] : [primary, secondary];
}
