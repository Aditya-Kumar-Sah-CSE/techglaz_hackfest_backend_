const dotenv = require('dotenv');

dotenv.config();

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT) || 5000,
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN || '*',

  MONGO_URI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/guardianai',

  JWT_SECRET: process.env.JWT_SECRET || 'dev_secret_change_me',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',

  AI_SERVICE_URL: process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000',
  AI_SERVICE_TIMEOUT_MS: Number(process.env.AI_SERVICE_TIMEOUT_MS) || 8000,

  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || '',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || '',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || '',

  SMTP_HOST: process.env.SMTP_HOST || '',
  SMTP_PORT: Number(process.env.SMTP_PORT) || 587,
  SMTP_SECURE: process.env.SMTP_SECURE === 'true',
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASS: process.env.SMTP_PASS || '',
  MAIL_FROM: process.env.MAIL_FROM || 'GuardianAI Alerts <alerts@guardianai.local>',
  // Fallback inbox that always gets CC'd on critical alerts (control room / admin),
  // used when the dispatched officer has no email on file.
  ALERT_FALLBACK_EMAIL: process.env.ALERT_FALLBACK_EMAIL || '',

  CONFIDENCE_WINDOW_SIZE: Number(process.env.CONFIDENCE_WINDOW_SIZE) || 4,
  ALERT_CONFIDENCE_THRESHOLD: Number(process.env.ALERT_CONFIDENCE_THRESHOLD) || 0.9,
  EVIDENCE_CLIP_WINDOW_SECONDS: Number(process.env.EVIDENCE_CLIP_WINDOW_SECONDS) || 10,

  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
};

module.exports = env;
