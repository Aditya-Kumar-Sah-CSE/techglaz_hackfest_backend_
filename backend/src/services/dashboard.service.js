const Camera = require('../models/Camera');
const Alert = require('../models/Alert');
const cameraRepository = require('../repositories/camera.repository');
const alertRepository = require('../repositories/alert.repository');
const { startOfToday, endOfToday } = require('../helpers/dateHelper');
const { CAMERA_STATUS, SEVERITY, ALERT_STATUS } = require('../utils/constants');

const getDashboardSummary = async () => {
  const todayFilter = { createdAt: { $gte: startOfToday(), $lte: endOfToday() } };
  const activeFilter = { status: { $nin: [ALERT_STATUS.RESOLVED, ALERT_STATUS.FALSE_ALARM] } };

  const [
    totalCameras,
    onlineCameras,
    offlineCameras,
    todaysAlerts,
    criticalAlerts,
    recentAlerts,
    eventTypeBreakdown,
  ] = await Promise.all([
    cameraRepository.countAll(),
    cameraRepository.countByStatus(CAMERA_STATUS.ONLINE),
    cameraRepository.countByStatus(CAMERA_STATUS.OFFLINE),
    alertRepository.countByFilter(todayFilter),
    alertRepository.countByFilter({ ...activeFilter, severity: SEVERITY.CRITICAL }),
    alertRepository.findAll({}, { limit: 10 }),
    Alert.aggregate([{ $group: { _id: '$eventType', count: { $sum: 1 } } }]),
  ]);

  const [womenSafetyCount, healthcareCount, resolvedCount, pendingCount] = await Promise.all([
    Alert.countDocuments({ isWomenSafety: true }),
    Alert.countDocuments({ isHealthcare: true }),
    Alert.countDocuments({ status: ALERT_STATUS.RESOLVED }),
    Alert.countDocuments({ status: ALERT_STATUS.PENDING }),
  ]);

  return {
    totalCameras,
    onlineCameras,
    offlineCameras,
    todaysAlerts,
    criticalAlerts,
    recentAlerts,
    statistics: {
      byEventType: eventTypeBreakdown.reduce((acc, r) => ({ ...acc, [r._id]: r.count }), {}),
      womenSafetyAlerts: womenSafetyCount,
      healthcareAlerts: healthcareCount,
      resolvedAlerts: resolvedCount,
      pendingAlerts: pendingCount,
    },
  };
};

/**
 * Feeds the live map view: every camera's location/status plus every
 * currently-active alert's location/severity, so the frontend can plot both
 * layers on one map.
 */
const getMapData = async () => {
  const [cameras, activeAlerts] = await Promise.all([
    Camera.find({}, 'name location latitude longitude status'),
    alertRepository.findActive(),
  ]);

  return {
    cameras: cameras.map((c) => ({
      id: c._id,
      name: c.name,
      location: c.location,
      latitude: c.latitude,
      longitude: c.longitude,
      status: c.status,
    })),
    activeAlerts: activeAlerts.map((a) => ({
      id: a._id,
      eventType: a.eventType,
      severity: a.severity,
      status: a.status,
      latitude: a.location.latitude,
      longitude: a.location.longitude,
      camera: a.camera,
      createdAt: a.createdAt,
    })),
  };
};

module.exports = { getDashboardSummary, getMapData };
