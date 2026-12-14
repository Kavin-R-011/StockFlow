const router = require('express').Router();
const c = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', c.list);
router.post('/', adminOnly, c.create);
router.patch('/:id', adminOnly, c.update);
router.delete('/:id', adminOnly, c.archive);
module.exports = router;
