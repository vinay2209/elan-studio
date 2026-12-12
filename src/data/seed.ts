import type { Address, Order, OrderStatus, User } from '../lib/types';
import { demoHash } from '../lib/validation';
import { SEED_PRODUCTS } from './catalog';

/** Deterministic PRNG so the demo dataset (and therefore every chart) is identical on every machine. */
const mulberry32 = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const addr = (
  id: string, label: string, fullName: string, phone: string, line1: string,
  city: string, state: string, pincode: string, isDefault = true, line2 = '',
): Address => ({ id, label, fullName, phone, line1, line2, landmark: '', city, state, pincode, isDefault });

export const DEMO_PASSWORD = 'Elan@2026';
export const DEMO_ADMIN_PASSWORD = 'Admin@2026';

export const SEED_USERS: User[] = [
  {
    id: 'u_admin', name: 'Aarushi Kapoor', email: 'admin@elanstudio.in', phone: '+91 98200 11234', role: 'admin',
    passwordHash: demoHash(DEMO_ADMIN_PASSWORD), marketingOptIn: false, createdAt: '2026-01-10T08:00:00.000Z',
    addresses: [addr('a_admin', 'Studio', 'Aarushi Kapoor', '+91 98200 11234', '14 Kala Ghoda Lane, Fort', 'Mumbai', 'Maharashtra', '400001')],
  },
  {
    id: 'u_demo', name: 'Priya Sharma', email: 'priya@example.com', phone: '+91 98110 45678', role: 'customer',
    passwordHash: demoHash(DEMO_PASSWORD), marketingOptIn: true, createdAt: '2026-04-18T08:00:00.000Z',
    addresses: [
      addr('a_demo1', 'Home', 'Priya Sharma', '+91 98110 45678', 'B-402, Palm Grove Residency, Powai', 'Mumbai', 'Maharashtra', '400076'),
      addr('a_demo2', 'Office', 'Priya Sharma', '+91 98110 45678', '7th Floor, Prestige Tower, BKC', 'Mumbai', 'Maharashtra', '400051', false),
    ],
  },
  { id: 'u_c01', name: 'Ananya Deshpande', email: 'ananya.d@example.com', phone: '+91 97300 22110', role: 'customer', passwordHash: demoHash(DEMO_PASSWORD), marketingOptIn: true, createdAt: '2026-05-02T08:00:00.000Z', addresses: [addr('a_c01', 'Home', 'Ananya Deshpande', '+91 97300 22110', '9 Shivaji Nagar, Model Colony', 'Pune', 'Maharashtra', '411016')] },
  { id: 'u_c02', name: 'Kavya Reddy', email: 'kavya.r@example.com', phone: '+91 99860 77421', role: 'customer', passwordHash: demoHash(DEMO_PASSWORD), marketingOptIn: false, createdAt: '2026-05-21T08:00:00.000Z', addresses: [addr('a_c02', 'Home', 'Kavya Reddy', '+91 99860 77421', '142, 4th Cross, Indiranagar', 'Bengaluru', 'Karnataka', '560038')] },
  { id: 'u_c03', name: 'Nidhi Bansal', email: 'nidhi.b@example.com', phone: '+91 98100 93345', role: 'customer', passwordHash: demoHash(DEMO_PASSWORD), marketingOptIn: true, createdAt: '2026-06-09T08:00:00.000Z', addresses: [addr('a_c03', 'Home', 'Nidhi Bansal', '+91 98100 93345', 'C-21, Greater Kailash II', 'New Delhi', 'Delhi', '110048')] },
  { id: 'u_c04', name: 'Lakshmi Iyer', email: 'lakshmi.i@example.com', phone: '+91 94440 55210', role: 'customer', passwordHash: demoHash(DEMO_PASSWORD), marketingOptIn: true, createdAt: '2026-06-28T08:00:00.000Z', addresses: [addr('a_c04', 'Home', 'Lakshmi Iyer', '+91 94440 55210', '18 Chettiar Street, Alwarpet', 'Chennai', 'Tamil Nadu', '600018')] },
  { id: 'u_c05', name: 'Simran Gill', email: 'simran.g@example.com', phone: '+91 98760 31002', role: 'customer', passwordHash: demoHash(DEMO_PASSWORD), marketingOptIn: false, createdAt: '2026-07-14T08:00:00.000Z', addresses: [addr('a_c05', 'Home', 'Simran Gill', '+91 98760 31002', 'House 88, Sector 9', 'Chandigarh', 'Chandigarh', '160009')] },
  { id: 'u_c06', name: 'Fatima Qureshi', email: 'fatima.q@example.com', phone: '+91 99490 66713', role: 'customer', passwordHash: demoHash(DEMO_PASSWORD), marketingOptIn: true, createdAt: '2026-08-03T08:00:00.000Z', addresses: [addr('a_c06', 'Home', 'Fatima Qureshi', '+91 99490 66713', '4-7-22 Banjara Hills, Road No 12', 'Hyderabad', 'Telangana', '500034')] },
  { id: 'u_c07', name: 'Ishita Roy', email: 'ishita.r@example.com', phone: '+91 98300 14455', role: 'customer', passwordHash: demoHash(DEMO_PASSWORD), marketingOptIn: true, createdAt: '2026-08-25T08:00:00.000Z', addresses: [addr('a_c07', 'Home', 'Ishita Roy', '+91 98300 14455', '12B Southern Avenue, Ballygunge', 'Kolkata', 'West Bengal', '700026')] },
  { id: 'u_c08', name: 'Aditi Raghav', email: 'aditi.r@example.com', phone: '+91 94140 87209', role: 'customer', passwordHash: demoHash(DEMO_PASSWORD), marketingOptIn: false, createdAt: '2026-09-11T08:00:00.000Z', addresses: [addr('a_c08', 'Home', 'Aditi Raghav', '+91 94140 87209', 'Villa 6, Civil Lines', 'Jaipur', 'Rajasthan', '302006')] },
  { id: 'u_c09', name: 'Pooja Malhotra', email: 'pooja.m@example.com', phone: '+91 98718 20934', role: 'customer', passwordHash: demoHash(DEMO_PASSWORD), marketingOptIn: true, createdAt: '2026-10-05T08:00:00.000Z', addresses: [addr('a_c09', 'Home', 'Pooja Malhotra', '+91 98718 20934', 'Tower 4, 1802, DLF Phase 5', 'Gurugram', 'Haryana', '122009')] },
  { id: 'u_c10', name: 'Trisha Nair', email: 'trisha.n@example.com', phone: '+91 95620 41188', role: 'customer', passwordHash: demoHash(DEMO_PASSWORD), marketingOptIn: true, createdAt: '2026-11-02T08:00:00.000Z', addresses: [addr('a_c10', 'Home', 'Trisha Nair', '+91 95620 41188', 'Kadavanthra Road, Panampilly Nagar', 'Kochi', 'Kerala', '682036')] },
];

