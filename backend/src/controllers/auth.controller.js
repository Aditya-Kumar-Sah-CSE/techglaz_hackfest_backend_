const asyncHandler = require('../middlewares/asyncHandler');
const authService = require('../services/auth.service');
const { sendCreated, sendSuccess } = require('../helpers/responseHelper');

const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  sendCreated(res, result, 'Account created successfully');
});

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  sendSuccess(res, { data: result, message: 'Logged in successfully' });
});

module.exports = { register, login };
