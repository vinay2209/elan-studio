import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Product } from '../../lib/types';
import { ProductCard } from '../shop/ProductCard';

export const ProductRail = ({ products, priority = false }: { products: Product[]; priority?: boolean }) => {
  const scroller = useRef<HTMLDivElement>(null);

  const scrollBy = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * (el.clientWidth * 0.8), behavior: 'smooth' });
  };

  return (
    <div className="relative">
      <div ref={scroller} className="hide-scrollbar -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-5 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
        {products.map((product, i) => (
          <div key={product.id} className="w-[68vw] shrink-0 snap-start sm:w-[38vw] lg:w-[23vw] xl:w-[22rem]">
            <ProductCard product={product} priority={priority && i < 2} />
          </div>
        ))}
      </div>
      <div className="mt-6 hidden justify-end gap-2 lg:flex">
        <button type="button" onClick={() => scrollBy(-1)} aria-label="Scroll left"
          className="flex h-10 w-10 items-center justify-center border border-sand-200 text-charcoal-600 transition-colors hover:border-charcoal-800 hover:text-charcoal-900">
          <ChevronLeft size={17} strokeWidth={1.4} />
        </button>
        <button type="button" onClick={() => scrollBy(1)} aria-label="Scroll right"
          className="flex h-10 w-10 items-center justify-center border border-sand-200 text-charcoal-600 transition-colors hover:border-charcoal-800 hover:text-charcoal-900">
          <ChevronRight size={17} strokeWidth={1.4} />
        </button>
      </div>
    </div>
  );
};
