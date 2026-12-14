import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import api, { errorMessage } from '../services/api';

// Searchable, filterable, paginated table. reloadKey refetches after a mutation.
export default function ListPage({ url, columns, filters = [], placeholder, toolbar, reloadKey }) {
  const [query, setQuery] = useState({ page: 1 });
  const [state, setState] = useState({ loading: true });
  const [retry, setRetry] = useState(0);
  const set = (key, value) => setQuery((q) => ({ ...q, [key]: value, page: 1 }));

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setState((s) => ({ ...s, loading: true, error: '' }));
      const params = Object.fromEntries(Object.entries(query).filter(([, v]) => v !== ''));
      try {
        const { data } = await api.get(url, { params, signal: controller.signal });
        const last = Math.max(data.pagination.totalPages, 1);
        if (query.page > last) return setQuery((q) => ({ ...q, page: last }));
        setState({ rows: data.data, pagination: data.pagination });
      } catch (e) {
        if (!controller.signal.aborted) setState({ error: errorMessage(e) });
      }
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [url, query, reloadKey, retry]);

  const { rows = [], pagination: p, loading, error } = state;
  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-4">
        <label className="relative">
          <Search className="absolute top-2.5 left-3 size-4 text-slate-500" />
          <input className="input w-72 max-w-full pl-9" placeholder={placeholder} aria-label="Search"
            onChange={(e) => set('search', e.target.value)} />
        </label>
        {filters.map((f) => f.options ? (
          <select key={f.name} className="input" aria-label={f.label} onChange={(e) => set(f.name, e.target.value)}>
            <option value="">{f.label}</option>
            {f.options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
          </select>
        ) : (
          <label key={f.name} className="flex items-center gap-2 text-xs text-slate-600">{f.label}
            <input type={f.type} className="input" onChange={(e) => set(f.name, e.target.value)} />
          </label>
        ))}
        <div className="ml-auto">{toolbar}</div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs text-slate-600">
            <tr>{columns.map((c) => <th key={c.title} className="px-4 py-3 font-medium">{c.title}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {!loading && !error && rows.map((row) => (
              <tr key={row._id}>{columns.map((c) => <td key={c.title} className="px-4 py-4">{c.render(row)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
      {loading && <p className="p-8 text-center text-sm text-slate-500">Loading…</p>}
      {error && <p className="p-8 text-center text-sm text-red-700">{error} <button className="btn-ghost" onClick={() => setRetry(retry + 1)}>Retry</button></p>}
      {!loading && !error && !rows.length && <p className="p-8 text-center text-sm text-slate-500">No results. Try a different search or filter.</p>}
      {p && !loading && (
        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-[13px] text-slate-600">
          <span>Page {p.page} of {Math.max(p.totalPages, 1)}, {p.total} total</span>
          <div className="flex gap-1">
            <button className="btn-ghost" disabled={p.page <= 1} onClick={() => setQuery({ ...query, page: p.page - 1 })}>Previous</button>
            <button className="btn-ghost" disabled={p.page >= p.totalPages} onClick={() => setQuery({ ...query, page: p.page + 1 })}>Next</button>
          </div>
        </div>
      )}
    </section>
  );
}
