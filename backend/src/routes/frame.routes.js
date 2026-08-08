const express = require('express');
const frameController = require('../controllers/frame.controller');
const upload = require('../middlewares/upload.middleware');
const validate = require('../middlewares/validate.middleware');
const { uploadFrameSchema } = require('../validators/frame.validator');

const router = express.Router();

// Multipart form: field "frame" (the image) + field "cameraId".
// Public on purpose — this is the endpoint the streaming mobile client hits continuously.
router.post('/', upload.single('frame'), validate(uploadFrameSchema), frameController.uploadFrame);

module.exports = router;
