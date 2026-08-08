const Joi = require('joi');
const { CAMERA_STATUS } = require('../utils/constants');

const createCameraSchema = Joi.object({
  name: Joi.string().trim().min(2).max(150).required(),
  location: Joi.string().trim().min(2).max(255).required(),
  latitude: Joi.number().min(-90).max(90).required(),
  longitude: Joi.number().min(-180).max(180).required(),
  streamUrl: Joi.string().uri({ scheme: ['http', 'https'] }).allow(null, ''),
  status: Joi.string().valid(...Object.values(CAMERA_STATUS)),
});

const updateCameraSchema = Joi.object({
  name: Joi.string().trim().min(2).max(150),
  location: Joi.string().trim().min(2).max(255),
  latitude: Joi.number().min(-90).max(90),
  longitude: Joi.number().min(-180).max(180),
  streamUrl: Joi.string().uri({ scheme: ['http', 'https'] }).allow(null, ''),
  status: Joi.string().valid(...Object.values(CAMERA_STATUS)),
}).min(1);

module.exports = { createCameraSchema, updateCameraSchema };
