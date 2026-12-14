const assert = require('node:assert/strict');
const test = require('node:test');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const validate = require('../utils/validate');

const validProduct = (overrides = {}) => new Product({
  name: 'Cable',
  sku: 'CAB-1',
  category: 'Accessories',
  costPrice: 1.25,
  sellingPrice: 2.5,
  minStockLevel: 2,
  ...overrides
});

const validTransaction = (overrides = {}) => new Transaction({
  productId: new mongoose.Types.ObjectId(),
  userId: new mongoose.Types.ObjectId(),
  type: 'OUT',
  quantity: 2,
  previousStock: 5,
  newStock: 3,
  reason: 'Order',
  ...overrides
});

test('model schema names, collection names, and transaction references are wired correctly', () => {
  assert.equal(User.modelName, 'User');
  assert.equal(User.collection.collectionName, 'users');
  assert.equal(Product.modelName, 'Product');
  assert.equal(Product.collection.collectionName, 'products');
  assert.equal(Transaction.modelName, 'Transaction');
  assert.equal(Transaction.collection.collectionName, 'transactions');
  assert.equal(Transaction.schema.path('productId').options.ref, 'Product');
  assert.equal(Transaction.schema.path('userId').options.ref, 'User');
  assert.equal(User.schema.path('passwordHash').options.select, false);
});

test('product accepts valid data and rejects invalid stock, category, and negative prices', async () => {
  await assert.doesNotReject(validProduct().validate());
  await assert.rejects(validProduct({ quantity: -1 }).validate(), mongoose.Error.ValidationError);
  await assert.rejects(validProduct({ quantity: 1.5 }).validate(), mongoose.Error.ValidationError);
  await assert.rejects(validProduct({ category: 'Unknown' }).validate(), mongoose.Error.ValidationError);
  await assert.rejects(validProduct({ costPrice: -1 }).validate(), mongoose.Error.ValidationError);
});

test('product model currently accepts a non-finite price (validation gap)', async () => {
  await assert.doesNotReject(validProduct({ costPrice: Infinity }).validate());
});

test('transaction rejects non-positive and unsafe movement quantities', async () => {
  await assert.doesNotReject(validTransaction().validate());
  await assert.rejects(validTransaction({ quantity: 0 }).validate(), mongoose.Error.ValidationError);
  await assert.rejects(validTransaction({ quantity: 1.5 }).validate(), mongoose.Error.ValidationError);
  await assert.rejects(validTransaction({ quantity: Number.MAX_SAFE_INTEGER + 1 }).validate(), mongoose.Error.ValidationError);
});

test('transaction model currently accepts stock snapshots inconsistent with movement (validation gap)', async () => {
  await assert.doesNotReject(validTransaction({
    type: 'OUT',
    quantity: 3,
    previousStock: 2,
    newStock: 100
  }).validate());
  await assert.doesNotReject(validTransaction({
    type: 'OUT',
    quantity: 3,
    previousStock: 2,
    newStock: 0
  }).validate());
});

test('transaction rejects invalid movement types and unresolved identifiers', async () => {
  await assert.rejects(validTransaction({ type: 'TRANSFER' }).validate(), mongoose.Error.ValidationError);
  await assert.rejects(validTransaction({ productId: 'not-an-object-id' }).validate(), mongoose.Error.ValidationError);
});

test('request validators reject unsafe inputs and mass-assigned fields', () => {
  assert.throws(() => validate.int(-1, 'quantity', 1), validate.ApiError);
  assert.throws(() => validate.int(1.2, 'quantity', 1), validate.ApiError);
  assert.throws(() => validate.price(Infinity, 'costPrice'), validate.ApiError);
  assert.throws(() => validate.body({ body: { role: 'ADMIN' } }, ['name']), validate.ApiError);
  assert.equal(validate.email('TEST@example.com'), 'test@example.com');
  assert.equal(validate.search('.*').source, '\\.\\*');
});

test('pagination applies defaults and caps limits', () => {
  assert.deepEqual(validate.paging({}), { page: 1, limit: 10, skip: 0 });
  assert.equal(validate.paging({ page: '2', limit: '1000' }).limit, 100);
});
