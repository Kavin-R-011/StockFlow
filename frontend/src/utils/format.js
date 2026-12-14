export const inr = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(n ?? 0);

export const stockStatus = (p) =>
  p.quantity === 0 ? 'OUT_OF_STOCK' : p.quantity <= p.minStockLevel ? 'LOW_STOCK' : 'IN_STOCK';

const ist = (options) => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', ...options });
const dateTimeFormat = ist({ day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const dayFormat = ist({ day: '2-digit', month: 'short' });
export const dateTime = (value) => dateTimeFormat.format(new Date(value));
export const shortDay = (value) => dayFormat.format(new Date(`${value}T00:00:00+05:30`));
