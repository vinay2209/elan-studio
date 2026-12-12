import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../store/StoreContext';
import { Breadcrumbs, EmptyState, Rating } from '../components/ui/Primitives';
import { useSeo } from '../hooks/useSeo';
import { img, inr } from '../lib/format';
import { stockState } from '../lib/pricing';

const Wishlist = () => {
  const { wishlist, products, toggleWishlist, moveWishlistToCart, toast } = useStore();
  useSeo({ title: 'Wishlist', description: 'Pieces you have saved at ÉLAN STUDIO.', noIndex: true });

  const items = wishlist.map((id) => products.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => !!p);

  return (
    <div className="container-wide py-10 lg:py-14">
      <Breadcrumbs trail={[{ label: 'Home', to: '/' }, { label: 'Wishlist' }]} />
      <h1 className="mb-10 mt-6 text-4xl sm:text-5xl">Wishlist <span className="font-sans text-base text-charcoal-400">({items.length})</span></h1>

      {items.length === 0 ? (
        <EmptyState icon={<Heart size={26} strokeWidth={1.2} />} title="Your wishlist is empty"
          description="Tap the heart on any piece to save it here for later."
          action={<Link to="/shop" className="btn-primary">Browse the catalogue</Link>} />
      ) : (
        <ul className="divide-y divide-sand-200 border-y border-sand-200">
          {items.map((product) => {
            const state = stockState(product);
            return (
              <li key={product.id} className="flex gap-4 py-6 sm:gap-6">
                <Link to={`/product/${product.slug}`} className="shrink-0">
                  <img src={img(product.images[0], 220, 290)} alt={product.name} loading="lazy" className="w-24 object-cover sm:w-32" style={{ aspectRatio: '3/4' }} />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-widest text-charcoal-400">{product.collection}</p>
                      <h2 className="mt-1 text-sm text-charcoal-800 sm:text-base"><Link to={`/product/${product.slug}`} className="link-underline">{product.name}</Link></h2>
                      <div className="mt-2"><Rating value={product.rating} count={product.reviewCount} size={12} /></div>
                      <p className={`mt-2 text-xs ${state === 'out-of-stock' ? 'text-blush-500' : 'text-olive-500'}`}>
                        {state === 'out-of-stock' ? 'Sold out' : state === 'low-stock' ? 'Low stock' : 'In stock'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-charcoal-900">{inr(product.price)}</p>
                      {product.compareAtPrice && <p className="text-xs text-charcoal-300 line-through">{inr(product.compareAtPrice)}</p>}
                    </div>
                  </div>
                  <div className="mt-auto flex flex-wrap items-center gap-3 pt-5">
                    <button type="button" disabled={state === 'out-of-stock'}
                      onClick={() => { const r = moveWishlistToCart(product.id); toast(r.message, r.ok ? 'success' : 'error'); }}
                      className="btn-primary btn-sm"><ShoppingBag size={13} /> Move to bag</button>
                    <Link to={`/product/${product.slug}`} className="btn-ghost btn-sm">Choose size</Link>
                    <button type="button" onClick={() => toggleWishlist(product.id)}
                      className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-charcoal-400 hover:text-blush-500">
                      <Trash2 size={13} strokeWidth={1.5} /> Remove
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default Wishlist;
