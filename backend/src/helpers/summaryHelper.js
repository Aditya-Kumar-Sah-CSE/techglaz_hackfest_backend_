const { EVENT_TYPES } = require('../utils/constants');

const EVENT_LABEL = {
  [EVENT_TYPES.FIGHT]: 'a physical fight',
  [EVENT_TYPES.WOMAN_HARASSMENT]: 'a woman being harassed',
  [EVENT_TYPES.ROAD_ACCIDENT]: 'a road accident',
  [EVENT_TYPES.FIRE]: 'a fire',
  [EVENT_TYPES.PERSON_FALLEN]: 'a person who has fallen and is not moving',
  [EVENT_TYPES.CROWD_VIOLENCE]: 'violent crowd activity',
  [EVENT_TYPES.WEAPON]: 'a weapon',
  [EVENT_TYPES.RUNNING_PERSON]: 'a person running, possibly fleeing danger',
  [EVENT_TYPES.MEDICAL_EMERGENCY]: 'a medical emergency',
  [EVENT_TYPES.UNKNOWN]: 'an unclassified event',
};

/**
 * Builds a plain-English incident summary from structured AI output.
 * This is a deterministic template rather than an LLM call, so it stays free,
 * instant, and reproducible for the demo — it can be swapped for a real
 * generative model later without changing its callers' contract (a string in).
 */
const generateIncidentSummary = ({
  eventType,
  confidence,
  riskScore,
  cameraName,
  location,
  objectsDetected = [],
}) => {
  const label = EVENT_LABEL[eventType] || EVENT_LABEL[EVENT_TYPES.UNKNOWN];
  const confidencePct = Math.round((confidence || 0) * 100);
  const objectsPhrase = objectsDetected.length
    ? ` Objects detected in frame: ${objectsDetected.join(', ')}.`
    : '';

  return (
    `GuardianAI detected ${label} at "${cameraName}"${location ? ` (${location})` : ''} ` +
    `with ${confidencePct}% confidence and a risk score of ${riskScore}/100.` +
    `${objectsPhrase} Immediate review is recommended.`
  );
};

module.exports = { generateIncidentSummary, EVENT_LABEL };
