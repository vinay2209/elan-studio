import type { Order, Product, User } from './types';
import { CATEGORIES } from '../data/catalog';
import { totalStock } from './pricing';

const VALID_REVENUE_STATUSES = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];

export const isRevenueOrder = (order: Order): boolean => VALID_REVENUE_STATUSES.includes(order.status);

export interface Kpis {
  revenue: number; revenueDelta: number;
  orders: number; ordersDelta: number;
  customers: number; aov: number;
  pending: number; lowStock: number; returns: number;
  conversionProxy: number;
}

export const computeKpis = (orders: Order[], products: Product[], users: User[]): Kpis => {
  const live = orders.filter(isRevenueOrder);
  const now = Date.now();
  const in30 = live.filter((o) => now - new Date(o.placedAt).getTime() <= 30 * 864e5);
  const prev30 = live.filter((o) => {
    const age = now - new Date(o.placedAt).getTime();
    return age > 30 * 864e5 && age <= 60 * 864e5;
  });

  const sum = (list: Order[]) => list.reduce((s, o) => s + o.total, 0);
  const revenue = sum(live);
  const revenue30 = sum(in30);
  const revenuePrev = sum(prev30);

  return {
    revenue,
    revenueDelta: revenuePrev > 0 ? ((revenue30 - revenuePrev) / revenuePrev) * 100 : 100,
    orders: live.length,
    ordersDelta: prev30.length > 0 ? ((in30.length - prev30.length) / prev30.length) * 100 : 100,
    customers: users.filter((u) => u.role === 'customer').length,
    aov: live.length ? revenue / live.length : 0,
    pending: orders.filter((o) => ['Pending', 'Confirmed', 'Processing'].includes(o.status)).length,
    lowStock: products.filter((p) => p.active && totalStock(p) > 0 && totalStock(p) <= 6).length,
    returns: orders.filter((o) => o.returnStatus === 'Return Requested').length,
    conversionProxy: 3.4,
  };
};

export const revenueSeries = (orders: Order[], days = 30) => {
  const buckets = new Map<string, { date: string; revenue: number; orders: number }>();
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 864e5);
    const key = d.toISOString().slice(0, 10);
    buckets.set(key, { date: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), revenue: 0, orders: 0 });
  }
  orders.filter(isRevenueOrder).forEach((o) => {
    const key = o.placedAt.slice(0, 10);
    const bucket = buckets.get(key);
    if (bucket) { bucket.revenue += o.total; bucket.orders += 1; }
  });
  return [...buckets.values()];
};

export const revenueByCategory = (orders: Order[], products: Product[]) => {
  const totals = new Map<string, number>();
  orders.filter(isRevenueOrder).forEach((o) => {
    o.items.forEach((item) => {
      const product = products.find((p) => p.id === item.productId);
      const name = CATEGORIES.find((c) => c.slug === product?.category)?.name ?? 'Other';
      totals.set(name, (totals.get(name) ?? 0) + item.unitPrice * item.quantity);
    });
  });
  return [...totals.entries()].map(([name, revenue]) => ({ name, revenue })).sort((a, b) => b.revenue - a.revenue);
};

export const ordersByStatus = (orders: Order[]) => {
  const statuses = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];
  return statuses.map((status) => ({ status, count: orders.filter((o) => o.status === status).length }));
};

export const topProducts = (orders: Order[], products: Product[], limit = 6) => {
  const totals = new Map<string, { units: number; revenue: number }>();
  orders.filter(isRevenueOrder).forEach((o) => {
    o.items.forEach((item) => {
      const current = totals.get(item.productId) ?? { units: 0, revenue: 0 };
      totals.set(item.productId, { units: current.units + item.quantity, revenue: current.revenue + item.unitPrice * item.quantity });
    });
  });
  return [...totals.entries()]
    .map(([productId, stats]) => ({ product: products.find((p) => p.id === productId), ...stats }))
    .filter((row): row is { product: Product; units: number; revenue: number } => !!row.product)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit);
};

export const customerStats = (orders: Order[], users: User[]) =>
  users.filter((u) => u.role === 'customer').map((user) => {
    const theirs = orders.filter((o) => o.userId === user.id && isRevenueOrder(o));
    const spend = theirs.reduce((s, o) => s + o.total, 0);
    return {
      user, orderCount: theirs.length, spend,
      lastOrder: theirs.length ? theirs.map((o) => o.placedAt).sort().reverse()[0] : null,
    };
  }).sort((a, b) => b.spend - a.spend);

export const lowStockProducts = (products: Product[]) =>
  products
    .filter((p) => p.active)
    .map((p) => ({ product: p, stock: totalStock(p) }))
    .filter((row) => row.stock <= 8)
    .sort((a, b) => a.stock - b.stock);

export const CHART_COLOURS = ['#23211F', '#A8916F', '#CFA396', '#6E7259', '#B3ACA1', '#D5C5AE', '#6B655C'];

/**
 * Recharts' Formatter signature widens `value` to `ValueType | undefined`.
 * This wrapper keeps our call sites readable while satisfying that contract.
 */
export const tooltipFormatter = (
  format: (value: number, name: string) => [string, string],
) => ((value: unknown, name: unknown) => format(Number(value ?? 0), String(name ?? ''))) as never;

export const axisFormatter = (format: (value: number) => string) =>
  ((value: unknown) => format(Number(value ?? 0))) as never;
