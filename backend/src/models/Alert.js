const mongoose = require('mongoose');
const { EVENT_TYPE_LIST, SEVERITY, ALERT_STATUS, RESPONSE_UNITS } = require('../utils/constants');

const alertSchema = new mongoose.Schema(
  {
    camera: { type: mongoose.Schema.Types.ObjectId, ref: 'Camera', required: true },
    eventType: { type: String, enum: EVENT_TYPE_LIST, required: true },
    confidence: { type: Number, required: true, min: 0, max: 1 },
    riskScore: { type: Number, required: true, min: 0, max: 100 },
    severity: { type: String, enum: Object.values(SEVERITY), required: true },
    status: {
      type: String,
      enum: Object.values(ALERT_STATUS),
      default: ALERT_STATUS.PENDING,
    },

    location: {
      latitude: { type: Number, required: true },
      longitude: { type: Number, required: true },
      address: { type: String },
    },

    image: { type: String },
    videoClip: { type: String },
    aiSummary: { type: String },
    objectsDetected: { type: [String], default: [] },

    isWomenSafety: { type: Boolean, default: false },
    isHealthcare: { type: Boolean, default: false },

    recommendedUnits: [{ type: String, enum: Object.values(RESPONSE_UNITS) }],
    suggestedAction: { type: String },

    // Populated only for healthcare-flagged events (person_fallen / medical_emergency).
    nearestHospital: {
      name: { type: String },
      latitude: { type: Number },
      longitude: { type: Number },
      phone: { type: String },
      distanceKm: { type: Number },
    },

    evidence: { type: mongoose.Schema.Types.ObjectId, ref: 'Evidence' },
    incident: { type: mongoose.Schema.Types.ObjectId, ref: 'Incident' },

    assignedOfficer: { type: mongoose.Schema.Types.ObjectId, ref: 'Officer', default: null },
    acknowledgedAt: { type: Date, default: null },
    onTheWayAt: { type: Date, default: null },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

alertSchema.index({ status: 1, createdAt: -1 });
alertSchema.index({ severity: 1 });
alertSchema.index({ camera: 1 });

module.exports = mongoose.model('Alert', alertSchema);
