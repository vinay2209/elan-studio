import type { CartLine, Coupon, Product } from './types';

export interface ShippingMethod { id: string; label: string; price: number; eta: string; note: string; }

export const SHIPPING_METHODS: ShippingMethod[] = [
  { id: 'standard', label: 'Standard Delivery', price: 99, eta: '4–6 business days', note: 'Free on orders above ₹2,499' },
  { id: 'express', label: 'Express Delivery', price: 249, eta: '2–3 business days', note: 'Dispatched within 24 hours' },
  { id: 'same-day', label: 'Same-Day Metro', price: 399, eta: 'Today, before 9 pm', note: 'Mumbai, Delhi NCR, Bengaluru only' },
];

export const FREE_SHIPPING_THRESHOLD = 2499;
export const GST_RATE = 0.12;

export interface PricedLine extends CartLine { product: Product; lineTotal: number; lineCompareTotal: number; }

export const priceLines = (lines: CartLine[], products: Product[]): PricedLine[] =>
  lines
    .map((line) => {
      const product = products.find((p) => p.id === line.productId);
      if (!product) return null;
      return {
        ...line,
        product,
        lineTotal: product.price * line.quantity,
        lineCompareTotal: (product.compareAtPrice ?? product.price) * line.quantity,
      };
    })
    .filter((l): l is PricedLine => l !== null);

export interface CouponResult { valid: boolean; discount: number; message: string; }

export const evaluateCoupon = (coupon: Coupon | undefined, subtotal: number): CouponResult => {
  if (!coupon) return { valid: false, discount: 0, message: 'This code is not recognised.' };
  if (!coupon.active) return { valid: false, discount: 0, message: 'This code is no longer active.' };
  if (new Date(coupon.expiresAt).getTime() < Date.now()) return { valid: false, discount: 0, message: 'This code has expired.' };
  if (coupon.usedCount >= coupon.usageLimit) return { valid: false, discount: 0, message: 'This code has reached its usage limit.' };
  if (subtotal < coupon.minPurchase) {
    return { valid: false, discount: 0, message: `Add ₹${(coupon.minPurchase - subtotal).toLocaleString('en-IN')} more to use this code.` };
  }
  const raw = coupon.type === 'percent' ? (subtotal * coupon.value) / 100 : coupon.value;
  const discount = Math.min(Math.round(raw), coupon.maxDiscount ?? Number.MAX_SAFE_INTEGER, subtotal);
  return { valid: true, discount, message: `${coupon.code} applied — you saved ₹${discount.toLocaleString('en-IN')}.` };
};

export interface Totals {
  subtotal: number; savings: number; discount: number; shipping: number;
  gstComponent: number; total: number;
}

export const computeTotals = (
  lines: PricedLine[],
  discount: number,
  shippingMethod: ShippingMethod | null,
): Totals => {
  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  const savings = lines.reduce((sum, l) => sum + (l.lineCompareTotal - l.lineTotal), 0);
  const afterDiscount = Math.max(subtotal - discount, 0);
  let shipping = shippingMethod?.price ?? 0;
  if (shippingMethod?.id === 'standard' && afterDiscount >= FREE_SHIPPING_THRESHOLD) shipping = 0;
  const total = afterDiscount + shipping;
  const gstComponent = Math.round(afterDiscount - afterDiscount / (1 + GST_RATE));
  return { subtotal, savings, discount, shipping, gstComponent, total };
};

export const stockFor = (product: Product, size: string): number =>
  product.sizes.find((s) => s.size === size)?.stock ?? 0;

export const totalStock = (product: Product): number =>
  product.sizes.reduce((sum, s) => sum + s.stock, 0);

export const stockState = (product: Product): 'in-stock' | 'low-stock' | 'out-of-stock' => {
  const total = totalStock(product);
  if (total === 0) return 'out-of-stock';
  if (total <= 6) return 'low-stock';
  return 'in-stock';
};
