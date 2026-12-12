import { Suspense, lazy, useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { BackToTop, CartDrawer, CookieConsent, SearchOverlay, Toaster, WhatsAppButton } from './components/layout/Overlays';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { Spinner } from './components/ui/Primitives';
import { useStore } from './store/StoreContext';

import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';

const Checkout = lazy(() => import('./pages/Checkout'));
const OrderConfirmation = lazy(() => import('./pages/OrderConfirmation'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const Collections = lazy(() => import('./pages/Collections'));
const SearchResults = lazy(() => import('./pages/SearchResults'));
const Auth = lazy(() => import('./pages/Auth'));
const Account = lazy(() => import('./pages/account/Account'));
const Content = lazy(() => import('./pages/Content'));
const NotFound = lazy(() => import('./pages/NotFound'));
const AdminApp = lazy(() => import('./pages/admin/AdminApp'));

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); }, [pathname]);
  return null;
};

const App = () => {
  const { ready } = useStore();
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isCheckoutRoute = location.pathname.startsWith('/checkout');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setSearchOpen(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!ready) return <Spinner label="Opening the studio" />;

  if (isAdminRoute) {
    return (
      <ErrorBoundary>
        <ScrollToTop />
        <Suspense fallback={<Spinner label="Loading dashboard" />}>
          <Routes>
            <Route path="/admin/*" element={<AdminApp />} />
          </Routes>
        </Suspense>
        <Toaster />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <ScrollToTop />
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[80] focus:bg-charcoal-900 focus:px-4 focus:py-2 focus:text-ivory">Skip to content</a>
      <Header onOpenSearch={() => setSearchOpen(true)} onOpenCart={() => setCartOpen(true)} />
      <main id="main">
        <Suspense fallback={<Spinner />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/shop/:category" element={<Shop />} />
            <Route path="/search" element={<SearchResults />} />
            <Route path="/collections" element={<Collections />} />
            <Route path="/product/:slug" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-confirmation/:orderId" element={<OrderConfirmation />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/login" element={<Auth mode="login" />} />
            <Route path="/register" element={<Auth mode="register" />} />
            <Route path="/forgot-password" element={<Auth mode="forgot" />} />
            <Route path="/reset-password" element={<Auth mode="reset" />} />
            <Route path="/account/*" element={<Account />} />
            <Route path="/about" element={<Content page="about" />} />
            <Route path="/contact" element={<Content page="contact" />} />
            <Route path="/faq" element={<Content page="faq" />} />
            <Route path="/shipping-policy" element={<Content page="shipping" />} />
            <Route path="/returns-policy" element={<Content page="returns" />} />
            <Route path="/privacy-policy" element={<Content page="privacy" />} />
            <Route path="/terms" element={<Content page="terms" />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <Toaster />
      {!isCheckoutRoute && <WhatsAppButton />}
      <BackToTop />
      <CookieConsent />
    </ErrorBoundary>
  );
};

export default App;
