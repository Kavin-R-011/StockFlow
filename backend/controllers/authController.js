const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const v = require('../utils/validate');

const DUMMY_HASH = bcrypt.hashSync('timing-placeholder', 10);
const publicUser = ({ _id, name, email, role, isActive }) => ({ _id, name, email, role, isActive });

exports.login = async (req, res) => {
  const data = v.body(req, ['email', 'password']);
  const email = v.email(data.email);
  if (typeof data.password !== 'string' || !data.password) v.fail('password is required');
  const user = await User.findOne({ email }).select('+passwordHash');
  const match = await bcrypt.compare(data.password, user?.passwordHash || DUMMY_HASH);
  if (!user || !match) v.fail('Invalid email or password', 401);
  if (!user.isActive) v.fail('Account is inactive', 403);
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });
  v.send(res, { token, user: publicUser(user) }, 'Login successful');
};

exports.me = (req, res) => v.send(res, publicUser(req.user));
