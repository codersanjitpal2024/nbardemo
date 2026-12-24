import type { Category, Product } from '../types';
import { getDummyGalleryImages } from '../lib/dummyImages';

export const DEMO_CATEGORIES: Category[] = [
  { _id: 'cat-rompers', name: 'Rompers', slug: 'rompers', description: 'Soft knitted & woven baby rompers for ages 0–2.', ageGroup: '0-2', sortOrder: 1, isActive: true },
  { _id: 'cat-dresses', name: 'Dresses', slug: 'dresses', description: 'Smocked, pleated, and airy dresses for little occasions.', ageGroup: '2-8', sortOrder: 2, isActive: true },
  { _id: 'cat-shirts', name: 'Shirts', slug: 'shirts', description: 'Tailored cotton poplin and linen button-down shirts.', ageGroup: '2-10', sortOrder: 3, isActive: true },
  { _id: 'cat-tshirts', name: 'T-Shirts', slug: 't-shirts', description: 'Breathable everyday ribbed and jersey tees.', ageGroup: '0-10', sortOrder: 4, isActive: true },
  { _id: 'cat-trousers', name: 'Trousers', slug: 'trousers', description: 'Relaxed pleated trousers built for gentle movement.', ageGroup: '2-10', sortOrder: 5, isActive: true },
  { _id: 'cat-shorts', name: 'Shorts', slug: 'shorts', description: 'Warm-weather tailored cotton and linen shorts.', ageGroup: '0-10', sortOrder: 6, isActive: true },
];

