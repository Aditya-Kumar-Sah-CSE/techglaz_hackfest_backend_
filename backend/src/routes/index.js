const express = require('express');

const authRoutes = require('./auth.routes');
const cameraRoutes = require('./camera.routes');
const frameRoutes = require('./frame.routes');
const alertRoutes = require('./alert.routes');
const evidenceRoutes = require('./evidence.routes');
const officerRoutes = require('./officer.routes');
const notificationRoutes = require('./notification.routes');
const dashboardRoutes = require('./dashboard.routes');
const incidentRoutes = require('./incident.routes');
const demoRoutes = require('./demo.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/cameras', cameraRoutes);
router.use('/frame', frameRoutes);
router.use('/alerts', alertRoutes);
router.use('/evidence', evidenceRoutes);
router.use('/officers', officerRoutes);
router.use('/notifications', notificationRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/incidents', incidentRoutes);
router.use('/demo', demoRoutes);

module.exports = router;
