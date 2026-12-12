import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import type { Product } from '../../lib/types';
import { discountPercent, img, inr } from '../../lib/format';
import { stockState } from '../../lib/pricing';
import { useStore } from '../../store/StoreContext';
import { Badge, Rating } from '../ui/Primitives';

export const ProductCard = ({ product, priority = false, compact = false }: { product: Product; priority?: boolean; compact?: boolean }) => {
  const { isWishlisted, toggleWishlist, addToCart, toast } = useStore();
  const [hovered, setHovered] = useState(false);
  const [quickSize, setQuickSize] = useState<string | null>(null);
  const saved = isWishlisted(product.id);
  const off = discountPercent(product.price, product.compareAtPrice);
  const state = stockState(product);
  const secondImage = product.images[1] ?? product.images[0];

  const quickAdd = (size: string) => {
    const result = addToCart(product.id, size, product.colours[0].name, 1);
    toast(result.message, result.ok ? 'success' : 'error', result.ok ? { label: 'View bag', to: '/cart' } : undefined);
    if (result.ok) setQuickSize(size);
  };

  return (
    <article className="group relative flex flex-col" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div className="relative overflow-hidden bg-sand-100">
        <Link to={`/product/${product.slug}`} aria-label={product.name} className="block">
          <div className="aspect-[3/4] w-full overflow-hidden">
            <img
              src={img(product.images[0], 600, 800)}
              alt={product.name}
              loading={priority ? 'eager' : 'lazy'}
              fetchPriority={priority ? 'high' : 'auto'}
              decoding="async"
              width={600} height={800}
              className={`h-full w-full object-cover transition-all duration-[900ms] ease-silk ${hovered ? 'scale-[1.04] opacity-0' : 'scale-100 opacity-100'}`}
            />
            <img
              src={img(secondImage, 600, 800)} alt="" aria-hidden loading="lazy" decoding="async"
              className={`absolute inset-0 h-full w-full object-cover transition-all duration-[900ms] ease-silk ${hovered ? 'scale-[1.04] opacity-100' : 'scale-105 opacity-0'}`}
            />
          </div>
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {off > 0 && <Badge tone="sale">−{off}%</Badge>}
          {product.newArrival && off === 0 && <Badge tone="new">New</Badge>}
          {state === 'out-of-stock' && <Badge tone="muted">Sold out</Badge>}
          {state === 'low-stock' && <Badge>Low stock</Badge>}
        </div>

        <button
          type="button" onClick={() => toggleWishlist(product.id)}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={saved}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center bg-white/90 text-charcoal-700 backdrop-blur transition-all duration-300 hover:bg-white hover:text-charcoal-900"
        >
          <Heart size={16} strokeWidth={1.5} className={saved ? 'fill-blush-400 text-blush-400' : ''} />
        </button>

        {!compact && state !== 'out-of-stock' && (
          <div className={`absolute inset-x-0 bottom-0 hidden bg-white/95 p-3 backdrop-blur transition-all duration-500 ease-silk sm:block ${hovered ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'}`}>
            <p className="mb-2 text-center text-[10px] uppercase tracking-widest text-charcoal-400">Quick add</p>
            <div className="flex flex-wrap justify-center gap-1">
              {product.sizes.map((s) => (
                <button key={s.size} type="button" disabled={s.stock === 0} onClick={() => quickAdd(s.size)}
                  aria-label={`Add size ${s.size} to bag`}
                  className={`min-w-9 border px-2 py-1.5 text-[11px] transition-colors ${s.stock === 0
                    ? 'cursor-not-allowed border-sand-100 text-charcoal-300 line-through'
                    : quickSize === s.size ? 'border-charcoal-900 bg-charcoal-900 text-ivory'
                      : 'border-sand-200 text-charcoal-700 hover:border-charcoal-900 hover:bg-charcoal-900 hover:text-ivory'}`}>
                  {s.size}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-4">
        <p className="text-[10px] uppercase tracking-widest text-charcoal-400">{product.collection}</p>
        <h3 className="mt-1.5 font-sans text-sm font-normal leading-snug text-charcoal-800">
          <Link to={`/product/${product.slug}`} className="link-underline">{product.name}</Link>
        </h3>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-sm text-charcoal-900">{inr(product.price)}</span>
          {product.compareAtPrice && <span className="text-xs text-charcoal-300 line-through">{inr(product.compareAtPrice)}</span>}
        </div>
        {!compact && (
          <div className="mt-2.5 flex items-center justify-between">
            <Rating value={product.rating} count={product.reviewCount} size={12} />
            <div className="flex gap-1">
              {product.colours.slice(0, 4).map((c) => (
                <span key={c.name} title={c.name} aria-label={c.name}
                  className="h-3 w-3 rounded-full border border-sand-300" style={{ backgroundColor: c.hex }} />
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
};
