const router = require('express').Router();
const c = require('../controllers/inventoryController');
const { protect } = require('../middleware/authMiddleware');

router.get('/dashboard', protect, c.dashboard);
router.get('/transactions', protect, c.transactions);
router.get('/alerts', protect, c.alerts);
module.exports = router;
