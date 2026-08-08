const express = require('express');
const incidentController = require('../controllers/incident.controller');
const validate = require('../middlewares/validate.middleware');
const { protect } = require('../middlewares/auth.middleware');
const { updateIncidentStatusSchema } = require('../validators/incident.validator');

const router = express.Router();

router.get('/', incidentController.getIncidents);
router.get('/:id', incidentController.getIncidentById);
router.patch('/:id/status', protect, validate(updateIncidentStatusSchema), incidentController.updateIncidentStatus);

module.exports = router;
