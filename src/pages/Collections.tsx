import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../store/StoreContext';
import { IMG } from '../data/images';
import { ProductCard } from '../components/shop/ProductCard';
import { SectionHeading } from '../components/ui/Primitives';
import { useSeo } from '../hooks/useSeo';
import { useReveal } from '../hooks/useMediaQuery';
import { img } from '../lib/format';

const COLLECTION_META: Record<string, { image: string; blurb: string }> = {
  'Atelier Essentials': { image: IMG.whiteBlouse, blurb: 'The permanent collection — pieces we remake every season because they never stop selling.' },
  'Festive Atelier': { image: IMG.lehenga, blurb: 'Hand-embroidered occasion wear made with artisan partners in Lucknow, Kanchipuram and Jaipur.' },
  'Winter Atelier': { image: IMG.coatStreet, blurb: 'Wool, suede and merino for the months that need them. Built heavy, cut clean.' },
  'Resort Edit': { image: IMG.floralSea, blurb: 'Linen, georgette and matte satin for heat, coastlines and long evenings outdoors.' },
  'Everyday Studio': { image: IMG.teeAndJeans, blurb: 'The weekday wardrobe — denim, jersey, poplin, and nothing you have to think about.' },
  'Soirée': { image: IMG.redGown, blurb: 'Evening pieces with internal structure, made in limited numbers.' },
};

const Collections = () => {
  const { products } = useStore();
  useReveal();
  useSeo({
    title: 'Collections — Seasonal Edits',
    description: 'Explore the ÉLAN STUDIO collections: Atelier Essentials, Festive Atelier, Winter Atelier, Resort Edit, Everyday Studio and Soirée.',
    image: IMG.lehenga,
  });

  const active = products.filter((p) => p.active);
  const names = [...new Set(active.map((p) => p.collection))];

  return (
    <>
      <section className="border-b border-sand-200 bg-ivory-200">
        <div className="container-wide py-16 text-center sm:py-24">
          <p className="eyebrow mb-4">The archive</p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl">Collections</h1>
          <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-charcoal-500">
            Six edits, each with its own fabric story and production run. Some return every year; some never do.
          </p>
        </div>
      </section>

      {names.map((name, index) => {
        const meta = COLLECTION_META[name] ?? { image: IMG.hangers, blurb: '' };
        const items = active.filter((p) => p.collection === name);
        return (
          <section key={name} className={index % 2 === 1 ? 'bg-ivory-200' : ''}>
            <div className="container-wide py-16 lg:py-24">
              <div className={`mb-12 grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${index % 2 === 1 ? 'lg:[&>*:first-child]:order-2' : ''}`} data-reveal>
                <div className="relative aspect-[4/3] overflow-hidden bg-sand-100 lg:aspect-[5/4]">
                  <img src={img(meta.image, 900, 720)} alt={name} loading="lazy" className="h-full w-full object-cover" />
                </div>
                <div>
                  <p className="eyebrow mb-4">{items.length} {items.length === 1 ? 'piece' : 'pieces'}</p>
                  <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem]">{name}</h2>
                  <p className="mt-5 max-w-md text-sm leading-relaxed text-charcoal-500">{meta.blurb}</p>
                  <Link to={`/search?q=${encodeURIComponent(name)}`} className="btn-outline mt-8">
                    Shop the edit <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
                {items.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            </div>
          </section>
        );
      })}

      <section className="container-wide py-20 text-center">
        <SectionHeading eyebrow="Everything in one place" title="Not sure where to start?"
          description="Browse the full catalogue and filter by size, colour, price and availability." />
        <Link to="/shop" className="btn-primary">Shop all pieces</Link>
      </section>
    </>
  );
};

export default Collections;
