const cron = require('node-cron');
const Camera = require('../models/Camera');
const { CAMERA_STATUS } = require('../utils/constants');
const logger = require('../config/logger');

const STALE_AFTER_MS = 2 * 60 * 1000; // no frame in 2 minutes -> considered offline

/**
 * Every minute, flip any camera that's marked "online" but hasn't sent a
 * frame recently to "offline" — this is what makes GET /api/dashboard's
 * online/offline counts reflect reality instead of the last frame ever seen.
 */
const startCleanupJob = () => {
  cron.schedule('0 * * * * *', async () => {
    const staleBefore = new Date(Date.now() - STALE_AFTER_MS);

    const result = await Camera.updateMany(
      { status: CAMERA_STATUS.ONLINE, lastFrameAt: { $lt: staleBefore } },
      { $set: { status: CAMERA_STATUS.OFFLINE } }
    );

    if (result.modifiedCount > 0) {
      logger.info(`Marked ${result.modifiedCount} stale camera(s) as offline`);
    }
  });
  logger.info('Camera staleness cleanup job scheduled (every 60s)');
};

module.exports = startCleanupJob;
