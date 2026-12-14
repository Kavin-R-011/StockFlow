const { isValidObjectId } = require('mongoose');

class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const fail = (message, status = 400) => { throw new ApiError(status, message); };

const body = (req, allowed) => {
  const data = req.body || {};
  if (typeof data !== 'object' || Array.isArray(data)) fail('Invalid request body');
  const extra = Object.keys(data).filter((k) => !allowed.includes(k));
  if (extra.length) fail(`Fields not allowed: ${extra.join(', ')}`);
  return data;
};
const text = (v, name, max = 200) => {
  if (typeof v !== 'string' || !v.trim() || v.trim().length > max) fail(`${name} is required (max ${max} characters)`);
  return v.trim();
};
const email = (v) => {
  const value = text(v, 'email', 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) fail('Invalid email');
  return value;
};
const password = (v) => {
  if (typeof v !== 'string' || v.length < 8 || Buffer.byteLength(v) > 72) fail('password must be 8-72 characters');
  return v;
};
const id = (v, name = 'id') => {
  if (typeof v !== 'string' || v.length !== 24 || !isValidObjectId(v)) fail(`Invalid ${name}`);
  return v;
};
const int = (v, name, min = 0) => {
  if (!Number.isSafeInteger(v) || v < min) fail(`${name} must be an integer of at least ${min}`);
  return v;
};
const price = (v, name) => {
  if (!Number.isFinite(v) || v < 0) fail(`${name} must be a non-negative number`);
  return v;
};
const oneOf = (v, values, name) => {
  if (!values.includes(v)) fail(`${name} must be one of: ${values.join(', ')}`);
  return v;
};
// Returns a case-insensitive escaped regex, or null when no search was given
const search = (v) => {
  if (v === undefined || v === '') return null;
  return new RegExp(text(v, 'search', 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
};
const paging = (query) => {
  const read = (v, fallback, name) => (v === undefined ? fallback : int(Number(v), name, 1));
  const page = read(query.page, 1, 'page');
  const limit = Math.min(read(query.limit, 10, 'limit'), 100);
  return { page, limit, skip: int((page - 1) * limit, 'page') };
};
const send = (res, data, message = 'OK', status = 200) => res.status(status).json({ success: true, data, message });
const sendPage = (res, data, total, { page, limit }, extra = {}) =>
  res.json({ success: true, data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }, ...extra });

module.exports = { ApiError, fail, body, text, email, password, id, int, price, oneOf, search, paging, send, sendPage };
