const mongoose = require('mongoose');
const { OFFICER_STATUS } = require('../utils/constants');

const officerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true, default: null },
    badgeNumber: { type: String, trim: true },
    currentLatitude: { type: Number, required: true, min: -90, max: 90 },
    currentLongitude: { type: Number, required: true, min: -180, max: 180 },
    available: { type: Boolean, default: true },
    status: {
      type: String,
      enum: Object.values(OFFICER_STATUS),
      default: OFFICER_STATUS.AVAILABLE,
    },
  },
  { timestamps: true }
);

officerSchema.index({ available: 1, status: 1 });

module.exports = mongoose.model('Officer', officerSchema);
