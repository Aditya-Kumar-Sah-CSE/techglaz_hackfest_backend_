const http = require('http');
const app = require('./app');
const env = require('./config/env');
const connectDB = require('./config/db');
const logger = require('./config/logger');
const initSocket = require('./socket');
const startEvidenceClipJob = require('./jobs/evidenceClipJob');
const startCleanupJob = require('./jobs/cleanupJob');

const startServer = async () => {
  await connectDB();

  const httpServer = http.createServer(app);
  initSocket(httpServer);

  startEvidenceClipJob();
  startCleanupJob();

  httpServer.listen(env.PORT, () => {
    logger.info(`GuardianAI backend running on port ${env.PORT} [${env.NODE_ENV}]`);
  });
};

process.on('unhandledRejection', (reason) => {
  logger.error(`Unhandled promise rejection: ${reason}`);
});

startServer();
