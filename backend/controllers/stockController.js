const { moveStock } = require('../services/stockService');
const v = require('../utils/validate');

const handler = (type) => async (req, res) => {
  const data = v.body(req, ['productId', 'quantity', 'reason']);
  const result = await moveStock({
    productId: v.id(data.productId, 'productId'),
    userId: req.user._id,
    type,
    quantity: v.int(data.quantity, 'quantity', 1),
    reason: v.text(data.reason, 'reason', 500)
  });
  v.send(res, result, `Stock ${type} recorded`, 201);
};

exports.stockIn = handler('IN');
exports.stockOut = handler('OUT');