export const DEMO_PRODUCTS: Product[] = [
  {
    _id: 'demo-rm-001',
    name: 'Cloud Waffle Baby Romper',
    slug: 'cloud-waffle-baby-romper',
    sku: 'NBAR-RM-001',
    shortDescription: 'Soft cream waffle-knit onesie with natural wood-style buttons.',
    description:
      'Designed for gentle everyday comfort during baby’s earliest chapters. Cut with relaxed shoulders, easy snap closure, and airy texture for all-day movement. (Demo preview — upload real NBAR APPARELS product photos in Admin Dashboard.)',
    fabricInfo: 'Editable fabric specification — update with verified GSM & fibre composition in Admin.',
    careInstructions: 'Gentle machine wash cold. Do not bleach. Dry in shade.',
    category: 'Rompers',
    ageGroups: ['0-2'],
    price: 1299,
    discountPrice: 1099,
    sizes: ['0-3M', '3-6M', '6-12M', '12-18M', '18-24M'],
    colors: [
      { name: 'Warm Cream', hex: '#F3ECE0' },
      { name: 'Soft Peach', hex: '#EFC9B8' },
      { name: 'Pastel Blue', hex: '#B9CFE0' },
    ],
    images: getDummyGalleryImages('romper', 'waffle', '#F3ECE0'),
    stock: 42,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    isActive: true,
    isIllustrativeAsset: true,
    garmentType3D: 'romper',
    fabricPattern: 'waffle',
    showroomFeatured: true,
    showroomOrder: 1,
    tags: ['baby', 'romper', 'pastel', 'everyday', 'gift'],
  },
  {
    _id: 'demo-dr-002',
    name: 'Meadow Smocked Linen Dress',
    slug: 'meadow-smocked-linen-dress',
    sku: 'NBAR-DR-002',
    shortDescription: 'Airy mint-sage dress with subtle puffed sleeves and soft pleating.',
    description:
      'A graceful silhouette made for sunlit celebrations and garden afternoons. Crafted with gentle gathers at the bodice and a flowing skirt designed to twirl effortlessly. (Demo preview — upload real photos in Admin.)',
    fabricInfo: 'Editable fabric specification — update with verified blend and finish in Admin.',
    careInstructions: 'Gentle machine wash cold. Steam lightly on reverse.',
    category: 'Dresses',
    ageGroups: ['2-4', '4-6', '6-8'],
    price: 1899,
    discountPrice: 1599,
    sizes: ['2-3Y', '3-4Y', '4-5Y', '5-6Y', '6-7Y', '7-8Y'],
    colors: [
      { name: 'Mint Sage', hex: '#C2D9CE' },
      { name: 'Soft Peach', hex: '#F2C9BC' },
      { name: 'Warm Ivory', hex: '#F6F0E6' },
    ],
    images: getDummyGalleryImages('dress', 'linen', '#C2D9CE'),
    stock: 30,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    isActive: true,
    isIllustrativeAsset: true,
    garmentType3D: 'dress',
    fabricPattern: 'linen',
    showroomFeatured: true,
    showroomOrder: 2,
    tags: ['dress', 'toddler', 'kids', 'summer', 'festive'],
  },
  {
    _id: 'demo-sh-003',
    name: 'Atelier Striped Poplin Shirt',
    slug: 'atelier-striped-poplin-shirt',
    sku: 'NBAR-SH-003',
    shortDescription: 'Crisp pastel blue striped button-down with soft rounded collar.',
    description:
      'Tailored ease meets playful refinement. A classic collared shirt reimagined in soothing sky-blue stripes with thoughtful seam finishing for effortless layering. (Demo preview — upload real photos in Admin.)',
    fabricInfo: 'Editable fabric specification — update with verified weave and wash details in Admin.',
    careInstructions: 'Machine wash cold with similar colours. Warm iron.',
    category: 'Shirts',
    ageGroups: ['4-6', '6-8', '8-10'],
    price: 1499,
    sizes: ['4-5Y', '5-6Y', '6-7Y', '7-8Y', '8-9Y', '9-10Y'],
    colors: [
      { name: 'Pastel Blue', hex: '#AEC8DD' },
      { name: 'Warm Ivory', hex: '#F5EFE4' },
      { name: 'Lavender Mist', hex: '#CFC5DF' },
    ],
    images: getDummyGalleryImages('shirt', 'stripe', '#AEC8DD'),
    stock: 35,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: false,
    isActive: true,
    isIllustrativeAsset: true,
    garmentType3D: 'shirt',
    fabricPattern: 'stripe',
    showroomFeatured: true,
    showroomOrder: 3,
    tags: ['shirt', 'striped', 'smart-casual', 'kids'],
  },
  {
    _id: 'demo-ts-004',
    name: 'Buttercup Everyday Ribbed Tee',
    slug: 'buttercup-everyday-ribbed-tee',
    sku: 'NBAR-TS-004',
    shortDescription: 'Sun-washed butter yellow jersey tee with relaxed drop shoulders.',
    description:
      'A radiant staple built for play, comfort, and endless pairing. Smooth neckline binding and soft drape make it an instant favourite across seasons. (Demo preview — upload real photos in Admin.)',
    fabricInfo: 'Editable fabric specification — update with verified jersey weight in Admin.',
    careInstructions: 'Gentle wash cold. Reshape while damp.',
    category: 'T-Shirts',
    ageGroups: ['0-2', '2-4', '4-6', '6-8'],
    price: 799,
    discountPrice: 649,
    sizes: ['12-18M', '18-24M', '2-3Y', '3-4Y', '4-5Y', '5-6Y', '6-8Y'],
    colors: [
      { name: 'Butter Yellow', hex: '#F2DF9F' },
      { name: 'Mint Green', hex: '#C6DFD2' },
      { name: 'Soft Peach', hex: '#F3CBBC' },
    ],
    images: getDummyGalleryImages('tee', 'solid', '#F2DF9F'),
    stock: 60,
    isFeatured: true,
    isNewArrival: false,
    isBestSeller: true,
    isActive: true,
    isIllustrativeAsset: true,
    garmentType3D: 'tee',
    fabricPattern: 'solid',
    showroomFeatured: true,
    showroomOrder: 4,
    tags: ['t-shirt', 'essentials', 'playwear', 'unisex'],
  },
  {
    _id: 'demo-dr-005',
    name: 'Apricot Blossom Pinafore Dress',
    slug: 'apricot-blossom-pinafore-dress',
    sku: 'NBAR-DR-005',
    shortDescription: 'Soft peach layered pinafore dress with gathered waist folds.',
    description:
      'Delicate warmth in a timeless children’s silhouette. Designed with soft folds and breathable volume that pairs gracefully with ribbed tees or crisp collars. (Demo preview.)',
    fabricInfo: 'Editable fabric specification — update with verified lining and outer fabric in Admin.',
    careInstructions: 'Hand wash or gentle cycle cold.',
    category: 'Dresses',
    ageGroups: ['0-2', '2-4', '4-6'],
    price: 1699,
    sizes: ['12-18M', '18-24M', '2-3Y', '3-4Y', '4-5Y', '5-6Y'],
    colors: [
      { name: 'Soft Peach', hex: '#F1C6B3' },
      { name: 'Butter Yellow', hex: '#F3E1A8' },
      { name: 'Lavender', hex: '#D6CBE4' },
    ],
    images: getDummyGalleryImages('dress', 'floral', '#F1C6B3'),
    stock: 22,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: false,
    isActive: true,
    isIllustrativeAsset: true,
    garmentType3D: 'dress',
    fabricPattern: 'floral',
    showroomFeatured: true,
    showroomOrder: 5,
    tags: ['dress', 'peach', 'toddler', 'baby'],
  },
  {
    _id: 'demo-tr-006',
    name: 'Sandstone Pleated Trousers',
    slug: 'sandstone-pleated-trousers',
    sku: 'NBAR-TR-006',
    shortDescription: 'Relaxed warm-beige tailored trousers with gentle elastic waist.',
    description:
      'Effortless polish for growing wardrobes. Featuring crisp front pleats, softly tapered legs, and comfortable stretch waist construction for unrestricted play. (Demo preview.)',
    fabricInfo: 'Editable fabric specification — update with verified twill/linen details in Admin.',
    careInstructions: 'Machine wash cold. Tumble dry low.',
    category: 'Trousers',
    ageGroups: ['2-4', '4-6', '6-8', '8-10'],
    price: 1599,
    discountPrice: 1399,
    sizes: ['2-3Y', '3-4Y', '4-5Y', '6-7Y', '8-9Y', '9-10Y'],
    colors: [
      { name: 'Warm Beige', hex: '#D9C8B2' },
      { name: 'Pastel Blue', hex: '#B4CADB' },
      { name: 'Mint Sage', hex: '#C1D4CA' },
    ],
    images: getDummyGalleryImages('trousers', 'linen', '#D9C8B2'),
    stock: 28,
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: true,
    isActive: true,
    isIllustrativeAsset: true,
    garmentType3D: 'trousers',
    fabricPattern: 'linen',
    showroomFeatured: true,
    showroomOrder: 6,
    tags: ['trousers', 'beige', 'tailored', 'kids'],
  },
  {
    _id: 'demo-sh-007',
    name: 'Lavender Breeze Overshirt',
    slug: 'lavender-breeze-overshirt',
    sku: 'NBAR-SH-007',
    shortDescription: 'Dusty lavender relaxed overshirt designed for older kids (6–10).',
    description:
      'Architectural softness for junior trendsetters. A breathable button-through overshirt with neat patch details, crafted to layer seamlessly over ivory tees. (Demo preview.)',
    fabricInfo: 'Editable fabric specification — update with verified fabric content in Admin.',
    careInstructions: 'Gentle wash cold. Line dry.',
    category: 'Shirts',
    ageGroups: ['6-8', '8-10'],
    price: 1799,
    sizes: ['6-7Y', '7-8Y', '8-9Y', '9-10Y'],
    colors: [
      { name: 'Lavender', hex: '#CEC2DF' },
      { name: 'Warm Ivory', hex: '#F3EDE3' },
      { name: 'Warm Beige', hex: '#DACAB5' },
    ],
    images: getDummyGalleryImages('shirt', 'linen', '#CEC2DF'),
    stock: 19,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: false,
    isActive: true,
    isIllustrativeAsset: true,
    garmentType3D: 'shirt',
    fabricPattern: 'linen',
    showroomFeatured: true,
    showroomOrder: 7,
    tags: ['overshirt', 'lavender', 'junior', 'layering'],
  },
  {
    _id: 'demo-sr-008',
    name: 'Harbor Linen Tailored Shorts',
    slug: 'harbor-linen-tailored-shorts',
    sku: 'NBAR-SR-008',
    shortDescription: 'Breathable warm-weather shorts with cuffed hem detailing.',
    description:
      'Clean tailoring meets active childhood days. Crafted with a smooth flat front waistband and hidden inner adjustment for a comfortable fit across seasons. (Demo preview.)',
    fabricInfo: 'Editable fabric specification — update with verified weave details in Admin.',
    careInstructions: 'Machine wash cold. Dry flat.',
    category: 'Shorts',
    ageGroups: ['2-4', '4-6', '6-8', '8-10'],
    price: 1099,
    sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '9-10Y'],
    colors: [
      { name: 'Pastel Blue', hex: '#B4CBDE' },
      { name: 'Warm Beige', hex: '#D8C7B1' },
      { name: 'Butter Yellow', hex: '#F1DFA5' },
    ],
    images: getDummyGalleryImages('shorts', 'linen', '#B4CBDE'),
    stock: 46,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: true,
    isActive: true,
    isIllustrativeAsset: true,
    garmentType3D: 'shorts',
    fabricPattern: 'linen',
    showroomFeatured: true,
    showroomOrder: 8,
    tags: ['shorts', 'summer', 'tailored', 'kids'],
  },
  {
    _id: 'demo-rm-009',
    name: 'Petal Knit Baby One-Piece',
    slug: 'petal-knit-baby-one-piece',
    sku: 'NBAR-RM-009',
    shortDescription: 'Soft blush-peach baby romper with delicate shoulder pleats.',
    description:
      'A gentle keepsake piece for baby’s earliest outings. Engineered for effortless dressing and breathable all-day comfort. (Demo preview.)',
    fabricInfo: 'Editable fabric specification — update with verified fibre details in Admin.',
    careInstructions: 'Gentle wash cold. Do not bleach.',
    category: 'Rompers',
    ageGroups: ['0-2'],
    price: 1399,
    sizes: ['0-3M', '3-6M', '6-12M', '12-18M'],
    colors: [
      { name: 'Soft Peach', hex: '#F1C8B9' },
      { name: 'Warm Cream', hex: '#F5EFE5' },
      { name: 'Lavender', hex: '#D5CAE3' },
    ],
    images: getDummyGalleryImages('romper', 'solid', '#F1C8B9'),
    stock: 6,
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    isActive: true,
    isIllustrativeAsset: true,
    garmentType3D: 'romper',
    fabricPattern: 'solid',
    tags: ['baby', 'romper', 'peach', 'low-stock'],
  },
  {
    _id: 'demo-sh-010',
    name: 'Ivory Heritage Collar Shirt',
    slug: 'ivory-heritage-collar-shirt',
    sku: 'NBAR-SH-010',
    shortDescription: 'Warm ivory textured cotton shirt crafted for special occasions.',
    description:
      'Minimalist refinement for family celebrations and seasonal portraits. Features soft tonal buttons and balanced drape. (Demo preview.)',
    fabricInfo: 'Editable fabric specification — update with verified fabric content in Admin.',
    careInstructions: 'Gentle wash cold. Warm iron.',
    category: 'Shirts',
    ageGroups: ['0-2', '2-4', '4-6', '6-8', '8-10'],
    price: 1349,
    discountPrice: 1149,
    sizes: ['12-18M', '2-3Y', '4-5Y', '6-7Y', '8-9Y'],
    colors: [
      { name: 'Warm Ivory', hex: '#F5EFE4' },
      { name: 'Mint Sage', hex: '#C6DCD1' },
      { name: 'Warm Beige', hex: '#DACBB6' },
    ],
    images: getDummyGalleryImages('shirt', 'waffle', '#F5EFE4'),
    stock: 38,
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: true,
    isActive: true,
    isIllustrativeAsset: true,
    garmentType3D: 'shirt',
    fabricPattern: 'waffle',
    tags: ['shirt', 'ivory', 'occasion', 'classic'],
  },
  {
    _id: 'demo-sr-011',
    name: 'Serene Mint Play Shorts',
    slug: 'serene-mint-play-shorts',
    sku: 'NBAR-SR-011',
    shortDescription: 'Relaxed mint green everyday shorts with soft side pockets.',
    description:
      'Designed for effortless everyday adventures. Light, airy, and finished with subtle topstitching detail. (Demo preview.)',
    fabricInfo: 'Editable fabric specification — update with verified fabric content in Admin.',
    careInstructions: 'Machine wash cold.',
    category: 'Shorts',
    ageGroups: ['0-2', '2-4', '4-6'],
    price: 899,
    sizes: ['12-18M', '18-24M', '2-3Y', '3-4Y', '4-5Y'],
    colors: [
      { name: 'Mint Green', hex: '#C2DBCE' },
      { name: 'Butter Yellow', hex: '#F2E0A2' },
    ],
    images: getDummyGalleryImages('shorts', 'solid', '#C2DBCE'),
    stock: 44,
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: false,
    isActive: true,
    isIllustrativeAsset: true,
    garmentType3D: 'shorts',
    fabricPattern: 'solid',
    tags: ['shorts', 'mint', 'toddler', 'baby'],
  },
  {
    _id: 'demo-dr-012',
    name: 'Wisteria Twirl Linen Dress',
    slug: 'wisteria-twirl-linen-dress',
    sku: 'NBAR-DR-012',
    shortDescription: 'Dusty lavender full-skirt dress tailored for ages 6–10 years.',
    description:
      'Elevated comfort with graceful volume. Designed for junior celebrations, offering effortless silhouette and refined pastel tone. (Demo preview.)',
    fabricInfo: 'Editable fabric specification — update with verified fabric content in Admin.',
    careInstructions: 'Gentle cycle cold. Dry in shade.',
    category: 'Dresses',
    ageGroups: ['6-8', '8-10'],
    price: 2199,
    discountPrice: 1899,
    sizes: ['6-7Y', '7-8Y', '8-9Y', '9-10Y'],
    colors: [
      { name: 'Lavender', hex: '#D0C3E0' },
      { name: 'Warm Cream', hex: '#F4ECE0' },
      { name: 'Pastel Blue', hex: '#B9CEE0' },
    ],
    images: getDummyGalleryImages('dress', 'linen', '#D0C3E0'),
    stock: 16,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: false,
    isActive: true,
    isIllustrativeAsset: true,
    garmentType3D: 'dress',
    fabricPattern: 'linen',
    tags: ['dress', 'lavender', 'junior', 'occasion'],
  },
];

