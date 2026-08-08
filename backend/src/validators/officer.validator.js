const Joi = require('joi');
const { OFFICER_STATUS } = require('../utils/constants');

const createOfficerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(150).required(),
  phone: Joi.string().trim().min(7).max(20).required(),
  email: Joi.string().email(),
  badgeNumber: Joi.string().trim().max(50),
  currentLatitude: Joi.number().min(-90).max(90).required(),
  currentLongitude: Joi.number().min(-180).max(180).required(),
  available: Joi.boolean(),
  status: Joi.string().valid(...Object.values(OFFICER_STATUS)),
});

const updateOfficerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(150),
  phone: Joi.string().trim().min(7).max(20),
  email: Joi.string().email(),
  badgeNumber: Joi.string().trim().max(50),
  currentLatitude: Joi.number().min(-90).max(90),
  currentLongitude: Joi.number().min(-180).max(180),
  available: Joi.boolean(),
  status: Joi.string().valid(...Object.values(OFFICER_STATUS)),
}).min(1);

module.exports = { createOfficerSchema, updateOfficerSchema };
