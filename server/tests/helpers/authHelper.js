const jwt = require('jsonwebtoken');
const User = require('../../src/models/User');

const signTestToken = (user) => {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: '15m' }
  );
};

const createTestUser = async (overrides = {}) => {
  const user = await User.create({
    name: 'Test Customer',
    email: `customer_${Date.now()}_${Math.random().toString(36).slice(2)}@example.com`,
    password: 'Password123!',
    role: 'customer',
    ...overrides,
  });

  const token = signTestToken(user);
  return { user, token };
};

const createTestAdmin = async (overrides = {}) => {
  return createTestUser({
    name: 'Test Admin',
    email: `admin_${Date.now()}_${Math.random().toString(36).slice(2)}@example.com`,
    role: 'admin',
    ...overrides,
  });
};

module.exports = {
  signTestToken,
  createTestUser,
  createTestAdmin,
};
