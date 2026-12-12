import { useState, type FormEvent } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { Heart, LogOut, MapPin, Package, Settings, ShoppingBag, Trash2, User as UserIcon, Plus, Truck, RotateCcw, X } from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { OrderStatusTrail, StatusPill } from '../../components/shop/OrderStatusTrail';
import { Breadcrumbs, EmptyState } from '../../components/ui/Primitives';
import { useSeo } from '../../hooks/useSeo';
import { formatDate, img, initials, inr } from '../../lib/format';
import { INDIAN_STATES, isIndianPhone, isPincode, isStrongEnough, required } from '../../lib/validation';
import type { Address } from '../../lib/types';

const NAV = [
  { to: '/account', label: 'Overview', Icon: UserIcon, end: true },
  { to: '/account/orders', label: 'Orders', Icon: Package, end: false },
  { to: '/account/addresses', label: 'Addresses', Icon: MapPin, end: false },
  { to: '/account/settings', label: 'Settings', Icon: Settings, end: false },
];

/* ------------------------------- overview ------------------------------- */
const Overview = () => {
  const { currentUser, myOrders, wishlist, cartCount } = useStore();
  if (!currentUser) return null;
  const recent = myOrders.slice(0, 3);

  return (
    <div>
      <h1 className="mb-2 text-3xl sm:text-4xl">Hello, {currentUser.name.split(' ')[0]}</h1>
      <p className="mb-9 text-sm text-charcoal-500">Here is everything happening with your account.</p>

      <div className="mb-10 grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Orders placed', value: myOrders.length, to: '/account/orders', Icon: Package },
          { label: 'Wishlist pieces', value: wishlist.length, to: '/wishlist', Icon: Heart },
          { label: 'Items in bag', value: cartCount, to: '/cart', Icon: ShoppingBag },
        ].map(({ label, value, to, Icon }) => (
          <Link key={label} to={to} className="border border-sand-200 bg-white p-5 transition-colors hover:border-charcoal-800">
            <Icon size={18} strokeWidth={1.3} className="mb-4 text-charcoal-400" />
            <p className="font-display text-3xl text-charcoal-900">{value}</p>
            <p className="mt-1 text-[11px] uppercase tracking-widest text-charcoal-400">{label}</p>
          </Link>
        ))}
      </div>

      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-display text-xl">Recent orders</h2>
        <Link to="/account/orders" className="text-[11px] uppercase tracking-widest text-charcoal-500 underline underline-offset-4 hover:text-charcoal-900">View all</Link>
      </div>
      {recent.length === 0 ? (
        <div className="border border-dashed border-sand-300 p-10 text-center">
          <p className="text-sm text-charcoal-500">You have not placed an order yet.</p>
          <Link to="/shop" className="btn-primary mt-5">Start shopping</Link>
        </div>
      ) : (
        <ul className="divide-y divide-sand-200 border-y border-sand-200">
          {recent.map((order) => (
            <li key={order.id} className="flex flex-wrap items-center gap-4 py-4">
              <div className="flex -space-x-3">
                {order.items.slice(0, 3).map((item, i) => (
                  <img key={i} src={img(item.image, 90, 120)} alt="" className="w-12 border-2 border-ivory object-cover" style={{ aspectRatio: '3/4' }} />
                ))}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-charcoal-800">{order.number}</p>
                <p className="text-xs text-charcoal-400">{formatDate(order.placedAt)} · {order.items.length} {order.items.length === 1 ? 'item' : 'items'} · {inr(order.total)}</p>
              </div>
              <StatusPill status={order.status} />
              <Link to={`/account/orders/${order.id}`} className="text-[11px] uppercase tracking-widest text-charcoal-600 underline underline-offset-4 hover:text-charcoal-900">Details</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

/* -------------------------------- orders -------------------------------- */
const Orders = () => {
  const { myOrders } = useStore();
  const [filter, setFilter] = useState<'all' | 'active' | 'delivered' | 'cancelled'>('all');

  const filtered = myOrders.filter((o) => {
    if (filter === 'active') return !['Delivered', 'Cancelled'].includes(o.status);
    if (filter === 'delivered') return o.status === 'Delivered';
    if (filter === 'cancelled') return o.status === 'Cancelled';
    return true;
  });

  return (
    <div>
      <h1 className="mb-2 text-3xl sm:text-4xl">Your orders</h1>
      <p className="mb-8 text-sm text-charcoal-500">Track shipments, request returns and download details.</p>

      <div className="mb-7 flex flex-wrap gap-2">
        {(['all', 'active', 'delivered', 'cancelled'] as const).map((key) => (
          <button key={key} type="button" onClick={() => setFilter(key)}
            className={`border px-4 py-2 text-[11px] uppercase tracking-widest transition-colors ${filter === key ? 'border-charcoal-900 bg-charcoal-900 text-ivory' : 'border-sand-200 text-charcoal-600 hover:border-charcoal-800'}`}>
            {key}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<Package size={26} strokeWidth={1.2} />} title="No orders here yet"
          description="When you place an order it will appear here with live tracking."
          action={<Link to="/shop" className="btn-primary">Browse the catalogue</Link>} />
      ) : (
        <ul className="space-y-4">
          {filtered.map((order) => (
            <li key={order.id} className="border border-sand-200 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sand-100 px-5 py-4">
                <div>
                  <p className="text-sm text-charcoal-900">{order.number}</p>
                  <p className="mt-0.5 text-xs text-charcoal-400">Placed {formatDate(order.placedAt)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <StatusPill status={order.status} />
                  {order.returnStatus !== 'None' && <StatusPill status={order.returnStatus} />}
                  <Link to={`/account/orders/${order.id}`} className="btn-ghost btn-sm">View details</Link>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4 px-5 py-4">
                <div className="flex -space-x-3">
                  {order.items.slice(0, 4).map((item, i) => (
                    <img key={i} src={img(item.image, 90, 120)} alt="" className="w-12 border-2 border-white object-cover" style={{ aspectRatio: '3/4' }} />
                  ))}
                </div>
                <p className="flex-1 text-xs text-charcoal-500">
                  {order.items.map((i) => i.name).slice(0, 2).join(', ')}{order.items.length > 2 ? ` +${order.items.length - 2} more` : ''}
                </p>
                <p className="text-sm text-charcoal-900">{inr(order.total)}</p>
              </div>
              {order.trackingId && (
                <p className="flex items-center gap-2 border-t border-sand-100 px-5 py-3 text-xs text-charcoal-500">
                  <Truck size={13} strokeWidth={1.5} /> {order.courier} · AWB {order.trackingId}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

/* ----------------------------- order detail ----------------------------- */
const OrderDetail = () => {
  const { orderId } = useParams();
  const { myOrders, requestCancellation, requestReturn } = useStore();
  const order = myOrders.find((o) => o.id === orderId);
  if (!order) return <Navigate to="/account/orders" replace />;

  const canCancel = ['Pending', 'Confirmed', 'Processing'].includes(order.status) && !order.cancellationRequested;
  const canReturn = order.status === 'Delivered' && order.returnStatus === 'None';

  return (
    <div>
      <Link to="/account/orders" className="mb-6 inline-flex text-[11px] uppercase tracking-widest text-charcoal-500 hover:text-charcoal-900">← All orders</Link>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl">{order.number}</h1>
          <p className="mt-1.5 text-sm text-charcoal-500">Placed {formatDate(order.placedAt)} · {order.paymentStatus}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusPill status={order.status} />
          {order.returnStatus !== 'None' && <StatusPill status={order.returnStatus} />}
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_280px]">
        <div>
          <ul className="divide-y divide-sand-100 border-y border-sand-200">
            {order.items.map((item, i) => (
              <li key={i} className="flex items-center gap-4 py-4">
                <Link to={`/product/${item.slug}`}><img src={img(item.image, 120, 160)} alt="" className="w-16 object-cover" style={{ aspectRatio: '3/4' }} /></Link>
                <div className="min-w-0 flex-1">
                  <Link to={`/product/${item.slug}`} className="text-sm text-charcoal-800 hover:underline">{item.name}</Link>
                  <p className="mt-1 text-xs text-charcoal-400">{item.colour} · Size {item.size} · Qty {item.quantity}</p>
                </div>
                <p className="text-sm">{inr(item.unitPrice * item.quantity)}</p>
              </li>
            ))}
          </ul>

          {order.trackingId && (
            <div className="mt-8 flex items-start gap-3 border border-sand-200 bg-white p-5">
              <Truck size={18} strokeWidth={1.4} className="mt-0.5 shrink-0 text-charcoal-500" />
              <div>
                <p className="text-sm text-charcoal-800">Shipment tracking</p>
                <p className="mt-1 text-xs text-charcoal-500">{order.courier} · AWB {order.trackingId}</p>
                <p className="mt-2 text-xs text-charcoal-400">Tracking links are simulated in demo mode.</p>
              </div>
            </div>
          )}

          <h2 className="mb-5 mt-10 font-display text-xl">Order timeline</h2>
          <OrderStatusTrail order={order} />

          <div className="mt-9 flex flex-wrap gap-3">
            {canCancel && (
              <button type="button" onClick={() => requestCancellation(order.id)} className="btn-outline btn-sm"><X size={13} /> Request cancellation</button>
            )}
            {canReturn && (
              <button type="button" onClick={() => requestReturn(order.id)} className="btn-outline btn-sm"><RotateCcw size={13} /> Request return</button>
            )}
            <Link to="/contact" className="btn-ghost btn-sm">Need help?</Link>
          </div>
          {order.cancellationRequested && order.status !== 'Cancelled' && (
            <p className="mt-4 text-xs text-charcoal-500">A cancellation request is under review — our team will respond within 24 hours.</p>
          )}
        </div>

        <aside className="space-y-6">
          <div className="border border-sand-200 bg-white p-5">
            <h3 className="mb-4 text-[11px] uppercase tracking-widest text-charcoal-700">Payment summary</h3>
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between"><dt className="text-charcoal-500">Subtotal</dt><dd>{inr(order.subtotal)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between text-olive-500"><dt>Discount</dt><dd>−{inr(order.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-charcoal-500">Shipping</dt><dd>{order.shipping === 0 ? 'Free' : inr(order.shipping)}</dd></div>
              <div className="flex justify-between border-t border-sand-200 pt-3"><dt>Total</dt><dd className="font-display text-lg">{inr(order.total)}</dd></div>
            </dl>
          </div>
          <div className="border border-sand-200 bg-white p-5">
            <h3 className="mb-3 text-[11px] uppercase tracking-widest text-charcoal-700">Delivery address</h3>
            <p className="text-sm leading-relaxed text-charcoal-600">
              {order.address.fullName}<br />{order.address.line1}<br />{order.address.city}, {order.address.state} {order.address.pincode}<br />{order.address.phone}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};

/* ------------------------------ addresses ------------------------------- */
const emptyForm: Omit<Address, 'id'> = { label: 'Home', fullName: '', phone: '', line1: '', line2: '', landmark: '', city: '', state: '', pincode: '', isDefault: false };

const Addresses = () => {
  const { currentUser, saveAddress, deleteAddress, setDefaultAddress, toast } = useStore();
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Address, 'id'>>(emptyForm);
  const [open, setOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  if (!currentUser) return null;

  const startNew = () => { setForm({ ...emptyForm, fullName: currentUser.name, phone: currentUser.phone ?? '' }); setEditing(null); setOpen(true); setErrors({}); };
  const startEdit = (a: Address) => { const { id, ...rest } = a; setForm(rest); setEditing(id); setOpen(true); setErrors({}); };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!required(form.fullName)) next.fullName = 'Required.';
    if (!isIndianPhone(form.phone)) next.phone = 'Enter a valid 10-digit mobile number.';
    if (!required(form.line1)) next.line1 = 'Required.';
    if (!required(form.city)) next.city = 'Required.';
    if (!required(form.state)) next.state = 'Select a state.';
    if (!isPincode(form.pincode)) next.pincode = 'Enter a valid 6-digit PIN code.';
    setErrors(next);
    if (Object.keys(next).length) return;
    saveAddress(editing ? { ...form, id: editing } : form);
    toast(editing ? 'Address updated.' : 'Address saved.', 'success');
    setOpen(false);
  };

  const cls = (k: string) => `field ${errors[k] ? 'border-blush-400' : ''}`;

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl">Saved addresses</h1>
          <p className="mt-1.5 text-sm text-charcoal-500">Used to speed up checkout.</p>
        </div>
        <button type="button" onClick={startNew} className="btn-primary btn-sm"><Plus size={13} /> Add address</button>
      </div>

      {currentUser.addresses.length === 0 && !open ? (
        <EmptyState icon={<MapPin size={26} strokeWidth={1.2} />} title="No saved addresses"
          description="Add one now and checkout will be two taps faster next time."
          action={<button type="button" onClick={startNew} className="btn-primary">Add your first address</button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {currentUser.addresses.map((a) => (
            <div key={a.id} className="border border-sand-200 bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-widest text-charcoal-400">{a.label}</span>
                {a.isDefault && <span className="text-[10px] uppercase tracking-widest text-olive-500">Default</span>}
              </div>
              <p className="text-sm text-charcoal-900">{a.fullName}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-charcoal-500">
                {a.line1}{a.line2 ? `, ${a.line2}` : ''}<br />{a.city}, {a.state} {a.pincode}<br />{a.phone}
              </p>
              <div className="mt-4 flex flex-wrap gap-3 border-t border-sand-100 pt-4 text-[11px] uppercase tracking-widest">
                <button type="button" onClick={() => startEdit(a)} className="text-charcoal-600 hover:text-charcoal-900">Edit</button>
                {!a.isDefault && <button type="button" onClick={() => setDefaultAddress(a.id)} className="text-charcoal-600 hover:text-charcoal-900">Set default</button>}
                <button type="button" onClick={() => { deleteAddress(a.id); toast('Address removed.', 'info'); }} className="ml-auto flex items-center gap-1.5 text-charcoal-400 hover:text-blush-500"><Trash2 size={12} /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {open && (
        <form onSubmit={submit} noValidate className="mt-8 border border-sand-200 bg-white p-6">
          <h2 className="mb-6 font-display text-xl">{editing ? 'Edit address' : 'New address'}</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="a-label" className="field-label">Label</label>
              <select id="a-label" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} className="field">
                {['Home', 'Office', 'Other'].map((l) => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="a-name" className="field-label">Full name</label>
              <input id="a-name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className={cls('fullName')} />
            </div>
            <div>
              <label htmlFor="a-phone" className="field-label">Mobile number</label>
              <input id="a-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={cls('phone')} />
              {errors.phone && <p className="mt-1.5 text-xs text-blush-500">{errors.phone}</p>}
            </div>
            <div>
              <label htmlFor="a-pin" className="field-label">PIN code</label>
              <input id="a-pin" maxLength={6} inputMode="numeric" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, '') })} className={cls('pincode')} />
              {errors.pincode && <p className="mt-1.5 text-xs text-blush-500">{errors.pincode}</p>}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="a-line1" className="field-label">Flat, house no., building</label>
              <input id="a-line1" value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} className={cls('line1')} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="a-line2" className="field-label">Area, street <span className="text-charcoal-300">(optional)</span></label>
              <input id="a-line2" value={form.line2} onChange={(e) => setForm({ ...form, line2: e.target.value })} className="field" />
            </div>
            <div>
              <label htmlFor="a-city" className="field-label">City</label>
              <input id="a-city" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={cls('city')} />
            </div>
            <div>
              <label htmlFor="a-state" className="field-label">State</label>
              <select id="a-state" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className={cls('state')}>
                <option value="">Select a state</option>
                {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm text-charcoal-600">
            <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} className="h-4 w-4 accent-charcoal-800" />
            Make this my default address
          </label>
          <div className="mt-7 flex gap-3">
            <button type="submit" className="btn-primary">Save address</button>
            <button type="button" onClick={() => setOpen(false)} className="btn-ghost px-6 py-4">Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
};

/* ------------------------------- settings ------------------------------- */
const SettingsPage = () => {
  const { currentUser, updateProfile, changePassword, toast, resetDemoData } = useStore();
  const [name, setName] = useState(currentUser?.name ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [optIn, setOptIn] = useState(currentUser?.marketingOptIn ?? false);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  if (!currentUser) return null;

  const saveProfile = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!required(name)) errs.name = 'Enter your name.';
    if (phone && !isIndianPhone(phone)) errs.phone = 'Enter a valid 10-digit mobile number.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    updateProfile({ name, phone, marketingOptIn: optIn });
    toast('Profile updated.', 'success');
  };

  const savePassword = (e: FormEvent) => {
    e.preventDefault();
    if (!isStrongEnough(next)) { setErrors({ next: 'Use at least 8 characters.' }); return; }
    const result = changePassword(current, next);
    toast(result.message, result.ok ? 'success' : 'error');
    if (result.ok) { setCurrent(''); setNext(''); setErrors({}); } else setErrors({ current: result.message });
  };

  return (
    <div>
      <h1 className="mb-2 text-3xl sm:text-4xl">Account settings</h1>
      <p className="mb-9 text-sm text-charcoal-500">Manage your details and preferences.</p>

      <form onSubmit={saveProfile} noValidate className="mb-10 border border-sand-200 bg-white p-6">
        <h2 className="mb-6 font-display text-xl">Profile</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="s-name" className="field-label">Full name</label>
            <input id="s-name" value={name} onChange={(e) => setName(e.target.value)} className="field" />
            {errors.name && <p className="mt-1.5 text-xs text-blush-500">{errors.name}</p>}
          </div>
          <div>
            <label htmlFor="s-phone" className="field-label">Mobile number</label>
            <input id="s-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="field" />
            {errors.phone && <p className="mt-1.5 text-xs text-blush-500">{errors.phone}</p>}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="s-email" className="field-label">Email address</label>
            <input id="s-email" value={currentUser.email} disabled className="field bg-sand-100 text-charcoal-400" />
            <p className="mt-1.5 text-xs text-charcoal-400">Email changes require verification — not available in demo mode.</p>
          </div>
        </div>
        <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm text-charcoal-600">
          <input type="checkbox" checked={optIn} onChange={(e) => setOptIn(e.target.checked)} className="h-4 w-4 accent-charcoal-800" />
          Send me new collection previews and private sale invitations
        </label>
        <button type="submit" className="btn-primary mt-7">Save changes</button>
      </form>

      <form onSubmit={savePassword} noValidate className="mb-10 border border-sand-200 bg-white p-6">
        <h2 className="mb-6 font-display text-xl">Password</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="s-current" className="field-label">Current password</label>
            <input id="s-current" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} className="field" autoComplete="current-password" />
            {errors.current && <p className="mt-1.5 text-xs text-blush-500">{errors.current}</p>}
          </div>
          <div>
            <label htmlFor="s-next" className="field-label">New password</label>
            <input id="s-next" type="password" value={next} onChange={(e) => setNext(e.target.value)} className="field" autoComplete="new-password" />
            {errors.next && <p className="mt-1.5 text-xs text-blush-500">{errors.next}</p>}
          </div>
        </div>
        <button type="submit" className="btn-outline mt-7">Update password</button>
      </form>

      <div className="border border-sand-300 bg-sand-100/50 p-6">
        <h2 className="mb-2 font-display text-xl">Demo controls</h2>
        <p className="mb-5 text-sm leading-relaxed text-charcoal-500">
          Restore every product, order, coupon and account to the original seeded dataset. This clears anything you have added in this browser.
        </p>
        <button type="button" onClick={resetDemoData} className="btn-ghost btn-sm">Reset demo data</button>
      </div>
    </div>
  );
};

/* -------------------------------- shell --------------------------------- */
const Account = () => {
  const { currentUser, logout } = useStore();
  const navigate = useNavigate();
  useSeo({ title: 'My Account', description: 'Manage your ÉLAN STUDIO orders, addresses and preferences.', noIndex: true });

  if (!currentUser) return <Navigate to="/login" replace />;

  return (
    <div className="container-wide py-10 lg:py-14">
      <Breadcrumbs trail={[{ label: 'Home', to: '/' }, { label: 'My Account' }]} />
      <div className="mt-8 grid gap-10 lg:grid-cols-[230px_1fr] lg:gap-16">
        <aside>
          <div className="mb-7 flex items-center gap-3 border-b border-sand-200 pb-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-charcoal-900 text-sm text-ivory">{initials(currentUser.name)}</span>
            <div className="min-w-0">
              <p className="truncate text-sm text-charcoal-900">{currentUser.name}</p>
              <p className="truncate text-xs text-charcoal-400">{currentUser.email}</p>
            </div>
          </div>
          <nav className="hide-scrollbar flex gap-1 overflow-x-auto lg:flex-col" aria-label="Account">
            {NAV.map(({ to, label, Icon, end }) => (
              <NavLink key={to} to={to} end={end}
                className={({ isActive }) => `flex shrink-0 items-center gap-3 px-3 py-3 text-[11px] uppercase tracking-widest transition-colors ${isActive ? 'bg-charcoal-900 text-ivory lg:bg-transparent lg:text-charcoal-900' : 'text-charcoal-500 hover:text-charcoal-900'}`}>
                <Icon size={15} strokeWidth={1.4} /> {label}
              </NavLink>
            ))}
            {currentUser.role === 'admin' && (
              <NavLink to="/admin" className="flex shrink-0 items-center gap-3 px-3 py-3 text-[11px] uppercase tracking-widest text-charcoal-500 hover:text-charcoal-900">
                <Settings size={15} strokeWidth={1.4} /> Admin
              </NavLink>
            )}
            <button type="button" onClick={() => { logout(); navigate('/'); }}
              className="flex shrink-0 items-center gap-3 px-3 py-3 text-[11px] uppercase tracking-widest text-charcoal-500 hover:text-blush-500">
              <LogOut size={15} strokeWidth={1.4} /> Sign out
            </button>
          </nav>
        </aside>

        <div>
          <Routes>
            <Route index element={<Overview />} />
            <Route path="orders" element={<Orders />} />
            <Route path="orders/:orderId" element={<OrderDetail />} />
            <Route path="addresses" element={<Addresses />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/account" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default Account;
