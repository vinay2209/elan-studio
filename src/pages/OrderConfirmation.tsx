import { Link, Navigate, useParams } from 'react-router-dom';
import { CheckCircle2, Package, Printer, Truck } from 'lucide-react';
import { useStore } from '../store/StoreContext';
import { OrderStatusTrail } from '../components/shop/OrderStatusTrail';
import { useSeo } from '../hooks/useSeo';
import { formatDate, img, inr } from '../lib/format';

const OrderConfirmation = () => {
  const { orderId } = useParams();
  const { orders } = useStore();
  const order = orders.find((o) => o.id === orderId);
  useSeo({ title: 'Order confirmed', description: 'Thank you for your order.', noIndex: true });

  if (!order) return <Navigate to="/" replace />;

  const eta = new Date(new Date(order.placedAt).getTime() + (order.shippingMethod.id === 'express' ? 3 : order.shippingMethod.id === 'same-day' ? 0 : 6) * 864e5);

  return (
    <div className="container-page py-14 lg:py-20">
      <div className="mb-10 text-center">
        <CheckCircle2 size={44} strokeWidth={1} className="mx-auto mb-5 text-olive-500" />
        <p className="eyebrow mb-3">Order {order.number}</p>
        <h1 className="text-4xl sm:text-5xl">Thank you, {order.customerName.split(' ')[0]}.</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-charcoal-500">
          Your order is confirmed. A confirmation has been sent to <strong className="font-medium text-charcoal-700">{order.email}</strong> (simulated in demo mode) and we will text tracking details to {order.phone}.
        </p>
      </div>

      <div className="grid gap-4 border-y border-sand-200 py-6 sm:grid-cols-3">
        {[
          { Icon: Package, label: 'Order number', value: order.number },
          { Icon: Truck, label: 'Estimated delivery', value: order.shippingMethod.id === 'same-day' ? 'Today before 9 pm' : formatDate(eta.toISOString()) },
          { Icon: Printer, label: 'Payment', value: order.paymentStatus },
        ].map(({ Icon, label, value }) => (
          <div key={label} className="flex items-start gap-3">
            <Icon size={17} strokeWidth={1.4} className="mt-0.5 shrink-0 text-charcoal-400" />
            <div>
              <p className="text-[10px] uppercase tracking-widest text-charcoal-400">{label}</p>
              <p className="mt-1 text-sm text-charcoal-800">{value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_300px]">
        <div>
          <h2 className="mb-5 font-display text-xl">Your pieces</h2>
          <ul className="divide-y divide-sand-100 border-y border-sand-200">
            {order.items.map((item, i) => (
              <li key={`${item.productId}-${item.size}-${i}`} className="flex items-center gap-4 py-4">
                <Link to={`/product/${item.slug}`}><img src={img(item.image, 120, 160)} alt="" className="w-16 object-cover" style={{ aspectRatio: '3/4' }} /></Link>
                <div className="min-w-0 flex-1">
                  <Link to={`/product/${item.slug}`} className="text-sm text-charcoal-800 hover:underline">{item.name}</Link>
                  <p className="mt-1 text-xs text-charcoal-400">{item.colour} · Size {item.size} · Qty {item.quantity}</p>
                </div>
                <p className="text-sm text-charcoal-800">{inr(item.unitPrice * item.quantity)}</p>
              </li>
            ))}
          </ul>

          <h2 className="mb-5 mt-12 font-display text-xl">Order status</h2>
          <OrderStatusTrail order={order} />
        </div>

        <aside className="space-y-8">
          <div className="border border-sand-200 bg-white p-5">
            <h3 className="mb-4 text-[11px] uppercase tracking-widest text-charcoal-700">Payment summary</h3>
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between"><dt className="text-charcoal-500">Subtotal</dt><dd>{inr(order.subtotal)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between text-olive-500"><dt>Discount {order.couponCode ? `(${order.couponCode})` : ''}</dt><dd>−{inr(order.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-charcoal-500">Shipping</dt><dd>{order.shipping === 0 ? 'Free' : inr(order.shipping)}</dd></div>
              <div className="flex justify-between border-t border-sand-200 pt-3 text-base"><dt>Total</dt><dd className="font-display text-lg">{inr(order.total)}</dd></div>
            </dl>
          </div>
          <div className="border border-sand-200 bg-white p-5">
            <h3 className="mb-3 text-[11px] uppercase tracking-widest text-charcoal-700">Delivery address</h3>
            <p className="text-sm leading-relaxed text-charcoal-600">
              {order.address.fullName}<br />{order.address.line1}{order.address.line2 ? `, ${order.address.line2}` : ''}<br />
              {order.address.city}, {order.address.state} {order.address.pincode}<br />{order.address.phone}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <Link to="/account/orders" className="btn-primary w-full">View all orders</Link>
            <Link to="/shop" className="btn-outline w-full">Continue shopping</Link>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default OrderConfirmation;
