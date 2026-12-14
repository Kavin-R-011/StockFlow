const mongoose = require('mongoose');
const Product = require('../models/Product');
const Transaction = require('../models/Transaction');
const { fail } = require('../utils/validate');

// Atomic conditional update: safe under concurrent movements
const applyMovement = async ({ productId, userId, type, quantity, reason }, session) => {
  const delta = type === 'IN' ? quantity : -quantity;
  const limit = type === 'IN' ? { $lte: Number.MAX_SAFE_INTEGER - quantity } : { $gte: quantity };
  const product = await Product.findOneAndUpdate(
    { _id: productId, isActive: true, quantity: limit },
    { $inc: { quantity: delta } },
    { returnDocument: 'after', session }
  );
  if (!product) {
    if (!(await Product.exists({ _id: productId, isActive: true }).session(session))) fail('Active product not found', 404);
    fail(type === 'OUT' ? 'Insufficient stock' : 'Stock quantity limit exceeded', 409);
  }
  const [transaction] = await Transaction.create([{
    productId, userId, type, quantity, reason,
    previousStock: product.quantity - delta,
    newStock: product.quantity
  }], { session });
  return { product, transaction };
};

const inSession = async (work) => {
  const session = await mongoose.startSession();
  try {
    return await session.withTransaction(() => work(session));
  } finally {
    await session.endSession();
  }
};

const moveStock = (movement) => inSession((session) => applyMovement(movement, session));

module.exports = { applyMovement, inSession, moveStock };
