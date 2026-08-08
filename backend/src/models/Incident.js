const mongoose = require('mongoose');
const { EVENT_TYPE_LIST, INCIDENT_STATUS, RESPONSE_UNITS } = require('../utils/constants');

const incidentSchema = new mongoose.Schema(
  {
    incidentNumber: { type: String, required: true, unique: true },
    alert: { type: mongoose.Schema.Types.ObjectId, ref: 'Alert', required: true },
    camera: { type: mongoose.Schema.Types.ObjectId, ref: 'Camera', required: true },

    incidentType: { type: String, enum: EVENT_TYPE_LIST, required: true },
    time: { type: Date, required: true },

    location: {
      latitude: { type: Number, required: true },
      longitude: { type: Number, required: true },
      address: { type: String },
    },

    confidence: { type: Number, required: true, min: 0, max: 1 },
    riskScore: { type: Number, required: true, min: 0, max: 100 },

    objectsDetected: { type: [String], default: [] },
    aiSummary: { type: String, required: true },
    suggestedAction: { type: String, required: true },
    recommendedUnits: [{ type: String, enum: Object.values(RESPONSE_UNITS) }],

    evidenceUrls: { type: [String], default: [] },

    status: {
      type: String,
      enum: Object.values(INCIDENT_STATUS),
      default: INCIDENT_STATUS.OPEN,
    },
  },
  { timestamps: true }
);

incidentSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Incident', incidentSchema);
