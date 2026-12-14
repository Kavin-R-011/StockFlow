const router = require('express').Router();
const c = require('../controllers/stockController');
const { protect } = require('../middleware/authMiddleware');

router.post('/in', protect, c.stockIn);
router.post('/out', protect, c.stockOut);
module.exports = router;
