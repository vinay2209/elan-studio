import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Check, Minus, Plus, Search, XCircle } from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { img, inr } from '../../lib/format';
import { totalStock } from '../../lib/pricing';
import { DataTable, PageHeading, Panel, StatCard } from './ui';

type Filter = 'all' | 'low' | 'out';

const AdminInventory = () => {
  const { products, setStock, toast } = useStore();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [justSaved, setJustSaved] = useState<string | null>(null);

  const rows = useMemo(() => products
    .filter((p) => {
      const stock = totalStock(p);
      if (filter === 'low' && !(stock > 0 && stock <= 8)) return false;
      if (filter === 'out' && stock !== 0) return false;
      if (query && !p.name.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => totalStock(a) - totalStock(b)), [products, filter, query]);

  const outCount = products.filter((p) => totalStock(p) === 0).length;
  const lowCount = products.filter((p) => { const s = totalStock(p); return s > 0 && s <= 8; }).length;
  const stockValue = products.reduce((sum, p) => sum + totalStock(p) * p.price, 0);

  const adjust = (productId: string, size: string, current: number, delta: number, name: string) => {
    setStock(productId, size, Math.max(0, current + delta));
    setJustSaved(`${productId}-${size}`);
    setTimeout(() => setJustSaved(null), 1200);
    if (current + delta === 0) toast(`${name} — size ${size} is now out of stock.`, 'info');
  };

  return (
    <>
      <PageHeading title="Inventory" description="Track stock by size, update counts and watch low-stock alerts." />

      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <StatCard label="Stock on hand value" value={inr(stockValue)} hint="at current selling prices" />
        <StatCard label="Low stock" value={String(lowCount)} hint="8 units or fewer" />
        <StatCard label="Out of stock" value={String(outCount)} hint="needs restocking" />
      </div>

      <Panel className="mb-5">
        <div className="flex flex-wrap gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-300" />
            <label htmlFor="inv-search" className="sr-only">Search inventory</label>
            <input id="inv-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" className="field py-3 pl-10" />
          </div>
          <div className="flex gap-2">
            {(['all', 'low', 'out'] as const).map((key) => (
              <button key={key} type="button" onClick={() => setFilter(key)}
                className={`border px-4 py-3 text-[11px] uppercase tracking-widest transition-colors ${filter === key ? 'border-charcoal-900 bg-charcoal-900 text-ivory' : 'border-sand-200 bg-white text-charcoal-600 hover:border-charcoal-800'}`}>
                {key === 'all' ? 'All' : key === 'low' ? 'Low stock' : 'Out of stock'}
              </button>
            ))}
          </div>
        </div>
      </Panel>

      <Panel>
        <DataTable headers={['Product', 'Total', 'Stock by size', 'Status']} empty={rows.length === 0}>
          {rows.map((product) => {
            const stock = totalStock(product);
            return (
              <tr key={product.id}>
                <td className="py-4 pr-4">
                  <div className="flex items-center gap-3">
                    <img src={img(product.images[0], 70, 90)} alt="" className="w-9 object-cover" style={{ aspectRatio: '3/4' }} />
                    <span className="min-w-0">
                      <Link to={`/admin/products/${product.id}`} className="block max-w-[200px] truncate text-charcoal-900 underline-offset-4 hover:underline">{product.name}</Link>
                      <span className="block text-xs capitalize text-charcoal-400">{product.category.replace(/-/g, ' ')}</span>
                    </span>
                  </div>
                </td>
                <td className="py-4 pr-4 font-display text-lg text-charcoal-900">{stock}</td>
                <td className="py-4 pr-4">
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((s) => (
                      <div key={s.size} className={`flex items-center gap-1 border px-1.5 py-1 ${s.stock === 0 ? 'border-blush-200 bg-blush-100/40' : 'border-sand-200'}`}>
                        <span className="w-9 text-[11px] uppercase tracking-wider text-charcoal-500">{s.size}</span>
                        <button type="button" onClick={() => adjust(product.id, s.size, s.stock, -1, product.name)} aria-label={`Reduce ${product.name} size ${s.size}`} className="p-0.5 text-charcoal-400 hover:text-charcoal-900"><Minus size={11} /></button>
                        <label htmlFor={`stk-${product.id}-${s.size}`} className="sr-only">{product.name} size {s.size} stock</label>
                        <input id={`stk-${product.id}-${s.size}`} type="number" min={0} value={s.stock}
                          onChange={(e) => setStock(product.id, s.size, Number(e.target.value))}
                          className="no-spin w-10 border-0 bg-transparent p-0 text-center text-xs text-charcoal-900 focus:outline-none" />
                        <button type="button" onClick={() => adjust(product.id, s.size, s.stock, 1, product.name)} aria-label={`Increase ${product.name} size ${s.size}`} className="p-0.5 text-charcoal-400 hover:text-charcoal-900"><Plus size={11} /></button>
                        {justSaved === `${product.id}-${s.size}` && <Check size={11} className="text-olive-500" />}
                      </div>
                    ))}
                  </div>
                </td>
                <td className="py-4">
                  {stock === 0 ? (
                    <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-blush-500"><XCircle size={12} /> Out of stock</span>
                  ) : stock <= 8 ? (
                    <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-charcoal-700"><AlertTriangle size={12} /> Low</span>
                  ) : (
                    <span className="text-[11px] uppercase tracking-widest text-olive-500">Healthy</span>
                  )}
                </td>
              </tr>
            );
          })}
        </DataTable>
      </Panel>
    </>
  );
};

export default AdminInventory;
