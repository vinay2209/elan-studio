import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useStore } from '../store/StoreContext';
import { ProductCard } from '../components/shop/ProductCard';
import { EmptyState, SectionHeading } from '../components/ui/Primitives';
import { SORT_OPTIONS, useCatalogQuery } from '../hooks/useCatalogQuery';
import { useSeo } from '../hooks/useSeo';
import type { SortKey } from '../lib/types';

const SearchResults = () => {
  const { products } = useStore();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const { filters, update, results } = useCatalogQuery(products, { search: query, sort: 'popularity' });
  const [input, setInput] = useState(query);

  useSeo({ title: `Search: ${query || 'All pieces'}`, description: `Search results for “${query}” at ÉLAN STUDIO.`, noIndex: true });
  useEffect(() => { update({ search: query }); setInput(query); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [query]);

  return (
    <div className="container-wide py-14 lg:py-20">
      <SectionHeading eyebrow="Search" title={query ? `Results for “${query}”` : 'Search the catalogue'}
        description={query ? `${results.length} ${results.length === 1 ? 'piece' : 'pieces'} found.` : 'Find a piece by name, fabric, colour or collection.'} />

      <form onSubmit={(e) => { e.preventDefault(); setParams({ q: input.trim() }); }} className="mx-auto mb-12 flex max-w-xl gap-2">
        <input value={input} onChange={(e) => setInput(e.target.value)} type="search" aria-label="Search products"
          placeholder="Try “linen”, “saree”, “blazer”" className="field" />
        <button type="submit" className="btn-primary shrink-0"><Search size={14} /> Search</button>
      </form>

      {results.length > 0 && (
        <div className="mb-8 flex items-center justify-end gap-3">
          <label htmlFor="search-sort" className="text-[11px] uppercase tracking-widest text-charcoal-400">Sort</label>
          <select id="search-sort" value={filters.sort} onChange={(e) => update({ sort: e.target.value as SortKey })}
            className="border border-sand-200 bg-white px-3 py-2 text-[11px] uppercase tracking-widest text-charcoal-700 focus:border-charcoal-700 focus:outline-none">
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      )}

      {results.length === 0 ? (
        <EmptyState icon={<Search size={26} strokeWidth={1.2} />} title="Nothing found"
          description={query ? `We could not find anything matching “${query}”. Try a broader term, or browse the full catalogue.` : 'Enter a search term above to begin.'}
          action={<Link to="/shop" className="btn-primary">Browse all pieces</Link>} />
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {results.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 4} />)}
        </div>
      )}
    </div>
  );
};

export default SearchResults;
