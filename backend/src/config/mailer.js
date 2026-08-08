const nodemailer = require('nodemailer');
const env = require('./env');
const logger = require('./logger');

// If SMTP isn't configured (common for a fresh clone before .env is filled
// in), we skip creating a transport rather than throwing — email becomes a
// no-op and gets logged instead, so the rest of the alert pipeline (Socket.IO,
// DB writes) keeps working out of the box.
const isConfigured = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);

const transporter = isConfigured
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    })
  : null;

if (!isConfigured) {
  logger.warn('SMTP is not configured (SMTP_HOST/SMTP_USER/SMTP_PASS) — emails will be logged, not sent.');
}

module.exports = { transporter, isConfigured };
