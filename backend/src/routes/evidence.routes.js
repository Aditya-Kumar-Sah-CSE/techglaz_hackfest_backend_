const express = require('express');
const evidenceController = require('../controllers/evidence.controller');

const router = express.Router();

router.get('/alert/:alertId', evidenceController.getEvidenceByAlert);
router.get('/camera/:cameraId', evidenceController.getEvidenceByCamera);

module.exports = router;
