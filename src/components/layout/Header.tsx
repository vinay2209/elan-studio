import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, User, X, ChevronRight } from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { CATEGORIES } from '../../data/catalog';
import { useLockBody } from '../../hooks/useMediaQuery';
import { img } from '../../lib/format';

const ANNOUNCEMENTS = [
  'Complimentary shipping on orders above ₹2,499',
  'Festive Atelier — up to 25% off selected pieces',
  'Use code ELAN10 for 10% off your first order',
  'Easy 14-day returns across India',
];

export const Header = ({ onOpenSearch, onOpenCart }: { onOpenSearch: () => void; onOpenCart: () => void }) => {
  const { cartCount, wishlist, currentUser } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  useLockBody(menuOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); setShopOpen(false); }, [location.pathname, location.search]);

  const navLink = ({ isActive }: { isActive: boolean }) =>
    `link-underline py-2 text-[11px] uppercase tracking-widest transition-colors ${isActive ? 'text-charcoal-900 after:w-full' : 'text-charcoal-600 hover:text-charcoal-900'}`;

  return (
    <header className="sticky top-0 z-40">
      <div className="overflow-hidden bg-charcoal-900 text-ivory">
        <div className="flex whitespace-nowrap py-2.5 animate-marquee" style={{ width: 'max-content' }}>
          {[...ANNOUNCEMENTS, ...ANNOUNCEMENTS].map((text, i) => (
            <span key={i} className="px-8 text-[10px] uppercase tracking-widest text-ivory/85">{text}</span>
          ))}
        </div>
      </div>

      <div className={`border-b transition-all duration-500 ease-silk ${scrolled ? 'border-sand-200 bg-ivory/95 backdrop-blur-md' : 'border-transparent bg-ivory'}`}>
        <div className="container-wide">
          <div className={`grid grid-cols-[1fr_auto_1fr] items-center transition-all duration-500 ease-silk ${scrolled ? 'h-16' : 'h-20 lg:h-24'}`}>
            <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
              <NavLink to="/shop?sort=newest" className={navLink}>New In</NavLink>
              <div className="relative" onMouseEnter={() => setShopOpen(true)} onMouseLeave={() => setShopOpen(false)}>
                <NavLink to="/shop" className={navLink} aria-expanded={shopOpen} aria-haspopup="true">Shop</NavLink>
                {shopOpen && (
                  <div className="absolute -left-6 top-full z-50 w-[620px] animate-slide-down border border-sand-200 bg-white p-7 shadow-lift">
                    <div className="grid grid-cols-[1.1fr_1fr] gap-7">
                      <div>
                        <p className="eyebrow mb-4">Categories</p>
                        <ul className="grid grid-cols-2 gap-x-6 gap-y-3">
                          {CATEGORIES.map((c) => (
                            <li key={c.slug}>
                              <Link to={`/shop/${c.slug}`} className="group flex items-center justify-between py-1 text-sm text-charcoal-700 transition-colors hover:text-charcoal-900">
                                {c.name}
                                <ChevronRight size={13} className="-translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                              </Link>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-6 flex gap-5 border-t border-sand-100 pt-5 text-[11px] uppercase tracking-widest">
                          <Link to="/shop?filter=sale" className="text-blush-500 hover:text-charcoal-900">Sale</Link>
                          <Link to="/shop?sort=best-selling" className="text-charcoal-600 hover:text-charcoal-900">Best Sellers</Link>
                          <Link to="/collections" className="text-charcoal-600 hover:text-charcoal-900">Collections</Link>
                        </div>
                      </div>
                      <Link to="/collections" className="group relative overflow-hidden">
                        <img src={img(CATEGORIES[4].image, 420, 520)} alt="Festive Atelier collection" loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 ease-silk group-hover:scale-[1.04]" />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal-900/80 to-transparent p-5">
                          <p className="text-[10px] uppercase tracking-widest text-ivory/70">Collection</p>
                          <p className="font-display text-xl text-ivory">Festive Atelier</p>
                        </div>
                      </Link>
                    </div>
                  </div>
                )}
              </div>
              <NavLink to="/shop/ethnic-wear" className={navLink}>Ethnic</NavLink>
              <NavLink to="/collections" className={navLink}>Collections</NavLink>
              <NavLink to="/about" className={navLink}>About</NavLink>
            </nav>

            <button type="button" onClick={() => setMenuOpen(true)} className="flex h-10 w-10 items-center justify-center -ml-2 text-charcoal-800 lg:hidden" aria-label="Open menu">
              <Menu size={20} strokeWidth={1.3} />
            </button>

            <Link to="/" className="justify-self-center text-center" aria-label="ÉLAN STUDIO home">
              <span className={`block font-display tracking-brand text-charcoal-900 transition-all duration-500 ease-silk ${scrolled ? 'text-xl' : 'text-2xl lg:text-[1.75rem]'}`}>ÉLAN</span>
              <span className="mt-0.5 block text-[8px] uppercase tracking-brand text-charcoal-400">Studio</span>
            </Link>

            <div className="flex items-center justify-end gap-1 sm:gap-2">
              <button type="button" onClick={onOpenSearch} className="flex h-10 w-10 items-center justify-center text-charcoal-700 transition-colors hover:text-charcoal-900" aria-label="Search products">
                <Search size={19} strokeWidth={1.3} />
              </button>
              <button type="button" onClick={() => navigate(currentUser ? '/account' : '/login')} className="hidden h-10 w-10 items-center justify-center text-charcoal-700 transition-colors hover:text-charcoal-900 sm:flex" aria-label={currentUser ? 'Your account' : 'Sign in'}>
                <User size={19} strokeWidth={1.3} />
              </button>
              <Link to="/wishlist" className="relative flex h-10 w-10 items-center justify-center text-charcoal-700 transition-colors hover:text-charcoal-900" aria-label={`Wishlist, ${wishlist.length} items`}>
                <Heart size={19} strokeWidth={1.3} />
                {wishlist.length > 0 && <span className="absolute right-1 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-blush-400 px-1 text-[9px] font-medium text-white">{wishlist.length}</span>}
              </Link>
              <button type="button" onClick={onOpenCart} className="relative flex h-10 w-10 items-center justify-center text-charcoal-700 transition-colors hover:text-charcoal-900" aria-label={`Shopping bag, ${cartCount} items`}>
                <ShoppingBag size={19} strokeWidth={1.3} />
                {cartCount > 0 && <span className="absolute right-1 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-charcoal-900 px-1 text-[9px] font-medium text-ivory">{cartCount}</span>}
              </button>
            </div>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-charcoal-900/40 animate-fade-in" onClick={() => setMenuOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-ivory animate-slide-in-right" style={{ animationName: 'fade-in' }}>
            <div className="flex items-center justify-between border-b border-sand-200 px-6 py-5">
              <span className="font-display text-xl tracking-brand">ÉLAN</span>
              <button type="button" onClick={() => setMenuOpen(false)} className="p-2" aria-label="Close menu"><X size={20} strokeWidth={1.3} /></button>
            </div>
            <nav className="flex-1 overflow-y-auto px-6 py-6" aria-label="Mobile">
              <Link to="/shop?sort=newest" className="block border-b border-sand-100 py-4 font-display text-2xl">New In</Link>
              {CATEGORIES.map((c) => (
                <Link key={c.slug} to={`/shop/${c.slug}`} className="flex items-center justify-between border-b border-sand-100 py-4 font-display text-2xl">
                  {c.name}<ChevronRight size={16} className="text-charcoal-300" />
                </Link>
              ))}
              <Link to="/collections" className="block border-b border-sand-100 py-4 font-display text-2xl">Collections</Link>
              <div className="mt-8 flex flex-col gap-4 text-[11px] uppercase tracking-widest text-charcoal-500">
                <Link to={currentUser ? '/account' : '/login'}>{currentUser ? 'My Account' : 'Sign In'}</Link>
                <Link to="/account/orders">Track Order</Link>
                <Link to="/about">About Us</Link>
                <Link to="/contact">Contact</Link>
                <Link to="/faq">FAQ</Link>
              </div>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
};
