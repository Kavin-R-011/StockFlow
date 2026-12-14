const router = require('express').Router();
const { rateLimit } = require('express-rate-limit');
const c = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 10, skipSuccessfulRequests: true,
  message: { success: false, message: 'Too many login attempts. Try again later.' }
});
router.post('/login', loginLimit, c.login);
router.get('/me', protect, c.me);
module.exports = router;
