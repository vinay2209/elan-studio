import type { ReactNode } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';

export const PageHeading = ({ title, description, action }: { title: string; description?: string; action?: ReactNode }) => (
  <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="font-display text-3xl text-charcoal-900">{title}</h1>
      {description && <p className="mt-1.5 text-sm text-charcoal-500">{description}</p>}
    </div>
    {action}
  </div>
);

export const Panel = ({ title, action, children, className = '' }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) => (
  <section className={`border border-sand-200 bg-white ${className}`}>
    {(title || action) && (
      <div className="flex items-center justify-between gap-4 border-b border-sand-100 px-5 py-4">
        {title && <h2 className="text-[11px] uppercase tracking-widest text-charcoal-700">{title}</h2>}
        {action}
      </div>
    )}
    <div className="p-5">{children}</div>
  </section>
);

export const StatCard = ({ label, value, delta, hint, Icon }: {
  label: string; value: string; delta?: number; hint?: string; Icon?: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
}) => (
  <div className="border border-sand-200 bg-white p-5">
    <div className="mb-4 flex items-center justify-between">
      <p className="text-[10px] uppercase tracking-widest text-charcoal-400">{label}</p>
      {Icon && <Icon size={16} strokeWidth={1.3} className="text-charcoal-300" />}
    </div>
    <p className="font-display text-3xl text-charcoal-900">{value}</p>
    <div className="mt-2 flex items-center gap-2 text-xs">
      {delta !== undefined && (
        <span className={`inline-flex items-center gap-1 ${delta >= 0 ? 'text-olive-500' : 'text-blush-500'}`}>
          {delta >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}{Math.abs(delta).toFixed(1)}%
        </span>
      )}
      {hint && <span className="text-charcoal-400">{hint}</span>}
    </div>
  </div>
);

export const DataTable = ({ headers, children, empty }: { headers: string[]; children: ReactNode; empty?: boolean }) => (
  <div className="overflow-x-auto">
    <table className="w-full min-w-[640px] border-collapse text-sm">
      <thead>
        <tr className="border-b border-sand-200 text-left text-[10px] uppercase tracking-widest text-charcoal-400">
          {headers.map((h) => <th key={h} scope="col" className="whitespace-nowrap py-3 pr-4 font-medium last:pr-0">{h}</th>)}
        </tr>
      </thead>
      <tbody className="divide-y divide-sand-100 text-charcoal-700">{children}</tbody>
    </table>
    {empty && <p className="py-10 text-center text-sm text-charcoal-400">Nothing to show here yet.</p>}
  </div>
);
