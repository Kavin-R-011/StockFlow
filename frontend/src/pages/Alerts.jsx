import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ListPage from '../components/ListPage';
import Badge from '../components/Badge';
import { CATEGORIES } from '../utils/constants';
import api from '../services/api';
import { stockStatus } from '../utils/format';

const columns = [
  { title: 'Product name', render: (p) => <span className="font-medium">{p.name}</span> },
  { title: 'SKU', render: (p) => <span className="font-mono text-xs">{p.sku}</span> },
  { title: 'Current stock', render: (p) => p.quantity },
  { title: 'Minimum', render: (p) => p.minStockLevel },
  { title: 'Status', render: (p) => <Badge status={stockStatus(p)} /> },
  { title: 'Action', render: (p) => <Link className="btn-ghost" to="/stock" state={{ product: p }}>Restock</Link> },
];

const summaries = [
  { status: 'LOW_STOCK', label: 'Low stock', color: 'text-amber-800' },
  { status: 'OUT_OF_STOCK', label: 'Out of stock', color: 'text-red-800' },
];

export default function Alerts() {
  const [counts, setCounts] = useState({});

  useEffect(() => {
    summaries.forEach(({ status }) => {
      api.get('/alerts', { params: { status, limit: 1 } })
        .then(({ data }) => setCounts((c) => ({ ...c, [status]: data.pagination.total })))
        .catch(() => setCounts((c) => ({ ...c, [status]: 'Unavailable' })));
    });
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {summaries.map(({ status, label, color }) => (
          <article key={status} className="card p-6">
            <h2 className="text-xs font-medium text-slate-600">{label}</h2>
            <p className={`mt-1 text-3xl font-semibold ${color}`}>{counts[status] ?? '…'}</p>
          </article>
        ))}
      </div>
      <ListPage url="/alerts" columns={columns} placeholder="Search by name or SKU..."
    filters={[
      { name: 'category', label: 'All categories', options: CATEGORIES.map((c) => [c, c]) },
      { name: 'status', label: 'All alerts', options: [['LOW_STOCK', 'Low stock'], ['OUT_OF_STOCK', 'Out of stock']] },
    ]} />
    </div>
  );
}
