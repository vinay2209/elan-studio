import { Check, Circle, XCircle } from 'lucide-react';
import type { Order, OrderStatus } from '../../lib/types';
import { formatDateTime } from '../../lib/format';

const FLOW: OrderStatus[] = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];

export const StatusPill = ({ status }: { status: string }) => {
  const tone =
    status === 'Delivered' ? 'bg-olive-500/10 text-olive-600 border-olive-500/30'
      : status === 'Cancelled' || status.startsWith('Return') ? 'bg-blush-100 text-blush-500 border-blush-200'
        : status === 'Shipped' || status === 'Out for Delivery' ? 'bg-sand-100 text-charcoal-700 border-sand-300'
          : 'bg-white text-charcoal-600 border-sand-200';
  return <span className={`inline-flex items-center border px-2.5 py-1 text-[10px] uppercase tracking-widest ${tone}`}>{status}</span>;
};

export const OrderStatusTrail = ({ order }: { order: Order }) => {
  if (order.status === 'Cancelled') {
    return (
      <div className="flex items-start gap-3 border border-blush-200 bg-blush-100/50 p-5">
        <XCircle size={18} strokeWidth={1.4} className="mt-0.5 shrink-0 text-blush-500" />
        <div>
          <p className="text-sm text-charcoal-800">This order was cancelled</p>
          <p className="mt-1 text-xs text-charcoal-500">
            {order.paymentStatus === 'Refund Initiated' ? 'A refund has been initiated and will reach your account in 5–7 business days.' : 'No payment was collected for this order.'}
          </p>
        </div>
      </div>
    );
  }

  const currentIndex = FLOW.indexOf(order.status);

  return (
    <ol className="relative">
      {FLOW.map((stage, i) => {
        const done = i <= currentIndex;
        const entry = [...order.timeline].reverse().find((t) => t.status === stage);
        return (
          <li key={stage} className="relative flex gap-4 pb-7 last:pb-0">
            {i < FLOW.length - 1 && <span aria-hidden className={`absolute left-[11px] top-6 h-full w-px ${i < currentIndex ? 'bg-charcoal-800' : 'bg-sand-200'}`} />}
            <span className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${done ? 'border-charcoal-900 bg-charcoal-900 text-ivory' : 'border-sand-300 bg-ivory text-charcoal-300'}`}>
              {done ? <Check size={12} strokeWidth={2.4} /> : <Circle size={7} className="fill-current" />}
            </span>
            <div className="pt-0.5">
              <p className={`text-sm ${done ? 'text-charcoal-900' : 'text-charcoal-400'}`}>{stage}</p>
              {entry && <p className="mt-0.5 text-xs text-charcoal-400">{formatDateTime(entry.at)}{entry.note ? ` · ${entry.note}` : ''}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
};
