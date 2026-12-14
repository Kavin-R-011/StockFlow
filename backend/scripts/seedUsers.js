require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

const ADMIN = 'admin@stockflow.com';
const STAFF = ['arun@stockflow.com', 'priya@stockflow.com'];

const seed = async () => {
  if (process.env.NODE_ENV === 'production') throw new Error('Seeding is disabled in production');
  const { SEED_ADMIN_PASSWORD: adminPw, SEED_STAFF_PASSWORD: staffPw } = process.env;
  for (const pw of [adminPw, staffPw]) {
    if (!pw || pw.length < 8 || Buffer.byteLength(pw) > 72) throw new Error('Set both seed passwords (8-72 characters)');
  }
  await connectDB();
  if ((await User.countDocuments()) === 0) {
    await User.createIndexes();
    await User.create({ name: 'Admin', email: ADMIN, role: 'ADMIN', passwordHash: await bcrypt.hash(adminPw, 12) });
    console.log('Initial admin created');
    return;
  }
  for (const email of [ADMIN, ...STAFF]) {
    // Only the placeholder is replaced; valid hashes are never touched
    const result = await User.updateOne(
      { email, passwordHash: 'MOCK_HASH' },
      { passwordHash: await bcrypt.hash(email === ADMIN ? adminPw : staffPw, 12) }
    );
    console.log(`${email}: ${result.modifiedCount ? 'password set' : 'unchanged'}`);
  }
};

seed()
  .catch((err) => { console.error('Seed failed:', err.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
