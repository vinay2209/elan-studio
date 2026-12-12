export type CategorySlug =
  | 'dresses' | 'tops' | 'co-ord-sets' | 'western-wear' | 'ethnic-wear' | 'bottoms' | 'accessories';

export interface Category {
  slug: CategorySlug;
  name: string;
  tagline: string;
  image: string;
}

export interface SizeStock {
  size: string;
  stock: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  collection: string;
  price: number;
  compareAtPrice?: number;
  description: string;
  details: string[];
  fabric: string;
  care: string[];
  colours: { name: string; hex: string }[];
  sizes: SizeStock[];
  images: string[];
  featured: boolean;
  newArrival: boolean;
  bestSeller: boolean;
  trending: boolean;
  active: boolean;
  rating: number;
  reviewCount: number;
  unitsSold: number;
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  author: string;
  city: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  verified: boolean;
}

export type CouponType = 'percent' | 'fixed';

export interface Coupon {
  code: string;
  type: CouponType;
  value: number;
  description: string;
  minPurchase: number;
  maxDiscount?: number;
  expiresAt: string;
  usageLimit: number;
  usedCount: number;
  active: boolean;
}

export interface CartLine {
  productId: string;
  size: string;
  colour: string;
  quantity: number;
}

export interface WishlistItem {
  productId: string;
  addedAt: string;
}

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export type UserRole = 'customer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  passwordHash: string;
  addresses: Address[];
  marketingOptIn: boolean;
  createdAt: string;
}

export type OrderStatus =
  | 'Pending' | 'Confirmed' | 'Processing' | 'Shipped'
  | 'Out for Delivery' | 'Delivered' | 'Cancelled';

export type ReturnStatus = 'None' | 'Return Requested' | 'Return Approved' | 'Refunded' | 'Return Rejected';

export interface OrderItem {
  productId: string;
  name: string;
  slug: string;
  image: string;
  size: string;
  colour: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderTimelineEntry {
  status: OrderStatus | ReturnStatus;
  at: string;
  note?: string;
}

export interface Order {
  id: string;
  number: string;
  userId: string | null;
  email: string;
  phone: string;
  customerName: string;
  items: OrderItem[];
  address: Omit<Address, 'id' | 'isDefault' | 'label'>;
  shippingMethod: { id: string; label: string; price: number; eta: string };
  paymentMethod: 'razorpay-demo' | 'cod' | 'upi-demo';
  paymentStatus: 'Demo Paid' | 'Pending (COD)' | 'Refund Initiated';
  subtotal: number;
  discount: number;
  couponCode?: string;
  shipping: number;
  tax: number;
  total: number;
  status: OrderStatus;
  returnStatus: ReturnStatus;
  cancellationRequested: boolean;
  trackingId?: string;
  courier?: string;
  placedAt: string;
  timeline: OrderTimelineEntry[];
}

export interface NewsletterSignup { email: string; at: string; }
export interface ContactMessage { id: string; name: string; email: string; subject: string; message: string; at: string; }

export type SortKey = 'newest' | 'price-asc' | 'price-desc' | 'popularity' | 'best-selling';

export interface Filters {
  categories: CategorySlug[];
  sizes: string[];
  colours: string[];
  priceMin: number;
  priceMax: number;
  inStockOnly: boolean;
  onSaleOnly: boolean;
  search: string;
  sort: SortKey;
}
