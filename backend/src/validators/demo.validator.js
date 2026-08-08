const Joi = require('joi');

// Bonus demo endpoint: simulate an AI detection without needing the real
// Python/YOLO service running. Kept intentionally decoupled from EVENT_TYPES
// so the demo can accept the exact short labels the spec calls out.
const simulateSchema = Joi.object({
  cameraId: Joi.string().hex().length(24).required(),
  scenario: Joi.string()
    .valid('fight', 'fire', 'weapon', 'accident', 'fall', 'woman_harassment')
    .required(),
});

module.exports = { simulateSchema };
