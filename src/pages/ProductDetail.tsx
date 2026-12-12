import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Heart, Minus, Plus, Ruler, Truck, RefreshCw, ShieldCheck, ZoomIn, Check } from 'lucide-react';
import { useStore } from '../store/StoreContext';
import { ProductCard } from '../components/shop/ProductCard';
import { SizeGuide } from '../components/shop/SizeGuide';
import { Accordion, Badge, Breadcrumbs, Rating, SectionHeading } from '../components/ui/Primitives';
import { useSeo } from '../hooks/useSeo';
import { discountPercent, formatDate, img, inr } from '../lib/format';
import { stockFor, stockState } from '../lib/pricing';
import { CATEGORIES } from '../data/catalog';

const ProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { products, reviews, addToCart, toast, isWishlisted, toggleWishlist, markViewed, recentlyViewed } = useStore();

  const product = products.find((p) => p.slug === slug);
  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [colour, setColour] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState('');
  const [guideOpen, setGuideOpen] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const zoomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!product) return;
    markViewed(product.id);
    setActiveImage(0);
    setQuantity(1);
    setSizeError('');
    setColour(product.colours[0]?.name ?? null);
    const firstAvailable = product.sizes.find((s) => s.stock > 0)?.size ?? null;
    setSize(product.sizes.length === 1 ? product.sizes[0].size : firstAvailable);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);

  useSeo({
    title: product ? `${product.name} — ${inr(product.price)}` : 'Product',
    description: product?.description.slice(0, 155),
    image: product?.images[0],
  });

  const related = useMemo(() => {
    if (!product) return [];
    const sameCategory = products.filter((p) => p.active && p.category === product.category && p.id !== product.id);
    const fallback = products.filter((p) => p.active && p.id !== product.id && !sameCategory.includes(p));
    return [...sameCategory, ...fallback].slice(0, 4);
  }, [products, product]);

  const recent = useMemo(
    () => recentlyViewed.filter((id) => id !== product?.id).map((id) => products.find((p) => p.id === id)).filter(Boolean).slice(0, 4),
    [recentlyViewed, products, product?.id],
  );

  const productReviews = useMemo(
    () => reviews.filter((r) => r.productId === product?.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [reviews, product?.id],
  );

  if (!product) return <Navigate to="/404" replace />;

  const off = discountPercent(product.price, product.compareAtPrice);
  const available = size ? stockFor(product, size) : 0;
  const state = stockState(product);
  const saved = isWishlisted(product.id);
  const categoryMeta = CATEGORIES.find((c) => c.slug === product.category);

  const validate = (): boolean => {
    if (!size) { setSizeError('Please select a size.'); return false; }
    if (!colour) { setSizeError('Please select a colour.'); return false; }
    if (available <= 0) { setSizeError(`Size ${size} is currently sold out.`); return false; }
    if (quantity > available) { setSizeError(`Only ${available} left in size ${size}.`); return false; }
    setSizeError('');
    return true;
  };

  const handleAdd = (): boolean => {
    if (!validate()) return false;
    const result = addToCart(product.id, size!, colour!, quantity);
    toast(result.message, result.ok ? 'success' : 'error', result.ok ? { label: 'View bag', to: '/cart' } : undefined);
    if (!result.ok) setSizeError(result.message);
    return result.ok;
  };

  const handleBuyNow = () => { if (handleAdd()) navigate('/checkout'); };

  const onZoomMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = zoomRef.current?.getBoundingClientRect();
    if (!rect) return;
    setOrigin(`${((e.clientX - rect.left) / rect.width) * 100}% ${((e.clientY - rect.top) / rect.height) * 100}%`);
  };

  const ratingBuckets = [5, 4, 3, 2, 1].map((star) => ({
    star, count: productReviews.filter((r) => r.rating === star).length,
  }));

  return (
    <>
      <div className="container-wide py-6">
        <Breadcrumbs trail={[
          { label: 'Home', to: '/' }, { label: 'Shop', to: '/shop' },
          { label: categoryMeta?.name ?? 'Category', to: `/shop/${product.category}` },
          { label: product.name },
        ]} />
      </div>

      <section className="container-wide grid gap-10 pb-16 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        {/* ------------------------------ gallery ------------------------------ */}
        <div className="flex flex-col-reverse gap-4 lg:flex-row">
          <div className="flex gap-3 overflow-x-auto lg:w-20 lg:flex-col lg:overflow-visible hide-scrollbar">
            {product.images.map((image, i) => (
              <button key={image + i} type="button" onClick={() => setActiveImage(i)}
                aria-label={`View image ${i + 1}`} aria-current={activeImage === i}
                className={`aspect-[3/4] w-16 shrink-0 overflow-hidden border transition-colors lg:w-full ${activeImage === i ? 'border-charcoal-800' : 'border-transparent hover:border-sand-300'}`}>
                <img src={img(image, 160, 210)} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>

          <div className="relative flex-1">
            <div ref={zoomRef} onMouseEnter={() => setZoom(true)} onMouseLeave={() => setZoom(false)} onMouseMove={onZoomMove}
              className="relative aspect-[3/4] w-full cursor-zoom-in overflow-hidden bg-sand-100">
              <img src={img(product.images[activeImage], 1000, 1330, 85)} alt={`${product.name} — view ${activeImage + 1}`}
                fetchPriority="high" decoding="async" width={1000} height={1330}
                className="h-full w-full object-cover transition-transform duration-500 ease-silk"
                style={{ transform: zoom ? 'scale(1.9)' : 'scale(1)', transformOrigin: origin }} />
              <span className="pointer-events-none absolute bottom-4 right-4 hidden items-center gap-1.5 bg-white/90 px-3 py-1.5 text-[10px] uppercase tracking-widest text-charcoal-600 backdrop-blur lg:flex">
                <ZoomIn size={12} /> Hover to zoom
              </span>
              <div className="pointer-events-none absolute left-4 top-4 flex flex-col gap-2">
                {off > 0 && <Badge tone="sale">−{off}% off</Badge>}
                {product.newArrival && <Badge tone="new">New in</Badge>}
              </div>
            </div>
          </div>
        </div>

        {/* ------------------------------- details ----------------------------- */}
        <div className="lg:pt-2">
          <p className="eyebrow mb-3">{product.collection}</p>
          <h1 className="text-3xl leading-tight sm:text-4xl">{product.name}</h1>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Rating value={product.rating} count={product.reviewCount} />
            <a href="#reviews" className="text-[11px] uppercase tracking-widest text-charcoal-400 underline underline-offset-4 hover:text-charcoal-900">Read reviews</a>
          </div>

          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            <span className="font-display text-3xl text-charcoal-900">{inr(product.price)}</span>
            {product.compareAtPrice && (
              <>
                <span className="text-lg text-charcoal-300 line-through">{inr(product.compareAtPrice)}</span>
                <span className="text-sm text-blush-500">Save {inr(product.compareAtPrice - product.price)}</span>
              </>
            )}
          </div>
          <p className="mt-1.5 text-xs text-charcoal-400">Inclusive of all taxes · Free shipping above ₹2,499</p>

          <p className="mt-7 text-sm leading-relaxed text-charcoal-600">{product.description}</p>

          {/* colours */}
          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[11px] uppercase tracking-widest text-charcoal-700">Colour: <span className="text-charcoal-500">{colour}</span></p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.colours.map((c) => (
                <button key={c.name} type="button" onClick={() => setColour(c.name)} aria-label={c.name} aria-pressed={colour === c.name}
                  className={`flex items-center gap-2 border px-3 py-2 text-xs transition-colors ${colour === c.name ? 'border-charcoal-900 text-charcoal-900' : 'border-sand-200 text-charcoal-500 hover:border-charcoal-400'}`}>
                  <span className="h-4 w-4 rounded-full border border-sand-300" style={{ backgroundColor: c.hex }} />
                  {c.name}
                  {colour === c.name && <Check size={12} />}
                </button>
              ))}
            </div>
          </div>

          {/* sizes */}
          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[11px] uppercase tracking-widest text-charcoal-700">Size{size ? <span className="text-charcoal-500">: {size}</span> : ''}</p>
              <button type="button" onClick={() => setGuideOpen(true)} className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-charcoal-500 underline underline-offset-4 hover:text-charcoal-900">
                <Ruler size={13} strokeWidth={1.4} /> Size guide
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button key={s.size} type="button" disabled={s.stock === 0}
                  onClick={() => { setSize(s.size); setSizeError(''); setQuantity(1); }}
                  aria-pressed={size === s.size}
                  className={`min-w-12 border px-4 py-3 text-xs uppercase tracking-wider transition-all ${s.stock === 0
                    ? 'cursor-not-allowed border-sand-100 text-charcoal-300 line-through'
                    : size === s.size ? 'border-charcoal-900 bg-charcoal-900 text-ivory'
                      : 'border-sand-200 text-charcoal-700 hover:border-charcoal-900'}`}>
                  {s.size}
                </button>
              ))}
            </div>
            {size && available > 0 && available <= 5 && (
              <p className="mt-3 text-xs text-blush-500">Only {available} left in size {size} — selling fast.</p>
            )}
            {sizeError && <p role="alert" className="mt-3 text-xs text-blush-500">{sizeError}</p>}
          </div>

          {/* quantity + stock */}
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <div className="flex items-center border border-sand-200">
              <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="px-3.5 py-3 text-charcoal-500 hover:text-charcoal-900"><Minus size={14} /></button>
              <span className="w-10 text-center text-sm" aria-live="polite">{quantity}</span>
              <button type="button" onClick={() => setQuantity((q) => Math.min(available || 1, q + 1))} aria-label="Increase quantity" className="px-3.5 py-3 text-charcoal-500 hover:text-charcoal-900 disabled:opacity-30" disabled={quantity >= available}><Plus size={14} /></button>
            </div>
            <p className={`text-xs ${state === 'out-of-stock' ? 'text-blush-500' : state === 'low-stock' ? 'text-charcoal-600' : 'text-olive-500'}`}>
              {state === 'out-of-stock' ? 'Sold out — restocking soon' : state === 'low-stock' ? 'Low stock across sizes' : 'In stock, ships within 24 hours'}
            </p>
          </div>

          {/* actions */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={handleAdd} disabled={state === 'out-of-stock'} className="btn-primary flex-1">Add to Bag</button>
            <button type="button" onClick={handleBuyNow} disabled={state === 'out-of-stock'} className="btn-outline flex-1">Buy Now</button>
            <button type="button" onClick={() => toggleWishlist(product.id)} aria-pressed={saved} aria-label="Add to wishlist"
              className="flex items-center justify-center border border-sand-200 px-5 py-4 text-charcoal-700 transition-colors hover:border-charcoal-800">
              <Heart size={18} strokeWidth={1.4} className={saved ? 'fill-blush-400 text-blush-400' : ''} />
            </button>
          </div>

          <ul className="mt-7 grid gap-3 border-y border-sand-200 py-6 sm:grid-cols-3">
            {[{ Icon: Truck, text: 'Free shipping above ₹2,499' }, { Icon: RefreshCw, text: '14-day easy returns' }, { Icon: ShieldCheck, text: 'Secure demo checkout' }].map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-2.5 text-xs text-charcoal-500"><Icon size={15} strokeWidth={1.4} className="shrink-0 text-charcoal-400" />{text}</li>
            ))}
          </ul>

          <div className="mt-6">
            <Accordion items={[
              { title: 'Product details', content: <ul className="space-y-2">{product.details.map((d) => <li key={d} className="flex gap-2.5"><span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-charcoal-300" />{d}</li>)}</ul> },
              { title: 'Fabric & composition', content: <p>{product.fabric}</p> },
              { title: 'Care instructions', content: <ul className="space-y-2">{product.care.map((c) => <li key={c} className="flex gap-2.5"><span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-charcoal-300" />{c}</li>)}</ul> },
              {
                title: 'Shipping & returns', content: (
                  <div className="space-y-3">
                    <p>Dispatched within 24 hours of order confirmation. Standard delivery takes 4–6 business days; express 2–3 business days. Same-day delivery is available in Mumbai, Delhi NCR and Bengaluru on orders placed before 1 pm.</p>
                    <p>Returns accepted within 14 days of delivery, unworn with tags attached. Made-to-order and hand-embroidered pieces are exchange-only. <Link to="/returns-policy" className="underline underline-offset-4">Read the full policy</Link>.</p>
                  </div>
                ),
              },
            ]} />
          </div>
        </div>
      </section>

      {/* ------------------------------- reviews ------------------------------- */}
      <section id="reviews" className="border-t border-sand-200 bg-ivory-200 py-16 lg:py-24">
        <div className="container-wide">
          <SectionHeading eyebrow="Verified purchases" title="Customer Reviews" align="left" />
          <div className="grid gap-12 lg:grid-cols-[300px_1fr] lg:gap-16">
            <div>
              <p className="font-display text-5xl text-charcoal-900">{product.rating.toFixed(1)}</p>
              <div className="mt-3"><Rating value={product.rating} size={16} /></div>
              <p className="mt-2 text-xs text-charcoal-500">Based on {product.reviewCount} reviews</p>
              <ul className="mt-6 space-y-2">
                {ratingBuckets.map(({ star, count }) => {
                  const pct = productReviews.length ? (count / productReviews.length) * 100 : star === 5 ? 72 : star === 4 ? 21 : star === 3 ? 5 : 1;
                  return (
                    <li key={star} className="flex items-center gap-3 text-xs text-charcoal-500">
                      <span className="w-6">{star}★</span>
                      <span className="h-1.5 flex-1 bg-sand-200"><span className="block h-1.5 bg-charcoal-700" style={{ width: `${pct}%` }} /></span>
                      <span className="w-8 text-right">{Math.round(pct)}%</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              {productReviews.length === 0 ? (
                <p className="text-sm text-charcoal-500">No written reviews yet for this piece. Be the first to share your thoughts after purchase.</p>
              ) : (
                <ul className="space-y-8">
                  {productReviews.map((review) => (
                    <li key={review.id} className="border-b border-sand-200 pb-8 last:border-0">
                      <div className="mb-3 flex flex-wrap items-center gap-3">
                        <Rating value={review.rating} size={13} />
                        {review.verified && <span className="text-[10px] uppercase tracking-widest text-olive-500">Verified purchase</span>}
                        <span className="text-xs text-charcoal-400">{formatDate(review.date)}</span>
                      </div>
                      <p className="text-sm font-medium text-charcoal-800">{review.title}</p>
                      <p className="mt-2 text-sm leading-relaxed text-charcoal-600">{review.body}</p>
                      <p className="mt-3 text-xs text-charcoal-400">{review.author} · {review.city}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------- related ------------------------------- */}
      <section className="container-wide py-16 lg:py-24">
        <SectionHeading eyebrow="You may also like" title="Complete the look" align="left" />
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {related.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {recent.length > 0 && (
        <section className="container-wide border-t border-sand-200 py-16">
          <SectionHeading eyebrow="Your history" title="Recently viewed" align="left" />
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
            {recent.map((p) => p && <ProductCard key={p.id} product={p} compact />)}
          </div>
        </section>
      )}

      <SizeGuide open={guideOpen} onClose={() => setGuideOpen(false)} />
    </>
  );
};

export default ProductDetail;