export interface DemoFilterOptions {
  search?: string;
  age?: string;
  category?: string;
  sort?: string;
  maxPrice?: string;
  featured?: string;
  bestSeller?: string;
  page?: number;
  limit?: number;
}

export function filterDemoProducts(opts: DemoFilterOptions) {
  let list = [...DEMO_PRODUCTS];
  if (opts.age && opts.age !== 'all') {
    list = list.filter((p) => p.ageGroups.includes(opts.age as any));
  }
  if (opts.category && opts.category !== 'all') {
    list = list.filter((p) => p.category.toLowerCase() === opts.category!.toLowerCase());
  }
  if (opts.featured === 'true') list = list.filter((p) => p.isFeatured);
  if (opts.bestSeller === 'true') list = list.filter((p) => p.isBestSeller);
  if (opts.maxPrice) {
    const ceil = Number(opts.maxPrice);
    list = list.filter((p) => (p.discountPrice ?? p.price) <= ceil);
  }
  if (opts.search && opts.search.trim()) {
    const q = opts.search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  if (opts.sort === 'price_asc') {
    list.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
  } else if (opts.sort === 'price_desc') {
    list.sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price));
  } else if (opts.sort === 'name_asc') {
    list.sort((a, b) => a.name.localeCompare(b.name));
  }

  const page = Math.max(1, opts.page || 1);
  const limit = opts.limit || 12;
  const total = list.length;
  const pages = Math.max(1, Math.ceil(total / limit));
  const paginated = list.slice((page - 1) * limit, page * limit);
  return { products: paginated, pagination: { total, page, pages } };
}
