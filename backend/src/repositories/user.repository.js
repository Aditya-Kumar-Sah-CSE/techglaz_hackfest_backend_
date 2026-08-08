const User = require('../models/User');

const create = (data) => User.create(data);

const findByEmail = (email, withPassword = false) => {
  const query = User.findOne({ email });
  return withPassword ? query.select('+password') : query;
};

const findById = (id) => User.findById(id);

module.exports = { create, findByEmail, findById };
