const incidentRepository = require('../repositories/incident.repository');
const generateIncidentNumber = require('../utils/generateIncidentNumber');
const { INCIDENT_STATUS } = require('../utils/constants');

/**
 * Auto-generates a full Incident Report the moment an Alert is created —
 * spec section 10. Evidence URLs bundle the trigger frame plus any real
 * video clip, so the report is a self-contained record even if the Alert
 * document later changes.
 */
const createIncidentFromAlert = async (alert, evidence) => {
  const incidentNumber = generateIncidentNumber(alert.createdAt || new Date());

  const evidenceUrls = [alert.image, evidence?.image, evidence?.video].filter(Boolean);

  return incidentRepository.create({
    incidentNumber,
    alert: alert._id,
    camera: alert.camera,
    incidentType: alert.eventType,
    time: alert.createdAt || new Date(),
    location: alert.location,
    confidence: alert.confidence,
    riskScore: alert.riskScore,
    objectsDetected: alert.objectsDetected || [],
    aiSummary: alert.aiSummary,
    suggestedAction: alert.suggestedAction,
    recommendedUnits: alert.recommendedUnits,
    evidenceUrls: [...new Set(evidenceUrls)],
    status: INCIDENT_STATUS.OPEN,
  });
};

const listIncidents = (filter, limit) => incidentRepository.findAll(filter, limit);

const getIncidentById = incidentRepository.findById;

const updateIncidentStatus = (id, status) => incidentRepository.updateById(id, { status });

module.exports = { createIncidentFromAlert, listIncidents, getIncidentById, updateIncidentStatus };
