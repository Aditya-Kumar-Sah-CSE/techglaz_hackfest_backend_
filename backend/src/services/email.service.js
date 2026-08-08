const { transporter, isConfigured } = require('../config/mailer');
const env = require('../config/env');
const logger = require('../config/logger');

/**
 * Sends an alert email. Never throws — a failed/unconfigured mail send
 * should not take down the alert pipeline (Alert/Evidence/Incident are
 * already persisted and broadcast over Socket.IO by this point). Returns
 * { sent: boolean } so the caller can record the outcome on the Notification.
 */
const sendMail = async ({ to, subject, html, text }) => {
  const recipients = [to, env.ALERT_FALLBACK_EMAIL].filter(Boolean).join(',');

  if (!recipients) {
    logger.warn(`No email recipient available for "${subject}" — skipping send.`);
    return { sent: false, reason: 'no_recipient' };
  }

  if (!isConfigured) {
    logger.info(`[email:not-configured] To: ${recipients} | Subject: ${subject}`);
    return { sent: false, reason: 'smtp_not_configured' };
  }

  try {
    await transporter.sendMail({ from: env.MAIL_FROM, to: recipients, subject, html, text });
    return { sent: true };
  } catch (error) {
    logger.error(`Failed to send alert email: ${error.message}`);
    return { sent: false, reason: error.message };
  }
};

module.exports = { sendMail };
