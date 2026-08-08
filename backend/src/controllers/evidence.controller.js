const asyncHandler = require('../middlewares/asyncHandler');
const evidenceRepository = require('../repositories/evidence.repository');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../helpers/responseHelper');

const getEvidenceByAlert = asyncHandler(async (req, res) => {
  const evidence = await evidenceRepository.findByAlert(req.params.alertId);
  if (!evidence) throw ApiError.notFound('No evidence found for this alert');
  sendSuccess(res, { data: evidence });
});

const getEvidenceByCamera = asyncHandler(async (req, res) => {
  const evidence = await evidenceRepository.findByCamera(req.params.cameraId);
  sendSuccess(res, { data: evidence });
});

module.exports = { getEvidenceByAlert, getEvidenceByCamera };
