const { Server } = require('socket.io');
const env = require('../config/env');
const logger = require('../config/logger');
const notificationService = require('../services/notification.service');

/**
 * Wires up Socket.IO on top of the existing HTTP server and hands the io
 * instance to notification.service, which is the only place that ever
 * emits alert-related events — keeps "who broadcasts what" in one spot.
 */
const initSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: { origin: env.CLIENT_ORIGIN, methods: ['GET', 'POST'] },
  });

  io.on('connection', (socket) => {
    logger.info(`Dashboard client connected: ${socket.id}`);

    socket.on('disconnect', () => {
      logger.info(`Dashboard client disconnected: ${socket.id}`);
    });
  });

  notificationService.registerIO(io);

  return io;
};

module.exports = initSocket;
