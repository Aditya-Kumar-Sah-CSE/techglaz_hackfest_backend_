const { EVENT_TYPES, SEVERITY } = require('./constants');

// How dangerous each event type inherently is, on a 0-100 scale.
// The final risk score blends this weight with the AI model's own confidence,
// so a "fire" at 70% confidence can still outrank a "running_person" at 95%.
const EVENT_WEIGHT = {
  [EVENT_TYPES.FIGHT]: 80,
  [EVENT_TYPES.WOMAN_HARASSMENT]: 95,
  [EVENT_TYPES.ROAD_ACCIDENT]: 85,
  [EVENT_TYPES.FIRE]: 100,
  [EVENT_TYPES.PERSON_FALLEN]: 65,
  [EVENT_TYPES.CROWD_VIOLENCE]: 95,
  [EVENT_TYPES.WEAPON]: 100,
  [EVENT_TYPES.RUNNING_PERSON]: 55,
  [EVENT_TYPES.MEDICAL_EMERGENCY]: 90,
  [EVENT_TYPES.UNKNOWN]: 20,
};

/**
 * Combine the AI model's confidence (0-1) with the intrinsic danger weight of the
 * detected event type to produce a single 0-100 Risk Score.
 * 70% of the score comes from confidence, 30% from the event's inherent severity —
 * this keeps low-confidence detections of extreme events (fire, weapon) from being
 * completely ignored, while still weighting confidence as the dominant factor.
 */
const computeRiskScore = (confidence, eventType) => {
  const clampedConfidence = Math.min(Math.max(confidence, 0), 1);
  const weight = EVENT_WEIGHT[eventType] ?? EVENT_WEIGHT[EVENT_TYPES.UNKNOWN];

  const score = clampedConfidence * 100 * 0.7 + weight * 0.3;

  return Math.round(Math.min(Math.max(score, 0), 100));
};

/**
 * Map a 0-100 risk score to a severity bucket used on Alert/Incident documents.
 */
const resolveSeverityFromRiskScore = (riskScore) => {
  if (riskScore >= 85) return SEVERITY.CRITICAL;
  if (riskScore >= 65) return SEVERITY.HIGH;
  if (riskScore >= 40) return SEVERITY.MEDIUM;
  return SEVERITY.LOW;
};

module.exports = { computeRiskScore, resolveSeverityFromRiskScore, EVENT_WEIGHT };
