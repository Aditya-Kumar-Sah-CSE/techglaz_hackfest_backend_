const asyncHandler = require('../middlewares/asyncHandler');
const frameService = require('../services/frame.service');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../helpers/responseHelper');

const uploadFrame = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('No frame file uploaded (field name: "frame")');

  const result = await frameService.handleFrameUpload(req.body.cameraId, req.file.buffer);

  sendSuccess(res, {
    data: result,
    message: result.alertCreated ? 'Danger detected — alert created' : 'Frame analyzed, no alert triggered',
  });
});

module.exports = { uploadFrame };
