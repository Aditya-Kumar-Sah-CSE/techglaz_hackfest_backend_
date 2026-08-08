const express = require('express');
const dashboardController = require('../controllers/dashboard.controller');

const router = express.Router();

router.get('/', dashboardController.getDashboard);
router.get('/map', dashboardController.getMapData);

module.exports = router;
