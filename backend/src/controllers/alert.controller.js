const asyncHandler = require('../middlewares/asyncHandler');
const alertService = require('../services/alert.service');
const { sendSuccess } = require('../helpers/responseHelper');

const getAlerts = asyncHandler(async (req, res) => {
  const { status, severity, eventType, limit, skip } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (severity) filter.severity = severity;
  if (eventType) filter.eventType = eventType;

  const alerts = await alertService.listAlerts(filter, {
    limit: limit ? Number(limit) : undefined,
    skip: skip ? Number(skip) : undefined,
  });
  sendSuccess(res, { data: alerts });
});

const getAlertById = asyncHandler(async (req, res) => {
  const alert = await alertService.getAlertById(req.params.id);
  sendSuccess(res, { data: alert });
});

// Officer acknowledgment: Accept Alert / On the Way / Resolved / False Alarm.
const acknowledgeAlert = asyncHandler(async (req, res) => {
  const alert = await alertService.acknowledgeAlert(req.params.id, req.body);
  console.log("checking params and body", req.params.id, req.body);
  sendSuccess(res, { data: alert, message: `Alert marked as ${alert.status}` });
});

module.exports = { getAlerts, getAlertById, acknowledgeAlert };
