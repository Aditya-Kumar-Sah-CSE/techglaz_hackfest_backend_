// Central enum-style constants used across models, services and validators.
// Keeping them in one place avoids "magic string" drift between layers.

const EVENT_TYPES = {
  FIGHT: 'fight',
  WOMAN_HARASSMENT: 'woman_harassment',
  ROAD_ACCIDENT: 'road_accident',
  FIRE: 'fire',
  PERSON_FALLEN: 'person_fallen',
  CROWD_VIOLENCE: 'crowd_violence',
  WEAPON: 'weapon',
  RUNNING_PERSON: 'running_person',
  MEDICAL_EMERGENCY: 'medical_emergency',
  UNKNOWN: 'unknown',
};

const EVENT_TYPE_LIST = Object.values(EVENT_TYPES);

// Events that count as "Women Safety" incidents (spec section 12).
const WOMEN_SAFETY_EVENTS = [
  EVENT_TYPES.FIGHT,
  EVENT_TYPES.WOMAN_HARASSMENT,
  EVENT_TYPES.RUNNING_PERSON,
];

// Events that count as "Healthcare" incidents (spec section 11).
const HEALTHCARE_EVENTS = [EVENT_TYPES.PERSON_FALLEN, EVENT_TYPES.MEDICAL_EMERGENCY];

const SEVERITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical',
};

// Base severity per event type; combined with risk score to get the final severity.
const EVENT_BASE_SEVERITY = {
  [EVENT_TYPES.FIGHT]: SEVERITY.HIGH,
  [EVENT_TYPES.WOMAN_HARASSMENT]: SEVERITY.CRITICAL,
  [EVENT_TYPES.ROAD_ACCIDENT]: SEVERITY.HIGH,
  [EVENT_TYPES.FIRE]: SEVERITY.CRITICAL,
  [EVENT_TYPES.PERSON_FALLEN]: SEVERITY.MEDIUM,
  [EVENT_TYPES.CROWD_VIOLENCE]: SEVERITY.CRITICAL,
  [EVENT_TYPES.WEAPON]: SEVERITY.CRITICAL,
  [EVENT_TYPES.RUNNING_PERSON]: SEVERITY.MEDIUM,
  [EVENT_TYPES.MEDICAL_EMERGENCY]: SEVERITY.HIGH,
  [EVENT_TYPES.UNKNOWN]: SEVERITY.LOW,
};

const ALERT_STATUS = {
  PENDING: 'pending',
  ACKNOWLEDGED: 'acknowledged',
  ON_THE_WAY: 'on_the_way',
  RESOLVED: 'resolved',
  FALSE_ALARM: 'false_alarm',
};

const CAMERA_STATUS = {
  ONLINE: 'online',
  OFFLINE: 'offline',
  MAINTENANCE: 'maintenance',
};

const OFFICER_STATUS = {
  AVAILABLE: 'available',
  DISPATCHED: 'dispatched',
  BUSY: 'busy',
  OFF_DUTY: 'off_duty',
};

const INCIDENT_STATUS = {
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  CLOSED: 'closed',
};

const NOTIFICATION_CHANNELS = {
  SOCKET: 'socket',
  SMS: 'sms',
  EMAIL: 'email',
  FIREBASE: 'firebase',
};

const RESPONSE_UNITS = {
  POLICE: 'police',
  AMBULANCE: 'ambulance',
  FIRE_BRIGADE: 'fire_brigade',
};

const SOCKET_EVENTS = {
  NEW_ALERT: 'alert:new',
  ALERT_UPDATED: 'alert:updated',
  CAMERA_STATUS_CHANGED: 'camera:status_changed',
  NEW_NOTIFICATION: 'notification:new',
  DASHBOARD_REFRESH: 'dashboard:refresh',
};

module.exports = {
  EVENT_TYPES,
  EVENT_TYPE_LIST,
  WOMEN_SAFETY_EVENTS,
  HEALTHCARE_EVENTS,
  SEVERITY,
  EVENT_BASE_SEVERITY,
  ALERT_STATUS,
  CAMERA_STATUS,
  OFFICER_STATUS,
  INCIDENT_STATUS,
  NOTIFICATION_CHANNELS,
  RESPONSE_UNITS,
  SOCKET_EVENTS,
};
