import { useMemo, useState } from 'react';
import type { CategorySlug, Filters, Product, SortKey } from '../lib/types';
import { totalStock } from '../lib/pricing';

export const DEFAULT_FILTERS: Filters = {
  categories: [], sizes: [], colours: [], priceMin: 0, priceMax: 100000,
  inStockOnly: false, onSaleOnly: false, search: '', sort: 'newest',
};

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'popularity', label: 'Most popular' },
  { value: 'best-selling', label: 'Best selling' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
];

export const applyFilters = (products: Product[], filters: Filters): Product[] => {
  const q = filters.search.trim().toLowerCase();
  const filtered = products.filter((p) => {
    if (!p.active) return false;
    if (filters.categories.length && !filters.categories.includes(p.category)) return false;
    if (p.price < filters.priceMin || p.price > filters.priceMax) return false;
    if (filters.sizes.length && !p.sizes.some((s) => filters.sizes.includes(s.size) && s.stock > 0)) return false;
    if (filters.colours.length && !p.colours.some((c) => filters.colours.includes(c.name))) return false;
    if (filters.inStockOnly && totalStock(p) === 0) return false;
    if (filters.onSaleOnly && !(p.compareAtPrice && p.compareAtPrice > p.price)) return false;
    if (q) {
      const haystack = `${p.name} ${p.description} ${p.category} ${p.collection} ${p.fabric} ${p.colours.map((c) => c.name).join(' ')}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  switch (filters.sort) {
    case 'price-asc': sorted.sort((a, b) => a.price - b.price); break;
    case 'price-desc': sorted.sort((a, b) => b.price - a.price); break;
    case 'popularity': sorted.sort((a, b) => b.rating * b.reviewCount - a.rating * a.reviewCount); break;
    case 'best-selling': sorted.sort((a, b) => b.unitsSold - a.unitsSold); break;
    default: sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
  return sorted;
};

export const useCatalogQuery = (products: Product[], initial: Partial<Filters> = {}) => {
  const [filters, setFilters] = useState<Filters>({ ...DEFAULT_FILTERS, ...initial });
  const update = (patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch }));
  const reset = () => setFilters({ ...DEFAULT_FILTERS, sort: filters.sort });
  const results = useMemo(() => applyFilters(products, filters), [products, filters]);
  const availableColours = useMemo(() => {
    const set = new Set<string>();
    products.filter((p) => p.active).forEach((p) => p.colours.forEach((c) => set.add(c.name)));
    return [...set].sort();
  }, [products]);
  return { filters, setFilters, update, reset, results, availableColours };
};

export const categoryFromParam = (value: string | undefined): CategorySlug | null => {
  const valid: CategorySlug[] = ['dresses', 'tops', 'co-ord-sets', 'western-wear', 'ethnic-wear', 'bottoms', 'accessories'];
  return valid.includes(value as CategorySlug) ? (value as CategorySlug) : null;
};
