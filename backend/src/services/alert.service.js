const alertRepository = require('../repositories/alert.repository');
const evidenceRepository = require('../repositories/evidence.repository');
const confidenceBuffer = require('../ai/confidenceBuffer');
const evidenceService = require('./evidence.service');
const incidentService = require('./incident.service');
const officerService = require('./officer.service');
const hospitalService = require('./hospital.service');
const notificationService = require('./notification.service');
const { generateIncidentSummary } = require('../helpers/summaryHelper');
const { getRecommendation } = require('../helpers/recommendationHelper');
const { computeRiskScore, resolveSeverityFromRiskScore } = require('../utils/riskScore');
const { WOMEN_SAFETY_EVENTS, HEALTHCARE_EVENTS, ALERT_STATUS } = require('../utils/constants');
const ApiError = require('../utils/ApiError');

/**
 * The core detection pipeline. Called for every frame once the AI service
 * has classified it. Applies the rolling-confidence rule (spec section 4)
 * before ever creating an Alert — a single high-confidence frame is never
 * enough on its own.
 *
 * @param {object} camera - full Camera document
 * @param {object} aiResult - { event, confidence, danger, objectsDetected? }
 * @param {string} imageUrl - Cloudinary URL of the uploaded frame
 * @returns {{ alertCreated: boolean, rollingAverage: number, alert?: object, evidence?: object, incident?: object }}
 */
const processDetectionResult = async (camera, aiResult, imageUrl) => {
  const eventType = aiResult.event;
  const confidence = Math.min(Math.max(Number(aiResult.confidence) || 0, 0), 1);

  const { average, shouldAlert } = confidenceBuffer.push(camera._id, eventType, confidence);

  if (!shouldAlert) {
    return { alertCreated: false, rollingAverage: average };
  }

  const riskScore = aiResult.riskScore ?? computeRiskScore(average, eventType);
  const severity = resolveSeverityFromRiskScore(riskScore);
  const recommendation = getRecommendation(eventType);
  const isWomenSafety = WOMEN_SAFETY_EVENTS.includes(eventType);
  const isHealthcare = HEALTHCARE_EVENTS.includes(eventType);
  const triggeredAt = new Date();

  let nearestHospital = null;
  if (isHealthcare) {
    nearestHospital = hospitalService.findNearestHospital(camera.latitude, camera.longitude);
  }

  const aiSummary = generateIncidentSummary({
    eventType,
    confidence: average,
    riskScore,
    cameraName: camera.name,
    location: camera.location,
    objectsDetected: aiResult.objectsDetected || [],
  });

  const alert = await alertRepository.create({
    camera: camera._id,
    eventType,
    confidence: average,
    riskScore,
    severity,
    status: ALERT_STATUS.PENDING,
    location: { latitude: camera.latitude, longitude: camera.longitude, address: camera.location },
    image: imageUrl,
    aiSummary,
    objectsDetected: aiResult.objectsDetected || [],
    isWomenSafety,
    isHealthcare,
    recommendedUnits: recommendation.units,
    suggestedAction: recommendation.suggestedAction,
    nearestHospital: nearestHospital || undefined,
  });

  const evidence = await evidenceService.createEvidenceForAlert({
    alert,
    camera,
    imageUrl,
    aiSummary,
    triggeredAt,
  });

  alert.evidence = evidence._id;
  await alert.save();

  const incident = await incidentService.createIncidentFromAlert(alert, evidence);
  alert.incident = incident._id;
  await alert.save();

  const nearestOfficer = await officerService.findNearestAvailableOfficer(camera.latitude, camera.longitude);
  await notificationService.notifyNewAlert(alert, camera, nearestOfficer);

  confidenceBuffer.markAlerted(camera._id);

  return { alertCreated: true, rollingAverage: average, alert, evidence, incident, nearestOfficer };
};

const listAlerts = (filter, options) => alertRepository.findAll(filter, options);

const getAlertById = async (id) => {
  const alert = await alertRepository.findById(id);
  if (!alert) throw ApiError.notFound('Alert not found');
  return alert;
};

const ACK_TIMESTAMP_FIELD = {
  acknowledged: 'acknowledgedAt',
  on_the_way: 'onTheWayAt',
  resolved: 'resolvedAt',
};

/**
 * Officer acknowledgment workflow: Accept Alert -> On the Way -> Resolved
 * (spec's advanced-features list). Also lets an officer mark a false alarm.
 */
const acknowledgeAlert = async (alertId, { status, officerId }) => {
  const alert = await alertRepository.findById(alertId);
  if (!alert) throw ApiError.notFound('Alert not found');
  // console.log("checking alert", alert);
  const update = { status };
  if (officerId) update.assignedOfficer = officerId;

  const timestampField = ACK_TIMESTAMP_FIELD[status];
  if (timestampField) update[timestampField] = new Date();

  const updated = await alertRepository.updateById(alertId, update);
  notificationService.notifyAlertUpdated(updated);

  return updated;
};

module.exports = { processDetectionResult, listAlerts, getAlertById, acknowledgeAlert };
