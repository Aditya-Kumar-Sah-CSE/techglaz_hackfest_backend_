const mongoose = require('mongoose');

// A frame captured while a camera's rolling confidence buffer was building up,
// or right after an alert fired. Used to assemble the "10s before/after" clip.
const bufferedFrameSchema = new mongoose.Schema(
  { url: { type: String, required: true }, capturedAt: { type: Date, required: true } },
  { _id: false }
);

const evidenceSchema = new mongoose.Schema(
  {
    alert: { type: mongoose.Schema.Types.ObjectId, ref: 'Alert', required: true },
    camera: { type: mongoose.Schema.Types.ObjectId, ref: 'Camera', required: true },

    image: { type: String, required: true },
    video: { type: String, default: null },

    // Frame-bundle fallback for the "evidence clip" when no single video file is
    // available from the client — an ordered set of frames spanning the
    // configured window before and after the triggering event.
    preEventFrames: { type: [bufferedFrameSchema], default: [] },
    postEventFrames: { type: [bufferedFrameSchema], default: [] },

    aiSummary: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

evidenceSchema.index({ alert: 1 });
evidenceSchema.index({ camera: 1 });

module.exports = mongoose.model('Evidence', evidenceSchema);
