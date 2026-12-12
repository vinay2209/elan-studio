import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, PackageSearch } from 'lucide-react';
import { useStore } from '../store/StoreContext';
import { CATEGORIES } from '../data/catalog';
import { ProductCard } from '../components/shop/ProductCard';
import { ActiveFilterChips, FilterPanel } from '../components/shop/Filters';
import { Breadcrumbs, EmptyState, ProductCardSkeleton } from '../components/ui/Primitives';
import { SORT_OPTIONS, categoryFromParam, useCatalogQuery } from '../hooks/useCatalogQuery';
import { useSeo } from '../hooks/useSeo';
import { useLockBody } from '../hooks/useMediaQuery';
import { img } from '../lib/format';
import type { SortKey } from '../lib/types';

const PAGE_SIZE = 12;

const Shop = () => {
  const { products } = useStore();
  const { category } = useParams();
  const [params, setParams] = useSearchParams();
  const activeCategory = categoryFromParam(category);
  const categoryMeta = CATEGORIES.find((c) => c.slug === activeCategory);

  const { filters, update, reset, results, availableColours } = useCatalogQuery(products, {
    categories: activeCategory ? [activeCategory] : [],
    sort: (params.get('sort') as SortKey) ?? 'newest',
    onSaleOnly: params.get('filter') === 'sale',
    search: params.get('q') ?? '',
  });

  const [visible, setVisible] = useState(PAGE_SIZE);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  useLockBody(drawerOpen);

  useSeo({
    title: categoryMeta ? `${categoryMeta.name} — Shop Women's ${categoryMeta.name}` : 'Shop All — Premium Womenswear',
    description: categoryMeta ? `${categoryMeta.tagline}. Shop ${categoryMeta.name.toLowerCase()} at ÉLAN STUDIO with free shipping above ₹2,499 across India.`
      : 'Browse the complete ÉLAN STUDIO catalogue — dresses, tops, co-ord sets, ethnic wear, bottoms and accessories.',
    image: categoryMeta?.image,
  });

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 260);
    return () => clearTimeout(t);
  }, [category]);

  useEffect(() => { setVisible(PAGE_SIZE); }, [filters]);

  useEffect(() => {
    if (!activeCategory) return;
    update({ categories: [activeCategory] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategory]);

  const onSortChange = (sort: SortKey) => {
    update({ sort });
    const next = new URLSearchParams(params);
    next.set('sort', sort);
    setParams(next, { replace: true });
  };

  const shown = results.slice(0, visible);

  return (
    <>
      {categoryMeta ? (
        <section className="relative">
          <div className="relative h-[34vh] min-h-[260px] w-full overflow-hidden sm:h-[42vh]">
            <img src={img(categoryMeta.image, 1800, 900, 80)} alt="" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
            <div className="absolute inset-0 bg-charcoal-900/35" />
            <div className="relative flex h-full items-end">
              <div className="container-wide pb-10">
                <h1 className="font-display text-4xl font-light text-ivory sm:text-5xl lg:text-6xl">{categoryMeta.name}</h1>
                <p className="mt-3 max-w-md text-sm text-ivory/80">{categoryMeta.tagline}</p>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="border-b border-sand-200 bg-ivory-200">
          <div className="container-wide py-14 text-center sm:py-20">
            <p className="eyebrow mb-4">The full catalogue</p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl">Shop All</h1>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-charcoal-500">
              {products.filter((p) => p.active).length} pieces across seven edits — filter by size, colour, price and availability.
            </p>
          </div>
        </section>
      )}

      <div className="container-wide py-6">
        <Breadcrumbs trail={[{ label: 'Home', to: '/' }, { label: 'Shop', to: '/shop' }, ...(categoryMeta ? [{ label: categoryMeta.name }] : [])]} />
      </div>

      <div className="container-wide flex flex-wrap items-center justify-between gap-3 border-y border-sand-200 py-4">
        <button type="button" onClick={() => setDrawerOpen(true)}
          className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-charcoal-700 lg:hidden">
          <SlidersHorizontal size={14} strokeWidth={1.4} /> Filter &amp; Sort
        </button>
        <p className="hidden text-[11px] uppercase tracking-widest text-charcoal-400 lg:block">{results.length} pieces</p>
        <div className="ml-auto flex items-center gap-3">
          <label htmlFor="sort" className="hidden text-[11px] uppercase tracking-widest text-charcoal-400 sm:block">Sort</label>
          <select id="sort" value={filters.sort} onChange={(e) => onSortChange(e.target.value as SortKey)}
            className="border border-sand-200 bg-white px-3 py-2 text-[11px] uppercase tracking-widest text-charcoal-700 focus:border-charcoal-700 focus:outline-none">
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>

      <div className="container-wide grid gap-10 py-10 lg:grid-cols-[250px_1fr] lg:gap-14">
        <aside className="hidden lg:block">
          <div className="sticky top-28">
            <FilterPanel filters={filters} update={update} reset={reset} availableColours={availableColours} resultCount={results.length} />
          </div>
        </aside>

        <div>
          <ActiveFilterChips filters={filters} update={update} reset={reset} />

          {loading ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 lg:gap-x-6 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : shown.length === 0 ? (
            <EmptyState icon={<PackageSearch size={26} strokeWidth={1.2} />} title="No pieces match those filters"
              description="Try removing a filter or two — or browse the full catalogue."
              action={<button type="button" onClick={reset} className="btn-primary">Clear all filters</button>} />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 lg:gap-x-6 xl:grid-cols-4">
                {shown.map((product, i) => <ProductCard key={product.id} product={product} priority={i < 4} />)}
              </div>
              {visible < results.length && (
                <div className="mt-14 flex flex-col items-center gap-4">
                  <p className="text-xs text-charcoal-400">Showing {shown.length} of {results.length} pieces</p>
                  <div className="h-px w-48 bg-sand-200"><div className="h-px bg-charcoal-800" style={{ width: `${(shown.length / results.length) * 100}%` }} /></div>
                  <button type="button" onClick={() => setVisible((v) => v + PAGE_SIZE)} className="btn-outline">Load more</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {!categoryMeta && (
        <section className="container-wide pb-20">
          <p className="eyebrow mb-5">Browse by category</p>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <Link key={c.slug} to={`/shop/${c.slug}`} className="chip transition-colors hover:border-charcoal-800 hover:text-charcoal-900">{c.name}</Link>
            ))}
          </div>
        </section>
      )}

      {drawerOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-charcoal-900/40 animate-fade-in" onClick={() => setDrawerOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col bg-ivory animate-slide-in-right">
            <div className="flex items-center justify-between border-b border-sand-200 px-5 py-4">
              <p className="text-[11px] uppercase tracking-widest">Filter &amp; Sort</p>
              <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close filters"><X size={20} strokeWidth={1.3} /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 pb-6">
              <div className="border-b border-sand-200 py-5">
                <p className="eyebrow mb-3">Sort by</p>
                <select value={filters.sort} onChange={(e) => onSortChange(e.target.value as SortKey)} className="field">
                  {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <FilterPanel filters={filters} update={update} reset={reset} availableColours={availableColours} resultCount={results.length} />
            </div>
            <div className="border-t border-sand-200 p-4">
              <button type="button" onClick={() => setDrawerOpen(false)} className="btn-primary w-full">Show {results.length} pieces</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Shop;
