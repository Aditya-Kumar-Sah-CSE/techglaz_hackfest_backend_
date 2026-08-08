const ApiResponse = require('../utils/ApiResponse');

// Thin wrappers so controllers never build res.json(...) payloads by hand.
const sendSuccess = (res, { statusCode = 200, data = null, message = 'Success' } = {}) => {
  return res.status(statusCode).json(new ApiResponse(statusCode, data, message));
};

const sendCreated = (res, data, message = 'Created successfully') =>
  sendSuccess(res, { statusCode: 201, data, message });

const sendError = (res, { statusCode = 500, message = 'Something went wrong', details = null } = {}) => {
  return res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    details,
  });
};

module.exports = { sendSuccess, sendCreated, sendError };
