import { Link } from 'react-router-dom';
import { ArrowRight, Truck, RefreshCw, ShieldCheck, Sparkles, Quote } from 'lucide-react';
import { useStore } from '../store/StoreContext';
import { CATEGORIES, INSTAGRAM_GALLERY, TESTIMONIALS } from '../data/catalog';
import { IMG } from '../data/images';
import { ProductRail } from '../components/home/Rail';
import { ProductCard } from '../components/shop/ProductCard';
import { SectionHeading } from '../components/ui/Primitives';
import { useSeo } from '../hooks/useSeo';
import { useReveal } from '../hooks/useMediaQuery';
import { img } from '../lib/format';
import { SocialIcon } from '../components/ui/SocialIcon';

const VALUE_PROPS = [
  { Icon: Truck, title: 'Complimentary shipping', text: 'On every order above ₹2,499, delivered across India.' },
  { Icon: RefreshCw, title: '14-day easy returns', text: 'Changed your mind? Return it unworn, no questions.' },
  { Icon: ShieldCheck, title: 'Secure payments', text: 'UPI, cards, net banking and cash on delivery.' },
  { Icon: Sparkles, title: 'Made in small runs', text: 'Limited quantities, ethically produced in India.' },
];

const Home = () => {
  const { products } = useStore();
  useReveal();
  useSeo({
    title: 'ÉLAN STUDIO — Premium Contemporary Womenswear',
    description: 'Discover premium contemporary womenswear: linen dresses, silk blouses, co-ord sets and hand-worked ethnic pieces. Free shipping across India above ₹2,499.',
    image: IMG.trenchCoord,
  });

  const active = products.filter((p) => p.active);
  const newArrivals = active.filter((p) => p.newArrival).slice(0, 8);
  const bestSellers = [...active].filter((p) => p.bestSeller).sort((a, b) => b.unitsSold - a.unitsSold).slice(0, 8);
  const trending = active.filter((p) => p.trending).slice(0, 4);
  const featured = active.filter((p) => p.featured).slice(0, 4);

  return (
    <>
      {/* ---------------------------------- hero --------------------------------- */}
      <section className="relative">
        <div className="grid lg:grid-cols-[1.05fr_1fr]">
          <div className="relative flex min-h-[62vh] items-center bg-ivory-200 px-6 py-16 sm:px-12 lg:min-h-[86vh] lg:px-16 xl:px-24">
            <div className="max-w-xl">
              <p className="eyebrow mb-5 animate-fade-up">Autumn — Winter 2026</p>
              <h1 className="text-[2.75rem] leading-[1.04] animate-fade-up sm:text-6xl lg:text-[4.25rem]" style={{ animationDelay: '80ms' }}>
                Quiet luxury,<br /><em className="font-light italic text-charcoal-600">cut for the</em><br />modern woman.
              </h1>
              <p className="mt-7 max-w-md text-[15px] leading-relaxed text-charcoal-500 animate-fade-up" style={{ animationDelay: '160ms' }}>
                Considered silhouettes in linen, silk and handloom — designed in Mumbai, made in small runs, built to outlast the season.
              </p>
              <div className="mt-9 flex flex-wrap gap-3 animate-fade-up" style={{ animationDelay: '240ms' }}>
                <Link to="/shop" className="btn-primary">Shop Now <ArrowRight size={14} /></Link>
                <Link to="/collections" className="btn-outline">View Collections</Link>
              </div>
              <dl className="mt-14 grid max-w-sm grid-cols-3 gap-6 border-t border-sand-200 pt-7 animate-fade-up" style={{ animationDelay: '320ms' }}>
                {[['30+', 'Pieces'], ['4.8★', 'Avg rating'], ['14 day', 'Returns']].map(([value, label]) => (
                  <div key={label}>
                    <dt className="font-display text-2xl text-charcoal-900">{value}</dt>
                    <dd className="mt-1 text-[10px] uppercase tracking-widest text-charcoal-400">{label}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <div className="relative min-h-[58vh] overflow-hidden lg:min-h-[86vh]">
            <img src={img(IMG.whiteDressStairs, 1200, 1500, 80)} alt="Model wearing the Amara linen midi dress" fetchPriority="high" decoding="async" width={1200} height={1500}
              className="h-full w-full object-cover object-top" />
            <Link to="/product/amara-linen-midi-dress"
              className="absolute bottom-6 left-6 right-6 flex items-center justify-between bg-ivory/95 px-5 py-4 backdrop-blur transition-colors hover:bg-ivory sm:left-auto sm:right-8 sm:w-72">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-charcoal-400">Featured</p>
                <p className="mt-1 text-sm text-charcoal-800">Amara Linen Midi Dress</p>
              </div>
              <ArrowRight size={16} className="text-charcoal-500" />
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------ value props ------------------------------ */}
      <section className="border-y border-sand-200 bg-white">
        <div className="container-wide grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {VALUE_PROPS.map(({ Icon, title, text }) => (
            <div key={title} className="flex items-start gap-4">
              <Icon size={20} strokeWidth={1.3} className="mt-0.5 shrink-0 text-charcoal-700" />
              <div>
                <p className="text-[11px] uppercase tracking-widest text-charcoal-800">{title}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-charcoal-500">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------ new arrivals ----------------------------- */}
      <section className="container-wide py-20 lg:py-28">
        <div data-reveal>
          <SectionHeading eyebrow="Just landed" title="New Arrivals" align="left"
            description="The latest pieces from the studio, added this fortnight."
            action={<Link to="/shop?sort=newest" className="link-underline hidden text-[11px] uppercase tracking-widest text-charcoal-700 sm:inline-flex">View all new in</Link>} />
        </div>
        <ProductRail products={newArrivals} priority />
      </section>

      {/* --------------------------- shop by category ---------------------------- */}
      <section className="bg-ivory-200 py-20 lg:py-28">
        <div className="container-wide">
          <div data-reveal><SectionHeading eyebrow="The wardrobe" title="Shop by Category" description="Seven edits, built to work together." /></div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {CATEGORIES.map((category, i) => (
              <Link key={category.slug} to={`/shop/${category.slug}`}
                className={`group relative overflow-hidden ${i === 0 ? 'lg:col-span-2 lg:row-span-2' : ''}`}
                data-reveal data-reveal-delay={i * 60}>
                <div className={`${i === 0 ? 'aspect-[3/4] lg:aspect-auto lg:h-full' : 'aspect-[3/4]'} w-full overflow-hidden bg-sand-100`}>
                  <img src={img(category.image, i === 0 ? 900 : 500, i === 0 ? 1100 : 650)} alt={category.name} loading="lazy" decoding="async"
                    className="h-full w-full object-cover transition-transform duration-[1200ms] ease-silk group-hover:scale-[1.05]" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/70 via-charcoal-900/5 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <h3 className={`font-display text-ivory ${i === 0 ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl'}`}>{category.name}</h3>
                  <p className="mt-1 max-w-xs text-xs leading-relaxed text-ivory/70">{category.tagline}</p>
                  <span className="mt-3 inline-flex items-center gap-2 text-[10px] uppercase tracking-widest text-ivory">
                    Shop now <ArrowRight size={12} className="transition-transform duration-500 group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------ best sellers ----------------------------- */}
      <section className="container-wide py-20 lg:py-28">
        <div data-reveal>
          <SectionHeading eyebrow="Loved most" title="Best Sellers" align="left"
            description="The pieces our clients return for, season after season."
            action={<Link to="/shop?sort=best-selling" className="link-underline hidden text-[11px] uppercase tracking-widest text-charcoal-700 sm:inline-flex">View all best sellers</Link>} />
        </div>
        <ProductRail products={bestSellers} />
      </section>

      {/* ---------------------------- seasonal banner ---------------------------- */}
      <section className="relative overflow-hidden">
        <div className="relative min-h-[70vh] w-full">
          <img src={img(IMG.editorialMilan, 1800, 1100, 80)} alt="The Festive Atelier collection" loading="lazy" decoding="async"
            className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-charcoal-900/45" />
          <div className="relative flex min-h-[70vh] items-center">
            <div className="container-wide">
              <div className="max-w-xl text-ivory" data-reveal>
                <p className="mb-4 text-[10px] uppercase tracking-brand text-ivory/70">The seasonal edit</p>
                <h2 className="text-4xl leading-[1.08] text-ivory sm:text-5xl lg:text-6xl">Festive Atelier</h2>
                <p className="mt-6 max-w-md text-sm leading-relaxed text-ivory/80 sm:text-[15px]">
                  Hand-embroidered lehengas, pit-loom Kanjeevaram silk and chikankari worked by artisans we have partnered with for a decade. Limited pieces, made to order.
                </p>
                <div className="mt-9 flex flex-wrap gap-3">
                  <Link to="/shop/ethnic-wear" className="btn-light">Explore the edit</Link>
                  <Link to="/collections" className="btn inline-flex border border-ivory/60 px-7 py-4 text-ivory hover:bg-ivory hover:text-charcoal-900">All collections</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------- trending -------------------------------- */}
      <section className="container-wide py-20 lg:py-28">
        <div data-reveal><SectionHeading eyebrow="Moving fast" title="Trending Collections" description="What is being added to bags right now." /></div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {trending.map((product, i) => (
            <div key={product.id} data-reveal data-reveal-delay={i * 70}><ProductCard product={product} /></div>
          ))}
        </div>
      </section>

      {/* --------------------------- editorial split ----------------------------- */}
      <section className="bg-blush-100">
        <div className="grid items-stretch lg:grid-cols-2">
          <div className="order-2 flex items-center px-6 py-16 sm:px-12 lg:order-1 lg:px-16 xl:px-24">
            <div className="max-w-md" data-reveal>
              <p className="eyebrow mb-4">The ÉLAN difference</p>
              <h2 className="text-3xl leading-[1.1] sm:text-[2.75rem]">Fabric first.<br /><em className="font-light italic text-charcoal-600">Fit, always.</em></h2>
              <p className="mt-6 text-sm leading-relaxed text-charcoal-600">
                Every pattern is drafted on an Indian fit block and tested on five body types before it reaches the floor. We buy fabric by the metre, not the container — which means smaller runs, better cloth, and pieces that still look right in three years.
              </p>
              <ul className="mt-8 space-y-4">
                {['European flax linen and 19-momme mulberry silk', 'Sizes XS to XXL, drafted — not graded up', 'Handwork from Lucknow, Kanchipuram and Jaipur'].map((point) => (
                  <li key={point} className="flex gap-3 text-sm text-charcoal-600">
                    <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-charcoal-400" />{point}
                  </li>
                ))}
              </ul>
              <Link to="/about" className="btn-outline mt-9">Read our story</Link>
            </div>
          </div>
          <div className="order-1 grid grid-cols-2 gap-2 p-2 lg:order-2 lg:gap-3 lg:p-3">
            <img src={img(IMG.trenchCoord, 700, 1000)} alt="Oria trench co-ord set" loading="lazy" className="h-full w-full object-cover" />
            <div className="grid gap-2 lg:gap-3">
              <img src={img(IMG.knitFlatlay, 600, 500)} alt="Knitwear detail" loading="lazy" className="h-full w-full object-cover" />
              <img src={img(IMG.jewelleryGold, 600, 500)} alt="Gold-tone jewellery" loading="lazy" className="h-full w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------- featured -------------------------------- */}
      <section className="container-wide py-20 lg:py-28">
        <div data-reveal>
          <SectionHeading eyebrow="Studio picks" title="Featured This Week" align="left"
            description="Chosen by our styling team for the season ahead."
            action={<Link to="/shop" className="link-underline hidden text-[11px] uppercase tracking-widest text-charcoal-700 sm:inline-flex">Shop everything</Link>} />
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {featured.map((product, i) => (
            <div key={product.id} data-reveal data-reveal-delay={i * 70}><ProductCard product={product} /></div>
          ))}
        </div>
      </section>

      {/* ------------------------------ testimonials ----------------------------- */}
      <section className="border-y border-sand-200 bg-ivory-200 py-20 lg:py-28">
        <div className="container-wide">
          <div data-reveal><SectionHeading eyebrow="In their words" title="What our clients say" /></div>
          <div className="grid gap-6 lg:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <figure key={t.name} className="flex flex-col border border-sand-200 bg-white p-7" data-reveal data-reveal-delay={i * 80}>
                <Quote size={22} strokeWidth={1.2} className="mb-5 text-blush-300" />
                <blockquote className="flex-1 font-display text-lg leading-relaxed text-charcoal-700">“{t.quote}”</blockquote>
                <figcaption className="mt-7 flex items-center gap-3 border-t border-sand-100 pt-5">
                  <img src={img(t.image, 80, 80)} alt="" loading="lazy" className="h-11 w-11 rounded-full object-cover" />
                  <div>
                    <p className="text-sm text-charcoal-800">{t.name}</p>
                    <p className="text-xs text-charcoal-400">{t.role}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------- instagram ------------------------------- */}
      <section className="py-20 lg:py-28">
        <div className="container-wide">
          <div data-reveal>
            <SectionHeading eyebrow="@elanstudio.in" title="Styled by you"
              description="Tag us for a chance to be featured — we repost our favourites every Friday." />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-1.5 px-1.5 sm:grid-cols-4 lg:grid-cols-8 lg:gap-2 lg:px-2">
          {INSTAGRAM_GALLERY.map((src, i) => (
            <a key={src + i} href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer"
              className="group relative aspect-square overflow-hidden bg-sand-100" aria-label="View on Instagram">
              <img src={img(src, 400, 400)} alt="" loading="lazy" decoding="async"
                className="h-full w-full object-cover transition-transform duration-700 ease-silk group-hover:scale-110" />
              <span className="absolute inset-0 flex items-center justify-center bg-charcoal-900/0 text-ivory opacity-0 transition-all duration-300 group-hover:bg-charcoal-900/35 group-hover:opacity-100">
                <SocialIcon brand="instagram" size={22} />
              </span>
            </a>
          ))}
        </div>
      </section>
    </>
  );
};

export default Home;
