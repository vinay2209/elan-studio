import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Search, Truck, User } from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { OrderStatusTrail, StatusPill } from '../../components/shop/OrderStatusTrail';
import { formatDate, formatDateTime, img, inr } from '../../lib/format';
import { DataTable, PageHeading, Panel } from './ui';
import type { OrderStatus, ReturnStatus } from '../../lib/types';

const STATUSES: OrderStatus[] = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];
const RETURN_STATUSES: ReturnStatus[] = ['None', 'Return Requested', 'Return Approved', 'Refunded', 'Return Rejected'];

const OrderDetail = ({ orderId }: { orderId: string }) => {
  const { orders, updateOrderStatus, setReturnStatus, toast } = useStore();
  const order = orders.find((o) => o.id === orderId);
  if (!order) return <p className="text-sm text-charcoal-500">Order not found. <Link to="/admin/orders" className="underline">Back to orders</Link></p>;

  return (
    <>
      <PageHeading title={order.number} description={`Placed ${formatDateTime(order.placedAt)} · ${order.paymentStatus}`}
        action={<Link to="/admin/orders" className="btn-ghost btn-sm">← All orders</Link>} />

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <Panel title="Items">
            <ul className="divide-y divide-sand-100">
              {order.items.map((item, i) => (
                <li key={i} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                  <img src={img(item.image, 80, 100)} alt="" className="w-11 object-cover" style={{ aspectRatio: '3/4' }} />
                  <div className="min-w-0 flex-1">
                    <Link to={`/product/${item.slug}`} className="block truncate text-sm text-charcoal-900 underline-offset-4 hover:underline">{item.name}</Link>
                    <p className="text-xs text-charcoal-400">{item.colour} · Size {item.size} · Qty {item.quantity}</p>
                  </div>
                  <p className="text-sm">{inr(item.unitPrice * item.quantity)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-5 space-y-2 border-t border-sand-100 pt-5 text-sm">
              <div className="flex justify-between"><dt className="text-charcoal-500">Subtotal</dt><dd>{inr(order.subtotal)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between text-olive-500"><dt>Discount {order.couponCode ? `(${order.couponCode})` : ''}</dt><dd>−{inr(order.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-charcoal-500">Shipping — {order.shippingMethod.label}</dt><dd>{order.shipping === 0 ? 'Free' : inr(order.shipping)}</dd></div>
              <div className="flex justify-between border-t border-sand-100 pt-2 text-base"><dt>Total</dt><dd className="font-display text-lg">{inr(order.total)}</dd></div>
            </dl>
          </Panel>

          <Panel title="Timeline"><OrderStatusTrail order={order} /></Panel>
        </div>

        <div className="space-y-5">
          <Panel title="Update status">
            <label htmlFor="order-status" className="field-label">Order status</label>
            <select id="order-status" value={order.status}
              onChange={(e) => { updateOrderStatus(order.id, e.target.value as OrderStatus); toast(`${order.number} marked ${e.target.value}.`, 'success'); }}
              className="field mb-5">
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>

            <label htmlFor="return-status" className="field-label">Return / refund</label>
            <select id="return-status" value={order.returnStatus}
              onChange={(e) => { setReturnStatus(order.id, e.target.value as ReturnStatus); toast(`Return status set to ${e.target.value}.`, 'success'); }}
              className="field">
              {RETURN_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>

            {order.cancellationRequested && order.status !== 'Cancelled' && (
              <div className="mt-5 border border-blush-200 bg-blush-100/50 p-4">
                <p className="mb-3 text-xs leading-relaxed text-charcoal-700">The customer has requested cancellation of this order.</p>
                <button type="button" onClick={() => { updateOrderStatus(order.id, 'Cancelled', 'Cancellation approved by store team'); toast('Order cancelled and refund initiated.', 'success'); }}
                  className="btn-outline btn-sm">Approve cancellation</button>
              </div>
            )}
          </Panel>

          <Panel title="Customer">
            <div className="flex items-start gap-3">
              <User size={16} strokeWidth={1.4} className="mt-0.5 shrink-0 text-charcoal-400" />
              <div className="text-sm leading-relaxed text-charcoal-600">
                <p className="text-charcoal-900">{order.customerName}</p>
                <p>{order.email}</p>
                <p>{order.phone}</p>
                <p className="mt-1 text-xs text-charcoal-400">{order.userId ? 'Registered account' : 'Guest checkout'}</p>
              </div>
            </div>
          </Panel>

          <Panel title="Delivery">
            <p className="text-sm leading-relaxed text-charcoal-600">
              {order.address.fullName}<br />{order.address.line1}{order.address.line2 ? `, ${order.address.line2}` : ''}<br />
              {order.address.city}, {order.address.state} {order.address.pincode}<br />{order.address.phone}
            </p>
            {order.trackingId && (
              <p className="mt-4 flex items-center gap-2 border-t border-sand-100 pt-4 text-xs text-charcoal-500">
                <Truck size={13} strokeWidth={1.5} /> {order.courier} · AWB {order.trackingId}
              </p>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
};

const AdminOrders = () => {
  const { orders } = useStore();
  const { orderId } = useParams();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | OrderStatus>('all');

  const rows = useMemo(() => orders.filter((o) => {
    if (status !== 'all' && o.status !== status) return false;
    if (query && !`${o.number} ${o.customerName} ${o.email}`.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  }), [orders, status, query]);

  if (orderId) return <OrderDetail orderId={orderId} />;

  return (
    <>
      <PageHeading title="Orders" description={`${orders.length} orders · ${orders.filter((o) => ['Pending', 'Confirmed', 'Processing'].includes(o.status)).length} awaiting fulfilment`} />

      <Panel className="mb-5">
        <div className="flex flex-wrap gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-300" />
            <label htmlFor="o-search" className="sr-only">Search orders</label>
            <input id="o-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by order number, name or email" className="field py-3 pl-10" />
          </div>
          <select value={status} onChange={(e) => setStatus(e.target.value as 'all' | OrderStatus)} className="field w-auto py-3">
            <option value="all">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </Panel>

      <Panel>
        <DataTable headers={['Order', 'Customer', 'Date', 'Items', 'Total', 'Payment', 'Status', '']} empty={rows.length === 0}>
          {rows.slice(0, 60).map((order) => (
            <tr key={order.id}>
              <td className="py-3 pr-4"><Link to={`/admin/orders/${order.id}`} className="text-charcoal-900 underline-offset-4 hover:underline">{order.number}</Link></td>
              <td className="py-3 pr-4">
                <span className="block text-charcoal-700">{order.customerName}</span>
                <span className="block text-xs text-charcoal-400">{order.email}</span>
              </td>
              <td className="py-3 pr-4 whitespace-nowrap text-charcoal-500">{formatDate(order.placedAt)}</td>
              <td className="py-3 pr-4 text-charcoal-500">{order.items.reduce((s, i) => s + i.quantity, 0)}</td>
              <td className="py-3 pr-4">{inr(order.total)}</td>
              <td className="py-3 pr-4 text-xs text-charcoal-500">{order.paymentStatus}</td>
              <td className="py-3 pr-4">
                <div className="flex flex-wrap gap-1.5">
                  <StatusPill status={order.status} />
                  {order.returnStatus !== 'None' && <StatusPill status={order.returnStatus} />}
                </div>
              </td>
              <td className="py-3"><Link to={`/admin/orders/${order.id}`} className="text-[11px] uppercase tracking-widest text-charcoal-500 hover:text-charcoal-900">Manage</Link></td>
            </tr>
          ))}
        </DataTable>
        {rows.length > 60 && <p className="pt-4 text-center text-xs text-charcoal-400">Showing the 60 most recent matching orders.</p>}
      </Panel>
    </>
  );
};

export default AdminOrders;
