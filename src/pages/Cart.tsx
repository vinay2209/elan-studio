import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../store/StoreContext';
import { ProductCard } from '../components/shop/ProductCard';
import { CouponField, TotalsBlock } from '../components/shop/OrderSummary';
import { Breadcrumbs, EmptyState, SectionHeading } from '../components/ui/Primitives';
import { useSeo } from '../hooks/useSeo';
import { img, inr } from '../lib/format';
import { computeTotals, priceLines, SHIPPING_METHODS } from '../lib/pricing';

const Cart = () => {
  const { cart, products, updateLineQuantity, removeLine, couponDiscountFor, toggleWishlist, isWishlisted } = useStore();
  useSeo({ title: 'Your Bag', description: 'Review the pieces in your shopping bag before checkout.', noIndex: true });

  const lines = useMemo(() => priceLines(cart, products), [cart, products]);
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const totals = computeTotals(lines, couponDiscountFor(subtotal), SHIPPING_METHODS[0]);
  const suggestions = products.filter((p) => p.active && p.bestSeller && !cart.some((l) => l.productId === p.id)).slice(0, 4);

  if (lines.length === 0) {
    return (
      <div className="container-wide py-10">
        <Breadcrumbs trail={[{ label: 'Home', to: '/' }, { label: 'Bag' }]} />
        <EmptyState icon={<ShoppingBag size={26} strokeWidth={1.2} />} title="Your bag is empty"
          description="Nothing here yet. Browse the new season edit — your wishlist is waiting too."
          action={<div className="flex flex-wrap justify-center gap-3"><Link to="/shop" className="btn-primary">Shop New In</Link><Link to="/wishlist" className="btn-outline">View Wishlist</Link></div>} />
      </div>
    );
  }

  return (
    <div className="container-wide py-10 lg:py-14">
      <Breadcrumbs trail={[{ label: 'Home', to: '/' }, { label: 'Bag' }]} />
      <h1 className="mb-10 mt-6 text-4xl sm:text-5xl">Your Bag <span className="font-sans text-base text-charcoal-400">({lines.reduce((s, l) => s + l.quantity, 0)} items)</span></h1>

      <div className="grid gap-12 lg:grid-cols-[1fr_380px] lg:gap-16">
        <div>
          <ul className="divide-y divide-sand-200 border-y border-sand-200">
            {lines.map((line, index) => {
              const saved = isWishlisted(line.productId);
              const available = line.product.sizes.find((s) => s.size === line.size)?.stock ?? 0;
              return (
                <li key={`${line.productId}-${line.size}-${line.colour}`} className="flex gap-4 py-6 sm:gap-6">
                  <Link to={`/product/${line.product.slug}`} className="shrink-0">
                    <img src={img(line.product.images[0], 220, 290)} alt={line.product.name} loading="lazy"
                      className="w-24 object-cover sm:w-32" style={{ aspectRatio: '3/4' }} />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-widest text-charcoal-400">{line.product.collection}</p>
                        <h2 className="mt-1 text-sm leading-snug text-charcoal-800 sm:text-base">
                          <Link to={`/product/${line.product.slug}`} className="link-underline">{line.product.name}</Link>
                        </h2>
                        <p className="mt-1.5 text-xs text-charcoal-500">{line.colour} · Size {line.size}</p>
                        {available <= 3 && <p className="mt-1.5 text-xs text-blush-500">Only {available} left in this size</p>}
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-charcoal-900">{inr(line.lineTotal)}</p>
                        {line.product.compareAtPrice && <p className="text-xs text-charcoal-300 line-through">{inr(line.lineCompareTotal)}</p>}
                      </div>
                    </div>

                    <div className="mt-auto flex flex-wrap items-center gap-4 pt-4">
                      <div className="flex items-center border border-sand-200">
                        <button type="button" onClick={() => updateLineQuantity(index, line.quantity - 1)} aria-label="Decrease quantity" className="px-3 py-2 text-charcoal-500 hover:text-charcoal-900"><Minus size={13} /></button>
                        <span className="w-8 text-center text-xs">{line.quantity}</span>
                        <button type="button" onClick={() => updateLineQuantity(index, line.quantity + 1)} aria-label="Increase quantity" className="px-3 py-2 text-charcoal-500 hover:text-charcoal-900"><Plus size={13} /></button>
                      </div>
                      <button type="button" onClick={() => toggleWishlist(line.productId)}
                        className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-charcoal-500 hover:text-charcoal-900">
                        <Heart size={13} strokeWidth={1.5} className={saved ? 'fill-blush-400 text-blush-400' : ''} />{saved ? 'Saved' : 'Save for later'}
                      </button>
                      <button type="button" onClick={() => removeLine(index)}
                        className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-charcoal-400 hover:text-blush-500">
                        <Trash2 size={13} strokeWidth={1.5} /> Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <Link to="/shop" className="mt-8 inline-flex items-center gap-2 text-[11px] uppercase tracking-widest text-charcoal-600 hover:text-charcoal-900">
            ← Continue shopping
          </Link>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="border border-sand-200 bg-white p-6">
            <h2 className="mb-5 font-display text-xl">Order Summary</h2>
            <div className="mb-5"><CouponField subtotal={subtotal} /></div>
            <TotalsBlock totals={totals} shippingLabel="Standard" />
            <Link to="/checkout" className="btn-primary mt-6 w-full">Proceed to Checkout <ArrowRight size={14} /></Link>
            <p className="mt-4 text-center text-[11px] leading-relaxed text-charcoal-400">
              Demo payment mode — no real transaction is processed. Razorpay keys can be added later.
            </p>
          </div>
        </aside>
      </div>

      {suggestions.length > 0 && (
        <section className="mt-20 border-t border-sand-200 pt-16">
          <SectionHeading eyebrow="Pairs well with" title="You may also like" align="left" />
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
            {suggestions.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
};

export default Cart;
