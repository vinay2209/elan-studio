import { useMemo, useState } from 'react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { useStore } from '../../store/StoreContext';
import { CHART_COLOURS, axisFormatter, computeKpis, customerStats, ordersByStatus, revenueByCategory, revenueSeries, tooltipFormatter, topProducts } from '../../lib/analytics';
import { img, inr, inrCompact } from '../../lib/format';
import { DataTable, PageHeading, Panel, StatCard } from './ui';

const AdminAnalytics = () => {
  const { orders, products, users } = useStore();
  const [range, setRange] = useState(30);

  const kpis = useMemo(() => computeKpis(orders, products, users), [orders, products, users]);
  const series = useMemo(() => revenueSeries(orders, range), [orders, range]);
  const byCategory = useMemo(() => revenueByCategory(orders, products), [orders, products]);
  const byStatus = useMemo(() => ordersByStatus(orders).filter((s) => s.count > 0), [orders]);
  const best = useMemo(() => topProducts(orders, products, 10), [orders, products]);
  const customers = useMemo(() => customerStats(orders, users).slice(0, 8), [orders, users]);

  const tooltipStyle = { border: '1px solid #E4D8C7', background: '#fff', fontSize: 12, borderRadius: 0 };

  return (
    <>
      <PageHeading title="Analytics" description="Revenue, demand and customer behaviour across the store."
        action={
          <div className="flex gap-2">
            {[7, 30, 90].map((days) => (
              <button key={days} type="button" onClick={() => setRange(days)}
                className={`border px-4 py-2 text-[11px] uppercase tracking-widest transition-colors ${range === days ? 'border-charcoal-900 bg-charcoal-900 text-ivory' : 'border-sand-200 bg-white text-charcoal-600 hover:border-charcoal-800'}`}>
                {days}d
              </button>
            ))}
          </div>
        } />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue" value={inr(kpis.revenue)} delta={kpis.revenueDelta} hint="30-day change" />
        <StatCard label="Orders" value={String(kpis.orders)} delta={kpis.ordersDelta} hint="30-day change" />
        <StatCard label="Average order value" value={inr(kpis.aov)} hint="per paid order" />
        <StatCard label="Return requests" value={String(kpis.returns)} hint="awaiting review" />
      </div>

      <Panel title={`Revenue and order volume — last ${range} days`} className="mb-6">
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="analyticsRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#23211F" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#23211F" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#EFE7DB" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#8C857A' }} tickLine={false} axisLine={false} interval={Math.max(0, Math.floor(range / 8))} />
              <YAxis yAxisId="left" tickFormatter={axisFormatter(inrCompact)} tick={{ fontSize: 10, fill: '#8C857A' }} tickLine={false} axisLine={false} width={58} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: '#8C857A' }} tickLine={false} axisLine={false} width={30} />
              <Tooltip contentStyle={tooltipStyle} formatter={tooltipFormatter((value, name) => [name === 'Revenue' ? inr(value) : String(value), name])} />
              <Legend wrapperStyle={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em' }} />
              <Area yAxisId="left" type="monotone" dataKey="revenue" name="Revenue" stroke="#23211F" strokeWidth={1.6} fill="url(#analyticsRev)" />
              <Line yAxisId="right" type="monotone" dataKey="orders" name="Orders" stroke="#CFA396" strokeWidth={1.6} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <div className="mb-6 grid gap-4 xl:grid-cols-2">
        <Panel title="Revenue by category">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCategory} layout="vertical" margin={{ top: 4, right: 16, left: 24, bottom: 0 }}>
                <CartesianGrid stroke="#EFE7DB" horizontal={false} />
                <XAxis type="number" tickFormatter={axisFormatter(inrCompact)} tick={{ fontSize: 10, fill: '#8C857A' }} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#6B655C' }} tickLine={false} axisLine={false} width={88} />
                <Tooltip cursor={{ fill: '#F5F1EB' }} contentStyle={tooltipStyle} formatter={tooltipFormatter((v) => [inr(v), 'Revenue'])} />
                <Bar dataKey="revenue" maxBarSize={22}>
                  {byCategory.map((entry, i) => <Cell key={entry.name} fill={CHART_COLOURS[i % CHART_COLOURS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Order status distribution">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byStatus} dataKey="count" nameKey="status" outerRadius="78%" stroke="none" label={((entry: { count: number }) => String(entry.count)) as never} labelLine={false}>
                  {byStatus.map((entry, i) => <Cell key={entry.status} fill={CHART_COLOURS[i % CHART_COLOURS.length]} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Top products by revenue">
          <DataTable headers={['Product', 'Units', 'Revenue']}>
            {best.map(({ product, units, revenue }) => (
              <tr key={product.id}>
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-3">
                    <img src={img(product.images[0], 70, 90)} alt="" className="w-9 object-cover" style={{ aspectRatio: '3/4' }} />
                    <span className="min-w-0"><span className="block truncate text-charcoal-800">{product.name}</span>
                      <span className="block text-xs capitalize text-charcoal-400">{product.category.replace(/-/g, ' ')}</span></span>
                  </div>
                </td>
                <td className="py-3 pr-4">{units}</td>
                <td className="py-3">{inr(revenue)}</td>
              </tr>
            ))}
          </DataTable>
        </Panel>

        <Panel title="Top customers by spend">
          <DataTable headers={['Customer', 'Orders', 'Lifetime spend']}>
            {customers.map(({ user, orderCount, spend }) => (
              <tr key={user.id}>
                <td className="py-3 pr-4">
                  <span className="block text-charcoal-800">{user.name}</span>
                  <span className="block text-xs text-charcoal-400">{user.email}</span>
                </td>
                <td className="py-3 pr-4">{orderCount}</td>
                <td className="py-3">{inr(spend)}</td>
              </tr>
            ))}
          </DataTable>
        </Panel>
      </div>
    </>
  );
};

export default AdminAnalytics;
