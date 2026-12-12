import { useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import {
  BarChart3, Boxes, LayoutDashboard, LogOut, Menu, Package, ShoppingCart, Tag, Users, X, ExternalLink, ShieldAlert,
} from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { useSeo } from '../../hooks/useSeo';
import { initials } from '../../lib/format';
import AdminDashboard from './Dashboard';
import AdminProducts from './Products';
import AdminInventory from './Inventory';
import AdminOrders from './Orders';
import AdminCustomers from './Customers';
import AdminCoupons from './Coupons';
import AdminAnalytics from './Analytics';
import AdminLogin from './AdminLogin';

const NAV = [
  { to: '/admin', label: 'Dashboard', Icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', Icon: ShoppingCart, end: false },
  { to: '/admin/products', label: 'Products', Icon: Package, end: false },
  { to: '/admin/inventory', label: 'Inventory', Icon: Boxes, end: false },
  { to: '/admin/customers', label: 'Customers', Icon: Users, end: false },
  { to: '/admin/coupons', label: 'Coupons', Icon: Tag, end: false },
  { to: '/admin/analytics', label: 'Analytics', Icon: BarChart3, end: false },
];

const AdminApp = () => {
  const { currentUser, isAdmin, logout, orders } = useStore();
  const navigate = useNavigate();
  const [navOpen, setNavOpen] = useState(false);
  useSeo({ title: 'Admin Dashboard', description: 'ÉLAN STUDIO store administration.', noIndex: true });

  if (!currentUser) return <AdminLogin />;

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-ivory px-6 text-center">
        <ShieldAlert size={38} strokeWidth={1.2} className="mb-5 text-blush-500" />
        <h1 className="mb-3 text-3xl">Restricted area</h1>
        <p className="mb-8 max-w-md text-sm leading-relaxed text-charcoal-500">
          Your account does not have administrator access. If you believe this is a mistake, contact the store owner.
        </p>
        <div className="flex gap-3">
          <Link to="/" className="btn-primary">Back to store</Link>
          <button type="button" onClick={() => { logout(); navigate('/admin'); }} className="btn-outline">Switch account</button>
        </div>
      </div>
    );
  }

  const pendingCount = orders.filter((o) => ['Pending', 'Confirmed', 'Processing'].includes(o.status)).length;

  const NavList = () => (
    <nav className="space-y-1" aria-label="Admin">
      {NAV.map(({ to, label, Icon, end }) => (
        <NavLink key={to} to={to} end={end} onClick={() => setNavOpen(false)}
          className={({ isActive }) => `flex items-center gap-3 px-4 py-3 text-[11px] uppercase tracking-widest transition-colors ${isActive ? 'bg-charcoal-800 text-ivory' : 'text-charcoal-300 hover:bg-charcoal-800/50 hover:text-ivory'}`}>
          <Icon size={16} strokeWidth={1.4} />
          <span className="flex-1">{label}</span>
          {label === 'Orders' && pendingCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blush-400 px-1.5 text-[10px] text-white">{pendingCount}</span>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-ivory-200">
      <aside className="hidden w-60 shrink-0 flex-col bg-charcoal-900 lg:flex">
        <div className="border-b border-charcoal-700/60 px-5 py-6">
          <Link to="/admin" className="block">
            <span className="block font-display text-xl tracking-brand text-ivory">ÉLAN</span>
            <span className="mt-1 block text-[8px] uppercase tracking-brand text-charcoal-400">Studio · Admin</span>
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto py-5"><NavList /></div>
        <div className="border-t border-charcoal-700/60 p-4">
          <Link to="/" className="mb-2 flex items-center gap-2.5 px-2 py-2 text-[11px] uppercase tracking-widest text-charcoal-300 hover:text-ivory">
            <ExternalLink size={14} strokeWidth={1.4} /> View storefront
          </Link>
          <div className="flex items-center gap-3 border-t border-charcoal-700/60 px-2 pt-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-charcoal-700 text-xs text-ivory">{initials(currentUser.name)}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-ivory">{currentUser.name}</p>
              <p className="truncate text-[10px] text-charcoal-400">Administrator</p>
            </div>
            <button type="button" onClick={() => { logout(); navigate('/'); }} aria-label="Sign out" className="text-charcoal-400 hover:text-ivory"><LogOut size={15} strokeWidth={1.4} /></button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-sand-200 bg-ivory/95 px-5 py-4 backdrop-blur lg:hidden">
          <button type="button" onClick={() => setNavOpen(true)} aria-label="Open admin menu"><Menu size={20} strokeWidth={1.3} /></button>
          <span className="font-display text-lg tracking-brand">ÉLAN · Admin</span>
          <Link to="/" aria-label="View storefront"><ExternalLink size={18} strokeWidth={1.3} /></Link>
        </header>

        {navOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-charcoal-900/50" onClick={() => setNavOpen(false)} />
            <div className="absolute inset-y-0 left-0 flex w-64 flex-col bg-charcoal-900">
              <div className="flex items-center justify-between border-b border-charcoal-700/60 px-5 py-5">
                <span className="font-display text-lg tracking-brand text-ivory">ÉLAN · Admin</span>
                <button type="button" onClick={() => setNavOpen(false)} aria-label="Close menu" className="text-charcoal-300"><X size={19} /></button>
              </div>
              <div className="flex-1 overflow-y-auto py-4"><NavList /></div>
              <button type="button" onClick={() => { logout(); navigate('/'); }} className="flex items-center gap-3 border-t border-charcoal-700/60 px-5 py-4 text-[11px] uppercase tracking-widest text-charcoal-300">
                <LogOut size={15} /> Sign out
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 px-5 py-7 sm:px-8 lg:px-10 lg:py-9">
          <Routes>
            <Route index element={<AdminDashboard />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="orders/:orderId" element={<AdminOrders />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/:productId" element={<AdminProducts />} />
            <Route path="inventory" element={<AdminInventory />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="coupons" element={<AdminCoupons />} />
            <Route path="analytics" element={<AdminAnalytics />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default AdminApp;
