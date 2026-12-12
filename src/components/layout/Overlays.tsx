import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Info, MessageCircle, Minus, Plus, Search, ShoppingBag, Trash2, X, AlertCircle, ArrowUp } from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { useLockBody } from '../../hooks/useMediaQuery';
import { img, inr } from '../../lib/format';
import { priceLines, computeTotals, FREE_SHIPPING_THRESHOLD } from '../../lib/pricing';
import { storage } from '../../lib/storage';
import { EmptyState } from '../ui/Primitives';

/* ------------------------------ toasts ------------------------------ */
export const Toaster = () => {
  const { toasts, dismissToast } = useStore();
  const icons = { success: Check, error: AlertCircle, info: Info };
  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-[70] flex w-[min(92vw,420px)] -translate-x-1/2 flex-col gap-2 sm:left-auto sm:right-6 sm:translate-x-0" role="region" aria-live="polite" aria-label="Notifications">
      {toasts.map((t) => {
        const Icon = icons[t.tone];
        return (
          <div key={t.id} className="pointer-events-auto flex items-center gap-3 border border-sand-200 bg-white px-4 py-3.5 shadow-lift animate-fade-up">
            <Icon size={16} strokeWidth={1.6} className={t.tone === 'error' ? 'text-blush-500' : t.tone === 'info' ? 'text-charcoal-400' : 'text-olive-500'} />
            <p className="flex-1 text-sm text-charcoal-700">{t.message}</p>
            {t.action && <Link to={t.action.to} className="text-[11px] uppercase tracking-widest text-charcoal-900 underline underline-offset-4">{t.action.label}</Link>}
            <button type="button" onClick={() => dismissToast(t.id)} aria-label="Dismiss" className="text-charcoal-300 hover:text-charcoal-700"><X size={15} /></button>
          </div>
        );
      })}
    </div>
  );
};

