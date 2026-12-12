import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, Search, X } from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { customerStats } from '../../lib/analytics';
import { formatDate, initials, inr } from '../../lib/format';
import { DataTable, PageHeading, Panel, StatCard } from './ui';
import { StatusPill } from '../../components/shop/OrderStatusTrail';

const AdminCustomers = () => {
  const { orders, users, newsletter, messages } = useStore();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string | null>(null);

  const stats = useMemo(() => customerStats(orders, users), [orders, users]);
  const rows = useMemo(() => stats.filter(({ user }) =>
    !query || `${user.name} ${user.email} ${user.phone ?? ''}`.toLowerCase().includes(query.toLowerCase())), [stats, query]);

  const detail = selected ? stats.find((s) => s.user.id === selected) : null;
  const detailOrders = detail ? orders.filter((o) => o.userId === detail.user.id) : [];
  const totalRevenue = stats.reduce((s, c) => s + c.spend, 0);

  return (
    <>
      <PageHeading title="Customers" description={`${stats.length} registered customers`} />

      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <StatCard label="Registered customers" value={String(stats.length)} hint={`${stats.filter((s) => s.orderCount > 0).length} have ordered`} />
        <StatCard label="Lifetime revenue" value={inr(totalRevenue)} hint="across all customers" />
        <StatCard label="Newsletter subscribers" value={String(newsletter.length + users.filter((u) => u.marketingOptIn).length)} hint={`${messages.length} contact messages`} />
      </div>

      <Panel className="mb-5">
        <div className="relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-300" />
          <label htmlFor="c-search" className="sr-only">Search customers</label>
          <input id="c-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, email or phone" className="field py-3 pl-10" />
        </div>
      </Panel>

      <Panel>
        <DataTable headers={['Customer', 'Contact', 'Orders', 'Lifetime spend', 'Last order', 'Joined', '']} empty={rows.length === 0}>
          {rows.map(({ user, orderCount, spend, lastOrder }) => (
            <tr key={user.id}>
              <td className="py-3 pr-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand-200 text-[11px] text-charcoal-700">{initials(user.name)}</span>
                  <span className="text-charcoal-900">{user.name}</span>
                </div>
              </td>
              <td className="py-3 pr-4">
                <span className="block text-xs text-charcoal-500">{user.email}</span>
                <span className="block text-xs text-charcoal-400">{user.phone}</span>
              </td>
              <td className="py-3 pr-4">{orderCount}</td>
              <td className="py-3 pr-4">{inr(spend)}</td>
              <td className="py-3 pr-4 whitespace-nowrap text-charcoal-500">{lastOrder ? formatDate(lastOrder) : '—'}</td>
              <td className="py-3 pr-4 whitespace-nowrap text-charcoal-400">{formatDate(user.createdAt)}</td>
              <td className="py-3">
                <button type="button" onClick={() => setSelected(user.id)} className="text-[11px] uppercase tracking-widest text-charcoal-500 hover:text-charcoal-900">View</button>
              </td>
            </tr>
          ))}
        </DataTable>
      </Panel>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-end justify-end sm:items-stretch">
          <div className="absolute inset-0 bg-charcoal-900/40" onClick={() => setSelected(null)} />
          <aside className="relative flex h-full w-full max-w-md flex-col overflow-y-auto bg-ivory animate-slide-in-right">
            <div className="flex items-center justify-between border-b border-sand-200 px-6 py-5">
              <h2 className="font-display text-xl">Customer profile</h2>
              <button type="button" onClick={() => setSelected(null)} aria-label="Close"><X size={19} strokeWidth={1.3} /></button>
            </div>
            <div className="p-6">
              <div className="mb-6 flex items-center gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-charcoal-900 text-sm text-ivory">{initials(detail.user.name)}</span>
                <div>
                  <p className="text-lg text-charcoal-900">{detail.user.name}</p>
                  <p className="text-xs text-charcoal-400">Customer since {formatDate(detail.user.createdAt)}</p>
                </div>
              </div>

              <ul className="mb-6 space-y-2 text-sm text-charcoal-600">
                <li className="flex items-center gap-2.5"><Mail size={14} strokeWidth={1.4} className="text-charcoal-400" />{detail.user.email}</li>
                <li className="flex items-center gap-2.5"><Phone size={14} strokeWidth={1.4} className="text-charcoal-400" />{detail.user.phone ?? '—'}</li>
              </ul>

              <div className="mb-6 grid grid-cols-2 gap-3">
                <div className="border border-sand-200 bg-white p-4">
                  <p className="text-[10px] uppercase tracking-widest text-charcoal-400">Orders</p>
                  <p className="mt-1 font-display text-2xl">{detail.orderCount}</p>
                </div>
                <div className="border border-sand-200 bg-white p-4">
                  <p className="text-[10px] uppercase tracking-widest text-charcoal-400">Lifetime spend</p>
                  <p className="mt-1 font-display text-2xl">{inr(detail.spend)}</p>
                </div>
              </div>

              {detail.user.addresses.length > 0 && (
                <div className="mb-6">
                  <p className="field-label">Saved addresses</p>
                  {detail.user.addresses.map((a) => (
                    <p key={a.id} className="mb-3 text-sm leading-relaxed text-charcoal-600">
                      <span className="text-[10px] uppercase tracking-widest text-charcoal-400">{a.label}</span><br />
                      {a.line1}, {a.city}, {a.state} {a.pincode}
                    </p>
                  ))}
                </div>
              )}

              <p className="field-label">Order history</p>
              {detailOrders.length === 0 ? (
                <p className="text-sm text-charcoal-400">No orders yet.</p>
              ) : (
                <ul className="divide-y divide-sand-100 border-y border-sand-200">
                  {detailOrders.map((order) => (
                    <li key={order.id} className="flex items-center gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <Link to={`/admin/orders/${order.id}`} onClick={() => setSelected(null)} className="text-sm text-charcoal-900 underline-offset-4 hover:underline">{order.number}</Link>
                        <p className="text-xs text-charcoal-400">{formatDate(order.placedAt)} · {inr(order.total)}</p>
                      </div>
                      <StatusPill status={order.status} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
};

export default AdminCustomers;
