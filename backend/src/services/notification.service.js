const notificationRepository = require('../repositories/notification.repository');
const emailService = require('./email.service');
const { getRecommendation } = require('../helpers/recommendationHelper');
const { NOTIFICATION_CHANNELS, SOCKET_EVENTS } = require('../utils/constants');

// Set once by socket/index.js at server startup so this service can broadcast
// without creating a circular require between socket/ and services/.
let ioInstance = null;
const registerIO = (io) => {
  ioInstance = io;
};

const buildAlertEmail = (alert, camera, nearestOfficer) => {
  const recommendation = getRecommendation(alert.eventType);
  const subject = `[GuardianAI] ${alert.severity.toUpperCase()} ALERT — ${alert.eventType} at ${camera?.name || 'camera'}`;

  const html = `
    <h2>GuardianAI Emergency Alert</h2>
    <p><strong>Event:</strong> ${alert.eventType}</p>
    <p><strong>Severity:</strong> ${alert.severity} (risk score ${alert.riskScore}/100, confidence ${Math.round(alert.confidence * 100)}%)</p>
    <p><strong>Camera:</strong> ${camera?.name || 'N/A'} — ${camera?.location || ''}</p>
    <p><strong>Location:</strong> ${alert.location.latitude}, ${alert.location.longitude}</p>
    <p><strong>Summary:</strong> ${alert.aiSummary}</p>
    <p><strong>Recommended response:</strong> ${recommendation.units.join(', ') || 'Monitor only'}</p>
    <p><strong>Suggested action:</strong> ${alert.suggestedAction}</p>
    ${nearestOfficer ? `<p><strong>Nearest officer:</strong> ${nearestOfficer.officer.name} (${nearestOfficer.distanceKm} km away)</p>` : ''}
    ${alert.image ? `<p><img src="${alert.image}" alt="evidence frame" width="480" /></p>` : ''}
  `;

  return { subject, html };
};

/**
 * Fires on every new Alert: emails the nearest officer (falling back to the
 * control-room inbox), stores a Notification record per channel for the
 * audit trail, and broadcasts over Socket.IO so the live dashboard updates
 * instantly. Email is the active channel for now; SMS/Firebase are wired
 * into the same NOTIFICATION_CHANNELS enum for a later drop-in.
 */
const notifyNewAlert = async (alert, camera, nearestOfficer) => {
  const { subject, html } = buildAlertEmail(alert, camera, nearestOfficer);

  const emailResult = await emailService.sendMail({
    to: nearestOfficer?.officer?.email,
    subject,
    html,
  });

  const emailNotification = await notificationRepository.create({
    alert: alert._id,
    officer: nearestOfficer?.officer?._id || null,
    channel: NOTIFICATION_CHANNELS.EMAIL,
    message: subject,
    status: emailResult.sent ? 'sent' : 'failed',
    sentAt: emailResult.sent ? new Date() : null,
    meta: emailResult,
  });

  const socketNotification = await notificationRepository.create({
    alert: alert._id,
    officer: nearestOfficer?.officer?._id || null,
    channel: NOTIFICATION_CHANNELS.SOCKET,
    message: subject,
    status: 'sent',
    sentAt: new Date(),
  });

  if (ioInstance) {
    ioInstance.emit(SOCKET_EVENTS.NEW_ALERT, { alert, camera, nearestOfficer });
    ioInstance.emit(SOCKET_EVENTS.DASHBOARD_REFRESH);
  }

  return { emailNotification, socketNotification };
};

const notifyAlertUpdated = (alert) => {
  if (ioInstance) {
    ioInstance.emit(SOCKET_EVENTS.ALERT_UPDATED, alert);
    ioInstance.emit(SOCKET_EVENTS.DASHBOARD_REFRESH);
  }
};

module.exports = { registerIO, notifyNewAlert, notifyAlertUpdated };
