const ApiError = require('../utils/ApiError');

/**
 * Generic Joi-based request validator.
 * @param {import('joi').Schema} schema
 * @param {'body'|'params'|'query'} property
 */
const validate = (schema, property = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[property], {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const details = error.details.map((d) => d.message);
    return next(ApiError.badRequest('Validation failed', details));
  }

  req[property] = value;
  next();
};

module.exports = validate;
