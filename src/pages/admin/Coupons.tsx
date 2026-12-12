import { useState, type FormEvent } from 'react';
import { Plus, Tag, Trash2 } from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { formatDate, inr } from '../../lib/format';
import { DataTable, PageHeading, Panel, StatCard } from './ui';
import type { Coupon, CouponType } from '../../lib/types';

const blank = (): Coupon => ({
  code: '', type: 'percent', value: 10, description: '', minPurchase: 2499,
  maxDiscount: 1500, expiresAt: new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10),
  usageLimit: 500, usedCount: 0, active: true,
});

const AdminCoupons = () => {
  const { coupons, upsertCoupon, deleteCoupon, orders, toast } = useStore();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Coupon>(blank());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [editingCode, setEditingCode] = useState<string | null>(null);

  const couponRevenue = orders.filter((o) => o.couponCode).reduce((s, o) => s + o.discount, 0);
  const activeCount = coupons.filter((c) => c.active && new Date(c.expiresAt).getTime() > Date.now()).length;

  const set = <K extends keyof Coupon>(key: K, value: Coupon[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const startNew = () => { setDraft(blank()); setEditingCode(null); setErrors({}); setOpen(true); };
  const startEdit = (coupon: Coupon) => {
    setDraft({ ...coupon, expiresAt: coupon.expiresAt.slice(0, 10) });
    setEditingCode(coupon.code); setErrors({}); setOpen(true);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    const code = draft.code.trim().toUpperCase();
    if (!code) next.code = 'Enter a code.';
    if (!editingCode && coupons.some((c) => c.code === code)) next.code = 'A coupon with this code already exists.';
    if (draft.value <= 0) next.value = 'Enter a value above zero.';
    if (draft.type === 'percent' && draft.value > 90) next.value = 'Percentage discounts are capped at 90%.';
    if (!draft.description.trim()) next.description = 'Add a short description.';
    if (!draft.expiresAt) next.expiresAt = 'Choose an expiry date.';
    setErrors(next);
    if (Object.keys(next).length) return;

    upsertCoupon({ ...draft, code, expiresAt: new Date(`${draft.expiresAt.slice(0, 10)}T23:59:59.000Z`).toISOString() });
    toast(`Coupon ${code} saved.`, 'success');
    setOpen(false);
  };

  return (
    <>
      <PageHeading title="Coupons" description="Create and manage discount codes."
        action={<button type="button" onClick={startNew} className="btn-primary btn-sm"><Plus size={13} /> New coupon</button>} />

      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <StatCard label="Active coupons" value={String(activeCount)} hint={`${coupons.length} total`} />
        <StatCard label="Discount given" value={inr(couponRevenue)} hint="across all orders" />
        <StatCard label="Total redemptions" value={String(coupons.reduce((s, c) => s + c.usedCount, 0))} hint="all time" />
      </div>

      {open && (
        <Panel title={editingCode ? `Edit ${editingCode}` : 'New coupon'} className="mb-5">
          <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="c-code" className="field-label">Code</label>
              <input id="c-code" value={draft.code} disabled={!!editingCode}
                onChange={(e) => set('code', e.target.value.toUpperCase().replace(/\s/g, ''))}
                className={`field uppercase tracking-widest ${editingCode ? 'bg-sand-100 text-charcoal-400' : ''}`} />
              {errors.code && <p className="mt-1.5 text-xs text-blush-500">{errors.code}</p>}
            </div>
            <div>
              <label htmlFor="c-type" className="field-label">Discount type</label>
              <select id="c-type" value={draft.type} onChange={(e) => set('type', e.target.value as CouponType)} className="field">
                <option value="percent">Percentage off</option>
                <option value="fixed">Fixed amount off</option>
              </select>
            </div>
            <div>
              <label htmlFor="c-value" className="field-label">{draft.type === 'percent' ? 'Percentage (%)' : 'Amount (₹)'}</label>
              <input id="c-value" type="number" min={1} value={draft.value} onChange={(e) => set('value', Number(e.target.value))} className="field no-spin" />
              {errors.value && <p className="mt-1.5 text-xs text-blush-500">{errors.value}</p>}
            </div>
            <div>
              <label htmlFor="c-max" className="field-label">Maximum discount (₹) <span className="text-charcoal-300">optional</span></label>
              <input id="c-max" type="number" min={0} value={draft.maxDiscount ?? ''} onChange={(e) => set('maxDiscount', e.target.value ? Number(e.target.value) : undefined)} className="field no-spin" />
            </div>
            <div>
              <label htmlFor="c-min" className="field-label">Minimum purchase (₹)</label>
              <input id="c-min" type="number" min={0} value={draft.minPurchase} onChange={(e) => set('minPurchase', Number(e.target.value))} className="field no-spin" />
            </div>
            <div>
              <label htmlFor="c-limit" className="field-label">Usage limit</label>
              <input id="c-limit" type="number" min={1} value={draft.usageLimit} onChange={(e) => set('usageLimit', Number(e.target.value))} className="field no-spin" />
            </div>
            <div>
              <label htmlFor="c-expiry" className="field-label">Expires on</label>
              <input id="c-expiry" type="date" value={draft.expiresAt.slice(0, 10)} onChange={(e) => set('expiresAt', e.target.value)} className="field" />
              {errors.expiresAt && <p className="mt-1.5 text-xs text-blush-500">{errors.expiresAt}</p>}
            </div>
            <div>
              <label htmlFor="c-active" className="field-label">Status</label>
              <select id="c-active" value={draft.active ? 'active' : 'inactive'} onChange={(e) => set('active', e.target.value === 'active')} className="field">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="c-desc" className="field-label">Description</label>
              <input id="c-desc" value={draft.description} onChange={(e) => set('description', e.target.value)} className="field" placeholder="10% off your first order" />
              {errors.description && <p className="mt-1.5 text-xs text-blush-500">{errors.description}</p>}
            </div>
            <div className="flex gap-3 sm:col-span-2">
              <button type="submit" className="btn-primary">Save coupon</button>
              <button type="button" onClick={() => setOpen(false)} className="btn-ghost px-6 py-4">Cancel</button>
            </div>
          </form>
        </Panel>
      )}

      <Panel>
        <DataTable headers={['Code', 'Discount', 'Conditions', 'Usage', 'Expires', 'Status', '']} empty={coupons.length === 0}>
          {coupons.map((coupon) => {
            const expired = new Date(coupon.expiresAt).getTime() < Date.now();
            return (
              <tr key={coupon.code}>
                <td className="py-3 pr-4">
                  <span className="inline-flex items-center gap-2 text-charcoal-900"><Tag size={13} strokeWidth={1.5} className="text-charcoal-400" />{coupon.code}</span>
                  <span className="mt-0.5 block text-xs text-charcoal-400">{coupon.description}</span>
                </td>
                <td className="py-3 pr-4">{coupon.type === 'percent' ? `${coupon.value}%` : inr(coupon.value)}
                  {coupon.maxDiscount && coupon.type === 'percent' && <span className="block text-xs text-charcoal-400">max {inr(coupon.maxDiscount)}</span>}
                </td>
                <td className="py-3 pr-4 text-xs text-charcoal-500">Min. spend {inr(coupon.minPurchase)}</td>
                <td className="py-3 pr-4">
                  <span className="text-charcoal-700">{coupon.usedCount}/{coupon.usageLimit}</span>
                  <span className="mt-1 block h-1 w-16 bg-sand-200"><span className="block h-1 bg-charcoal-700" style={{ width: `${Math.min(100, (coupon.usedCount / coupon.usageLimit) * 100)}%` }} /></span>
                </td>
                <td className="py-3 pr-4 whitespace-nowrap text-charcoal-500">{formatDate(coupon.expiresAt)}</td>
                <td className="py-3 pr-4">
                  <span className={`inline-flex border px-2.5 py-1 text-[10px] uppercase tracking-widest ${coupon.active && !expired ? 'border-olive-500/30 bg-olive-500/10 text-olive-600' : 'border-sand-200 text-charcoal-400'}`}>
                    {expired ? 'Expired' : coupon.active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="py-3">
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => startEdit(coupon)} className="text-[11px] uppercase tracking-widest text-charcoal-500 hover:text-charcoal-900">Edit</button>
                    <button type="button" onClick={() => { deleteCoupon(coupon.code); toast(`Coupon ${coupon.code} deleted.`, 'info'); }}
                      aria-label={`Delete ${coupon.code}`} className="p-1 text-charcoal-400 hover:text-blush-500"><Trash2 size={14} strokeWidth={1.5} /></button>
                  </div>
                </td>
              </tr>
            );
          })}
        </DataTable>
      </Panel>
    </>
  );
};

export default AdminCoupons;
