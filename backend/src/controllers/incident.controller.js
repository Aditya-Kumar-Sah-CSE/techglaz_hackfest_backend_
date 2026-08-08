const asyncHandler = require('../middlewares/asyncHandler');
const incidentService = require('../services/incident.service');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../helpers/responseHelper');

const getIncidents = asyncHandler(async (req, res) => {
  const { status, incidentType, limit } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (incidentType) filter.incidentType = incidentType;

  const incidents = await incidentService.listIncidents(filter, limit ? Number(limit) : 50);
  sendSuccess(res, { data: incidents });
});

const getIncidentById = asyncHandler(async (req, res) => {
  const incident = await incidentService.getIncidentById(req.params.id);
  if (!incident) throw ApiError.notFound('Incident not found');
  sendSuccess(res, { data: incident });
});

const updateIncidentStatus = asyncHandler(async (req, res) => {
  const incident = await incidentService.updateIncidentStatus(req.params.id, req.body.status);
  if (!incident) throw ApiError.notFound('Incident not found');
  sendSuccess(res, { data: incident, message: 'Incident status updated' });
});

module.exports = { getIncidents, getIncidentById, updateIncidentStatus };
