export type AgeGroup = '0-2' | '2-4' | '4-6' | '6-8' | '8-10';
export type GarmentType3D = 'romper' | 'dress' | 'shirt' | 'tee' | 'trousers' | 'shorts';
export type FabricPattern = 'solid' | 'stripe' | 'waffle' | 'linen' | 'floral';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  fabricInfo: string;
  careInstructions: string;
  category: string;
  ageGroups: AgeGroup[];
  price: number;
  discountPrice?: number;
  sizes: string[];
  colors: ProductColor[];
  images: string[];
  stock: number;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isActive: boolean;
  isIllustrativeAsset: boolean;
  garmentType3D: GarmentType3D;
  fabricPattern: FabricPattern;
  modelUrl?: string;
  modelScale?: number;
  modelOffsetY?: number;
  showroomFeatured?: boolean;
  showroomOrder?: number;
  tags: string[];
  createdAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image?: string;
  ageGroup?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Address {
  _id?: string;
  label: string;
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault?: boolean;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'customer' | 'admin';
  addresses: Address[];
  wishlist: string[] | Product[];
  createdAt?: string;
}

export interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
  size: string;
  color: string;
}

export interface OrderPricing {
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  total: number;
  couponCode?: string;
  taxPercent?: number;
  freeShippingThreshold?: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pinCode: string;
  };
  items: Array<{
    product: string;
    name: string;
    image: string;
    price: number;
    quantity: number;
    size: string;
    color: string;
  }>;
  pricing: OrderPricing;
  paymentMethod: 'razorpay' | 'cod';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  orderStatus: 'pending' | 'confirmed' | 'packed' | 'shipped' | 'delivered' | 'cancelled';
  statusHistory: Array<{
    status: string;
    note?: string;
    timestamp: string;
  }>;
  trackingNumber?: string;
  razorpayPaymentId?: string;
  createdAt: string;
}

export interface WholesaleEnquiry {
  _id: string;
  enquiryNumber: string;
  businessName: string;
  contactPerson: string;
  phone: string;
  email: string;
  location: string;
  categories: string[];
  estimatedQuantity: string;
  message: string;
  status: 'new' | 'contacted' | 'quoted' | 'approved' | 'archived';
  adminNotes?: string;
  createdAt: string;
}

export interface Banner {
  _id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaLink: string;
  image?: string;
  accentColor: string;
  placement: 'hero' | 'editorial' | 'wholesale';
  sortOrder: number;
  isActive: boolean;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  aboutHeadline: string;
  aboutBody: string;
  manufacturingNote: string;
  wholesaleHeadline: string;
  wholesaleSubheadline: string;
  wholesaleMoqNote: string;
  wholesalePricingNote: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  businessHours: string;
  socialLinks: {
    instagram: string;
    facebook: string;
    pinterest: string;
    linkedin: string;
    whatsapp: string;
  };
  commerce: {
    currency: string;
    taxPercent: number;
    flatShippingFee: number;
    freeShippingThreshold: number;
    enableCOD: boolean;
    enableRazorpay: boolean;
  };
  policies: {
    shippingPolicy: string;
    returnRefundPolicy: string;
    privacyPolicy: string;
    termsConditions: string;
  };
}
