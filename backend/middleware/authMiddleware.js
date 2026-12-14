const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { fail } = require('../utils/validate');

const protect = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) fail('Authentication required', 401);
  const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  const user = await User.findById(payload.id);
  if (!user) fail('Authentication required', 401);
  if (!user.isActive) fail('Account is inactive', 403);
  req.user = user; // role always comes from the database
  next();
};

const adminOnly = (req, res, next) => {
  if (req.user.role !== 'ADMIN') fail('Admin access required', 403);
  next();
};

module.exports = { protect, adminOnly };
