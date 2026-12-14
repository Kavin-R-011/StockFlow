const bcrypt = require('bcryptjs');
const User = require('../models/User');
const v = require('../utils/validate');

const FIELDS = { name: (x) => v.text(x, 'name', 100), email: v.email, password: v.password };
const staffOnly = async (id) => {
  const user = await User.findById(v.id(id));
  if (!user) v.fail('User not found', 404);
  if (user.role !== 'STAFF') v.fail('Admin accounts cannot be modified', 403);
  return user;
};
const safe = (user) => {
  const { passwordHash, ...rest } = user.toObject();
  return rest;
};
const assertFreeEmail = async (email, ownId) => {
  if (await User.exists({ email, _id: { $ne: ownId } })) v.fail('Duplicate email', 409);
};

exports.list = async (req, res) => {
  const page = v.paging(req.query);
  const { role, isActive } = req.query;
  const filter = {};
  const term = v.search(req.query.search);
  if (term) filter.$or = [{ name: term }, { email: term }];
  if (role) filter.role = v.oneOf(role, ['ADMIN', 'STAFF'], 'role');
  if (isActive !== undefined) filter.isActive = v.oneOf(isActive, ['true', 'false'], 'isActive') === 'true';
  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1, _id: -1 }).skip(page.skip).limit(page.limit),
    User.countDocuments(filter)
  ]);
  v.sendPage(res, items, total, page);
};

exports.create = async (req, res) => {
  const data = v.body(req, Object.keys(FIELDS));
  const name = FIELDS.name(data.name);
  const email = v.email(data.email);
  const passwordHash = await bcrypt.hash(v.password(data.password), 12);
  await assertFreeEmail(email);
  const user = await User.create({ name, email, passwordHash, role: 'STAFF' });
  v.send(res, safe(user), 'Staff account created', 201);
};

exports.update = async (req, res) => {
  const user = await staffOnly(req.params.id);
  const data = v.body(req, Object.keys(FIELDS));
  if (!Object.keys(data).length) v.fail('No fields to update');
  if (data.name !== undefined) user.name = FIELDS.name(data.name);
  if (data.email !== undefined) {
    user.email = v.email(data.email);
    await assertFreeEmail(user.email, user._id);
  }
  if (data.password !== undefined) user.passwordHash = await bcrypt.hash(v.password(data.password), 12);
  await user.save();
  v.send(res, safe(user), 'Staff account updated');
};

exports.setStatus = async (req, res) => {
  const user = await staffOnly(req.params.id);
  const { isActive } = v.body(req, ['isActive']);
  if (typeof isActive !== 'boolean') v.fail('isActive must be true or false');
  user.isActive = isActive;
  await user.save();
  v.send(res, safe(user), isActive ? 'Account activated' : 'Account deactivated');
};