const COURIERS = ['BlueDart', 'Delhivery', 'Ecom Express', 'DTDC'];
const STATUS_BY_AGE = (days: number): OrderStatus => {
  if (days > 12) return 'Delivered';
  if (days > 8) return 'Out for Delivery';
  if (days > 5) return 'Shipped';
  if (days > 3) return 'Processing';
  if (days > 1) return 'Confirmed';
  return 'Pending';
};

const timelineFor = (status: OrderStatus, placedAt: string) => {
  const flow: OrderStatus[] = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];
  if (status === 'Cancelled') {
    return [
      { status: 'Pending' as OrderStatus, at: placedAt, note: 'Order placed' },
      { status: 'Cancelled' as OrderStatus, at: new Date(new Date(placedAt).getTime() + 36e5 * 6).toISOString(), note: 'Cancelled at customer request' },
    ];
  }
  const upto = flow.indexOf(status);
  return flow.slice(0, upto + 1).map((s, i) => ({
    status: s,
    at: new Date(new Date(placedAt).getTime() + i * 36e5 * 26).toISOString(),
    note: s === 'Pending' ? 'Order placed' : undefined,
  }));
};

/** Builds a believable 120-day order history used by the admin analytics. */
export const buildSeedOrders = (): Order[] => {
  const rand = mulberry32(20261212);
  const customers = SEED_USERS.filter((u) => u.role === 'customer');
  const orders: Order[] = [];
  const now = Date.now();
  const count = 64;

  for (let i = 0; i < count; i++) {
    const ageDays = Math.floor(rand() * 118) + 1;
    const placed = new Date(now - ageDays * 864e5 - Math.floor(rand() * 20) * 36e5);
    const customer = customers[Math.floor(rand() * customers.length)];
    const address = customer.addresses[0];
    const itemCount = rand() > 0.72 ? 3 : rand() > 0.4 ? 2 : 1;

    const items = Array.from({ length: itemCount }, () => {
      const product = SEED_PRODUCTS[Math.floor(rand() * SEED_PRODUCTS.length)];
      const size = product.sizes[Math.floor(rand() * product.sizes.length)].size;
      const colour = product.colours[Math.floor(rand() * product.colours.length)].name;
      return {
        productId: product.id, name: product.name, slug: product.slug, image: product.images[0],
        size, colour, quantity: rand() > 0.85 ? 2 : 1, unitPrice: product.price,
      };
    });

    const subtotal = items.reduce((s, it) => s + it.unitPrice * it.quantity, 0);
    const useCoupon = rand() > 0.68;
    const discount = useCoupon ? Math.min(Math.round(subtotal * 0.1), 1500) : 0;
    const afterDiscount = subtotal - discount;
    const shipping = afterDiscount >= 2499 ? 0 : 99;
    const isCancelled = rand() > 0.93;
    const status = isCancelled ? 'Cancelled' : STATUS_BY_AGE(ageDays);
    const shipped = ['Shipped', 'Out for Delivery', 'Delivered'].includes(status);
    const returned = status === 'Delivered' && rand() > 0.9;
    const cod = rand() > 0.78;

    orders.push({
      id: `o_seed_${i}`,
      number: `ELN-${26000 + i}`,
      userId: customer.id,
      email: customer.email,
      phone: customer.phone ?? address.phone,
      customerName: customer.name,
      items,
      address: {
        fullName: address.fullName, phone: address.phone, line1: address.line1, line2: address.line2,
        landmark: address.landmark, city: address.city, state: address.state, pincode: address.pincode,
      },
      shippingMethod: { id: 'standard', label: 'Standard Delivery', price: shipping, eta: '4–6 business days' },
      paymentMethod: cod ? 'cod' : 'razorpay-demo',
      paymentStatus: cod ? 'Pending (COD)' : 'Demo Paid',
      subtotal, discount, couponCode: useCoupon ? 'ELAN10' : undefined,
      shipping, tax: 0, total: afterDiscount + shipping,
      status,
      returnStatus: returned ? 'Return Requested' : 'None',
      cancellationRequested: false,
      trackingId: shipped ? `${COURIERS[Math.floor(rand() * COURIERS.length)].slice(0, 2).toUpperCase()}${Math.floor(rand() * 9e9 + 1e9)}` : undefined,
      courier: shipped ? COURIERS[Math.floor(rand() * COURIERS.length)] : undefined,
      placedAt: placed.toISOString(),
      timeline: timelineFor(status, placed.toISOString()),
    });
  }

  return orders.sort((a, b) => new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime());
};
