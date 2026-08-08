const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/user.repository');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });

const register = async ({ name, email, password, role }) => {
  const existing = await userRepository.findByEmail(email);
  if (existing) throw ApiError.conflict('An account with this email already exists');

  const user = await userRepository.create({ name, email, password, role });
  const token = signToken(user);

  return { user: { id: user._id, name: user.name, email: user.email, role: user.role }, token };
};

const login = async ({ email, password }) => {
  const user = await userRepository.findByEmail(email, true);
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const token = signToken(user);

  return { user: { id: user._id, name: user.name, email: user.email, role: user.role }, token };
};

module.exports = { register, login };
