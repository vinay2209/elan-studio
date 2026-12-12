import { X, SlidersHorizontal } from 'lucide-react';
import type { CategorySlug, Filters } from '../../lib/types';
import { CATEGORIES, COLOUR_SWATCHES, ALL_SIZES } from '../../data/catalog';
import { inr } from '../../lib/format';

export const PRICE_BANDS = [
  { label: 'Under ₹2,500', min: 0, max: 2500 },
  { label: '₹2,500 – ₹5,000', min: 2500, max: 5000 },
  { label: '₹5,000 – ₹10,000', min: 5000, max: 10000 },
  { label: '₹10,000 and above', min: 10000, max: 100000 },
];

interface Props {
  filters: Filters;
  update: (patch: Partial<Filters>) => void;
  reset: () => void;
  availableColours: string[];
  resultCount: number;
}

const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="border-b border-sand-200 py-6">
    <h3 className="eyebrow mb-4">{title}</h3>
    {children}
  </div>
);

export const FilterPanel = ({ filters, update, reset, availableColours, resultCount }: Props) => {
  const toggleIn = <T,>(list: T[], value: T): T[] =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const activeCount =
    filters.categories.length + filters.sizes.length + filters.colours.length +
    (filters.inStockOnly ? 1 : 0) + (filters.onSaleOnly ? 1 : 0) +
    (filters.priceMin > 0 || filters.priceMax < 100000 ? 1 : 0);

  return (
    <div>
      <div className="flex items-center justify-between border-b border-sand-200 pb-4">
        <p className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-charcoal-800">
          <SlidersHorizontal size={14} strokeWidth={1.4} /> Filters {activeCount > 0 && <span className="text-charcoal-400">({activeCount})</span>}
        </p>
        {activeCount > 0 && (
          <button type="button" onClick={reset} className="text-[11px] uppercase tracking-widest text-charcoal-400 underline underline-offset-4 hover:text-charcoal-900">Clear all</button>
        )}
      </div>

      <Group title="Category">
        <ul className="space-y-2.5">
          {CATEGORIES.map((c) => (
            <li key={c.slug}>
              <label className="flex cursor-pointer items-center gap-3 text-sm text-charcoal-600 hover:text-charcoal-900">
                <input type="checkbox" checked={filters.categories.includes(c.slug)}
                  onChange={() => update({ categories: toggleIn<CategorySlug>(filters.categories, c.slug) })}
                  className="h-4 w-4 shrink-0 accent-charcoal-800" />
                {c.name}
              </label>
            </li>
          ))}
        </ul>
      </Group>

      <Group title="Price">
        <ul className="space-y-2.5">
          {PRICE_BANDS.map((band) => {
            const checked = filters.priceMin === band.min && filters.priceMax === band.max;
            return (
              <li key={band.label}>
                <label className="flex cursor-pointer items-center gap-3 text-sm text-charcoal-600 hover:text-charcoal-900">
                  <input type="radio" name="price-band" checked={checked}
                    onChange={() => update({ priceMin: band.min, priceMax: band.max })}
                    className="h-4 w-4 shrink-0 accent-charcoal-800" />
                  {band.label}
                </label>
              </li>
            );
          })}
        </ul>
        <div className="mt-4">
          <label htmlFor="price-range" className="mb-2 block text-xs text-charcoal-500">
            Max price: <span className="text-charcoal-800">{inr(filters.priceMax)}</span>
          </label>
          <input id="price-range" type="range" min={1000} max={35000} step={500} value={Math.min(filters.priceMax, 35000)}
            onChange={(e) => update({ priceMin: 0, priceMax: Number(e.target.value) })}
            className="w-full accent-charcoal-800" />
        </div>
      </Group>

      <Group title="Size">
        <div className="flex flex-wrap gap-2">
          {[...ALL_SIZES, 'One Size'].map((size) => {
            const active = filters.sizes.includes(size);
            return (
              <button key={size} type="button" aria-pressed={active}
                onClick={() => update({ sizes: toggleIn(filters.sizes, size) })}
                className={`min-w-10 border px-3 py-2 text-[11px] uppercase tracking-wider transition-colors ${active ? 'border-charcoal-900 bg-charcoal-900 text-ivory' : 'border-sand-200 text-charcoal-600 hover:border-charcoal-800'}`}>
                {size}
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Colour">
        <div className="grid grid-cols-2 gap-2.5">
          {availableColours.map((colour) => {
            const active = filters.colours.includes(colour);
            return (
              <button key={colour} type="button" aria-pressed={active}
                onClick={() => update({ colours: toggleIn(filters.colours, colour) })}
                className={`flex items-center gap-2 border px-2.5 py-2 text-left text-xs transition-colors ${active ? 'border-charcoal-900 text-charcoal-900' : 'border-transparent text-charcoal-600 hover:border-sand-200'}`}>
                <span className="h-4 w-4 shrink-0 rounded-full border border-sand-300" style={{ backgroundColor: COLOUR_SWATCHES[colour] ?? '#ddd' }} />
                <span className="truncate">{colour}</span>
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Availability">
        <div className="space-y-2.5">
          <label className="flex cursor-pointer items-center gap-3 text-sm text-charcoal-600 hover:text-charcoal-900">
            <input type="checkbox" checked={filters.inStockOnly} onChange={(e) => update({ inStockOnly: e.target.checked })} className="h-4 w-4 accent-charcoal-800" />
            In stock only
          </label>
          <label className="flex cursor-pointer items-center gap-3 text-sm text-charcoal-600 hover:text-charcoal-900">
            <input type="checkbox" checked={filters.onSaleOnly} onChange={(e) => update({ onSaleOnly: e.target.checked })} className="h-4 w-4 accent-charcoal-800" />
            On sale
          </label>
        </div>
      </Group>

      <p className="pt-5 text-xs text-charcoal-400">{resultCount} {resultCount === 1 ? 'piece' : 'pieces'} match</p>
    </div>
  );
};

export const ActiveFilterChips = ({ filters, update, reset }: Pick<Props, 'filters' | 'update' | 'reset'>) => {
  const chips: { label: string; clear: () => void }[] = [
    ...filters.categories.map((c) => ({ label: CATEGORIES.find((x) => x.slug === c)?.name ?? c, clear: () => update({ categories: filters.categories.filter((x) => x !== c) }) })),
    ...filters.sizes.map((s) => ({ label: `Size ${s}`, clear: () => update({ sizes: filters.sizes.filter((x) => x !== s) }) })),
    ...filters.colours.map((c) => ({ label: c, clear: () => update({ colours: filters.colours.filter((x) => x !== c) }) })),
  ];
  if (filters.inStockOnly) chips.push({ label: 'In stock', clear: () => update({ inStockOnly: false }) });
  if (filters.onSaleOnly) chips.push({ label: 'On sale', clear: () => update({ onSaleOnly: false }) });
  if (filters.priceMin > 0 || filters.priceMax < 100000) chips.push({ label: `${inr(filters.priceMin)} – ${inr(filters.priceMax)}`, clear: () => update({ priceMin: 0, priceMax: 100000 }) });
  if (!chips.length) return null;

  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button key={chip.label} type="button" onClick={chip.clear} className="chip gap-2 transition-colors hover:border-charcoal-800">
          {chip.label}<X size={12} />
        </button>
      ))}
      <button type="button" onClick={reset} className="text-[11px] uppercase tracking-widest text-charcoal-400 underline underline-offset-4 hover:text-charcoal-900">Clear all</button>
    </div>
  );
};
