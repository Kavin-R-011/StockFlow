const { Schema, model } = require('mongoose');

const whole = (min) => ({ type: Number, required: true, min, validate: Number.isSafeInteger });

module.exports = model('Transaction', new Schema({
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['IN', 'OUT'], required: true },
  quantity: whole(1),
  previousStock: whole(0),
  newStock: whole(0),
  reason: { type: String, required: true, trim: true }
}, { timestamps: { createdAt: true, updatedAt: false } }), 'transactions');
