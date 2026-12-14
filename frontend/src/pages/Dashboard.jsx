import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, ChevronRight, IndianRupee, Package, PackageX, Plus, TriangleAlert } from 'lucide-react';
import { Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api, { errorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { inr, shortDay } from '../utils/format';
import { transactionColumns } from '../utils/transactionColumns';

const green = 'bg-emerald-50 text-emerald-700';
const amber = 'bg-amber-50 text-amber-700';
const slate = 'bg-slate-100 text-slate-600';

export default function Dashboard() {
  const { isAdmin } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = () => {
    setError('');
    api.get('/dashboard').then((res) => setData(res.data.data)).catch((e) => setError(errorMessage(e)));
  };
  useEffect(load, []);

  if (error) return <p role="alert" className="p-8 text-center text-red-700">{error} <button className="btn-ghost" onClick={load}>Retry</button></p>;
  if (!data) return <p className="p-8 text-center text-slate-500">Loading…</p>;

  const cards = [
    ['Total Products', data.totalProducts, 'Active products', Package, green],
    ['Inventory Value', inr(data.inventoryValue), 'Valued at unit cost price', IndianRupee, green],
    ['Low Stock', data.lowStockCount, 'At or below minimum threshold', TriangleAlert, amber],
    ['Out of Stock', data.outOfStockCount, 'Zero units remaining', PackageX, 'bg-red-50 text-red-700'],
  ];
  const actions = [
    ['Record Stock IN', 'Add received inventory', '/stock', { type: 'in' }, ArrowDownLeft, green],
    ['Record Stock OUT', 'Log outgoing dispatches', '/stock', { type: 'out' }, ArrowUpRight, slate],
    [isAdmin ? 'Manage Products' : 'View Products', isAdmin ? 'Add or update SKUs' : 'Check current stock', '/products', null, Plus, slate],
    ['Review Stock Alerts', `${data.lowStockCount + data.outOfStockCount} items need attention`, '/alerts', null, TriangleAlert, amber],
  ];

  return (
    <div className="space-y-4">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value, note, Icon, color]) => (
          <article key={label} className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-medium text-slate-600">{label}</h2>
              <span className={`grid size-9 place-items-center rounded-lg ${color}`}><Icon className="size-4" /></span>
            </div>
            <p className="mt-2 text-3xl font-semibold">{value}</p>
            <p className="mt-1 text-[13px] text-slate-600">{note}</p>
          </article>
        ))}
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="card min-w-0 p-6 lg:col-span-2">
          <h2 className="font-semibold">Stock Movement (Last 7 Days)</h2>
          <p className="mb-4 text-[13px] text-slate-600">Daily incoming restocks vs. outgoing dispatches</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.stockMovement}>
              <XAxis dataKey="date" tickFormatter={shortDay} tickLine={false} fontSize={12} />
              <YAxis allowDecimals={false} axisLine={false} tickLine={false} fontSize={12} width={32} />
              <Tooltip labelFormatter={shortDay} />
              <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="in" name="Stock IN" fill="#059669" barSize={14} radius={[4, 4, 0, 0]} />
              <Bar dataKey="out" name="Stock OUT" fill="#94a3b8" barSize={14} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </section>
        <section className="card p-6">
          <h2 className="font-semibold">Quick Actions</h2>
          <p className="mb-4 text-[13px] text-slate-600">Jump directly to common tasks</p>
          <div className="space-y-2">
            {actions.map(([title, note, to, state, Icon, color]) => (
              <Link key={title} to={to} state={state} className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50">
                <span className={`grid size-9 place-items-center rounded-lg ${color}`}><Icon className="size-4" /></span>
                <span className="flex-1 text-sm font-medium">{title}<span className="block text-xs font-normal text-slate-600">{note}</span></span>
                <ChevronRight className="size-4 text-slate-500" />
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="font-semibold">Recent Transactions</h2>
          <Link to="/transactions" className="text-xs font-medium text-emerald-700">View all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600">
              <tr>{transactionColumns.map((c) => <th key={c.title} className="px-4 py-3 font-medium">{c.title}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.recentTransactions.map((t) => (
                <tr key={t._id}>{transactionColumns.map((c) => <td key={c.title} className="px-4 py-3">{c.render(t)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
        {!data.recentTransactions.length && <p className="p-8 text-center text-sm text-slate-500">No transactions yet.</p>}
      </section>
    </div>
  );
}
