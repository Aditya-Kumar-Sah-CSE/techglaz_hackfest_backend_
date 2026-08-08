const express = require('express');
const cameraController = require('../controllers/camera.controller');
const validate = require('../middlewares/validate.middleware');
const { protect } = require('../middlewares/auth.middleware');
const { createCameraSchema, updateCameraSchema } = require('../validators/camera.validator');

const router = express.Router();

router.post('/', protect, validate(createCameraSchema), cameraController.createCamera);
router.get('/', cameraController.getCameras);
router.get('/:id', cameraController.getCameraById);
router.get('/:id/live', cameraController.liveStream);
router.patch('/:id', protect, validate(updateCameraSchema), cameraController.updateCamera);
router.delete('/:id', protect, cameraController.deleteCamera);

module.exports = router;
