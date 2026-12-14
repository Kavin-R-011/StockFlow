const router = require('express').Router();
const c = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect, adminOnly);
router.get('/', c.list);
router.post('/', c.create);
router.patch('/:id', c.update);
router.patch('/:id/status', c.setStatus);
module.exports = router;
