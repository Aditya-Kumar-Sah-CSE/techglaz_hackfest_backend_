const Joi = require('joi');
const { INCIDENT_STATUS } = require('../utils/constants');

const updateIncidentStatusSchema = Joi.object({
  status: Joi.string()
    .valid(...Object.values(INCIDENT_STATUS))
    .required(),
});

module.exports = { updateIncidentStatusSchema };
