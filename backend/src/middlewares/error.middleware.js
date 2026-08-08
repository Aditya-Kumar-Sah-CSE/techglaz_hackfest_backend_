const ApiError = require('../utils/ApiError');
const logger = require('../config/logger');
const env = require('../config/env');

// Catches anything thrown/next(err)-ed anywhere in the app and normalizes it
// into the { success, statusCode, message, details } envelope.
const notFoundHandler = (req, res, next) => {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let error = err;

  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    error = new ApiError(statusCode, error.message || 'Internal server error');
  }

  if (!error.isOperational) {
    logger.error(err.stack || err.message);
  } else if (error.statusCode >= 500) {
    logger.error(err.stack || err.message);
  } else {
    logger.warn(`${error.statusCode} - ${error.message}`);
  }

  res.status(error.statusCode).json({
    success: false,
    statusCode: error.statusCode,
    message: error.message,
    details: error.details || null,
    ...(env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
  });
};

module.exports = { notFoundHandler, errorHandler };
