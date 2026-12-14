import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import api, { errorMessage } from '../services/api';

export default function Stock() {
  const toast = useToast();
  const location = useLocation().state;
  const initial = location?.product ?? null;
  const [type, setType] = useState(location?.type ?? 'in');
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState([]);
  const [product, setProduct] = useState(initial);
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let current = true;
    const timer = setTimeout(() => api.get('/products', { params: { search: search || undefined, limit: 100 } })
      .then(({ data }) => {
        if (!current) return;
        setProducts(data.data);
        setProduct((p) => data.data.find((x) => x._id === p?._id) ?? p);
      })
      .catch((e) => current && setError(errorMessage(e))), 300);
    return () => { current = false; clearTimeout(timer); };
  }, [search, version]);

  const qty = Number(quantity);
  const next = product ? product.quantity + (type === 'in' ? qty : -qty) : null;
  const valid = product && Number.isInteger(qty) && qty > 0 && next >= 0 && reason.trim();
  const options = product && !products.some((p) => p._id === product._id) ? [product, ...products] : products;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      await api.post(`/stock/${type}`, { productId: product._id, quantity: qty, reason: reason.trim() });
      setProduct({ ...product, quantity: next });
      setQuantity(''); setReason(''); setVersion((v) => v + 1);
      toast('Stock updated');
    } catch (err) {
      setError(errorMessage(err)); setVersion((v) => v + 1);
    } finally { setBusy(false); }
  };

  return (
    <section className="card mx-auto max-w-3xl overflow-hidden">
      <div role="tablist" className="grid grid-cols-2 border-b border-slate-200">
        {['in', 'out'].map((t) => (
          <button key={t} role="tab" aria-selected={type === t} onClick={() => { setType(t); setError(''); }}
            className={`py-3.5 text-sm font-medium ${type === t ? 'border-b-2 border-emerald-700 bg-emerald-50 text-emerald-800' : 'text-slate-600'}`}>
            Stock {t.toUpperCase()}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="space-y-4 p-6 text-xs font-medium text-slate-600">
        <label className="block">Find product
          <input className="input mt-1 w-full" placeholder="Search by name or SKU..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <label className="block">Select product
          <select required className="input mt-1 w-full" value={product?._id ?? ''} onChange={(e) => setProduct(options.find((p) => p._id === e.target.value) ?? null)}>
            <option value="">Choose a product</option>
            {options.map((p) => <option key={p._id} value={p._id}>{p.name} ({p.sku}), {p.quantity} in stock</option>)}
          </select>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">Current stock
            <input className="input mt-1 w-full" readOnly value={product?.quantity ?? ''} />
          </label>
          <label className="block">Quantity
            <input required type="number" min="1" step="1" className="input mt-1 w-full" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
          </label>
        </div>
        <label className="block">Reason / reference
          <input required className="input mt-1 w-full" value={reason} onChange={(e) => setReason(e.target.value)} />
        </label>
        {product && qty > 0 && (next < 0
          ? <p role="alert" className="text-red-700">Only {product.quantity} units are available.</p>
          : <p className="rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800">Updated stock: {product.quantity} → <strong>{next}</strong></p>)}
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <div className="flex justify-end"><button className="btn" disabled={!valid || busy}>{busy ? 'Saving…' : `Confirm Stock ${type.toUpperCase()}`}</button></div>
      </form>
    </section>
  );
}
