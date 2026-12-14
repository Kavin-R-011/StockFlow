const { Schema, model } = require('mongoose');

const count = { type: Number, min: 0, required: true, validate: Number.isSafeInteger };
const price = { type: Number, min: 0, required: true };
const schema = new Schema({
  name: { type: String, required: true, trim: true },
  sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
  category: { type: String, required: true, enum: ['Electronics', 'Accessories', 'Stationery', 'Furniture', 'Other'] },
  costPrice: price,
  sellingPrice: price,
  quantity: { ...count, default: 0 },
  minStockLevel: count,
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = model('Product', schema, 'products');
