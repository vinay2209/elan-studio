import { useState, type FormEvent } from 'react';
import { Tag, X } from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { inr } from '../../lib/format';
import type { Totals } from '../../lib/pricing';

export const CouponField = ({ subtotal }: { subtotal: number }) => {
  const { applyCoupon, removeCoupon, couponCode, toast, coupons } = useStore();
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = applyCoupon(code, subtotal);
    setMessage(result.message);
    toast(result.message, result.ok ? 'success' : 'error');
    if (result.ok) setCode('');
  };

  const suggestions = coupons.filter((c) => c.active && new Date(c.expiresAt).getTime() > Date.now() && c.minPurchase <= subtotal).slice(0, 2);

  if (couponCode) {
    return (
      <div className="flex items-center justify-between border border-olive-500/30 bg-olive-500/5 px-4 py-3">
        <span className="flex items-center gap-2 text-sm text-charcoal-700"><Tag size={14} strokeWidth={1.5} className="text-olive-500" />{couponCode} applied</span>
        <button type="button" onClick={() => { removeCoupon(); setMessage(''); toast('Coupon removed.', 'info'); }}
          aria-label="Remove coupon" className="text-charcoal-400 hover:text-charcoal-900"><X size={15} /></button>
      </div>
    );
  }

  return (
    <div>
      <form onSubmit={submit} className="flex gap-2">
        <label htmlFor="coupon" className="sr-only">Discount code</label>
        <input id="coupon" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Discount code"
          className="field py-3 text-sm uppercase tracking-wider" autoComplete="off" />
        <button type="submit" disabled={!code.trim()} className="btn-outline shrink-0 px-5 py-3">Apply</button>
      </form>
      {message && <p className="mt-2 text-xs text-blush-500">{message}</p>}
      {suggestions.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {suggestions.map((c) => (
            <button key={c.code} type="button" onClick={() => setCode(c.code)} className="chip gap-1.5 transition-colors hover:border-charcoal-800">
              <Tag size={11} />{c.code} · {c.description}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const TotalsBlock = ({ totals, shippingLabel }: { totals: Totals; shippingLabel?: string }) => (
  <dl className="space-y-3 text-sm">
    <div className="flex items-center justify-between"><dt className="text-charcoal-500">Subtotal</dt><dd className="text-charcoal-800">{inr(totals.subtotal)}</dd></div>
    {totals.savings > 0 && (
      <div className="flex items-center justify-between text-olive-500"><dt>Savings on list price</dt><dd>−{inr(totals.savings)}</dd></div>
    )}
    {totals.discount > 0 && (
      <div className="flex items-center justify-between text-olive-500"><dt>Coupon discount</dt><dd>−{inr(totals.discount)}</dd></div>
    )}
    <div className="flex items-center justify-between">
      <dt className="text-charcoal-500">Shipping{shippingLabel ? <span className="text-charcoal-400"> · {shippingLabel}</span> : ''}</dt>
      <dd className="text-charcoal-800">{totals.shipping === 0 ? <span className="text-olive-500">Free</span> : inr(totals.shipping)}</dd>
    </div>
    <div className="flex items-center justify-between border-t border-sand-200 pt-4 text-base">
      <dt className="text-charcoal-900">Total</dt>
      <dd className="font-display text-xl text-charcoal-900">{inr(totals.total)}</dd>
    </div>
    <p className="text-xs text-charcoal-400">Inclusive of GST {inr(totals.gstComponent)} · Prices in INR</p>
  </dl>
);
