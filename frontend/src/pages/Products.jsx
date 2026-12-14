import { useState } from 'react';
import { Archive, Pencil, Plus } from 'lucide-react';
import ListPage from '../components/ListPage';
import Badge from '../components/Badge';
import { FormModal, Modal } from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CATEGORIES } from '../utils/constants';
import api from '../services/api';
import { inr, stockStatus } from '../utils/format';

const fields = [
  { name: 'name', label: 'Product name' },
  { name: 'sku', label: 'SKU' },
  { name: 'category', label: 'Category', options: CATEGORIES },
  { name: 'costPrice', label: 'Cost price (₹)', type: 'number', min: 0, step: '0.01' },
  { name: 'sellingPrice', label: 'Selling price (₹)', type: 'number', min: 0, step: '0.01' },
  { name: 'minStockLevel', label: 'Minimum stock level', type: 'number', min: 0, step: 1 },
];
const opening = { name: 'openingStock', label: 'Opening stock (optional)', type: 'number', min: 0, step: 1, required: false };

export default function Products() {
  const { isAdmin } = useAuth();
  const toast = useToast();
  const [modal, setModal] = useState(null);
  const [version, setVersion] = useState(0);

  const done = (message) => { setVersion((v) => v + 1); toast(message); };
  const save = async (body) => {
    const id = modal.product?._id;
    await (id ? api.patch(`/products/${id}`, body) : api.post('/products', body));
    done(id ? 'Product updated' : 'Product added');
  };
  const archive = async () => {
    await api.delete(`/products/${modal.product._id}`);
    done('Product archived');
  };

  const columns = [
    { title: 'Product name', render: (p) => <span className="font-medium">{p.name}</span> },
    { title: 'SKU', render: (p) => <span className="font-mono text-xs">{p.sku}</span> },
    { title: 'Category', render: (p) => p.category },
    { title: 'Cost price', render: (p) => inr(p.costPrice) },
    { title: 'Selling price', render: (p) => inr(p.sellingPrice) },
    { title: 'Qty', render: (p) => p.quantity },
    { title: 'Status', render: (p) => <Badge status={stockStatus(p)} /> },
  ];
  if (isAdmin) columns.push({ title: 'Actions', render: (p) => (
    <div className="flex gap-3 text-slate-600">
      <button aria-label={`Edit ${p.name}`} onClick={() => setModal({ type: 'form', product: p })}><Pencil className="size-4" /></button>
      <button aria-label={`Archive ${p.name}`} className="disabled:opacity-30" disabled={p.quantity > 0}
        title={p.quantity > 0 ? 'Stock must be 0 to archive' : 'Archive'}
        onClick={() => setModal({ type: 'archive', product: p })}><Archive className="size-4" /></button>
    </div>
  ) });

  return (
    <>
      <ListPage url="/products" columns={columns} reloadKey={version} placeholder="Search by name or SKU..."
        filters={[
          { name: 'category', label: 'All categories', options: CATEGORIES.map((c) => [c, c]) },
          { name: 'status', label: 'All statuses', options: [['IN_STOCK', 'In stock'], ['LOW_STOCK', 'Low stock'], ['OUT_OF_STOCK', 'Out of stock']] },
        ]}
        toolbar={isAdmin && <button className="btn" onClick={() => setModal({ type: 'form' })}><Plus className="size-4" />Add Product</button>} />
      {modal?.type === 'form' && (
        <FormModal title={modal.product ? 'Edit product' : 'Add product'} submitLabel="Save product"
          fields={modal.product ? fields : [...fields, opening]} initial={modal.product}
          onSave={save} onClose={() => setModal(null)} />
      )}
      {modal?.type === 'archive' && (
        <Modal title="Archive product?" submitLabel="Archive" onSubmit={archive} onClose={() => setModal(null)}>
          <p className="text-sm text-slate-600">{modal.product.name} will be removed from the product list.</p>
        </Modal>
      )}
    </>
  );
}
