const express = require('express');
const officerController = require('../controllers/officer.controller');
const validate = require('../middlewares/validate.middleware');
const { protect } = require('../middlewares/auth.middleware');
const { createOfficerSchema, updateOfficerSchema } = require('../validators/officer.validator');

const router = express.Router();

router.post('/', protect, validate(createOfficerSchema), officerController.createOfficer);
router.get('/', officerController.getOfficers);
router.get('/nearest', officerController.findNearest);
router.get('/:id', officerController.getOfficerById);
router.patch('/:id', protect, validate(updateOfficerSchema), officerController.updateOfficer);
router.delete('/:id', protect, officerController.deleteOfficer);

module.exports = router;
