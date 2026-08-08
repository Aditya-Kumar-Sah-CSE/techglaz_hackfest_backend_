const cron = require('node-cron');
const evidenceService = require('../services/evidence.service');
const logger = require('../config/logger');

/**
 * Every 10 seconds, garbage-collect any post-event evidence capture windows
 * that expired without the camera sending another frame (e.g. it went
 * offline right after the incident).
 */
const startEvidenceClipJob = () => {
  cron.schedule('*/10 * * * * *', () => {
    evidenceService.closeExpiredCaptures();
  });
  logger.info('Evidence clip cleanup job scheduled (every 10s)');
};

module.exports = startEvidenceClipJob;
