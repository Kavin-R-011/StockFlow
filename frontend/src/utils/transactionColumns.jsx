import Badge from '../components/Badge';
import { dateTime } from './format';

// productId and userId are populated objects, and either can be null.
export const transactionColumns = [
  { title: 'Product', render: (t) => (
    <><span className="font-medium">{t.productId?.name ?? 'Unavailable product'}</span>
      <span className="block font-mono text-xs text-slate-500">{t.productId?.sku}</span></>
  ) },
  { title: 'Type', render: (t) => <Badge status={t.type} /> },
  { title: 'Qty', render: (t) => `${t.type === 'IN' ? '+' : '-'}${t.quantity}` },
  { title: 'Previous stock', render: (t) => t.previousStock },
  { title: 'New stock', render: (t) => t.newStock },
  { title: 'Performed by', render: (t) => t.userId?.name ?? 'Unknown user' },
  { title: 'Date', render: (t) => <span className="whitespace-nowrap">{dateTime(t.createdAt)}</span> },
  { title: 'Reason', render: (t) => t.reason },
];
