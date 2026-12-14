import ListPage from '../components/ListPage';
import { transactionColumns } from '../utils/transactionColumns';

export default function Transactions() {
  return <ListPage url="/transactions" columns={transactionColumns} placeholder="Search product, SKU, user or reason..."
    filters={[
      { name: 'type', label: 'All types', options: [['IN', 'Stock IN'], ['OUT', 'Stock OUT']] },
      { name: 'from', label: 'From', type: 'date' },
      { name: 'to', label: 'To', type: 'date' },
    ]} />;
}
