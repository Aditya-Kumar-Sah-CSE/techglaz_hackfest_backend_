const mongoose = require('mongoose');
const { CAMERA_STATUS } = require('../utils/constants');

const cameraSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    latitude: { type: Number, required: true, min: -90, max: 90 },
    longitude: { type: Number, required: true, min: -180, max: 180 },
    // Upstream live MJPEG stream, e.g. http://phone-ip:8080/video.
    // The backend proxies this stream and never stores its bytes.
    streamUrl: { type: String, trim: true, default: null },
    status: {
      type: String,
      enum: Object.values(CAMERA_STATUS),
      default: CAMERA_STATUS.OFFLINE,
    },
    lastFrameAt: { type: Date, default: null },
  },
  { timestamps: true }
);

cameraSchema.index({ status: 1 });

module.exports = mongoose.model('Camera', cameraSchema);
