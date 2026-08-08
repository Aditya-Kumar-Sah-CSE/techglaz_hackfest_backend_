const express = require('express');
const alertController = require('../controllers/alert.controller');
const validate = require('../middlewares/validate.middleware');
const { protect } = require('../middlewares/auth.middleware');
const { acknowledgeAlertSchema } = require('../validators/alert.validator');

const router = express.Router();

router.get('/', alertController.getAlerts);
router.get('/:id', alertController.getAlertById);
router.patch('/:id/acknowledge', protect, validate(acknowledgeAlertSchema), alertController.acknowledgeAlert);

module.exports = router;
