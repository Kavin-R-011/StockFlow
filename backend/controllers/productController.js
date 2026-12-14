const Product = require('../models/Product');
const { applyMovement, inSession } = require('../services/stockService');
const v = require('../utils/validate');

const CATEGORIES = Product.schema.path('category').enumValues;
const STATUS = {
  OUT_OF_STOCK: { quantity: 0 },
  LOW_STOCK: { quantity: { $gt: 0 }, $expr: { $lte: ['$quantity', '$minStockLevel'] } },
  IN_STOCK: { quantity: { $gt: 0 }, $expr: { $gt: ['$quantity', '$minStockLevel'] } }
};
const withStatus = (p) => ({
  ...(p.toObject ? p.toObject() : p),
  stockStatus: p.quantity === 0 ? 'OUT_OF_STOCK' : p.quantity <= p.minStockLevel ? 'LOW_STOCK' : 'IN_STOCK'
});
const FIELDS = {
  name: (x) => v.text(x, 'name'),
  sku: (x) => v.text(x, 'sku', 50).toUpperCase(),
  category: (x) => v.oneOf(x, CATEGORIES, 'category'),
  costPrice: (x) => v.price(x, 'costPrice'),
  sellingPrice: (x) => v.price(x, 'sellingPrice'),
  minStockLevel: (x) => v.int(x, 'minStockLevel')
};
const listFilter = (query) => {
  const filter = { isActive: true };
  const term = v.search(query.search);
  if (term) filter.$or = [{ name: term }, { sku: term }];
  if (query.category) filter.category = v.oneOf(query.category, CATEGORIES, 'category');
  return filter;
};

exports.list = async (req, res) => {
  const page = v.paging(req.query);
  const filter = listFilter(req.query);
  if (req.query.status) Object.assign(filter, STATUS[v.oneOf(req.query.status, Object.keys(STATUS), 'status')]);
  const [items, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1, _id: -1 }).skip(page.skip).limit(page.limit),
    Product.countDocuments(filter)
  ]);
  v.sendPage(res, items.map(withStatus), total, page);
};

exports.create = async (req, res) => {
  const data = v.body(req, [...Object.keys(FIELDS), 'openingStock']);
  const doc = {};
  for (const [key, check] of Object.entries(FIELDS)) doc[key] = check(data[key]);
  const opening = data.openingStock === undefined ? 0 : v.int(data.openingStock, 'openingStock');
  if (await Product.exists({ sku: doc.sku })) v.fail('Duplicate sku', 409);

  const product = await inSession(async (session) => {
    const [created] = await Product.create([doc], { session });
    if (!opening) return created;
    const moved = await applyMovement(
      { productId: created._id, userId: req.user._id, type: 'IN', quantity: opening, reason: 'Opening stock' }, session
    );
    return moved.product;
  });
  v.send(res, withStatus(product), 'Product created', 201);
};

exports.update = async (req, res) => {
  const id = v.id(req.params.id);
  const data = v.body(req, Object.keys(FIELDS));
  if (!Object.keys(data).length) v.fail('No fields to update');
  const changes = Object.fromEntries(Object.entries(data).map(([k, x]) => [k, FIELDS[k](x)]));
  const product = await Product.findOneAndUpdate(
    { _id: id, isActive: true }, changes, { returnDocument: 'after', runValidators: true }
  );
  if (!product) v.fail('Product not found', 404);
  v.send(res, withStatus(product), 'Product updated');
};

exports.archive = async (req, res) => {
  const id = v.id(req.params.id);
  const product = await Product.findOneAndUpdate(
    { _id: id, isActive: true, quantity: 0 }, { isActive: false }, { returnDocument: 'after' }
  );
  if (!product) {
    if (await Product.exists({ _id: id, isActive: true })) v.fail('Cannot archive a product with remaining stock', 409);
    v.fail('Product not found', 404);
  }
  v.send(res, withStatus(product), 'Product archived');
};

Object.assign(exports, { STATUS, withStatus, listFilter });
