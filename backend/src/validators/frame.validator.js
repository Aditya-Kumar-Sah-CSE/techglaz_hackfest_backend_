const Joi = require('joi');

// The image/frame itself arrives as multipart file data (handled by multer);
// this schema only validates the accompanying form fields.
const uploadFrameSchema = Joi.object({
  cameraId: Joi.string().hex().length(24).required(),
});

module.exports = { uploadFrameSchema };
