const asyncHandler = require('../middlewares/asyncHandler');
const officerService = require('../services/officer.service');
const ApiError = require('../utils/ApiError');
const { sendSuccess, sendCreated } = require('../helpers/responseHelper');

const createOfficer = asyncHandler(async (req, res) => {
  const officer = await officerService.registerOfficer(req.body);
  sendCreated(res, officer, 'Officer registered successfully');
});

const getOfficers = asyncHandler(async (req, res) => {
  const { available, status } = req.query;
  const filter = {};
  if (available !== undefined) filter.available = available === 'true';
  if (status) filter.status = status;

  const officers = await officerService.listOfficers(filter);
  sendSuccess(res, { data: officers });
});

const getOfficerById = asyncHandler(async (req, res) => {
  const officer = await officerService.getOfficerById(req.params.id);
  sendSuccess(res, { data: officer });
});

const updateOfficer = asyncHandler(async (req, res) => {
  const officer = await officerService.updateOfficer(req.params.id, req.body);
  sendSuccess(res, { data: officer, message: 'Officer updated successfully' });
});

const deleteOfficer = asyncHandler(async (req, res) => {
  await officerService.deleteOfficer(req.params.id);
  sendSuccess(res, { message: 'Officer deleted successfully' });
});

const findNearest = asyncHandler(async (req, res) => {
  const { latitude, longitude } = req.query;
  if (!latitude || !longitude) throw ApiError.badRequest('latitude and longitude query params are required');

  const nearest = await officerService.findNearestAvailableOfficer(Number(latitude), Number(longitude));
  sendSuccess(res, { data: nearest });
});

module.exports = { createOfficer, getOfficers, getOfficerById, updateOfficer, deleteOfficer, findNearest };
