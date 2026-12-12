import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Eye, EyeOff, Image as ImageIcon, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { ALL_SIZES, CATEGORIES, COLOUR_SWATCHES } from '../../data/catalog';
import { IMG } from '../../data/images';
import { img, inr, slugify } from '../../lib/format';
import { totalStock } from '../../lib/pricing';
import { uid } from '../../lib/storage';
import { DataTable, PageHeading, Panel } from './ui';
import type { CategorySlug, Product } from '../../lib/types';

const IMAGE_LIBRARY = Object.entries(IMG).map(([key, url]) => ({ key, url }));

const blankProduct = (): Product => ({
  id: uid('p'), slug: '', name: '', category: 'dresses', collection: 'Atelier Essentials',
  price: 2990, compareAtPrice: undefined, description: '', details: [], fabric: '', care: [],
  colours: [{ name: 'Ivory', hex: COLOUR_SWATCHES.Ivory }],
  sizes: ALL_SIZES.map((size) => ({ size, stock: 5 })),
  images: [IMG.whiteDressStairs], featured: false, newArrival: true, bestSeller: false,
  trending: false, active: true, rating: 4.5, reviewCount: 0, unitsSold: 0,
  createdAt: new Date().toISOString(),
});

const ProductForm = ({ product, onDone }: { product: Product; onDone: () => void }) => {
  const { upsertProduct, toast } = useStore();
  const [draft, setDraft] = useState<Product>(product);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = <K extends keyof Product>(key: K, value: Product[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!draft.name.trim()) next.name = 'Product name is required.';
    if (draft.price <= 0) next.price = 'Enter a price above zero.';
    if (draft.compareAtPrice && draft.compareAtPrice <= draft.price) next.compareAtPrice = 'Compare-at price must be higher than the selling price.';
    if (!draft.description.trim()) next.description = 'Add a description — it appears on the product page.';
    if (!draft.images.length) next.images = 'Select at least one image.';
    setErrors(next);
    if (Object.keys(next).length) return;

    upsertProduct({ ...draft, slug: draft.slug || slugify(draft.name) });
    toast(`${draft.name} saved.`, 'success');
    onDone();
  };

  const toggleImage = (url: string) =>
    set('images', draft.images.includes(url) ? draft.images.filter((i) => i !== url) : [...draft.images, url]);

  const toggleColour = (name: string) =>
    set('colours', draft.colours.some((c) => c.name === name)
      ? draft.colours.filter((c) => c.name !== name)
      : [...draft.colours, { name, hex: COLOUR_SWATCHES[name] }]);

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <Panel title="Basics">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="p-name" className="field-label">Product name</label>
            <input id="p-name" value={draft.name} onChange={(e) => set('name', e.target.value)} className="field" />
            {errors.name && <p className="mt-1.5 text-xs text-blush-500">{errors.name}</p>}
          </div>
          <div>
            <label htmlFor="p-category" className="field-label">Category</label>
            <select id="p-category" value={draft.category} onChange={(e) => set('category', e.target.value as CategorySlug)} className="field">
              {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="p-collection" className="field-label">Collection</label>
            <input id="p-collection" value={draft.collection} onChange={(e) => set('collection', e.target.value)} className="field" />
          </div>
          <div>
            <label htmlFor="p-price" className="field-label">Selling price (₹)</label>
            <input id="p-price" type="number" min={0} value={draft.price} onChange={(e) => set('price', Number(e.target.value))} className="field no-spin" />
            {errors.price && <p className="mt-1.5 text-xs text-blush-500">{errors.price}</p>}
          </div>
          <div>
            <label htmlFor="p-compare" className="field-label">Compare-at price (₹) <span className="text-charcoal-300">optional</span></label>
            <input id="p-compare" type="number" min={0} value={draft.compareAtPrice ?? ''} onChange={(e) => set('compareAtPrice', e.target.value ? Number(e.target.value) : undefined)} className="field no-spin" />
            {errors.compareAtPrice && <p className="mt-1.5 text-xs text-blush-500">{errors.compareAtPrice}</p>}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="p-description" className="field-label">Description</label>
            <textarea id="p-description" rows={4} value={draft.description} onChange={(e) => set('description', e.target.value)} className="field resize-y" />
            {errors.description && <p className="mt-1.5 text-xs text-blush-500">{errors.description}</p>}
          </div>
          <div>
            <label htmlFor="p-fabric" className="field-label">Fabric &amp; composition</label>
            <input id="p-fabric" value={draft.fabric} onChange={(e) => set('fabric', e.target.value)} className="field" />
          </div>
          <div>
            <label htmlFor="p-care" className="field-label">Care instructions <span className="text-charcoal-300">one per line</span></label>
            <textarea id="p-care" rows={2} value={draft.care.join('\n')} onChange={(e) => set('care', e.target.value.split('\n').filter(Boolean))} className="field resize-y" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="p-details" className="field-label">Product details <span className="text-charcoal-300">one per line</span></label>
            <textarea id="p-details" rows={3} value={draft.details.join('\n')} onChange={(e) => set('details', e.target.value.split('\n').filter(Boolean))} className="field resize-y" />
          </div>
        </div>
      </Panel>

      <Panel title="Images">
        <div className="mb-4 flex flex-wrap gap-3">
          {draft.images.map((url, i) => (
            <div key={url + i} className="relative">
              <img src={img(url, 110, 145)} alt="" className="w-20 object-cover" style={{ aspectRatio: '3/4' }} />
              <span className="absolute left-0 top-0 bg-charcoal-900 px-1.5 py-0.5 text-[9px] text-ivory">{i === 0 ? 'Main' : i + 1}</span>
              <button type="button" onClick={() => toggleImage(url)} aria-label="Remove image"
                className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-charcoal-500 shadow-soft hover:text-blush-500">×</button>
            </div>
          ))}
          {draft.images.length === 0 && (
            <div className="flex h-24 w-20 items-center justify-center border border-dashed border-sand-300 text-charcoal-300"><ImageIcon size={18} /></div>
          )}
        </div>
        {errors.images && <p className="mb-3 text-xs text-blush-500">{errors.images}</p>}
        <p className="field-label">Studio image library — click to add or remove</p>
        <div className="grid max-h-64 grid-cols-5 gap-2 overflow-y-auto border border-sand-100 p-2 sm:grid-cols-8 lg:grid-cols-10">
          {IMAGE_LIBRARY.map(({ key, url }) => (
            <button key={key} type="button" onClick={() => toggleImage(url)} title={key}
              className={`relative overflow-hidden border-2 transition-colors ${draft.images.includes(url) ? 'border-charcoal-900' : 'border-transparent hover:border-sand-300'}`}>
              <img src={img(url, 90, 120)} alt={key} loading="lazy" className="w-full object-cover" style={{ aspectRatio: '3/4' }} />
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-charcoal-400">
          Connect Supabase Storage to upload your own photography — the library above ships with the demo.
        </p>
      </Panel>

      <Panel title="Variants &amp; inventory">
        <p className="field-label">Colours</p>
        <div className="mb-6 flex flex-wrap gap-2">
          {Object.keys(COLOUR_SWATCHES).map((name) => {
            const active = draft.colours.some((c) => c.name === name);
            return (
              <button key={name} type="button" onClick={() => toggleColour(name)}
                className={`flex items-center gap-2 border px-3 py-2 text-xs transition-colors ${active ? 'border-charcoal-900 text-charcoal-900' : 'border-sand-200 text-charcoal-500 hover:border-charcoal-400'}`}>
                <span className="h-3.5 w-3.5 rounded-full border border-sand-300" style={{ backgroundColor: COLOUR_SWATCHES[name] }} />{name}
              </button>
            );
          })}
        </div>

        <p className="field-label">Sizes &amp; stock</p>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {draft.sizes.map((s, i) => (
            <div key={s.size}>
              <label htmlFor={`size-${s.size}`} className="mb-1.5 block text-xs text-charcoal-500">{s.size}</label>
              <input id={`size-${s.size}`} type="number" min={0} value={s.stock}
                onChange={(e) => set('sizes', draft.sizes.map((row, idx) => idx === i ? { ...row, stock: Math.max(0, Number(e.target.value)) } : row))}
                className="field no-spin py-2.5" />
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => set('sizes', ALL_SIZES.map((size) => ({ size, stock: draft.sizes.find((s) => s.size === size)?.stock ?? 0 })))} className="btn-ghost btn-sm">Use apparel sizes</button>
          <button type="button" onClick={() => set('sizes', [{ size: 'One Size', stock: draft.sizes[0]?.stock ?? 10 }])} className="btn-ghost btn-sm">Use one size</button>
        </div>
      </Panel>

      <Panel title="Visibility">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {([
            ['active', 'Available for sale'], ['featured', 'Featured on homepage'], ['newArrival', 'Mark as new arrival'],
            ['bestSeller', 'Mark as best seller'], ['trending', 'Mark as trending'],
          ] as const).map(([key, label]) => (
            <label key={key} className="flex cursor-pointer items-center gap-3 border border-sand-200 px-4 py-3 text-sm text-charcoal-600">
              <input type="checkbox" checked={draft[key]} onChange={(e) => set(key, e.target.checked)} className="h-4 w-4 accent-charcoal-800" />
              {label}
            </label>
          ))}
        </div>
      </Panel>

      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn-primary">Save product</button>
        <button type="button" onClick={onDone} className="btn-ghost px-6 py-4">Cancel</button>
      </div>
    </form>
  );
};

const AdminProducts = () => {
  const { products, deleteProduct, upsertProduct, toast } = useStore();
  const { productId } = useParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | CategorySlug>('all');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const editing = useMemo(() => {
    if (!productId) return null;
    if (productId === 'new') return blankProduct();
    return products.find((p) => p.id === productId) ?? null;
  }, [productId, products]);

  const filtered = useMemo(() => products.filter((p) => {
    if (category !== 'all' && p.category !== category) return false;
    if (query && !`${p.name} ${p.collection} ${p.category}`.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  }), [products, category, query]);

  if (productId && editing) {
    return (
      <>
        <PageHeading title={productId === 'new' ? 'Add product' : 'Edit product'}
          description={productId === 'new' ? 'Create a new piece for the catalogue.' : editing.name}
          action={<Link to="/admin/products" className="btn-ghost btn-sm">← Back to products</Link>} />
        <ProductForm product={editing} onDone={() => navigate('/admin/products')} />
      </>
    );
  }

  return (
    <>
      <PageHeading title="Products" description={`${products.length} pieces in the catalogue`}
        action={<Link to="/admin/products/new" className="btn-primary btn-sm"><Plus size={13} /> Add product</Link>} />

      <Panel className="mb-5">
        <div className="flex flex-wrap gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-300" />
            <label htmlFor="p-search" className="sr-only">Search products</label>
            <input id="p-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or collection" className="field py-3 pl-10" />
          </div>
          <select value={category} onChange={(e) => setCategory(e.target.value as 'all' | CategorySlug)} className="field w-auto py-3">
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </div>
      </Panel>

      <Panel>
        <DataTable headers={['Product', 'Category', 'Price', 'Stock', 'Flags', 'Status', '']} empty={filtered.length === 0}>
          {filtered.map((product) => {
            const stock = totalStock(product);
            return (
              <tr key={product.id}>
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-3">
                    <img src={img(product.images[0], 70, 90)} alt="" className="w-9 object-cover" style={{ aspectRatio: '3/4' }} />
                    <span className="min-w-0">
                      <span className="block max-w-[220px] truncate text-charcoal-900">{product.name}</span>
                      <span className="block text-xs text-charcoal-400">{product.collection}</span>
                    </span>
                  </div>
                </td>
                <td className="py-3 pr-4 capitalize text-charcoal-600">{product.category.replace(/-/g, ' ')}</td>
                <td className="py-3 pr-4">
                  {inr(product.price)}
                  {product.compareAtPrice && <span className="ml-1.5 text-xs text-charcoal-300 line-through">{inr(product.compareAtPrice)}</span>}
                </td>
                <td className={`py-3 pr-4 ${stock === 0 ? 'text-blush-500' : stock <= 6 ? 'text-charcoal-800' : 'text-charcoal-500'}`}>{stock}</td>
                <td className="py-3 pr-4">
                  <div className="flex gap-1">
                    {product.featured && <Star size={13} className="fill-sand-400 text-sand-400" aria-label="Featured" />}
                    {product.newArrival && <span className="text-[10px] uppercase tracking-wider text-charcoal-400">New</span>}
                    {product.bestSeller && <span className="text-[10px] uppercase tracking-wider text-charcoal-400">Best</span>}
                  </div>
                </td>
                <td className="py-3 pr-4">
                  <button type="button" onClick={() => { upsertProduct({ ...product, active: !product.active }); toast(`${product.name} ${product.active ? 'hidden from' : 'published to'} the store.`, 'info'); }}
                    className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[10px] uppercase tracking-widest ${product.active ? 'border-olive-500/30 bg-olive-500/10 text-olive-600' : 'border-sand-200 text-charcoal-400'}`}>
                    {product.active ? <Eye size={11} /> : <EyeOff size={11} />}{product.active ? 'Live' : 'Hidden'}
                  </button>
                </td>
                <td className="py-3">
                  <div className="flex items-center gap-2">
                    <Link to={`/admin/products/${product.id}`} aria-label={`Edit ${product.name}`} className="p-1.5 text-charcoal-500 hover:text-charcoal-900"><Pencil size={15} strokeWidth={1.5} /></Link>
                    {confirmDelete === product.id ? (
                      <span className="flex items-center gap-1.5">
                        <button type="button" onClick={() => { deleteProduct(product.id); toast(`${product.name} deleted.`, 'info'); setConfirmDelete(null); }}
                          className="bg-blush-400 px-2 py-1 text-[10px] uppercase tracking-widest text-white">Confirm</button>
                        <button type="button" onClick={() => setConfirmDelete(null)} className="text-[10px] uppercase tracking-widest text-charcoal-400">Cancel</button>
                      </span>
                    ) : (
                      <button type="button" onClick={() => setConfirmDelete(product.id)} aria-label={`Delete ${product.name}`} className="p-1.5 text-charcoal-400 hover:text-blush-500"><Trash2 size={15} strokeWidth={1.5} /></button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </DataTable>
      </Panel>
    </>
  );
};

export default AdminProducts;
