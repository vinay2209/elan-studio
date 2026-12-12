import { useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Check, ChevronLeft, CreditCard, Info, Lock, Smartphone, Truck, Wallet } from 'lucide-react';
import { useStore } from '../store/StoreContext';
import { CouponField, TotalsBlock } from '../components/shop/OrderSummary';
import { useSeo } from '../hooks/useSeo';
import { img, inr } from '../lib/format';
import { computeTotals, priceLines, SHIPPING_METHODS, type ShippingMethod } from '../lib/pricing';
import { INDIAN_STATES, isEmail, isIndianPhone, isPincode, required } from '../lib/validation';
import type { Order } from '../lib/types';

const STEPS = ['Information', 'Delivery address', 'Shipping method', 'Payment', 'Review & confirm'];

type AddressForm = Order['address'];

const emptyAddress: AddressForm = { fullName: '', phone: '', line1: '', line2: '', landmark: '', city: '', state: '', pincode: '' };

const Checkout = () => {
  const { cart, products, currentUser, couponDiscountFor, placeOrder, toast, saveAddress } = useStore();
  useSeo({ title: 'Checkout', description: 'Complete your ÉLAN STUDIO order.', noIndex: true });

  const [step, setStep] = useState(0);
  const [email, setEmail] = useState(currentUser?.email ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [name, setName] = useState(currentUser?.name ?? '');
  const [savedAddressId, setSavedAddressId] = useState<string | null>(currentUser?.addresses.find((a) => a.isDefault)?.id ?? null);
  const [address, setAddress] = useState<AddressForm>(() => {
    const def = currentUser?.addresses.find((a) => a.isDefault);
    return def ? { fullName: def.fullName, phone: def.phone, line1: def.line1, line2: def.line2, landmark: def.landmark, city: def.city, state: def.state, pincode: def.pincode } : { ...emptyAddress, fullName: currentUser?.name ?? '', phone: currentUser?.phone ?? '' };
  });
  const [shipping, setShipping] = useState<ShippingMethod>(SHIPPING_METHODS[0]);
  const [payment, setPayment] = useState<Order['paymentMethod']>('razorpay-demo');
  const [saveToAccount, setSaveToAccount] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [processing, setProcessing] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);

  const lines = useMemo(() => priceLines(cart, products), [cart, products]);
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const totals = computeTotals(lines, couponDiscountFor(subtotal), shipping);

  // The order is placed before the cart empties, so this redirect must not race it.
  if (placedOrderId) return <Navigate to={`/order-confirmation/${placedOrderId}`} replace />;
  if (lines.length === 0) return <Navigate to="/cart" replace />;

  const validateStep = (index: number): boolean => {
    const next: Record<string, string> = {};
    if (index === 0) {
      if (!isEmail(email)) next.email = 'Enter a valid email address.';
      if (!isIndianPhone(phone)) next.phone = 'Enter a valid 10-digit Indian mobile number.';
      if (!required(name)) next.name = 'Enter your full name.';
    }
    if (index === 1) {
      if (!required(address.fullName)) next.fullName = 'Recipient name is required.';
      if (!isIndianPhone(address.phone)) next.addrPhone = 'Enter a valid 10-digit Indian mobile number.';
      if (!required(address.line1)) next.line1 = 'Address line 1 is required.';
      if (!required(address.city)) next.city = 'City is required.';
      if (!required(address.state)) next.state = 'Select a state.';
      if (!isPincode(address.pincode)) next.pincode = 'Enter a valid 6-digit PIN code.';
    }
    if (index === 2 && shipping.id === 'same-day' && !['Mumbai', 'New Delhi', 'Delhi', 'Gurugram', 'Bengaluru', 'Noida'].some((c) => address.city.toLowerCase().includes(c.toLowerCase()))) {
      next.shipping = 'Same-day delivery is only available in Mumbai, Delhi NCR and Bengaluru.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const goNext = () => {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => { setErrors({}); setStep((s) => Math.max(s - 1, 0)); };

  const confirm = () => {
    if (!validateStep(0) || !validateStep(1)) { setStep(0); return; }
    setProcessing(true);
    setTimeout(() => {
      if (currentUser && saveToAccount && !savedAddressId) {
        saveAddress({ ...address, label: 'Home', isDefault: currentUser.addresses.length === 0 });
      }
      const order = placeOrder({ email, phone, customerName: name, address, shippingMethod: shipping, paymentMethod: payment });
      toast('Order placed — confirmation sent to your email (demo).', 'success');
      setPlacedOrderId(order.id);
    }, 900);
  };

  const field = (key: string) => errors[key]
    ? { 'aria-invalid': true as const, 'aria-describedby': `${key}-error`, className: 'field border-blush-400' }
    : { className: 'field' };

  const Err = ({ k }: { k: string }) => errors[k] ? <p id={`${k}-error`} role="alert" className="mt-1.5 text-xs text-blush-500">{errors[k]}</p> : null;

  return (
    <div className="container-wide py-10 lg:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl sm:text-4xl">Checkout</h1>
        <Link to="/cart" className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-charcoal-500 hover:text-charcoal-900">
          <ChevronLeft size={14} /> Back to bag
        </Link>
      </div>

      {/* stepper */}
      <ol className="mb-10 hide-scrollbar flex gap-2 overflow-x-auto border-y border-sand-200 py-4">
        {STEPS.map((label, i) => (
          <li key={label} className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={() => i < step && setStep(i)} disabled={i > step}
              className={`flex items-center gap-2 px-2 text-[11px] uppercase tracking-widest transition-colors ${i === step ? 'text-charcoal-900' : i < step ? 'text-charcoal-500 hover:text-charcoal-900' : 'text-charcoal-300'}`}>
              <span className={`flex h-6 w-6 items-center justify-center rounded-full border text-[10px] ${i < step ? 'border-charcoal-900 bg-charcoal-900 text-ivory' : i === step ? 'border-charcoal-900 text-charcoal-900' : 'border-sand-200'}`}>
                {i < step ? <Check size={11} /> : i + 1}
              </span>
              {label}
            </button>
            {i < STEPS.length - 1 && <span aria-hidden className="h-px w-5 bg-sand-200" />}
          </li>
        ))}
      </ol>

      <div className="grid gap-12 lg:grid-cols-[1fr_380px] lg:gap-16">
        <div>
          {/* ---------------------------- step 1 ---------------------------- */}
          {step === 0 && (
            <section aria-labelledby="step-info">
              <h2 id="step-info" className="mb-1 font-display text-2xl">Your information</h2>
              <p className="mb-7 text-sm text-charcoal-500">
                {currentUser ? `Signed in as ${currentUser.email}.` : <>Checking out as a guest. <Link to="/login" className="underline underline-offset-4">Sign in</Link> to use saved addresses and track orders.</>}
              </p>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="name" className="field-label">Full name</label>
                  <input id="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" {...field('name')} />
                  <Err k="name" />
                </div>
                <div>
                  <label htmlFor="email" className="field-label">Email address</label>
                  <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" {...field('email')} />
                  <Err k="email" />
                </div>
                <div>
                  <label htmlFor="phone" className="field-label">Mobile number</label>
                  <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98765 43210" autoComplete="tel" {...field('phone')} />
                  <Err k="phone" />
                </div>
              </div>
              <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-charcoal-400">
                <Info size={14} className="mt-0.5 shrink-0" /> We use your number only for delivery updates over SMS and WhatsApp.
              </p>
            </section>
          )}

          {/* ---------------------------- step 2 ---------------------------- */}
          {step === 1 && (
            <section aria-labelledby="step-address">
              <h2 id="step-address" className="mb-1 font-display text-2xl">Delivery address</h2>
              <p className="mb-7 text-sm text-charcoal-500">We deliver to all serviceable PIN codes across India.</p>

              {currentUser && currentUser.addresses.length > 0 && (
                <div className="mb-7 grid gap-3 sm:grid-cols-2">
                  {currentUser.addresses.map((a) => (
                    <button key={a.id} type="button"
                      onClick={() => { setSavedAddressId(a.id); setAddress({ fullName: a.fullName, phone: a.phone, line1: a.line1, line2: a.line2, landmark: a.landmark, city: a.city, state: a.state, pincode: a.pincode }); }}
                      className={`border p-4 text-left text-sm transition-colors ${savedAddressId === a.id ? 'border-charcoal-900 bg-white' : 'border-sand-200 hover:border-charcoal-400'}`}>
                      <span className="mb-1 block text-[10px] uppercase tracking-widest text-charcoal-400">{a.label}{a.isDefault ? ' · Default' : ''}</span>
                      <span className="block text-charcoal-800">{a.fullName}</span>
                      <span className="mt-1 block text-xs leading-relaxed text-charcoal-500">{a.line1}, {a.city}, {a.state} {a.pincode}</span>
                    </button>
                  ))}
                  <button type="button" onClick={() => { setSavedAddressId(null); setAddress({ ...emptyAddress, fullName: currentUser.name, phone: currentUser.phone ?? '' }); }}
                    className={`border border-dashed p-4 text-left text-sm transition-colors ${savedAddressId === null ? 'border-charcoal-900' : 'border-sand-300 hover:border-charcoal-400'}`}>
                    + Use a new address
                  </button>
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="fullName" className="field-label">Recipient name</label>
                  <input id="fullName" value={address.fullName} onChange={(e) => setAddress({ ...address, fullName: e.target.value })} autoComplete="name" {...field('fullName')} />
                  <Err k="fullName" />
                </div>
                <div>
                  <label htmlFor="addrPhone" className="field-label">Mobile number</label>
                  <input id="addrPhone" type="tel" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} autoComplete="tel" {...field('addrPhone')} />
                  <Err k="addrPhone" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="line1" className="field-label">Flat, house no., building</label>
                  <input id="line1" value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })} autoComplete="address-line1" {...field('line1')} />
                  <Err k="line1" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="line2" className="field-label">Area, street, sector <span className="text-charcoal-300">(optional)</span></label>
                  <input id="line2" value={address.line2} onChange={(e) => setAddress({ ...address, line2: e.target.value })} autoComplete="address-line2" className="field" />
                </div>
                <div>
                  <label htmlFor="landmark" className="field-label">Landmark <span className="text-charcoal-300">(optional)</span></label>
                  <input id="landmark" value={address.landmark} onChange={(e) => setAddress({ ...address, landmark: e.target.value })} className="field" />
                </div>
                <div>
                  <label htmlFor="pincode" className="field-label">PIN code</label>
                  <input id="pincode" inputMode="numeric" maxLength={6} value={address.pincode}
                    onChange={(e) => setAddress({ ...address, pincode: e.target.value.replace(/\D/g, '') })} autoComplete="postal-code" {...field('pincode')} />
                  <Err k="pincode" />
                </div>
                <div>
                  <label htmlFor="city" className="field-label">City</label>
                  <input id="city" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} autoComplete="address-level2" {...field('city')} />
                  <Err k="city" />
                </div>
                <div>
                  <label htmlFor="state" className="field-label">State</label>
                  <select id="state" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} autoComplete="address-level1" {...field('state')}>
                    <option value="">Select a state</option>
                    {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <Err k="state" />
                </div>
              </div>

              {currentUser && savedAddressId === null && (
                <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm text-charcoal-600">
                  <input type="checkbox" checked={saveToAccount} onChange={(e) => setSaveToAccount(e.target.checked)} className="h-4 w-4 accent-charcoal-800" />
                  Save this address to my account
                </label>
              )}
            </section>
          )}

          {/* ---------------------------- step 3 ---------------------------- */}
          {step === 2 && (
            <section aria-labelledby="step-shipping">
              <h2 id="step-shipping" className="mb-1 font-display text-2xl">Shipping method</h2>
              <p className="mb-7 text-sm text-charcoal-500">Delivering to {address.city || 'your city'} {address.pincode}.</p>
              <div className="space-y-3">
                {SHIPPING_METHODS.map((method) => {
                  const free = method.id === 'standard' && (totals.subtotal - totals.discount) >= 2499;
                  return (
                    <label key={method.id} className={`flex cursor-pointer items-start gap-4 border p-5 transition-colors ${shipping.id === method.id ? 'border-charcoal-900 bg-white' : 'border-sand-200 hover:border-charcoal-400'}`}>
                      <input type="radio" name="shipping" checked={shipping.id === method.id} onChange={() => { setShipping(method); setErrors({}); }} className="mt-1 h-4 w-4 accent-charcoal-800" />
                      <span className="flex-1">
                        <span className="flex items-center justify-between gap-4">
                          <span className="text-sm text-charcoal-900">{method.label}</span>
                          <span className="text-sm text-charcoal-800">{free ? <span className="text-olive-500">Free</span> : inr(method.price)}</span>
                        </span>
                        <span className="mt-1 block text-xs text-charcoal-500">{method.eta} · {method.note}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
              <Err k="shipping" />
              <p className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-charcoal-400">
                <Truck size={14} className="mt-0.5 shrink-0" /> Orders placed after 1 pm are dispatched the next working day. You will receive a tracking link by SMS.
              </p>
            </section>
          )}

          {/* ---------------------------- step 4 ---------------------------- */}
          {step === 3 && (
            <section aria-labelledby="step-payment">
              <h2 id="step-payment" className="mb-1 font-display text-2xl">Payment method</h2>
              <div className="mb-7 flex items-start gap-2.5 border border-sand-300 bg-sand-100/60 p-4 text-xs leading-relaxed text-charcoal-600">
                <Info size={15} className="mt-0.5 shrink-0" />
                <span><strong className="font-medium">Demo payment mode.</strong> No live payment gateway is connected, so no money moves and no card details are collected. Orders are recorded exactly as they would be in production. Add Razorpay keys to go live.</span>
              </div>
              <div className="space-y-3">
                {([
                  { id: 'razorpay-demo', Icon: CreditCard, label: 'Card / Net Banking — Razorpay (demo)', note: 'Visa, Mastercard, RuPay, Amex and 50+ banks' },
                  { id: 'upi-demo', Icon: Smartphone, label: 'UPI — GPay, PhonePe, Paytm (demo)', note: 'Pay via any UPI app on your phone' },
                  { id: 'cod', Icon: Wallet, label: 'Cash on Delivery', note: 'Pay the courier on delivery. Available up to ₹20,000.' },
                ] as const).map(({ id, Icon, label, note }) => (
                  <label key={id} className={`flex cursor-pointer items-start gap-4 border p-5 transition-colors ${payment === id ? 'border-charcoal-900 bg-white' : 'border-sand-200 hover:border-charcoal-400'}`}>
                    <input type="radio" name="payment" checked={payment === id} onChange={() => setPayment(id)} className="mt-1 h-4 w-4 accent-charcoal-800" />
                    <Icon size={18} strokeWidth={1.4} className="mt-0.5 shrink-0 text-charcoal-600" />
                    <span className="flex-1">
                      <span className="block text-sm text-charcoal-900">{label}</span>
                      <span className="mt-1 block text-xs text-charcoal-500">{note}</span>
                    </span>
                  </label>
                ))}
              </div>
              <p className="mt-6 flex items-center gap-2 text-xs text-charcoal-400"><Lock size={13} /> This demo collects no card, UPI or bank details at any point.</p>
            </section>
          )}

          {/* ---------------------------- step 5 ---------------------------- */}
          {step === 4 && (
            <section aria-labelledby="step-review">
              <h2 id="step-review" className="mb-7 font-display text-2xl">Review &amp; confirm</h2>
              <div className="space-y-6">
                {[
                  { title: 'Contact', body: <>{name}<br />{email}<br />{phone}</>, go: 0 },
                  { title: 'Delivering to', body: <>{address.fullName}<br />{address.line1}{address.line2 ? `, ${address.line2}` : ''}<br />{address.city}, {address.state} {address.pincode}<br />{address.phone}</>, go: 1 },
                  { title: 'Shipping', body: <>{shipping.label} · {shipping.eta}</>, go: 2 },
                  { title: 'Payment', body: payment === 'cod' ? 'Cash on Delivery' : payment === 'upi-demo' ? 'UPI (demo mode)' : 'Card / Net Banking — Razorpay (demo mode)', go: 3 },
                ].map((row) => (
                  <div key={row.title} className="flex items-start justify-between gap-6 border-b border-sand-200 pb-5">
                    <div>
                      <p className="mb-1.5 text-[11px] uppercase tracking-widest text-charcoal-400">{row.title}</p>
                      <p className="text-sm leading-relaxed text-charcoal-700">{row.body}</p>
                    </div>
                    <button type="button" onClick={() => setStep(row.go)} className="shrink-0 text-[11px] uppercase tracking-widest text-charcoal-500 underline underline-offset-4 hover:text-charcoal-900">Edit</button>
                  </div>
                ))}
              </div>

              <ul className="mt-8 divide-y divide-sand-100 border-y border-sand-200">
                {lines.map((l) => (
                  <li key={`${l.productId}-${l.size}-${l.colour}`} className="flex items-center gap-4 py-4">
                    <img src={img(l.product.images[0], 100, 130)} alt="" className="w-14 object-cover" style={{ aspectRatio: '3/4' }} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-charcoal-800">{l.product.name}</p>
                      <p className="text-xs text-charcoal-400">{l.colour} · Size {l.size} · Qty {l.quantity}</p>
                    </div>
                    <p className="text-sm text-charcoal-800">{inr(l.lineTotal)}</p>
                  </li>
                ))}
              </ul>

              <button type="button" onClick={confirm} disabled={processing} className="btn-primary mt-8 w-full">
                {processing ? 'Processing…' : `Place order · ${inr(totals.total)}`}
              </button>
              <p className="mt-3 text-center text-[11px] text-charcoal-400">
                By placing this order you agree to our <Link to="/terms" className="underline underline-offset-2">Terms</Link> and <Link to="/returns-policy" className="underline underline-offset-2">Returns Policy</Link>.
              </p>
            </section>
          )}

          {step < 4 && (
            <div className="mt-9 flex flex-wrap gap-3">
              {step > 0 && <button type="button" onClick={goBack} className="btn-ghost px-6 py-4">Back</button>}
              <button type="button" onClick={goNext} className="btn-primary flex-1 sm:flex-none sm:px-12">Continue</button>
            </div>
          )}
        </div>

        {/* ------------------------------ summary ------------------------------ */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="border border-sand-200 bg-white p-6">
            <h2 className="mb-5 font-display text-xl">Order Summary</h2>
            <ul className="mb-5 max-h-64 space-y-4 overflow-y-auto">
              {lines.map((l) => (
                <li key={`${l.productId}-${l.size}-${l.colour}`} className="flex gap-3">
                  <div className="relative shrink-0">
                    <img src={img(l.product.images[0], 100, 130)} alt="" className="w-14 object-cover" style={{ aspectRatio: '3/4' }} />
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-charcoal-900 text-[10px] text-ivory">{l.quantity}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs text-charcoal-800">{l.product.name}</p>
                    <p className="text-[11px] text-charcoal-400">{l.colour} · {l.size}</p>
                  </div>
                  <p className="text-xs text-charcoal-700">{inr(l.lineTotal)}</p>
                </li>
              ))}
            </ul>
            <div className="mb-5 border-t border-sand-100 pt-5"><CouponField subtotal={subtotal} /></div>
            <TotalsBlock totals={totals} shippingLabel={shipping.label} />
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Checkout;