/* ------------------------------ search ------------------------------ */
export const SearchOverlay = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const { products } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  useLockBody(open);

  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 60); else setQuery(''); }, [open]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return products.filter((p) => p.active && (
      p.name.toLowerCase().includes(q) || p.category.includes(q) ||
      p.collection.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) ||
      p.colours.some((c) => c.name.toLowerCase().includes(q))
    )).slice(0, 6);
  }, [query, products]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60]">
      <div className="absolute inset-0 bg-charcoal-900/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="relative mx-auto mt-0 w-full max-w-3xl bg-ivory p-6 shadow-lift animate-slide-down sm:mt-24 sm:p-8">
        <form onSubmit={(e) => { e.preventDefault(); if (query.trim()) { navigate(`/search?q=${encodeURIComponent(query.trim())}`); onClose(); } }}>
          <div className="flex items-center gap-4 border-b border-charcoal-300 pb-4">
            <Search size={20} strokeWidth={1.3} className="text-charcoal-400" />
            <input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} type="search"
              placeholder="Search for dresses, co-ords, silk…" aria-label="Search products"
              className="w-full bg-transparent text-lg text-charcoal-900 placeholder:text-charcoal-300 focus:outline-none" />
            <button type="button" onClick={onClose} aria-label="Close search" className="text-charcoal-400 hover:text-charcoal-900"><X size={20} strokeWidth={1.3} /></button>
          </div>
        </form>

        {query.trim().length >= 2 ? (
          results.length ? (
            <ul className="mt-6 max-h-[55vh] space-y-1 overflow-y-auto">
              {results.map((p) => (
                <li key={p.id}>
                  <Link to={`/product/${p.slug}`} onClick={onClose} className="flex items-center gap-4 p-2 transition-colors hover:bg-sand-100">
                    <img src={img(p.images[0], 120, 150)} alt="" loading="lazy" className="h-20 w-16 object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-charcoal-800">{p.name}</p>
                      <p className="text-xs capitalize text-charcoal-400">{p.category.replace(/-/g, ' ')}</p>
                    </div>
                    <p className="text-sm text-charcoal-700">{inr(p.price)}</p>
                  </Link>
                </li>
              ))}
              <li className="pt-3">
                <button type="button" onClick={() => { navigate(`/search?q=${encodeURIComponent(query.trim())}`); onClose(); }}
                  className="w-full py-3 text-[11px] uppercase tracking-widest text-charcoal-600 hover:text-charcoal-900">
                  View all results for “{query.trim()}”
                </button>
              </li>
            </ul>
          ) : (
            <p className="mt-8 pb-4 text-sm text-charcoal-500">No pieces match “{query.trim()}”. Try “linen”, “saree” or “blazer”.</p>
          )
        ) : (
          <div className="mt-7">
            <p className="eyebrow mb-4">Popular searches</p>
            <div className="flex flex-wrap gap-2">
              {['Linen dress', 'Co-ord set', 'Silk blouse', 'Lehenga', 'Blazer', 'Wide-leg denim', 'Tote bag'].map((term) => (
                <button key={term} type="button" onClick={() => setQuery(term)} className="chip transition-colors hover:border-charcoal-800">{term}</button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ----------------------------- cart drawer ---------------------------- */
export const CartDrawer = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const { cart, products, updateLineQuantity, removeLine, couponDiscountFor } = useStore();
  useLockBody(open);

  const lines = useMemo(() => priceLines(cart, products), [cart, products]);
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const totals = computeTotals(lines, couponDiscountFor(subtotal), null);
  const remaining = Math.max(FREE_SHIPPING_THRESHOLD - totals.subtotal + totals.discount, 0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <div className="absolute inset-0 bg-charcoal-900/40 animate-fade-in" onClick={onClose} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-ivory animate-slide-in-right">
        <div className="flex items-center justify-between border-b border-sand-200 px-6 py-5">
          <h2 className="font-display text-xl">Your Bag <span className="text-sm text-charcoal-400">({lines.reduce((s, l) => s + l.quantity, 0)})</span></h2>
          <button type="button" onClick={onClose} aria-label="Close bag" className="p-1 text-charcoal-500 hover:text-charcoal-900"><X size={20} strokeWidth={1.3} /></button>
        </div>

        {lines.length === 0 ? (
          <EmptyState icon={<ShoppingBag size={26} strokeWidth={1.2} />} title="Your bag is empty"
            description="Pieces you add will appear here. Start with the new season edit."
            action={<Link to="/shop" onClick={onClose} className="btn-primary">Shop New In</Link>} />
        ) : (
          <>
            {remaining > 0 && (
              <div className="border-b border-sand-200 bg-sand-100/60 px-6 py-3">
                <p className="text-xs text-charcoal-600">Add <strong className="font-medium">{inr(remaining)}</strong> more for complimentary shipping</p>
                <div className="mt-2 h-1 w-full bg-sand-200"><div className="h-1 bg-charcoal-800 transition-all duration-500" style={{ width: `${Math.min(100, ((FREE_SHIPPING_THRESHOLD - remaining) / FREE_SHIPPING_THRESHOLD) * 100)}%` }} /></div>
              </div>
            )}
            <ul className="flex-1 divide-y divide-sand-100 overflow-y-auto px-6">
              {lines.map((line, index) => (
                <li key={`${line.productId}-${line.size}-${line.colour}`} className="flex gap-4 py-5">
                  <Link to={`/product/${line.product.slug}`} onClick={onClose} className="shrink-0">
                    <img src={img(line.product.images[0], 160, 200)} alt={line.product.name} loading="lazy" className="h-28 w-22 object-cover" style={{ width: '5.5rem' }} />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link to={`/product/${line.product.slug}`} onClick={onClose} className="text-sm leading-snug text-charcoal-800 hover:underline">{line.product.name}</Link>
                    <p className="mt-1 text-xs text-charcoal-400">{line.colour} · Size {line.size}</p>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center border border-sand-200">
                        <button type="button" onClick={() => updateLineQuantity(index, line.quantity - 1)} aria-label="Decrease quantity" className="p-2 text-charcoal-500 hover:text-charcoal-900"><Minus size={13} /></button>
                        <span className="w-7 text-center text-xs">{line.quantity}</span>
                        <button type="button" onClick={() => updateLineQuantity(index, line.quantity + 1)} aria-label="Increase quantity" className="p-2 text-charcoal-500 hover:text-charcoal-900"><Plus size={13} /></button>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-charcoal-800">{inr(line.lineTotal)}</span>
                        <button type="button" onClick={() => removeLine(index)} aria-label={`Remove ${line.product.name}`} className="text-charcoal-300 hover:text-blush-500"><Trash2 size={15} strokeWidth={1.4} /></button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-sand-200 px-6 py-5">
              <div className="mb-1 flex items-center justify-between text-sm"><span className="text-charcoal-500">Subtotal</span><span className="text-charcoal-900">{inr(totals.subtotal)}</span></div>
              {totals.discount > 0 && <div className="mb-1 flex items-center justify-between text-sm text-olive-500"><span>Discount</span><span>−{inr(totals.discount)}</span></div>}
              <p className="mb-4 text-xs text-charcoal-400">Shipping and taxes calculated at checkout.</p>
              <div className="flex flex-col gap-2">
                <Link to="/checkout" onClick={onClose} className="btn-primary w-full">Proceed to Checkout</Link>
                <Link to="/cart" onClick={onClose} className="btn-outline w-full">View Bag</Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
};

/* -------------------------- floating utilities ------------------------- */
export const WhatsAppButton = () => (
  <a href="https://wa.me/919820011234?text=Hello%20%C3%89LAN%20STUDIO%2C%20I%20have%20a%20question%20about%20an%20order."
    target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp"
    className="fixed bottom-5 left-5 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lift transition-transform duration-300 hover:scale-105">
    <MessageCircle size={21} strokeWidth={1.8} />
  </a>
);

export const BackToTop = () => {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 900);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  if (!show) return null;
  return (
    <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top"
      className="fixed bottom-5 right-5 z-30 flex h-11 w-11 items-center justify-center border border-sand-200 bg-white text-charcoal-700 shadow-soft transition-colors hover:border-charcoal-800 hover:text-charcoal-900">
      <ArrowUp size={17} strokeWidth={1.4} />
    </button>
  );
};

export const CookieConsent = () => {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const stored = storage.get<string>('cookie-consent', '');
    if (!stored) setTimeout(() => setVisible(true), 1400);
  }, []);
  const decide = (choice: 'all' | 'essential') => { storage.set('cookie-consent', choice); setVisible(false); };
  if (!visible) return null;
  return (
    <div role="dialog" aria-label="Cookie preferences"
      className="fixed inset-x-4 bottom-4 z-[65] border border-sand-200 bg-white p-5 shadow-lift animate-fade-up sm:inset-x-auto sm:left-6 sm:max-w-sm">
      <p className="mb-2 text-[11px] uppercase tracking-widest text-charcoal-500">Cookies</p>
      <p className="mb-4 text-sm leading-relaxed text-charcoal-600">
        We use essential cookies to run the store and optional ones to understand what you enjoy. You choose.
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => decide('essential')} className="btn-ghost btn-sm flex-1">Essential only</button>
        <button type="button" onClick={() => decide('all')} className="btn-primary btn-sm flex-1">Accept all</button>
      </div>
    </div>
  );
};
