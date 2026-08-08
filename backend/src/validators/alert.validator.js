const Joi = require('joi');
const { ALERT_STATUS } = require('../utils/constants');

// Officer acknowledgment workflow: Accept Alert -> On the Way -> Resolved
// (also allows marking a false alarm).
const acknowledgeAlertSchema = Joi.object({
  status: Joi.string()
    .valid(
      ALERT_STATUS.ACKNOWLEDGED,
      ALERT_STATUS.ON_THE_WAY,
      ALERT_STATUS.RESOLVED,
      ALERT_STATUS.FALSE_ALARM
    )
    .required(),
  officerId: Joi.string().hex().length(24).when('status', {
    is: Joi.valid(ALERT_STATUS.ACKNOWLEDGED, ALERT_STATUS.ON_THE_WAY),
    then: Joi.required(),
    otherwise: Joi.optional(),
  }),
});

module.exports = { acknowledgeAlertSchema };
