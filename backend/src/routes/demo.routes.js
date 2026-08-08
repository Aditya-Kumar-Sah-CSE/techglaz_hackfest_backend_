const express = require('express');
const demoController = require('../controllers/demo.controller');
const validate = require('../middlewares/validate.middleware');
const { simulateSchema } = require('../validators/demo.validator');

const router = express.Router();

router.post('/simulate', validate(simulateSchema), demoController.simulate);

module.exports = router;
