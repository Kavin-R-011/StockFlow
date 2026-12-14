const styles = {
  IN_STOCK: ['In stock', 'bg-emerald-50 text-emerald-800'],
  LOW_STOCK: ['Low stock', 'bg-amber-50 text-amber-800'],
  OUT_OF_STOCK: ['Out of stock', 'bg-red-50 text-red-800'],
  IN: ['Stock IN', 'bg-emerald-50 text-emerald-800'],
  OUT: ['Stock OUT', 'bg-red-50 text-red-800'],
  ACTIVE: ['Active', 'bg-emerald-50 text-emerald-800'],
  INACTIVE: ['Inactive', 'bg-slate-100 text-slate-600'],
};
export default function Badge({ status }) {
  const [text, color] = styles[status];
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap before:size-1.5 before:rounded-full before:bg-current ${color}`}>{text}</span>;
}
