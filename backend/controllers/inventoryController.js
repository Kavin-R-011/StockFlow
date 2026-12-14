const Product = require('../models/Product');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const { STATUS, withStatus, listFilter } = require('./productController');
const v = require('../utils/validate');

const TZ = 'Asia/Kolkata';
const DAY = 86400000;
const istDate = (time) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(time); // YYYY-MM-DD
const parseDate = (value, name) => {
  const date = new Date(`${value}T00:00:00+05:30`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(date.getTime()) || istDate(date) !== value) v.fail(`${name} must be a valid YYYY-MM-DD date`);
  return date;
};
const populated = (query) => query.populate('productId', 'name sku').populate('userId', 'name');

exports.dashboard = async (req, res) => {
  const now = Date.now();
  const days = Array.from({ length: 7 }, (_, i) => istDate(now - (6 - i) * DAY));
  const active = { isActive: true };
  const [totals, lowStockCount, outOfStockCount, movement, recent] = await Promise.all([
    Product.aggregate([{ $match: active }, { $group: { _id: null, count: { $sum: 1 }, value: { $sum: { $multiply: ['$quantity', '$costPrice'] } } } }]),
    Product.countDocuments({ ...active, ...STATUS.LOW_STOCK }),
    Product.countDocuments({ ...active, ...STATUS.OUT_OF_STOCK }),
    Transaction.aggregate([
      { $match: { createdAt: { $gte: parseDate(days[0], 'from') } } },
      { $group: { _id: { date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: TZ } }, type: '$type' }, quantity: { $sum: '$quantity' } } }
    ]),
    populated(Transaction.find().sort({ createdAt: -1, _id: -1 }).limit(5))
  ]);
  const total = (date, type) => movement.find((m) => m._id.date === date && m._id.type === type)?.quantity || 0;
  v.send(res, {
    totalProducts: totals[0]?.count || 0,
    inventoryValue: Math.round((totals[0]?.value || 0) * 100) / 100,
    lowStockCount,
    outOfStockCount,
    stockMovement: days.map((date) => ({ date, in: total(date, 'IN'), out: total(date, 'OUT') })),
    recentTransactions: recent
  });
};

exports.transactions = async (req, res) => {
  const page = v.paging(req.query);
  const { type, from, to, productId } = req.query;
  const filter = {};
  if (type) filter.type = v.oneOf(type, ['IN', 'OUT'], 'type');
  if (productId) filter.productId = v.id(productId, 'productId');
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = parseDate(from, 'from');
    if (to) filter.createdAt.$lt = new Date(parseDate(to, 'to').getTime() + DAY);
    if (from && to && from > to) v.fail('from must not be after to');
  }
  const term = v.search(req.query.search);
  if (term) {
    const [products, users] = await Promise.all([
      Product.find({ $or: [{ name: term }, { sku: term }] }).distinct('_id'),
      User.find({ name: term }).distinct('_id')
    ]);
    filter.$or = [{ productId: { $in: products } }, { userId: { $in: users } }, { reason: term }];
  }
  const [items, count] = await Promise.all([
    populated(Transaction.find(filter).sort({ createdAt: -1, _id: -1 }).skip(page.skip).limit(page.limit)),
    Transaction.countDocuments(filter)
  ]);
  v.sendPage(res, items, count, page);
};

exports.alerts = async (req, res) => {
  const page = v.paging(req.query);
  const base = listFilter(req.query);
  const low = { ...base, ...STATUS.LOW_STOCK };
  const out = { ...base, ...STATUS.OUT_OF_STOCK };
  const { status } = req.query;
  if (status) v.oneOf(status, ['LOW_STOCK', 'OUT_OF_STOCK'], 'status');
  const filter = status === 'LOW_STOCK' ? low : status === 'OUT_OF_STOCK' ? out : {
    ...base, $expr: { $or: [{ $eq: ['$quantity', 0] }, { $lte: ['$quantity', '$minStockLevel'] }] }
  };
  const [items, total, lowStock, outOfStock] = await Promise.all([
    Product.find(filter).sort({ quantity: 1, name: 1, _id: 1 }).skip(page.skip).limit(page.limit),
    Product.countDocuments(filter),
    Product.countDocuments(low),
    Product.countDocuments(out)
  ]);
  v.sendPage(res, items.map(withStatus), total, page, { counts: { lowStock, outOfStock } });
};
