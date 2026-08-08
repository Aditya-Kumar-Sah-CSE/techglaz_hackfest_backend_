const { EVENT_TYPES, RESPONSE_UNITS } = require('../utils/constants');

// Which emergency response unit(s) to dispatch, and the human-facing suggested
// action, per detected event type. Used by alert/incident creation.
const RECOMMENDATION_MAP = {
  [EVENT_TYPES.FIGHT]: {
    units: [RESPONSE_UNITS.POLICE],
    suggestedAction: 'Dispatch nearest police unit immediately to break up the altercation and secure the area.',
  },
  [EVENT_TYPES.WOMAN_HARASSMENT]: {
    units: [RESPONSE_UNITS.POLICE],
    suggestedAction: 'Critical women-safety alert. Dispatch police immediately and initiate live tracking of the victim.',
  },
  [EVENT_TYPES.ROAD_ACCIDENT]: {
    units: [RESPONSE_UNITS.AMBULANCE, RESPONSE_UNITS.POLICE],
    suggestedAction: 'Dispatch ambulance for medical triage and police to manage traffic and scene safety.',
  },
  [EVENT_TYPES.FIRE]: {
    units: [RESPONSE_UNITS.FIRE_BRIGADE, RESPONSE_UNITS.AMBULANCE],
    suggestedAction: 'Dispatch fire brigade immediately; put ambulance on standby for smoke/burn injuries.',
  },
  [EVENT_TYPES.PERSON_FALLEN]: {
    units: [RESPONSE_UNITS.AMBULANCE],
    suggestedAction: 'Possible medical emergency: person has fallen and is not moving. Dispatch ambulance to check vitals.',
  },
  [EVENT_TYPES.CROWD_VIOLENCE]: {
    units: [RESPONSE_UNITS.POLICE],
    suggestedAction: 'Large-scale disturbance detected. Dispatch multiple police units for crowd control.',
  },
  [EVENT_TYPES.WEAPON]: {
    units: [RESPONSE_UNITS.POLICE],
    suggestedAction: 'Weapon detected on camera. Dispatch armed police response immediately and evacuate bystanders.',
  },
  [EVENT_TYPES.RUNNING_PERSON]: {
    units: [RESPONSE_UNITS.POLICE],
    suggestedAction: 'Person fleeing detected, possibly being chased. Dispatch nearest unit to investigate.',
  },
  [EVENT_TYPES.MEDICAL_EMERGENCY]: {
    units: [RESPONSE_UNITS.AMBULANCE],
    suggestedAction: 'Medical emergency detected. Dispatch ambulance and alert the nearest hospital.',
  },
  [EVENT_TYPES.UNKNOWN]: {
    units: [],
    suggestedAction: 'Low-confidence/unclassified event. Continue monitoring; no dispatch recommended yet.',
  },
};

const getRecommendation = (eventType) =>
  RECOMMENDATION_MAP[eventType] || RECOMMENDATION_MAP[EVENT_TYPES.UNKNOWN];

module.exports = { getRecommendation, RECOMMENDATION_MAP };
