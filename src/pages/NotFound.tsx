import { Link } from 'react-router-dom';
import { useStore } from '../store/StoreContext';
import { ProductCard } from '../components/shop/ProductCard';
import { useSeo } from '../hooks/useSeo';
import { img } from '../lib/format';
import { IMG } from '../data/images';

const NotFound = () => {
  const { products } = useStore();
  useSeo({ title: 'Page not found', description: 'The page you were looking for does not exist.', noIndex: true });
  const picks = products.filter((p) => p.active && p.bestSeller).slice(0, 4);

  return (
    <>
      <section className="grid lg:grid-cols-2">
        <div className="flex min-h-[55vh] items-center px-6 py-16 sm:px-12 lg:px-16 xl:px-24">
          <div className="max-w-md">
            <p className="eyebrow mb-4">Error 404</p>
            <h1 className="text-5xl leading-none sm:text-6xl lg:text-7xl">Lost the<br /><em className="font-light italic text-charcoal-600">thread.</em></h1>
            <p className="mt-6 text-sm leading-relaxed text-charcoal-500">
              The page you were looking for has moved, sold out, or never existed. Let us point you somewhere better.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/" className="btn-primary">Back to home</Link>
              <Link to="/shop" className="btn-outline">Shop all pieces</Link>
            </div>
          </div>
        </div>
        <div className="relative min-h-[40vh] lg:min-h-[70vh]">
          <img src={img(IMG.editorialHat, 1000, 1200, 80)} alt="" className="h-full w-full object-cover" />
        </div>
      </section>
      <section className="container-wide py-16 lg:py-24">
        <p className="eyebrow mb-8">While you are here — our best sellers</p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {picks.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>
    </>
  );
};

export default NotFound;
