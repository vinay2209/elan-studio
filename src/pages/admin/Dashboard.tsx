import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { AlertTriangle, IndianRupee, ShoppingCart, TrendingUp, Users } from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { CHART_COLOURS, axisFormatter, computeKpis, lowStockProducts, ordersByStatus, revenueByCategory, revenueSeries, tooltipFormatter, topProducts } from '../../lib/analytics';
import { formatDate, img, inr, inrCompact } from '../../lib/format';
import { StatCard, Panel, PageHeading, DataTable } from './ui';
import { StatusPill } from '../../components/shop/OrderStatusTrail';

const AdminDashboard = () => {
  const { orders, products, users } = useStore();

  const kpis = useMemo(() => computeKpis(orders, products, users), [orders, products, users]);
  const series = useMemo(() => revenueSeries(orders, 30), [orders]);
  const byCategory = useMemo(() => revenueByCategory(orders, products), [orders, products]);
  const byStatus = useMemo(() => ordersByStatus(orders).filter((s) => s.count > 0), [orders]);
  const best = useMemo(() => topProducts(orders, products, 5), [orders, products]);
  const low = useMemo(() => lowStockProducts(products).slice(0, 5), [products]);
  const recent = useMemo(() => [...orders].sort((a, b) => new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime()).slice(0, 6), [orders]);

  return (
    <>
      <PageHeading title="Dashboard" description={`Store performance at a glance · ${new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}`}
        action={<Link to="/admin/analytics" className="btn-ghost btn-sm">Full analytics</Link>} />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total revenue" value={inr(kpis.revenue)} delta={kpis.revenueDelta} hint="vs previous 30 days" Icon={IndianRupee} />
        <StatCard label="Total orders" value={String(kpis.orders)} delta={kpis.ordersDelta} hint="vs previous 30 days" Icon={ShoppingCart} />
        <StatCard label="Customers" value={String(kpis.customers)} hint={`${kpis.pending} orders awaiting action`} Icon={Users} />
        <StatCard label="Average order value" value={inr(kpis.aov)} hint="across all paid orders" Icon={TrendingUp} />
      </div>

      {(kpis.lowStock > 0 || kpis.returns > 0) && (
        <div className="mb-6 flex flex-wrap items-center gap-4 border border-blush-200 bg-blush-100/50 px-5 py-4">
          <AlertTriangle size={17} strokeWidth={1.4} className="shrink-0 text-blush-500" />
          <p className="flex-1 text-sm text-charcoal-700">
            {kpis.lowStock > 0 && <>{kpis.lowStock} {kpis.lowStock === 1 ? 'product is' : 'products are'} low on stock. </>}
            {kpis.returns > 0 && <>{kpis.returns} return {kpis.returns === 1 ? 'request needs' : 'requests need'} review.</>}
          </p>
          <div className="flex gap-2">
            {kpis.lowStock > 0 && <Link to="/admin/inventory" className="btn-ghost btn-sm">Inventory</Link>}
            {kpis.returns > 0 && <Link to="/admin/orders" className="btn-ghost btn-sm">Orders</Link>}
          </div>
        </div>
      )}

      <div className="mb-6 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Revenue — last 30 days">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#23211F" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#23211F" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#EFE7DB" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#8C857A' }} tickLine={false} axisLine={false} interval={4} />
                <YAxis tickFormatter={axisFormatter(inrCompact)} tick={{ fontSize: 10, fill: '#8C857A' }} tickLine={false} axisLine={false} width={58} />
                <Tooltip
                  contentStyle={{ border: '1px solid #E4D8C7', background: '#fff', fontSize: 12, borderRadius: 0 }}
                  formatter={tooltipFormatter((value, name) => [name === 'revenue' ? inr(value) : String(value), name === 'revenue' ? 'Revenue' : 'Orders'])} />
                <Area type="monotone" dataKey="revenue" stroke="#23211F" strokeWidth={1.6} fill="url(#revGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Orders by status">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byStatus} dataKey="count" nameKey="status" innerRadius="52%" outerRadius="80%" paddingAngle={2} stroke="none">
                  {byStatus.map((entry, i) => <Cell key={entry.status} fill={CHART_COLOURS[i % CHART_COLOURS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ border: '1px solid #E4D8C7', background: '#fff', fontSize: 12, borderRadius: 0 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2">
            {byStatus.map((entry, i) => (
              <li key={entry.status} className="flex items-center gap-2 text-[11px] text-charcoal-500">
                <span className="h-2 w-2 shrink-0" style={{ backgroundColor: CHART_COLOURS[i % CHART_COLOURS.length] }} />
                <span className="flex-1 truncate">{entry.status}</span>
                <span className="text-charcoal-800">{entry.count}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mb-6 grid gap-4 xl:grid-cols-2">
        <Panel title="Revenue by category">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCategory} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                <CartesianGrid stroke="#EFE7DB" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#8C857A' }} tickLine={false} axisLine={false} interval={0} angle={-18} textAnchor="end" height={54} />
                <YAxis tickFormatter={axisFormatter(inrCompact)} tick={{ fontSize: 10, fill: '#8C857A' }} tickLine={false} axisLine={false} width={58} />
                <Tooltip cursor={{ fill: '#F5F1EB' }} contentStyle={{ border: '1px solid #E4D8C7', background: '#fff', fontSize: 12, borderRadius: 0 }} formatter={tooltipFormatter((v) => [inr(v), 'Revenue'])} />
                <Bar dataKey="revenue" fill="#23211F" maxBarSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Best selling products" action={<Link to="/admin/analytics" className="text-[11px] uppercase tracking-widest text-charcoal-500 hover:text-charcoal-900">See all</Link>}>
          <ul className="space-y-4">
            {best.map(({ product, units, revenue }) => (
              <li key={product.id} className="flex items-center gap-3">
                <img src={img(product.images[0], 80, 100)} alt="" className="w-10 object-cover" style={{ aspectRatio: '3/4' }} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-charcoal-800">{product.name}</p>
                  <p className="text-xs text-charcoal-400">{units} units sold</p>
                </div>
                <p className="text-sm text-charcoal-900">{inr(revenue)}</p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="Recent orders" action={<Link to="/admin/orders" className="text-[11px] uppercase tracking-widest text-charcoal-500 hover:text-charcoal-900">All orders</Link>}>
          <DataTable headers={['Order', 'Customer', 'Date', 'Total', 'Status']}>
            {recent.map((order) => (
              <tr key={order.id}>
                <td className="py-3 pr-4"><Link to={`/admin/orders/${order.id}`} className="text-charcoal-900 underline-offset-4 hover:underline">{order.number}</Link></td>
                <td className="py-3 pr-4 text-charcoal-600">{order.customerName}</td>
                <td className="py-3 pr-4 text-charcoal-500">{formatDate(order.placedAt)}</td>
                <td className="py-3 pr-4">{inr(order.total)}</td>
                <td className="py-3"><StatusPill status={order.status} /></td>
              </tr>
            ))}
          </DataTable>
        </Panel>

        <Panel title="Low stock alerts" action={<Link to="/admin/inventory" className="text-[11px] uppercase tracking-widest text-charcoal-500 hover:text-charcoal-900">Manage</Link>}>
          {low.length === 0 ? (
            <p className="py-8 text-center text-sm text-charcoal-400">Every product is comfortably stocked.</p>
          ) : (
            <ul className="space-y-4">
              {low.map(({ product, stock }) => (
                <li key={product.id} className="flex items-center gap-3">
                  <img src={img(product.images[0], 80, 100)} alt="" className="w-10 object-cover" style={{ aspectRatio: '3/4' }} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-charcoal-800">{product.name}</p>
                    <p className="text-xs text-charcoal-400">{product.category.replace(/-/g, ' ')}</p>
                  </div>
                  <span className={`text-xs ${stock === 0 ? 'text-blush-500' : 'text-charcoal-600'}`}>{stock === 0 ? 'Out of stock' : `${stock} left`}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
};

export default AdminDashboard;
