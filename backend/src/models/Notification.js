const mongoose = require('mongoose');
const { NOTIFICATION_CHANNELS } = require('../utils/constants');

const notificationSchema = new mongoose.Schema(
  {
    alert: { type: mongoose.Schema.Types.ObjectId, ref: 'Alert', required: true },
    officer: { type: mongoose.Schema.Types.ObjectId, ref: 'Officer', default: null },

    channel: {
      type: String,
      enum: Object.values(NOTIFICATION_CHANNELS),
      default: NOTIFICATION_CHANNELS.SOCKET,
    },
    message: { type: String, required: true },

    status: {
      type: String,
      enum: ['sent', 'failed', 'pending'],
      default: 'pending',
    },
    sentAt: { type: Date, default: null },

    // Reserved for future channel adapters (Firebase device token, SMS provider id, etc.)
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

notificationSchema.index({ alert: 1 });
notificationSchema.index({ officer: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
